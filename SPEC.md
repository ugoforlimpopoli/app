# Aula UGO app — specification

PWA for a volunteer-run study room. Italian UI (strings in one file). Timezone Europe/Rome.

## Architecture
- One Rust binary (axum + sqlx/SQLite) serves the static Preact (Vite) PWA and the JSON API at `https://app.aulaugo.frampula.com`.
- Live status via Server-Sent Events. Notifications via Web Push (VAPID).
- Data: `/var/lib/personal-infra/ugo/app.sqlite`.
- DNS: DNS-only A record → VPS. Native Caddy reverse-proxies to a loopback port and handles TLS.

## Auth
- Attendees: no account. Calendar is read-only; presence is write-only with a device ID in localStorage plus the room code.
- Volunteers: OIDC with Authentik (`auth.niccolozanotti.eu`), application `ugo-app`.
  - Access is bound to the group `UGO #Volunteers` in Authentik. The app also checks the `groups` claim (scope mapping added).
  - Identity key: Authentik `sub`; the app username = `preferred_username`.
  - Display name: editable in the app, defaulting to the Authentik first name. This is the only name shown publicly.
  - A volunteer record is created on first login. No separate list.
- Admins: volunteers who are also in the Authentik group `UGO #Admins` (`ADMIN_GROUP`). Only they view, download and regenerate the room QR. Membership is read at login, like the volunteer group.

## Calendar
- Free-form shifts in 15-minute steps. Overlaps allowed. No recurrence.
- Volunteers create, edit and delete only their own shifts. Everyone can read them.

## Presence / opening status
See `openspec/specs/presence/spec.md`.

## Notifications (Web Push)
- Anonymous subscriptions with per-event toggles: room opened, room closed.
- Volunteer devices: "no volunteer tomorrow" at 20:00 (checked every day), with opt-out per device.
- Volunteer devices: shift-ending prompt 5' before the end of their shift (see `openspec/specs/presence/`).
- iOS requires the PWA to be installed (16.4+).

## Landing page
- Install instructions chosen by user agent (Android Chrome install prompt / iOS Safari "Share → Add to Home Screen"), then a button to enable notifications.
- Icons, theme colour and logo taken from aulaugo.frampula.com.

## Ops
- Code: `github.com/ugoforlimpopoli/app`. GitHub Actions builds and pushes `ghcr.io/ugoforlimpopoli/app:<sha>` (public package).
- Deploy is **manual**, matching personal-infra policy: bump the pinned digest in personal-infra, then run `scripts/deploy.sh`.
- A personal-infra branch (for review, not deployed) adds `services/ugo.compose.yaml`, a Caddyfile block, `scripts/authentik/configure-ugo.py`, the state dir in `deploy.sh`, and the SQLite file to `backup.sh`.

## Out of scope (v1)
Recurring shifts, multiple rooms, attendee accounts, email notifications, i18n beyond Italian.
