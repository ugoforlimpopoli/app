# Tasks

## 1. Backend

- [x] 1.1 Extract `check_in(s, sub, since)` from `volunteer_checkin` (`src/main.rs`): presence `INSERT OR IGNORE` plus the "opened" push when the room was closed; `volunteer_checkin` uses it with `since = now`
- [x] 1.2 In `create_shift` and `update_shift`, when `start <= now` (and the update matched a row), take `s.lock` and call `check_in` with `since = start` before the SSE notify

## 2. Tests and docs

- [x] 2.1 Test: with the room closed, `create_shift` for a shift starting one slot ago opens the room with `since == start`; a future shift leaves it closed
- [x] 2.2 Replace the "Presence / opening status" section of `SPEC.md` with a pointer to `openspec/specs/presence/`
- [x] 2.3 `cargo test` in the dev shell
