# Design

## Context

- Login (`auth::callback`) reads the `groups` claim from Authentik userinfo, rejects users outside `cfg.group` (`VOLUNTEER_GROUP`, default `UGO #Volunteers`), and upserts the volunteer row. The session cookie holds only `sub`.
- `auth::volunteer` guards every volunteer endpoint by looking `sub` up in `volunteers`. The room endpoints `room`, `rotate_code` and `qr` in `src/main.rs` use the same guard.
- The room code is created with `INSERT OR IGNORE` at startup, so it already survives restarts. Only the guard on regeneration changes.
- `Volunteer` in `web/src/pages.jsx` calls `/api/room` on mount and renders the QR section when that call succeeds.
- `<details>`/`<summary>` already has styling in `web/src/style.css` (used for the iOS install help).

## Goals / Non-Goals

**Goals:**
- One admin check on the server, used by all three room endpoints.
- The admin flag comes from the same `groups` claim and the same sign-in moment as the volunteer check.

**Non-Goals:**
- An admin badge, or any other admin-only feature.
- Re-checking group membership during a session. This is the same shortcut `auth::volunteer` already documents.
- Remembering whether the QR section was left open.

## Decisions

1. **Store the flag as an `admin` column on `volunteers`, written at every login.** Migration `0002`: `ALTER TABLE volunteers ADD COLUMN admin INTEGER NOT NULL DEFAULT 0`. The callback's upsert also sets `admin`, so removal from the group takes effect at the next login. *Alternative: a second private cookie.* Rejected: two cookies with separate lifetimes, and it breaks the pattern where guards check the db.
2. **`ADMIN_GROUP` env var, default `UGO #Admins`**, read into a new `Config.admin_group`, next to `VOLUNTEER_GROUP`.
3. **`auth::admin(s, jar)` guard.** It returns `401 login` with no valid session and `403 admin` for a volunteer who isn't an admin. One query: `SELECT admin FROM volunteers WHERE sub = ?`. The three room handlers call it instead of `auth::volunteer`.
4. **`/api/me` returns `admin: bool`.** The frontend calls `/api/room` only when `me.admin` is true. This avoids a request that would fail with 403 on every Profilo visit for everyone else.
5. **Collapse with native `<details>`** (`<details><summary>{t.vol.room}</summary>…</details>`), closed by default. No state, keyboard and screen-reader support for free, and it reuses the existing style. Add `loading="lazy"` to the QR `<img>` so a closed section doesn't fetch the SVG.

## Risks / Trade-offs

- [Admins who are already signed in have `admin = 0` until they sign in again] → They sign out and back in once after deploy. This goes in the release notes.
- [The `UGO #Admins` group is missing from the `groups` claim] → No one is an admin, so no one can regenerate the code. Check the Authentik scope mapping before deploy. Fallback: `UPDATE volunteers SET admin = 1 WHERE username = …`.
- [Positional `INSERT INTO volunteers VALUES (…)` in the tests breaks with a 4th column] → Give those inserts column lists.

## Migration Plan

1. Create `UGO #Admins` in Authentik, add the admins (who are also in `UGO #Volunteers`), and confirm it appears in the `groups` claim.
2. Deploy. The migration runs at startup, and existing rows get `admin = 0`.
3. Admins sign out and back in.

Rollback: redeploy the previous image. The extra column is ignored by the old code.
