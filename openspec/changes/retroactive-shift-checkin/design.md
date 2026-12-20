# Design

## Context

`volunteer_checkin` inserts `presence (id = 'v:<sub>', sub, since)` under `s.lock` and sends the "opened" push when `is_open` was false beforehand. `create_shift` and `update_shift` only write `shifts` and notify SSE.

## Goals / Non-Goals

**Goals:** a shift saved to cover the current time opens the room exactly as a check-in would.

**Non-Goals:** UI prompts, retroactive check-in of other volunteers, changing checkout or midnight-reset behaviour.

## Decisions

- **Shared helper.** Extract `check_in(s, sub, since)` from `volunteer_checkin`: it reads `was_open`, runs `INSERT OR IGNORE` into presence and sends the push if the room was closed. The caller holds `s.lock`. `volunteer_checkin` calls it with `since = now`. The shift handlers call it with `since = start` when `start <= now < end`. `INSERT OR IGNORE` covers "already checked in" without extra code.
- **Since = shift start.** Status then shows "Aperta dalle <shift start>", which is when the room really opened. `check_shift` already requires `end > now`, so only the `start <= now` test is new.
- **Lock.** The shift handlers take `s.lock` only on the check-in branch, matching how presence changes are serialised today.

## Risks / Trade-offs

- A volunteer who checked out early and then edits that same shift so it covers now again is checked back in. That is accepted: saving a shift that covers now means "I am here".
- Creating a shift that covers now only to log hours, while not in the room, opens the room. The volunteer can check out to fix it. This was accepted when choosing auto check-in over a confirmation prompt.
