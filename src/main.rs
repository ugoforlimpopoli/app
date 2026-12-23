mod auth;
mod push;

use axum::{
    extract::{FromRef, Path, Query, State},
    http::{header, StatusCode},
    response::{sse, IntoResponse, Response, Sse},
    routing::{get, post, put},
    Json, Router,
};
use axum_extra::extract::cookie::{Key, PrivateCookieJar};
use chrono::{Duration, NaiveTime, TimeZone, Timelike, Utc};
use chrono_tz::Europe::Rome;
use futures_util::StreamExt;
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::{Row, SqlitePool};
use std::{collections::HashMap, sync::Arc};
use tokio::sync::{broadcast, Mutex};
use tower_http::services::{ServeDir, ServeFile};

pub const SLOT: i64 = 900; // 15 minutes
const MAX_SHIFT: i64 = 24 * 3600;

#[derive(Clone)]
pub struct AppState {
    pub db: SqlitePool,
    pub key: Key,
    pub cfg: Arc<Config>,
    pub changed: broadcast::Sender<()>,
    pub push: Arc<push::Push>,
    lock: Arc<Mutex<()>>, // serializes presence changes so open/close events fire once
}

impl FromRef<AppState> for Key {
    fn from_ref(s: &AppState) -> Key {
        s.key.clone()
    }
}

pub struct Config {
    pub public_url: String,
    pub oidc_issuer: String,
    pub oidc_client_id: String,
    pub oidc_client_secret: String,
    pub group: String,
    pub admin_group: String,
}

fn env(k: &str) -> String {
    std::env::var(k).unwrap_or_else(|_| panic!("missing env {k}"))
}

pub fn now() -> i64 {
    Utc::now().timestamp()
}

pub type ApiResult<T = Json<Value>> = Result<T, ApiError>;
pub struct ApiError(pub StatusCode, pub &'static str);
impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.0, Json(json!({ "error": self.1 }))).into_response()
    }
}
impl From<sqlx::Error> for ApiError {
    fn from(e: sqlx::Error) -> Self {
        eprintln!("db error: {e}");
        ApiError(StatusCode::INTERNAL_SERVER_ERROR, "db")
    }
}

#[tokio::main]
async fn main() {
    let db_path = std::env::var("DATABASE_PATH").unwrap_or("app.sqlite".into());
    let db = SqlitePool::connect_with(
        sqlx::sqlite::SqliteConnectOptions::new()
            .filename(&db_path)
            .create_if_missing(true)
            .journal_mode(sqlx::sqlite::SqliteJournalMode::Wal)
            .foreign_keys(true),
    )
    .await
    .expect("open db");
    sqlx::migrate!().run(&db).await.expect("migrate");
    let code = format!("{:012x}", rand::random::<u64>() >> 16);
    sqlx::query("INSERT OR IGNORE INTO settings VALUES ('room_code', ?)")
        .bind(code)
        .execute(&db)
        .await
        .unwrap();

    let secret = env("COOKIE_SECRET");
    assert!(secret.len() >= 64, "COOKIE_SECRET must be at least 64 chars");
    let cfg = Config {
        public_url: env("PUBLIC_URL").trim_end_matches('/').into(),
        oidc_issuer: env("OIDC_ISSUER").trim_end_matches('/').into(),
        oidc_client_id: env("OIDC_CLIENT_ID"),
        oidc_client_secret: env("OIDC_CLIENT_SECRET"),
        group: std::env::var("VOLUNTEER_GROUP").unwrap_or("UGO #Volunteers".into()),
        admin_group: std::env::var("ADMIN_GROUP").unwrap_or("UGO #Admins".into()),
    };
    let state = AppState {
        db: db.clone(),
        key: Key::from(secret.as_bytes()),
        cfg: Arc::new(cfg),
        changed: broadcast::channel(16).0,
        push: Arc::new(push::Push::new(&env("VAPID_PRIVATE_KEY"), db)),
        lock: Arc::new(Mutex::new(())),
    };
    tokio::spawn(scheduler(state.clone()));

    let dist = std::env::var("STATIC_DIR").unwrap_or("web/dist".into());
    let app = Router::new()
        .route("/auth/login", get(auth::login))
        .route("/auth/callback", get(auth::callback))
        .route("/auth/logout", post(auth::logout))
        .route("/api/me", get(auth::me).put(auth::set_name))
        .route("/api/status", get(get_status))
        .route("/api/events", get(events))
        .route("/api/presence", post(attendee_presence))
        .route("/api/volunteer/checkin", post(volunteer_checkin))
        .route("/api/volunteer/checkout", post(volunteer_checkout))
        .route("/api/shifts", get(list_shifts).post(create_shift))
        .route("/api/shifts/{id}", put(update_shift).delete(delete_shift))
        .route("/api/room", get(room))
        .route("/api/room/rotate", post(rotate_code))
        .route("/api/room/qr.svg", get(qr))
        .route("/api/push", post(push::subscribe).delete(push::unsubscribe))
        .route("/api/push/key", get(push::key))
        .fallback_service(ServeDir::new(&dist).fallback(ServeFile::new(format!("{dist}/index.html"))))
        .with_state(state);

    let addr = std::env::var("LISTEN").unwrap_or("0.0.0.0:8080".into());
    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap();
    println!("listening on {addr}");
    axum::serve(listener, app).await.unwrap();
}

