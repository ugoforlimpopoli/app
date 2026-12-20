# Proposal

## Why

The room shows as open only while a volunteer is checked in (`presence`). A volunteer who opens the room but forgets to tap "Sono qui" may later add their shift in the calendar instead, with a start time in the past that covers now. The shift is saved, but the room still shows as closed and no "opened" push goes out, even though the room really is open.

## What Changes

- Creating or updating your own shift so that it covers the current time (`start <= now < end`) checks you in automatically, as if you had tapped check-in.
- The "open since" time of that check-in is the shift start, not the moment of saving.
- If the room was closed, the "opened" push is sent. Live status (SSE) updates as for a normal check-in.
- A volunteer who is already checked in is not changed.
- Server-side only. There is no UI change.

## Capabilities

### New Capabilities
- `presence`: room open/closed status and volunteer/attendee check-in. Ported from the "Presence / opening status" section of `SPEC.md`, with the new retroactive rule.

### Modified Capabilities
<!-- none -->

## Impact

- `src/main.rs`: `create_shift`, `update_shift` (and a helper shared with `volunteer_checkin`), plus one test.
- `SPEC.md`: the presence section points to `openspec/specs/presence/`.
- No migration and no API shape change.
