# Tasks

## 1. Admin role (backend)

- [x] 1.1 Add `migrations/0002_admin.sql` with `ALTER TABLE volunteers ADD COLUMN admin INTEGER NOT NULL DEFAULT 0`; give the positional `INSERT INTO volunteers VALUES (…)` in the `src/main.rs` tests (`setup`, `on_duty`) column lists; verify `nix develop --command cargo test` passes
- [x] 1.2 Add `Config.admin_group` from `ADMIN_GROUP` (default `UGO #Admins`) in `main` and in the test `setup`; add `ADMIN_GROUP=UGO #Admins` under `# optional` in `.env.example`; verify `cargo build`
- [x] 1.3 In `auth::callback`, compute `in_admin` from the same `groups` claim and write `admin` in the volunteer upsert, both on insert and in `ON CONFLICT DO UPDATE`; the volunteer-group rejection stays as it is; verify `cargo build`
- [x] 1.4 Add `auth::admin(s, jar)`: `401 login` without a known session, `403 admin` when `admin = 0`; add `admin` to the `/api/me` JSON; verify with a unit test that a non-admin gets `403 admin` and an admin gets their `sub`

## 2. Room endpoints admin-only

- [x] 2.1 Switch `room`, `rotate_code` and `qr` in `src/main.rs` from `auth::volunteer` to `auth::admin`; add a unit test where a non-admin `rotate_code` returns `403 admin` and an attendee check-in with the old code still succeeds, then an admin `rotate_code` makes the old code fail with `bad_code`; verify `cargo test` passes

## 3. Profilo QR section

- [x] 3.1 In `Volunteer` (`web/src/pages.jsx`), fetch `/api/room` only when `me.admin`; wrap the QR section in a closed `<details>` with `<summary>{t.vol.room}</summary>`, keeping the image, download and regenerate unchanged inside; add `loading="lazy"` to the QR `<img>`; verify `nix develop --command npm --prefix web run build` succeeds
- [x] 3.2 Check the section's look in light and dark mode and adjust `web/src/style.css` only if the summary needs it (`/impeccable polish` for the section); verify manually: an admin sees the section collapsed and can expand it, a non-admin sees no section

## 4. Docs

- [x] 4.1 Add the admin group (`UGO #Admins`, `ADMIN_GROUP`) to the `SPEC.md` Auth section, saying that admins must also be volunteers and that only they manage the room QR; verify the section reads correctly

## Workflow follow-up

- Before deploy: create `UGO #Admins` in Authentik and confirm it appears in the `groups` claim.
- After deploy: admins sign out and back in once.
- Archive the change with `/openspec-archive-change`.
