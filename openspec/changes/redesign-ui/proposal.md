## Why

The PWA works but reads as a stack of identical grey cards: the one answer students come for (is the room open, until when) is a small pill, and the browser landing page is mostly install instructions. The volunteer-only "Volontari" tab also blocks the planned attendee accounts. The first approved mockup (https://claude.ai/artifact/CQt7AGcga9oWM8XRUMVD3m) set the navigation and an ink "Notice Board" look, built in c12f782; that look read as cold and harsh. On 2026-12-22 the Beach club direction replaced it (comps: https://claude.ai/artifact/F9s7xapyUWkj84D2aCh6yV, row 1); the navigation stays.

## What Changes

- New visual world, the Beach club: Stato opens under a UGO red and white striped awning with a scalloped valance, down while a volunteer is in and rolled up to a thin bar when the room is closed. A white name board carries APERTA/CHIUSA and the closing (or next opening) time in large numerals. White page with warm neutrals; UGO red for brand, shifts and primary actions; green/red only for room state; Bricolage Grotesque as display face (replacing Archivo), system UI for text.
- Status screen gains a strip of today's shifts with a "now" marker, overlapping shifts on separate rows. When the room is closed, an "Avvisami quando apre" link to the notification settings replaces the disabled check-in buttons.
- Calendar restyled as a week strip plus the selected day's shifts, gaps shown as "Chiusa".
- **BREAKING (URL):** tabs become Stato / Calendario / Profilo. `/volontari` is replaced by `/profilo`; the old path redirects.
- Profilo is shown to everyone: guests get notification settings and an "Accedi" button; signed-in volunteers additionally get check-in/out (with their end time shown large and the time left), display name, room QR and the shift reminder. Notification settings move here from the status screen.
- Browser landing page redesigned: striped awning header with the UGO logo, a three-line pitch, one install action; arriving from the room QR shows live status and the check-in result before the install steps.
- Comune di Forlimpopoli crest at the foot of Profilo and of the landing page, never next to the room status.

## Capabilities

### New Capabilities
- `app-navigation`: tabs, routes, and where shared branding (UGO logo, Comune crest) appears.
- `status-screen`: what the Stato tab shows for open/closed rooms, today's shifts and the attendee check-in action.
- `profile`: the Profilo tab for guests and signed-in volunteers.
- `landing-page`: the browser page shown before the app is installed, including the QR arrival state.

### Modified Capabilities

## Impact

- Frontend only: `web/src/main.jsx`, `web/src/pages.jsx`, `web/src/style.css`, `web/src/strings.js`, `web/public/fonts/` (Bricolage Grotesque replaces Archivo), new asset `web/public/comune-forlimpopoli.webp`.
- No API, database or push changes; today's strip uses the existing `/api/shifts`.
- `DESIGN.md` and `.impeccable/design.json` rewritten to the Beach club world after the build.
