# Proposal

## Why

A checked-in volunteer stays checked in until they tap "Chiudo / me ne vado" or the midnight reset runs. Volunteers who forget to check out leave the room showing "Aperta" for hours after they have gone home. Every volunteer check-in already has an end time, because check-in needs a current shift or asks "until when?". The app can use that end time to close the room on its own.

## What Changes

- **Shift-end reminder.** Five minutes before a checked-in volunteer's shift ends, the volunteer's own devices get a push: "Il tuo turno finisce alle 19:00", asking whether they are leaving then or staying longer. Tapping it opens Profilo.
- **Change the end time while checked in.** Profilo shows a checked-in volunteer their end time and lets them stay longer (or leave earlier) by picking a new time. This updates their current shift. "Chiudo / me ne vado" still checks them out now.
- **Automatic check-out at shift end.** When a checked-in volunteer's shift ends and they have no other shift covering now or starting within 15 minutes, they are checked out. If no other volunteer is checked in, the room closes as on a manual check-out: attendees are checked out and the "closed" push is sent. If another volunteer is still checked in, the room stays open.
- **Consistent "chiude alle".** The status board's closing time follows the same rule as the automatic check-out: a shift starting within 15 minutes still counts as current, so it matches when the room will really close.
- **BREAKING (behaviour):** after deploy, any volunteer still checked in past their shift end is checked out on the first scheduler tick, and the room closes if nobody else is in. That is the fix, but anyone watching the board will see it.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `presence`: adds the shift-end reminder, the end-time change while checked in, and the automatic check-out at shift end. The capability is introduced by the unarchived `retroactive-shift-checkin` change; this delta only ADDs requirements, so the two can be archived in either order.

## Impact

- `src/main.rs`: a shift-end step in `scheduler` (reminder plus automatic check-out, with the room close reusing `close_room`); `volunteer_checkin` accepts `until` while a shift is current and moves that shift's end; `status` gains `volunteer_until` and computes `until` with the check-in rule; new tests.
- `src/push.rs`: a send to one volunteer's subscriptions (`push_subs.sub`).
- `web/public/sw.js`: tapping the new notification opens `/profilo`.
- `web/src/pages.jsx`, `web/src/strings.js`: end time plus a "stay until" picker in the volunteer check-in section.
- `web/src/main.jsx`: an existing push subscription is re-saved once the volunteer is signed in, so it carries their identity and receives the reminder.
- `SPEC.md`: the Notifications section mentions the shift-end reminder.
- No migration. API changes are additive: a new status field, and `until` is now honoured on check-in while a shift is current.