// ---------- status ----------

/// A checked-in volunteer's end time (`p` = presence row, ?1 = now): same "current shift" rule as
/// check-in, where a shift starting within SLOT (900 s) counts.
const END_TIME: &str = "(SELECT MAX(s.\"end\") FROM shifts s WHERE s.sub = p.sub AND s.start <= ?1 + 900 AND s.\"end\" > ?1)";

async fn status(db: &SqlitePool, device: Option<&str>, sub: Option<&str>) -> Result<Value, sqlx::Error> {
    let t = now();
    let vols = sqlx::query(sqlx::AssertSqlSafe(format!(
        "SELECT p.sub, v.display_name, p.since, {END_TIME} AS until FROM presence p JOIN volunteers v ON v.sub = p.sub ORDER BY p.since"
    )))
    .bind(t)
    .fetch_all(db)
    .await?;
    let present: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM presence").fetch_one(db).await?;
    let next = sqlx::query("SELECT start, \"end\" FROM shifts WHERE start > ? ORDER BY start LIMIT 1")
        .bind(t)
        .fetch_optional(db)
        .await?;
    let here = |id: String| async move {
        sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM presence WHERE id = ?")
            .bind(id)
            .fetch_one(db)
            .await
            .map(|n| n > 0)
    };
    Ok(json!({
        "open": !vols.is_empty(),
        "since": vols.iter().map(|r| r.get::<i64, _>("since")).min(),
        "until": vols.iter().filter_map(|r| r.get::<Option<i64>, _>("until")).max(),
        "present": present,
        "volunteers": vols.iter().map(|r| r.get::<String, _>("display_name")).collect::<Vec<_>>(),
        "next": next.map(|r| json!({ "start": r.get::<i64, _>(0), "end": r.get::<i64, _>(1) })),
        "me_here": match device { Some(d) => here(d.to_string()).await?, None => false },
        "volunteer_here": match sub { Some(s) => here(format!("v:{s}")).await?, None => false },
        "volunteer_until": vols.iter().find(|r| sub == Some(r.get::<&str, _>("sub"))).and_then(|r| r.get::<Option<i64>, _>("until")),
    }))
}

#[derive(Deserialize)]
struct DeviceQ {
    device: Option<String>,
}

async fn get_status(State(s): State<AppState>, jar: PrivateCookieJar, Query(q): Query<DeviceQ>) -> ApiResult {
    let sub = auth::session(&jar);
    Ok(Json(status(&s.db, q.device.as_deref(), sub.as_deref()).await?))
}

