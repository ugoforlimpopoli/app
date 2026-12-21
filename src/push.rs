//! Web Push (VAPID). Subscriptions are anonymous; ones made while logged in carry the volunteer `sub`.
use crate::{auth, ApiError, ApiResult, AppState};
use axum::{extract::State, http::StatusCode, Json};
use axum_extra::extract::cookie::PrivateCookieJar;
use base64::Engine;
use serde::Deserialize;
use serde_json::json;
use sqlx::SqlitePool;
use web_push::*;

pub struct Push {
    vapid: PartialVapidSignatureBuilder,
    public_key: String,
    db: SqlitePool,
    client: HyperWebPushClient,
}

impl Push {
    pub fn new(private_key_b64: &str, db: SqlitePool) -> Self {
        let vapid = VapidSignatureBuilder::from_base64_no_sub(private_key_b64).expect("bad VAPID_PRIVATE_KEY");
        let public_key = base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(vapid.get_public_key());
        Push { vapid, public_key, db, client: HyperWebPushClient::new() }
    }

    /// Fire-and-forget send to every subscription that opted into `kind`.
    pub fn send(self: &std::sync::Arc<Self>, kind: &'static str, title: &str, body: &str) {
        let sql = match kind {
            "opened" => "SELECT endpoint, p256dh, auth FROM push_subs WHERE opened = 1",
            "closed" => "SELECT endpoint, p256dh, auth FROM push_subs WHERE closed = 1",
            "reminder" => "SELECT endpoint, p256dh, auth FROM push_subs WHERE reminder = 1 AND sub IS NOT NULL",
            _ => unreachable!(),
        };
        self.fan_out(sql, None, json!({ "title": title, "body": body, "tag": kind }).to_string());
    }

    /// Fire-and-forget send to the devices of one volunteer (`ending` tag), whatever their toggles.
    pub fn send_to(self: &std::sync::Arc<Self>, sub: &str, title: &str, body: &str) {
        let payload = json!({ "title": title, "body": body, "tag": "ending" }).to_string();
        self.fan_out("SELECT endpoint, p256dh, auth FROM push_subs WHERE sub = ?", Some(sub.into()), payload);
    }

    /// Sends `payload` to the subscriptions `sql` selects (binding `sub` if given); drops dead endpoints.
    fn fan_out(self: &std::sync::Arc<Self>, sql: &'static str, sub: Option<String>, payload: String) {
        let me = self.clone();
        tokio::spawn(async move {
            let mut q = sqlx::query_as(sql);
            if let Some(sub) = sub {
                q = q.bind(sub);
            }
            let subs: Vec<(String, String, String)> = q.fetch_all(&me.db).await.unwrap_or_default();
            for (endpoint, p256dh, auth) in subs {
                let info = SubscriptionInfo::new(endpoint.clone(), p256dh, auth);
                if let Err(e) = me.send_one(&info, payload.as_bytes()).await {
                    if matches!(e, WebPushError::EndpointNotValid(_) | WebPushError::EndpointNotFound(_)) {
                        let _ = sqlx::query("DELETE FROM push_subs WHERE endpoint = ?").bind(&endpoint).execute(&me.db).await;
                    } else {
                        eprintln!("push to {endpoint}: {e}");
                    }
                }
            }
        });
    }

    async fn send_one(&self, info: &SubscriptionInfo, payload: &[u8]) -> Result<(), WebPushError> {
        let mut b = WebPushMessageBuilder::new(info);
        b.set_payload(ContentEncoding::Aes128Gcm, payload);
        b.set_ttl(3600);
        b.set_vapid_signature(self.vapid.clone().add_sub_info(info).build()?);
        self.client.send(b.build()?).await
    }
}

pub async fn key(State(s): State<AppState>) -> Json<serde_json::Value> {
    Json(json!({ "key": s.push.public_key }))
}

#[derive(Deserialize)]
pub struct Keys {
    p256dh: String,
    auth: String,
}

#[derive(Deserialize)]
pub struct SubReq {
    endpoint: String,
    keys: Keys,
    opened: bool,
    closed: bool,
    reminder: bool,
}

pub async fn subscribe(State(s): State<AppState>, jar: PrivateCookieJar, Json(r): Json<SubReq>) -> ApiResult {
    // only real push services: stops the server being used to POST to arbitrary URLs
    if !r.endpoint.starts_with("https://") || r.endpoint.len() > 1024 {
        return Err(ApiError(StatusCode::BAD_REQUEST, "bad_endpoint"));
    }
    let sub = match auth::session(&jar) {
        Some(_) => Some(auth::volunteer(&s, &jar).await?),
        None => None,
    };
    sqlx::query(
        "INSERT INTO push_subs VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT(endpoint) DO UPDATE SET
         p256dh = ?2, auth = ?3, sub = COALESCE(?4, sub), opened = ?5, closed = ?6, reminder = ?7",
    )
    .bind(&r.endpoint)
    .bind(&r.keys.p256dh)
    .bind(&r.keys.auth)
    .bind(sub)
    .bind(r.opened)
    .bind(r.closed)
    .bind(r.reminder)
    .execute(&s.db)
    .await?;
    Ok(Json(json!({ "ok": true })))
}

#[derive(Deserialize)]
pub struct Unsub {
    endpoint: String,
}

pub async fn unsubscribe(State(s): State<AppState>, Json(r): Json<Unsub>) -> ApiResult {
    sqlx::query("DELETE FROM push_subs WHERE endpoint = ?").bind(r.endpoint).execute(&s.db).await?;
    Ok(Json(json!({ "ok": true })))
}
