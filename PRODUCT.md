# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Attendees (primary):** students, phone in hand, deciding whether to go to the UGO study room now. They check whether it is open, scan the room QR to check in/out, and get push notifications when it opens or closes. No account.
- **Volunteers (secondary):** members of the UGO volunteer group who run the room. They log in (Authentik OIDC), publish their shifts, check in to open the room and out to close it. Admins (volunteers also in the UGO admin group) print and regenerate the room QR.

## Product Purpose
Tell students at a glance whether the volunteer-run study room is open, how full it is and until when, and let volunteers coordinate shifts without a separate tool. Success: students never walk to a closed room, and volunteers keep the calendar current.

## Positioning
The room's opening status comes from volunteers who have actually checked in, not from a published timetable: open means a volunteer is there now.

## Operating Context
- Installed as a PWA on phones (Android Chrome install prompt; iOS Safari "Add to Home Screen", needed for push on iOS 16.4+).
- A printed QR code in the room links to `/checkin?k=…`; attendees scan it on arrival and departure.
- Live status updates via Server-Sent Events; Web Push for opened/closed and the 20:00 "no volunteer tomorrow" reminder to volunteers.
- Everyone is checked out at midnight. Timezone Europe/Rome.

## Capabilities and Constraints
- Public status line, e.g. "Open since 14:10 · 12 present · volunteers: Anna, Luca · until 19:00" / "Closed · next shift …".
- Free-form shifts in 15-minute steps, overlaps allowed, no recurrence; volunteers edit only their own.
- Attendee presence is an anonymous counter (device ID + room code); no attendee names anywhere.
- Volunteer display name is editable and is the only volunteer name shown publicly.
- Italian UI only; all strings live in `web/src/strings.js`.
- Out of scope (v1): recurring shifts, multiple rooms, attendee accounts, email, other languages.

## Brand Commitments
- Name: **Aula UGO** (UGO = Unione Giovani Organizzati). The logo (`web/public/ugo-logo.png`, from aulaugo.frampula.com) is red and black on white; brand colours come from it, not from the blue currently in the code.
- Voice: informal and friendly, addressing the user as *tu*; a volunteer association, not an institution.

## Evidence on Hand
- Logo and app icons in `web/public/`. No photography, testimonials or usage figures; do not invent them.

## Product Principles
- The answer to "is it open?" comes first, on every visit.
- Truthful status over a scheduled one: show only what volunteers have confirmed.
- Zero friction for attendees: no account, one scan.
- Privacy by default: attendees stay anonymous.
- Volunteers are unpaid; every action they take should be quick.

## Accessibility & Inclusion
WCAG 2.2 AA. Used one-handed on phones, often outdoors or on the move.
