# Tasks

Before editing each symbol, run `nix develop --command gitnexus impact <symbol> --direction upstream --repo .`, and re-index first: the index is 2 commits behind. Known so far: `status` is HIGH (4 direct callers: `get_status`, `events` and both tests); the change is additive. `Push.send` is UNKNOWN; text search shows its callers in `check_in`, `close_room` and `scheduler`.

## 1. End time and end-time change (backend)

- [x] 1.1 In `status()` (`src/main.rs`), select `p.sub` and compute each volunteer's end time with the check-in predicate (`start <= t + SLOT AND end > t`). Derive `until` from it and add `volunteer_until` for the requesting `sub`. Verify: `cargo test` passes, and a new assertion that a volunteer checked in for a shift starting in 10' gets `until` = that shift's end.
- [x] 1.2 In `volunteer_checkin`, when a shift is current and `until` is given, move the end of the current shift (the one with the latest end) to `until`, after validating `until > max(now, start)`, the 15-minute step and `MAX_SHIFT` (`bad_until`). Verify with a test: check in, re-post with a later `until`, and `status.volunteer_until` equals it; an `until` not on a slot returns `bad_until` and the shift is unchanged.

## 2. Reminder and automatic check-out (backend)

- [x] 2.1 Add `Push::send_to(sub, title, body)` in `src/push.rs` (tag `ending`, `WHERE sub = ?`, ignoring toggles). Move the subscription loop and dead-endpoint cleanup into a private helper shared with `send`. Verify: `cargo build` succeeds and the existing tests pass.
- [x] 2.2 Add `end_shifts(s, t, &mut reminded)` in `src/main.rs` and call it from `scheduler` on every tick under `s.lock`. It reminds once per end time when `E - t <= 300`, using the push copy in design.md with HH:MM in Europe/Rome. It deletes presence for volunteers with no end time, then calls `close_room` if `!is_open`, and sends `s.changed` when anyone was removed. Verify with tests that call `end_shifts` with explicit `t`:
  - at E−200 the room stays open and `reminded` holds E, and a second call does not change it;
  - at E the volunteer is out, the room is closed and attendees are out;
  - with two volunteers, only the one whose shift ended leaves and the room stays open;
  - a next shift starting 15' after E keeps the volunteer in.
- [x] 2.3 `nix develop --command cargo test` and `cargo clippy` both pass.

## 3. App (web)

- [x] 3.1 `web/public/sw.js`: tapping a notification tagged `ending` opens `/profilo`. Verify by reading the tag-to-URL mapping and by tapping a real `ending` push on a device in 4.1.
- [x] 3.2 `web/src/pages.jsx` and `web/src/strings.js`: while checked in, the volunteer section shows "In aula fino alle HH:MM" (`status.volunteer_until`), a "Resto fino alle" select of `untilOptions` preselected to that time, with a confirm button that posts `/api/volunteer/checkin { until }`, and the existing "Chiudo / me ne vado". All new text goes in `strings.js`. Verify: `nix develop --command npm --prefix web run build` succeeds. The server side is covered by the `staying_longer_moves_shift_end` test. The in-app check needs the installed PWA plus a volunteer login, so it is part of 4.1.
- [x] 3.3 `web/src/main.jsx` `Notifications`: when `me` is set and a subscription exists, re-POST it once with the stored prefs. Verify: the build succeeds; the device check is part of 4.1.
- [x] 3.4 Run `/impeccable critique` on the changed volunteer section, apply any material fix, and verify that the build still succeeds.
- [x] 3.5 Critique F5, faster staying: add `.small` "+30'" / "+1h" buttons that call `checkin(end + 1800 | 3600)`, shown only if that time is among `untilOptions`. Verify: the build succeeds; the device check is in 4.1.
- [x] 3.6 Critique F3 + F4, safer checkout: put the select and "Cambia orario" on one `.row`, with checkout set apart by the section gap. Label checkout "Chiudo l'aula" when the volunteer is the last one (`status.volunteers.length <= 1`), "Me ne vado" otherwise. Verify: the build succeeds.
- [x] 3.7 Critique F7, F8, F9, F10, F17, F18, feedback and access: a busy state disables the section's buttons; `role="status"` on the "in aula" line and `role="alert"` on errors; a `bad_until` message; a "Turno finito: sei uscito/a. Grazie!" line after any check-out. Verify: the build succeeds.

## 4. Docs and integration

- [ ] 4.1 End to end on a real device with push enabled (installed PWA, volunteer login):
  - if notifications were enabled before logging in, opening Profilo after login sets `push_subs.sub` for that endpoint (3.3);
  - check in until the next slot, receive the reminder 5' before, tap it and land on Profilo (3.1);
  - pick a later time and the board's "chiude alle" moves (3.2); pick the original time back;
  - the screen shows the hint, the +30'/+1h buttons (one tap moves the end), the select and "Cambia orario" on one row, and checkout set apart. The checkout says "Chiudo l'aula" when you're alone and "Me ne vado" with a second volunteer in (3.5, 3.6). Check it at phone width in light and dark mode;
  - do nothing, and the room shows "Chiusa" within a minute of the end time; Profilo shows "Turno finito: sei uscito/a. Grazie!" (3.7).
- [x] 4.2 `SPEC.md` Notifications section: add "Volunteer devices: shift-ending prompt 5' before the end of their shift (see `openspec/specs/presence/`)". Verify that `nix develop --command openspec validate close-room-at-shift-end --strict` passes.
- [x] 4.3 Before committing, run `nix develop --command gitnexus detect-changes --scope all --repo .`; the result must not report `partial` or `truncated`.

## Workflow follow-up

- Archive `retroactive-shift-checkin` (it creates the `presence` spec) before or together with this change.
- Archive this change after review: `/openspec-archive-change`.