async fn events(State(s): State<AppState>, jar: PrivateCookieJar, Query(q): Query<DeviceQ>) -> impl IntoResponse {
    let sub = auth::session(&jar);
    let rx = tokio_stream::wrappers::BroadcastStream::new(s.changed.subscribe());
    // emit once immediately, then on every change (lagged errors also just trigger a refresh)
    let ticks = futures_util::stream::once(async {}).chain(rx.map(|_| ()));
    let stream = ticks.then(move |_| {
        let (db, device, sub) = (s.db.clone(), q.device.clone(), sub.clone());
        async move {
            let v = status(&db, device.as_deref(), sub.as_deref()).await.unwrap_or(json!({}));
            Ok::<_, std::convert::Infallible>(sse::Event::default().data(v.to_string()))
        }
    });
    Sse::new(stream).keep_alive(sse::KeepAlive::default())
}

async fn is_open(db: &SqlitePool) -> Result<bool, sqlx::Error> {
    Ok(sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM presence WHERE sub IS NOT NULL").fetch_one(db).await? > 0)
}

/// Closes the room: everybody out, notify.
async fn close_room(s: &AppState) -> Result<(), sqlx::Error> {
    sqlx::query("DELETE FROM presence").execute(&s.db).await?;
    s.push.send("closed", "Aula chiusa", "L'aula UGO è stata chiusa.");
    Ok(())
}

// ---------- presence ----------

#[derive(Deserialize)]
struct PresenceReq {
    device: String,
    code: Option<String>,
    here: bool,
}

async fn attendee_presence(State(s): State<AppState>, Json(r): Json<PresenceReq>) -> ApiResult {
    if !(8..=64).contains(&r.device.len()) || r.device.starts_with("v:") {
        return Err(ApiError(StatusCode::BAD_REQUEST, "bad_device"));
    }
    let _g = s.lock.lock().await;
    if r.here {
        let code: String = sqlx::query_scalar("SELECT value FROM settings WHERE key = 'room_code'").fetch_one(&s.db).await?;
        if r.code.as_deref() != Some(code.as_str()) {
            return Err(ApiError(StatusCode::FORBIDDEN, "bad_code"));
        }
        if !is_open(&s.db).await? {
            return Err(ApiError(StatusCode::CONFLICT, "closed"));
        }
        sqlx::query("INSERT OR IGNORE INTO presence (id, since) VALUES (?, ?)").bind(&r.device).bind(now()).execute(&s.db).await?;
    } else {
        sqlx::query("DELETE FROM presence WHERE id = ?").bind(&r.device).execute(&s.db).await?;
    }
    let _ = s.changed.send(());
    Ok(Json(json!({ "ok": true })))
}

#[derive(Deserialize)]
struct CheckinReq {
    until: Option<i64>,
}

async fn volunteer_checkin(State(s): State<AppState>, jar: PrivateCookieJar, Json(r): Json<CheckinReq>) -> ApiResult {
    let sub = auth::volunteer(&s, &jar).await?;
    let t = now();
    let _g = s.lock.lock().await;
    // the shift holding the end time; without `until`, one ending within 15' doesn't count (ask "until when?")
    let current: Option<(i64, i64)> = sqlx::query_as("SELECT id, start FROM shifts WHERE sub = ?1 AND start <= ?2 AND \"end\" > ?3 ORDER BY \"end\" DESC LIMIT 1")
        .bind(&sub)
        .bind(t + SLOT) // arriving up to 15' early counts as the shift
        .bind(if r.until.is_some() { t } else { t + SLOT })
        .fetch_optional(&s.db)
        .await?;
    if let Some(until) = r.until {
        // "here until": moves the current shift's end, or creates a shift from now
        let start = current.map_or(t - t % SLOT, |c| c.1);
        if until <= t.max(start) || until % SLOT != 0 || until - start > MAX_SHIFT {
            return Err(ApiError(StatusCode::BAD_REQUEST, "bad_until"));
        }
        match current {
            Some((id, _)) => sqlx::query("UPDATE shifts SET \"end\" = ? WHERE id = ?").bind(until).bind(id).execute(&s.db).await?,
            None => sqlx::query("INSERT INTO shifts (sub, start, \"end\") VALUES (?, ?, ?)").bind(&sub).bind(start).bind(until).execute(&s.db).await?,
        };
    } else if current.is_none() {
        return Err(ApiError(StatusCode::CONFLICT, "need_until"));
    }
    check_in(&s, &sub, t).await?;
    let _ = s.changed.send(());
    Ok(Json(json!({ "ok": true })))
}

/// Checks a volunteer in (no-op if already in); caller holds `s.lock`.
async fn check_in(s: &AppState, sub: &str, since: i64) -> Result<(), sqlx::Error> {
    let was_open = is_open(&s.db).await?;
    sqlx::query("INSERT OR IGNORE INTO presence (id, sub, since) VALUES (?, ?, ?)").bind(format!("v:{sub}")).bind(sub).bind(since).execute(&s.db).await?;
    if !was_open {
        s.push.send("opened", "Aula aperta", "L'aula UGO è aperta!");
    }
    Ok(())
}

async fn volunteer_checkout(State(s): State<AppState>, jar: PrivateCookieJar) -> ApiResult {
    let sub = auth::volunteer(&s, &jar).await?;
    let t = now();
    let _g = s.lock.lock().await;
    let gone = sqlx::query("DELETE FROM presence WHERE id = ?").bind(format!("v:{sub}")).execute(&s.db).await?.rows_affected();
    if gone > 0 {
        // leaving early: cut the running shift at the next slot boundary
        let end = t + (SLOT - t % SLOT) % SLOT;
        sqlx::query("UPDATE shifts SET \"end\" = MAX(?1, start + ?4) WHERE sub = ?2 AND start <= ?3 AND \"end\" > ?1")
            .bind(end)
            .bind(&sub)
            .bind(t)
            .bind(SLOT)
            .execute(&s.db)
            .await?;
        if !is_open(&s.db).await? {
            close_room(&s).await?;
        }
    }
    let _ = s.changed.send(());
    Ok(Json(json!({ "ok": true })))
}

// ---------- shifts ----------

#[derive(Deserialize)]
struct Range {
    from: i64,
    to: i64,
}

async fn list_shifts(State(s): State<AppState>, jar: PrivateCookieJar, Query(r): Query<Range>) -> ApiResult {
    if r.to - r.from > 62 * 86400 {
        return Err(ApiError(StatusCode::BAD_REQUEST, "range_too_big"));
    }
    let me = auth::session(&jar).unwrap_or_default();
    let rows = sqlx::query(
        "SELECT s.id, s.start, s.\"end\", v.display_name, s.sub = ? AS mine FROM shifts s JOIN volunteers v ON v.sub = s.sub
         WHERE s.\"end\" > ? AND s.start < ? ORDER BY s.start",
    )
    .bind(me)
    .bind(r.from)
    .bind(r.to)
    .fetch_all(&s.db)
    .await?;
    Ok(Json(json!(rows
        .iter()
        .map(|r| json!({
            "id": r.get::<i64, _>("id"), "start": r.get::<i64, _>("start"), "end": r.get::<i64, _>("end"),
            "name": r.get::<String, _>("display_name"), "mine": r.get::<bool, _>("mine"),
        }))
        .collect::<Vec<_>>())))
}

#[derive(Deserialize)]
struct ShiftReq {
    start: i64,
    end: i64,
}

fn check_shift(r: &ShiftReq) -> Result<(), ApiError> {
    let ok = r.start % SLOT == 0 && r.end % SLOT == 0 && r.end > r.start && r.end - r.start <= MAX_SHIFT && r.end > now();
    ok.then_some(()).ok_or(ApiError(StatusCode::BAD_REQUEST, "bad_shift"))
}

async fn create_shift(State(s): State<AppState>, jar: PrivateCookieJar, Json(r): Json<ShiftReq>) -> ApiResult {
    let sub = auth::volunteer(&s, &jar).await?;
    check_shift(&r)?;
    let id = sqlx::query("INSERT INTO shifts (sub, start, \"end\") VALUES (?, ?, ?)").bind(&sub).bind(r.start).bind(r.end).execute(&s.db).await?.last_insert_rowid();
    if r.start <= now() {
        // saving a shift that covers now means "I'm here" (forgotten check-in)
        let _g = s.lock.lock().await;
        check_in(&s, &sub, r.start).await?;
    }
    let _ = s.changed.send(());
    Ok(Json(json!({ "id": id })))
}

async fn update_shift(State(s): State<AppState>, jar: PrivateCookieJar, Path(id): Path<i64>, Json(r): Json<ShiftReq>) -> ApiResult {
    let sub = auth::volunteer(&s, &jar).await?;
    check_shift(&r)?;
    let n = sqlx::query("UPDATE shifts SET start = ?, \"end\" = ? WHERE id = ? AND sub = ?").bind(r.start).bind(r.end).bind(id).bind(&sub).execute(&s.db).await?.rows_affected();
    if n == 0 {
        return Err(ApiError(StatusCode::NOT_FOUND, "not_found"));
    }
    if r.start <= now() {
        let _g = s.lock.lock().await;
        check_in(&s, &sub, r.start).await?;
    }
    let _ = s.changed.send(());
    Ok(Json(json!({ "ok": true })))
}

async fn delete_shift(State(s): State<AppState>, jar: PrivateCookieJar, Path(id): Path<i64>) -> ApiResult {
    let sub = auth::volunteer(&s, &jar).await?;
    let n = sqlx::query("DELETE FROM shifts WHERE id = ? AND sub = ?").bind(id).bind(sub).execute(&s.db).await?.rows_affected();
    if n == 0 {
        return Err(ApiError(StatusCode::NOT_FOUND, "not_found"));
    }
    let _ = s.changed.send(());
    Ok(Json(json!({ "ok": true })))
}

// ---------- room code ----------

async fn checkin_url(s: &AppState) -> Result<String, sqlx::Error> {
    let code: String = sqlx::query_scalar("SELECT value FROM settings WHERE key = 'room_code'").fetch_one(&s.db).await?;
    Ok(format!("{}/checkin?k={code}", s.cfg.public_url))
}

async fn room(State(s): State<AppState>, jar: PrivateCookieJar) -> ApiResult {
    auth::admin(&s, &jar).await?;
    Ok(Json(json!({ "url": checkin_url(&s).await? })))
}

async fn rotate_code(State(s): State<AppState>, jar: PrivateCookieJar) -> ApiResult {
    auth::admin(&s, &jar).await?;
    let code = format!("{:012x}", rand::random::<u64>() >> 16);
    sqlx::query("UPDATE settings SET value = ? WHERE key = 'room_code'").bind(code).execute(&s.db).await?;
    Ok(Json(json!({ "url": checkin_url(&s).await? })))
}

async fn qr(State(s): State<AppState>, jar: PrivateCookieJar) -> ApiResult<Response> {
    auth::admin(&s, &jar).await?;
    let url = checkin_url(&s).await?;
    let svg = qrcode::QrCode::new(url.as_bytes())
        .map_err(|_| ApiError(StatusCode::INTERNAL_SERVER_ERROR, "qr"))?
        .render::<qrcode::render::svg::Color>()
        .min_dimensions(800, 800)
        .build();
    Ok((
        [(header::CONTENT_TYPE, "image/svg+xml"), (header::CONTENT_DISPOSITION, "attachment; filename=\"aula-ugo-qr.svg\"")],
        svg,
    )
        .into_response())
}

// ---------- scheduled jobs (Europe/Rome) ----------

/// Shift ends: reminds each checked-in volunteer 5' before their end time (once per end time,
/// tracked in `reminded`) and checks out those who have none left, closing the room if it empties.
async fn end_shifts(s: &AppState, t: i64, reminded: &mut HashMap<String, i64>) -> Result<(), sqlx::Error> {
    let _g = s.lock.lock().await;
    let rows: Vec<(String, Option<i64>)> = sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT p.sub, {END_TIME} FROM presence p WHERE p.sub IS NOT NULL")))
        .bind(t)
        .fetch_all(&s.db)
        .await?;
    let mut gone = false;
    for (sub, end) in rows {
        match end {
            None => {
                sqlx::query("DELETE FROM presence WHERE id = ?").bind(format!("v:{sub}")).execute(&s.db).await?;
                gone = true;
            }
            Some(end) if end - t <= 300 && reminded.get(&sub) != Some(&end) => {
                let at = chrono::DateTime::from_timestamp(end, 0).map(|d| d.with_timezone(&Rome).format("%H:%M").to_string()).unwrap_or_default();
                let body = format!("Te ne vai? Se resti, cambia l'orario. Se non fai nulla, alle {at} risulterai uscito/a.");
                s.push.send_to(&sub, &format!("Il tuo turno finisce alle {at}"), &body);
                reminded.insert(sub, end);
            }
            _ => {}
        }
    }
    if gone {
        if !is_open(&s.db).await? {
            close_room(s).await?;
        }
        let _ = s.changed.send(());
    }
    Ok(())
}

async fn scheduler(s: AppState) {
    let mut last_reset = None;
    let mut last_reminder = None;
    let mut reminded = HashMap::new();
    loop {
        if let Err(e) = end_shifts(&s, now(), &mut reminded).await {
            eprintln!("end_shifts: {e}");
        }
        let local = Utc::now().with_timezone(&Rome);
        let today = local.date_naive();
        if local.hour() == 0 && last_reset != Some(today) {
            last_reset = Some(today);
            let _g = s.lock.lock().await;
            match is_open(&s.db).await {
                Ok(true) => drop(close_room(&s).await),
                _ => drop(sqlx::query("DELETE FROM presence").execute(&s.db).await),
            }
            let _ = s.changed.send(());
        }
        if local.hour() == 20 && last_reminder != Some(today) {
            last_reminder = Some(today);
            let day = |d: chrono::NaiveDate| Rome.from_local_datetime(&d.and_time(NaiveTime::MIN)).earliest().map(|t| t.timestamp());
            let tomorrow = today + Duration::days(1);
            if let (Some(a), Some(b)) = (day(tomorrow), day(tomorrow + Duration::days(1))) {
                let n: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM shifts WHERE \"end\" > ? AND start < ?").bind(a).bind(b).fetch_one(&s.db).await.unwrap_or(1);
                if n == 0 {
                    s.push.send("reminder", "Nessun volontario domani", "Domani l'aula non ha turni: puoi coprirne uno?");
                }
            }
        }
        tokio::time::sleep(std::time::Duration::from_secs(30)).await;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum_extra::extract::cookie::Cookie;

    async fn setup() -> (AppState, PrivateCookieJar) {
        let db = SqlitePool::connect("sqlite::memory:").await.unwrap();
        sqlx::migrate!().run(&db).await.unwrap();
        sqlx::query("INSERT INTO settings VALUES ('room_code', 'abc'); INSERT INTO volunteers (sub, username, display_name) VALUES ('s1', 'anna', 'Anna')").execute(&db).await.unwrap();
        let key = Key::generate();
        let s = AppState {
            db: db.clone(),
            key: key.clone(),
            cfg: Arc::new(Config { public_url: "http://x".into(), oidc_issuer: "".into(), oidc_client_id: "".into(), oidc_client_secret: "".into(), group: "".into(), admin_group: "".into() }),
            changed: broadcast::channel(16).0,
            push: Arc::new(push::Push::new("AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyA", db)),
            lock: Arc::new(Mutex::new(())),
        };
        (s, PrivateCookieJar::new(key).add(Cookie::new("session", "s1")))
    }

    #[tokio::test]
    async fn admin_guard() {
        let (s, jar) = setup().await;
        assert!(matches!(auth::admin(&s, &jar).await, Err(ApiError(StatusCode::FORBIDDEN, "admin"))));
        assert!(matches!(auth::admin(&s, &jar.clone().remove(Cookie::from("session"))).await, Err(ApiError(StatusCode::UNAUTHORIZED, "login"))));
        sqlx::query("UPDATE volunteers SET admin = 1").execute(&s.db).await.unwrap();
        assert_eq!(auth::admin(&s, &jar).await.ok().as_deref(), Some("s1"));
    }

    #[tokio::test]
    async fn only_admin_rotates_code() {
        let (s, jar) = setup().await;
        on_duty(&s, "s1", E).await; // room open
        let checkin = || attendee_presence(State(s.clone()), Json(PresenceReq { device: "dev-12345".into(), code: Some("abc".into()), here: true }));
        assert!(matches!(rotate_code(State(s.clone()), jar.clone()).await, Err(ApiError(StatusCode::FORBIDDEN, "admin"))));
        assert!(checkin().await.is_ok());
        sqlx::query("UPDATE volunteers SET admin = 1").execute(&s.db).await.unwrap();
        assert!(rotate_code(State(s.clone()), jar).await.is_ok());
        assert!(matches!(checkin().await, Err(ApiError(StatusCode::FORBIDDEN, "bad_code"))));
    }

    #[tokio::test]
    async fn late_volunteer_opens_and_closes_room() {
        let (s, jar) = setup().await;
        // no shift: must say until when
        let r = volunteer_checkin(State(s.clone()), jar.clone(), Json(CheckinReq { until: None })).await;
        assert!(matches!(r, Err(ApiError(StatusCode::CONFLICT, "need_until"))));
        let until = now() - now() % SLOT + 4 * SLOT;
        assert!(volunteer_checkin(State(s.clone()), jar.clone(), Json(CheckinReq { until: Some(until) })).await.is_ok());
        let st = status(&s.db, Some("dev-12345"), Some("s1")).await.unwrap();
        assert_eq!((st["open"].as_bool(), st["until"].as_i64(), st["volunteer_here"].as_bool()), (Some(true), Some(until), Some(true)));

        let req = |here| Json(PresenceReq { device: "dev-12345".into(), code: Some("abc".into()), here });
        assert!(attendee_presence(State(s.clone()), req(true)).await.is_ok());
        assert_eq!(status(&s.db, None, None).await.unwrap()["present"], 2);

        // leaving early: shift is cut, room closes, attendee checked out
        assert!(volunteer_checkout(State(s.clone()), jar).await.is_ok());
        let st = status(&s.db, Some("dev-12345"), None).await.unwrap();
        assert_eq!((st["open"].as_bool(), st["present"].as_i64(), st["me_here"].as_bool()), (Some(false), Some(0), Some(false)));
        let end: i64 = sqlx::query_scalar("SELECT \"end\" FROM shifts").fetch_one(&s.db).await.unwrap();
        assert!(end < until && end >= now());
    }

    // fixed times: end_shifts takes `t`, so these tests don't depend on the clock
    const T: i64 = 1_800_000_000 - 1_800_000_000 % SLOT;
    const E: i64 = T + 8 * SLOT;

    async fn on_duty(s: &AppState, sub: &str, end: i64) {
        sqlx::query("INSERT OR IGNORE INTO volunteers (sub, username, display_name) VALUES (?1, ?1, ?1)").bind(sub).execute(&s.db).await.unwrap();
        sqlx::query("INSERT INTO shifts (sub, start, \"end\") VALUES (?, ?, ?)").bind(sub).bind(T).bind(end).execute(&s.db).await.unwrap();
        sqlx::query("INSERT INTO presence VALUES (?, ?, ?)").bind(format!("v:{sub}")).bind(sub).bind(T).execute(&s.db).await.unwrap();
    }

    async fn present(s: &AppState) -> Vec<String> {
        sqlx::query_scalar("SELECT id FROM presence ORDER BY id").fetch_all(&s.db).await.unwrap()
    }

    #[tokio::test]
    async fn shift_end_reminds_then_closes_room() {
        let (s, _) = setup().await;
        on_duty(&s, "s1", E).await;
        sqlx::query("INSERT INTO presence (id, since) VALUES ('dev-12345', ?)").bind(T).execute(&s.db).await.unwrap();
        let mut reminded = HashMap::new();
        end_shifts(&s, E - 400, &mut reminded).await.unwrap();
        assert!(reminded.is_empty());
        end_shifts(&s, E - 200, &mut reminded).await.unwrap();
        end_shifts(&s, E - 100, &mut reminded).await.unwrap();
        assert_eq!((reminded.len(), reminded["s1"], present(&s).await.len()), (1, E, 2));
        // staying one slot longer: reminded again for the new end, then out
        sqlx::query("UPDATE shifts SET \"end\" = ?").bind(E + SLOT).execute(&s.db).await.unwrap();
        end_shifts(&s, E, &mut reminded).await.unwrap();
        assert_eq!((reminded["s1"], present(&s).await.len()), (E, 2));
        end_shifts(&s, E + SLOT - 200, &mut reminded).await.unwrap();
        assert_eq!(reminded["s1"], E + SLOT);
        end_shifts(&s, E + SLOT, &mut reminded).await.unwrap();
        assert!(present(&s).await.is_empty()); // volunteer and attendee out, room closed
    }

    #[tokio::test]
    async fn shift_end_keeps_room_open_for_others() {
        let (s, _) = setup().await;
        on_duty(&s, "s1", E).await;
        on_duty(&s, "s2", E + 4 * SLOT).await;
        end_shifts(&s, E, &mut HashMap::new()).await.unwrap();
        assert_eq!(present(&s).await, vec!["v:s2"]);
    }

    #[tokio::test]
    async fn next_shift_soon_keeps_volunteer_in() {
        let (s, _) = setup().await;
        on_duty(&s, "s1", E).await;
        sqlx::query("INSERT INTO shifts (sub, start, \"end\") VALUES ('s1', ?, ?)").bind(E + SLOT).bind(E + 5 * SLOT).execute(&s.db).await.unwrap();
        end_shifts(&s, E, &mut HashMap::new()).await.unwrap();
        assert_eq!(present(&s).await, vec!["v:s1"]);
    }

    #[tokio::test]
    async fn staying_longer_moves_shift_end() {
        let (s, jar) = setup().await;
        let slot = now() - now() % SLOT;
        let checkin = |until| volunteer_checkin(State(s.clone()), jar.clone(), Json(CheckinReq { until: Some(until) }));
        assert!(checkin(slot + 2 * SLOT).await.is_ok());
        assert!(checkin(slot + 6 * SLOT).await.is_ok());
        assert_eq!(status(&s.db, None, Some("s1")).await.unwrap()["volunteer_until"], slot + 6 * SLOT);
        assert!(matches!(checkin(slot + 7 * SLOT + 1).await, Err(ApiError(StatusCode::BAD_REQUEST, "bad_until"))));
        let ends: Vec<i64> = sqlx::query_scalar("SELECT \"end\" FROM shifts").fetch_all(&s.db).await.unwrap();
        assert_eq!(ends, vec![slot + 6 * SLOT]); // moved, not duplicated
    }

    #[tokio::test]
    async fn early_arrival_shows_shift_end() {
        let (s, jar) = setup().await;
        let next = now() - now() % SLOT + SLOT; // starts in at most 15'
        sqlx::query("INSERT INTO shifts (sub, start, \"end\") VALUES ('s1', ?, ?)").bind(next).bind(next + 4 * SLOT).execute(&s.db).await.unwrap();
        assert!(volunteer_checkin(State(s.clone()), jar, Json(CheckinReq { until: None })).await.is_ok());
        let st = status(&s.db, None, Some("s1")).await.unwrap();
        assert_eq!((st["until"].as_i64(), st["volunteer_until"].as_i64()), (Some(next + 4 * SLOT), Some(next + 4 * SLOT)));
        assert_eq!(status(&s.db, None, None).await.unwrap()["volunteer_until"], Value::Null);
    }

    #[tokio::test]
    async fn retroactive_shift_opens_room() {
        let (s, jar) = setup().await;
        let slot = now() - now() % SLOT;
        let shift = |start| Json(ShiftReq { start, end: slot + 4 * SLOT });
        assert!(create_shift(State(s.clone()), jar.clone(), shift(slot + 2 * SLOT)).await.is_ok());
        assert_eq!(status(&s.db, None, None).await.unwrap()["open"], false);
        let start = slot - SLOT;
        assert!(create_shift(State(s.clone()), jar, shift(start)).await.is_ok());
        let st = status(&s.db, None, Some("s1")).await.unwrap();
        assert_eq!((st["open"].as_bool(), st["since"].as_i64(), st["volunteer_here"].as_bool()), (Some(true), Some(start), Some(true)));
    }
}
