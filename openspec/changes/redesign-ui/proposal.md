## Why

The PWA works but reads as a stack of identical grey cards: the one answer students come for (is the room open, until when) is a small pill, and the browser landing page is mostly install instructions. The volunteer-only "Volontari" tab also blocks the planned attendee accounts. The approved mockup (https://claude.ai/artifact/CQt7AGcga9oWM8XRUMVD3m) replaces the visual world and the navigation.

## What Changes

- New visual world: an ink "status board" with a stamped APERTA/CHIUSA and the closing (or next opening) time in large condensed numerals, on a light paper page; UGO red for brand and shifts, green/red only for room state; Archivo as display face, system UI for text.
- Status screen gains a strip of today's shifts with a "now" marker.
- Calendar restyled as a week strip plus the selected day's shifts, gaps shown as "Chiusa".
- **BREAKING (URL):** tabs become Stato / Calendario / Profilo. `/volontari` is replaced by `/profilo`; the old path redirects.
- Profilo is shown to everyone: guests get notification settings and an "Accedi" button; signed-in volunteers additionally get check-in/out, display name, room QR and the shift reminder. Notification settings move here from the status screen.
- Browser landing page redesigned: ink header with the UGO logo, a three-line pitch, one install action; arriving from the room QR shows live status and the check-in result before the install steps.
- Comune di Forlimpopoli crest at the foot of Profilo and of the landing page, never next to the room status.

## Capabilities

### New Capabilities
- `app-navigation`: tabs, routes, and where shared branding (UGO logo, Comune crest) appears.
- `status-screen`: what the Stato tab shows for open/closed rooms, today's shifts and the attendee check-in action.
- `profile`: the Profilo tab for guests and signed-in volunteers.
- `landing-page`: the browser page shown before the app is installed, including the QR arrival state.

### Modified Capabilities

## Impact

- Frontend only: `web/src/main.jsx`, `web/src/pages.jsx`, `web/src/style.css`, `web/src/strings.js`, `web/index.html` (font link), new asset `web/public/comune-forlimpopoli.webp`.
- No API, database or push changes; today's strip uses the existing `/api/shifts`.
- `DESIGN.md` rewritten to the new world after the build.
