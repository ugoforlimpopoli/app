# Design

## Context

- `presence` holds `v:<sub>` rows for checked-in volunteers. Rows are removed only by `volunteer_checkout` or by the midnight branch of `scheduler`. Shift ends are never looked at, so the room stays "Aperta" after the shift is over.
- `volunteer_checkin` treats a shift as current when `start <= now + SLOT AND end > now + SLOT`, so a volunteer may arrive 15' early, and a shift ending within 15' does not count. Without a current shift it asks for `until` (`need_until`). When a shift is current it ignores `until`.
- `status()` computes `until` from shifts with `start <= now` only.
- `scheduler` is a 30-second loop with in-memory "already done today" markers.
- `Push::send(kind, …)` broadcasts to every subscription whose toggle for `kind` is on. Subscriptions made while signed in carry `push_subs.sub`. A subscription made before signing in has no `sub` until the device posts to `/api/push` again.
- `sw.js` routes notification taps by `tag`.

## Goals / Non-Goals

**Goals:** one rule for "the volunteer is on duty until E", used by the reminder, the automatic check-out, the status board and the new end-time control.

**Non-Goals:**
- Notification action buttons. Tapping the notification opens the app; iOS web push has no actions anyway.
- A per-device toggle for the reminder.
- A push telling the volunteer that they were checked out automatically. Profilo shows a line instead (see UI).
- Changing the midnight reset, the attendee flow or how shifts are edited in the calendar.

## Decisions

- **End time E(sub, t) = `MAX(end)` over the volunteer's shifts with `start <= t + SLOT AND end > t`**: check-in's start bound, but a shift counts until it really ends. It covers back-to-back shifts and early arrival without merging shift chains. `status()` gets `p.sub` in its volunteer query and uses this subquery for each row. That gives `until`, the maximum over everyone checked in, and `volunteer_until`, the requesting volunteer's own E. Both come from one query. *Alternative:* keep `until` on `start <= t`. The board would then show "aperta dalle" for an early arrival while the room closes at E, which is the inconsistency this change removes.
- **Scheduler step `end_shifts(s, t, &mut reminded)`**, run on every tick under `s.lock`, before the midnight branch. For each checked-in volunteer it computes E:
  - no E: delete their presence row. After the loop, if anyone was removed and `!is_open`, call `close_room` (attendees out, "closed" push). Then send `s.changed`.
  - `E - t <= 300` and `reminded[sub] != E`: call `push.send_to(sub, …)` and set `reminded[sub] = E`.
  Taking `t` as a parameter makes it testable without waiting. `reminded` is a `HashMap<String, i64>` local to `scheduler`, like `last_reset`. Keying on E gives "once per end time" and a fresh reminder after an extension. *Alternative:* a `reminded_at` column on `shifts`. That means a migration, and with chained shifts it is unclear which row it belongs to.
- **No end-of-shift trimming on automatic check-out.** E is already in the past, so the "cut the shift at the next slot" logic in `volunteer_checkout` has nothing to do. The step deletes the presence row and reuses `is_open` and `close_room`, which keep their own behaviour. No shared `check_out` helper is extracted.
- **`Push::send_to(sub, title, body)`**: same fire-and-forget body as `send`, selecting `WHERE sub = ?`, tag `ending`. Toggles are ignored because this is an operational prompt for the person on duty, not a subscription choice. The shared loop over subscriptions (send, drop dead endpoints) moves into a private helper that both methods call, so dead-endpoint cleanup stays in one place. `send`'s signature does not change, so its callers (`check_in`, `close_room`, `scheduler`) are untouched.
- **Changing the end time reuses `POST /api/volunteer/checkin { until }`.** When `until` is given, look up the shift holding E (`end > t`, `ORDER BY "end" DESC LIMIT 1`). If there is one, set its `end = until`; otherwise create a shift from now, as before. Without `until`, check-in keeps its `end > t + SLOT` rule, so arriving in a shift's last 15' still asks "until when?". The `end > t` lookup matters because the reminder fires 5' before the end, when check-in's rule would no longer see the shift and would create a duplicate. Validate `until > max(now, shift.start)`, `until % SLOT == 0` and `until - start <= MAX_SHIFT`, otherwise `bad_until`. The rest of check-in runs as today (`check_in` is a no-op if already in). This matches "I'm here until X" in one endpoint, and the client needs no shift id. *Alternative:* `PUT /api/shifts/{id}`. That needs the id and start on the client, and the status does not carry them.
- **UI.** In `Volunteer` (`pages.jsx`), while `status.volunteer_here`, show "In aula fino alle HH:MM" from `status.volunteer_until`, a "Resto fino alle" select of `untilOptions`, preselected to the current end, with a confirm button that calls `checkin(ts)`, and the existing "Chiudo / me ne vado". The select and the strings reuse the existing `askUntil` markup. `sw.js` maps tag `ending` to `/profilo`.
  After the critique (`.impeccable/critique/`), the checked-in view also has the following:
  - The hint "Se non fai nulla, alle HH:MM risulterai uscito/a."
  - One-tap +30' and +1h buttons, shown only when that time is still a valid option today.
  - The select and its commit button on one row, set apart from checkout.
  - A checkout label from `status.volunteers.length`: "Chiudo l'aula" for the last volunteer, "Me ne vado" otherwise.
  - A busy state that disables the controls while a request runs.
  - `role="status"` / `role="alert"` on the result lines.
  - A specific `bad_until` message.
  - A "Turno finito: sei uscito/a. Grazie!" line when `volunteer_here` turns false, by hand or by the scheduler.
  - Nothing is rendered until the first status arrives.
- **Re-save the subscription after login.** In `Notifications` (`main.jsx`), when `me` is set and a subscription exists, POST it once with the stored prefs so `push_subs.sub` gets filled. It is idempotent: `COALESCE(?4, sub)`.
- **Push copy** (Italian, in Rust next to the other push texts): title "Il tuo turno finisce alle HH:MM", body "Te ne vai? Se resti, cambia l'orario. Se non fai nulla, alle HH:MM risulterai uscito/a." HH:MM is formatted in Europe/Rome.

## Risks / Trade-offs

- [Deleting or shortening your current shift while checked in checks you out on the next tick] → Accepted: with no shift you are not on duty. This matches the "saving a shift that covers now means I'm here" rule from `retroactive-shift-checkin`.
- [A gap of 15' or less between two shifts: the reminder fires for the first end, but the volunteer stays checked in because the next shift counts as current] → Accepted. It is a harmless extra prompt, and merging shift chains is not worth the code.
- [A restart within five minutes of an end time sends the reminder again] → Accepted. In-memory state, same as the existing midnight and 20:00 markers.
- [Volunteers who enabled push as guests and never reopen Profilo after logging in get no reminder] → The re-save covers anyone who opens Profilo. The room still closes on time either way.
- [Up to 30 s late, from the tick interval] → Within the spec's "within one minute".
- [A device that logged out keeps its `sub` and still gets the volunteer's reminders] → Already true of the 20:00 reminder. Out of scope.

## Migration Plan

No schema change. On the first tick after deploy, volunteers still checked in past their end time are checked out, and the room closes if nobody else is in. Rollback means redeploying the previous image. No data changes, apart from presence rows already removed.
