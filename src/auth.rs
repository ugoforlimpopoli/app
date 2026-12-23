//! Authentik OIDC (authorization code flow). Only members of the volunteer group get a session.
use crate::{ApiError, ApiResult, AppState};
use axum::{
    extract::{Query, State},
    http::StatusCode,
    response::{IntoResponse, Redirect, Response},
    Json,
};
use axum_extra::extract::cookie::{Cookie, PrivateCookieJar, SameSite};
use serde::Deserialize;
use serde_json::{json, Value};

const SESSION: &str = "session";
const STATE: &str = "oidc_state";

/// The volunteer `sub` from the session cookie, unverified against the db.
pub fn session(jar: &PrivateCookieJar) -> Option<String> {
    jar.get(SESSION).map(|c| c.value().to_string())
}

/// Requires a logged-in volunteer.
// shortcut: removal from the Authentik group takes effect at the next login (session lasts 30 days); add a periodic userinfo re-check if that matters.
pub async fn volunteer(s: &AppState, jar: &PrivateCookieJar) -> Result<String, ApiError> {
    let sub = session(jar).ok_or(ApiError(StatusCode::UNAUTHORIZED, "login"))?;
    let known: Option<String> = sqlx::query_scalar("SELECT sub FROM volunteers WHERE sub = ?").bind(&sub).fetch_optional(&s.db).await?;
    known.ok_or(ApiError(StatusCode::UNAUTHORIZED, "login"))
}

/// Requires a logged-in admin (same group-at-last-login shortcut as `volunteer`).
pub async fn admin(s: &AppState, jar: &PrivateCookieJar) -> Result<String, ApiError> {
    let sub = session(jar).ok_or(ApiError(StatusCode::UNAUTHORIZED, "login"))?;
    let admin: Option<bool> = sqlx::query_scalar("SELECT admin FROM volunteers WHERE sub = ?").bind(&sub).fetch_optional(&s.db).await?;
    match admin {
        None => Err(ApiError(StatusCode::UNAUTHORIZED, "login")),
        Some(false) => Err(ApiError(StatusCode::FORBIDDEN, "admin")),
        Some(true) => Ok(sub),
    }
}

