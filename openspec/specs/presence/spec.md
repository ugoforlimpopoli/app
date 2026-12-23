# presence Specification

## Purpose

Defines when the UGO room counts as open and how volunteers and attendees check in and out, which drives the public status and the open/closed pushes.

## Requirements

### Requirement: Room open status
The room SHALL be open if and only if at least one logged-in volunteer is checked in.

#### Scenario: Volunteer checked in
- **WHEN** a volunteer is checked in
- **THEN** the status reports the room open, "since" the earliest volunteer check-in time

#### Scenario: Last volunteer leaves
- **WHEN** the last checked-in volunteer checks out
- **THEN** the room is closed, all attendees are checked out and the "closed" push is sent

### Requirement: Volunteer check-in
Volunteer check-in SHALL require login. If the volunteer has no current shift, they SHALL be asked "until when?" and a shift from now to that time SHALL be created. Checking out before the shift ends SHALL set the shift end to now (rounded up to the next 15-minute slot).

#### Scenario: Check-in without a shift
- **WHEN** a volunteer with no current shift checks in without giving an end time
- **THEN** the request is rejected with `need_until`

### Requirement: Retroactive shift checks the volunteer in
When a volunteer creates or updates one of their own shifts so that it covers the current time (start ≤ now < end), the system SHALL check them in, as a check-in would. The check-in time SHALL be the shift start. If the room was closed, the "opened" push SHALL be sent. A volunteer who is already checked in SHALL stay checked in with their original check-in time.

#### Scenario: Forgotten check-in registered afterwards
- **WHEN** the room is closed and a volunteer creates a shift starting 30 minutes ago and ending in two hours
- **THEN** the status reports the room open since the shift start, and the "opened" push is sent

#### Scenario: Future shift
- **WHEN** a volunteer creates a shift that starts later today
- **THEN** they are not checked in and the room status is unchanged

#### Scenario: Already checked in
- **WHEN** a checked-in volunteer edits their current shift to end later
- **THEN** their check-in time is unchanged and no "opened" push is sent

### Requirement: Attendee check-in
Attendees SHALL check in and out with a device ID and a valid room code, only while the room is open. Only a count SHALL be shown, never names. Everyone SHALL be checked out at 00:00.

#### Scenario: Room closed
- **WHEN** an attendee checks in with a valid code while the room is closed
- **THEN** the request is rejected with `closed`

### Requirement: Room code
The room code SHALL be fixed until any volunteer regenerates it. The app SHALL produce a downloadable, print-ready QR image (PNG/SVG) of the check-in URL `/checkin?k=<code>`.

#### Scenario: Code regenerated
- **WHEN** a volunteer regenerates the room code
- **THEN** check-ins with the old code are rejected with `bad_code`

### Requirement: Public status line
The public status SHALL read "Open since 14:10 · 12 present · volunteers: Anna, Luca · until 19:00" when open, and "Closed · next shift …" when closed.

#### Scenario: Closed with a shift ahead
- **WHEN** the room is closed and a shift is scheduled later
- **THEN** the status shows the next shift
