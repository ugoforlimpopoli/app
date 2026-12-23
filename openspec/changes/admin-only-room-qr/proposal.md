# Proposal

## Why

Any signed-in volunteer can regenerate the room code today. One accidental tap on "Genera nuovo codice" breaks the printed QR in the room, and attendee check-in fails until someone reprints it. Only the people who manage the printed poster should be able to touch the code. The QR block also takes up a lot of Profilo for something used about once a season.

## What Changes

- New **admin** role: a volunteer whose account is in the Authentik group `UGO #Admins` (configurable, like the volunteer group). Admins still have to be in `UGO #Volunteers` to sign in; the login rule does not change.
- The room code is still generated once, at first start, and stays fixed until an admin regenerates it.
- **BREAKING** (for volunteers who aren't admins): viewing the check-in URL, downloading the QR, and regenerating the code are admin-only. The API rejects the same requests from other volunteers.
- Profilo shows the "QR code aula" section to admins only, collapsed by default. Opening it shows the QR, the PNG download and the regenerate button, all unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `presence`: the "Room code" requirement. Only admins view, download or regenerate the code; everyone else is rejected.
- `profile`: the "Volunteer profile" requirement. The QR section is admin-only and collapsed by default. Adds an "Admin role" requirement: who counts as an admin and when that is decided.

## Impact

- Backend: `src/auth.rs` (records the admin flag at login, adds an admin guard, `/api/me` returns `admin`), `src/main.rs` (`/api/room`, `/api/room/rotate` and `/api/room/qr.svg` move to the admin guard; new `ADMIN_GROUP` setting).
- DB: a new migration adds an `admin` flag to `volunteers`.
- Web: `web/src/pages.jsx` (QR section gated on `me.admin`, wrapped in a collapsed `<details>`).
- Config/docs: `.env.example` (`ADMIN_GROUP`), `SPEC.md` Auth section. In Authentik, the `UGO #Admins` group has to exist and be sent in the `groups` claim.
- Rollout: admins get the flag at their next sign-in. Admins who are already signed in must sign out and back in.