fn cookie(name: &'static str, value: String, max_age_days: i64) -> Cookie<'static> {
    Cookie::build((name, value))
        .path("/")
        .http_only(true)
        .secure(true)
        .same_site(SameSite::Lax)
        .max_age(time::Duration::days(max_age_days))
        .build()
}

async fn discovery(s: &AppState) -> Result<Value, ApiError> {
    let url = format!("{}/.well-known/openid-configuration", s.cfg.oidc_issuer);
    let bad = |_| ApiError(StatusCode::BAD_GATEWAY, "idp");
    reqwest::get(url).await.map_err(bad)?.error_for_status().map_err(bad)?.json().await.map_err(bad)
}

fn redirect_uri(s: &AppState) -> String {
    format!("{}/auth/callback", s.cfg.public_url)
}

pub async fn login(State(s): State<AppState>, jar: PrivateCookieJar) -> ApiResult<Response> {
    let d = discovery(&s).await?;
    let st = format!("{:032x}", rand::random::<u128>());
    let url = reqwest::Url::parse_with_params(
        d["authorization_endpoint"].as_str().ok_or(ApiError(StatusCode::BAD_GATEWAY, "idp"))?,
        [
            ("response_type", "code"),
            ("client_id", &s.cfg.oidc_client_id),
            ("redirect_uri", &redirect_uri(&s)),
            ("scope", "openid profile"),
            ("state", &st),
        ],
    )
    .map_err(|_| ApiError(StatusCode::BAD_GATEWAY, "idp"))?;
    Ok((jar.add(cookie(STATE, st, 1)), Redirect::to(url.as_str())).into_response())
}

#[derive(Deserialize)]
pub struct Callback {
    code: String,
    state: String,
}

pub async fn callback(State(s): State<AppState>, jar: PrivateCookieJar, Query(q): Query<Callback>) -> ApiResult<Response> {
    if jar.get(STATE).map(|c| c.value().to_string()) != Some(q.state) {
        return Err(ApiError(StatusCode::BAD_REQUEST, "state"));
    }
    let d = discovery(&s).await?;
    let idp = |_| ApiError(StatusCode::BAD_GATEWAY, "idp");
    let http = reqwest::Client::new();
    let token: Value = http
        .post(d["token_endpoint"].as_str().unwrap_or_default())
        .form(&[
            ("grant_type", "authorization_code"),
            ("code", &q.code),
            ("redirect_uri", &redirect_uri(&s)),
            ("client_id", &s.cfg.oidc_client_id),
            ("client_secret", &s.cfg.oidc_client_secret),
        ])
        .send()
        .await
        .map_err(idp)?
        .error_for_status()
        .map_err(idp)?
        .json()
        .await
        .map_err(idp)?;
    // userinfo comes straight from the IdP over TLS, so no id_token signature check is needed
    let info: Value = http
        .get(d["userinfo_endpoint"].as_str().unwrap_or_default())
        .bearer_auth(token["access_token"].as_str().unwrap_or_default())
        .send()
        .await
        .map_err(idp)?
        .error_for_status()
        .map_err(idp)?
        .json()
        .await
        .map_err(idp)?;
    let jar = jar.remove(Cookie::from(STATE));
    let has = |group: &str| info["groups"].as_array().is_some_and(|g| g.iter().any(|g| g.as_str() == Some(group)));
    let (in_group, in_admin) = (has(&s.cfg.group), has(&s.cfg.admin_group));
    let (Some(sub), Some(username)) = (info["sub"].as_str(), info["preferred_username"].as_str()) else {
        return Err(ApiError(StatusCode::BAD_GATEWAY, "idp"));
    };
    if !in_group {
        return Ok((jar, Redirect::to("/?error=not_volunteer")).into_response());
    }
    let first = info["given_name"].as_str().or(info["name"].as_str()).and_then(|n| n.split_whitespace().next()).unwrap_or(username);
    sqlx::query("INSERT INTO volunteers (sub, username, display_name, admin) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(sub) DO UPDATE SET username = ?2, admin = ?4")
        .bind(sub)
        .bind(username)
        .bind(first)
        .bind(in_admin)
        .execute(&s.db)
        .await?;
    Ok((jar.add(cookie(SESSION, sub.into(), 30)), Redirect::to("/volontari")).into_response())
}

pub async fn logout(jar: PrivateCookieJar) -> impl IntoResponse {
    (jar.remove(Cookie::build(SESSION).path("/")), Json(json!({ "ok": true })))
}

pub async fn me(State(s): State<AppState>, jar: PrivateCookieJar) -> ApiResult {
    let Some(sub) = session(&jar) else { return Ok(Json(json!(null))) };
    let row: Option<(String, String, bool)> = sqlx::query_as("SELECT username, display_name, admin FROM volunteers WHERE sub = ?").bind(sub).fetch_optional(&s.db).await?;
    Ok(Json(row.map_or(json!(null), |(u, n, a)| json!({ "username": u, "display_name": n, "admin": a }))))
}

#[derive(Deserialize)]
pub struct NameReq {
    display_name: String,
}

pub async fn set_name(State(s): State<AppState>, jar: PrivateCookieJar, Json(r): Json<NameReq>) -> ApiResult {
    let sub = volunteer(&s, &jar).await?;
    let name = r.display_name.trim();
    if name.is_empty() || name.chars().count() > 40 {
        return Err(ApiError(StatusCode::BAD_REQUEST, "bad_name"));
    }
    sqlx::query("UPDATE volunteers SET display_name = ? WHERE sub = ?").bind(name).bind(sub).execute(&s.db).await?;
    let _ = s.changed.send(());
    Ok(Json(json!({ "ok": true })))
}
