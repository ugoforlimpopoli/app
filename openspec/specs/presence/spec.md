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
The room code SHALL be generated once, when the app first starts, and SHALL stay fixed until an admin regenerates it. Only admins SHALL be able to read the check-in URL `/checkin?k=<code>`, download its print-ready QR image (PNG/SVG), or regenerate the code. The same requests from a volunteer who is not an admin SHALL be rejected with `admin` and change nothing. Requests with no sign-in SHALL be rejected with `login`.

#### Scenario: Code regenerated
- **WHEN** an admin regenerates the room code
- **THEN** check-ins with the old code are rejected with `bad_code`

#### Scenario: Volunteer tries to regenerate
- **WHEN** a signed-in volunteer who is not an admin asks to regenerate the room code
- **THEN** the request is rejected with `admin` and check-ins with the current code still succeed

#### Scenario: Volunteer asks for the QR
- **WHEN** a signed-in volunteer who is not an admin requests the check-in URL or the QR image
- **THEN** the request is rejected with `admin` and no code is revealed

#### Scenario: Code survives restarts
- **WHEN** the app restarts
- **THEN** the room code is unchanged

### Requirement: Public status line
The public status SHALL read "Open since 14:10 · 12 present · volunteers: Anna, Luca · until 19:00" when open, and "Closed · next shift …" when closed.

#### Scenario: Closed with a shift ahead
- **WHEN** the room is closed and a shift is scheduled later
- **THEN** the status shows the next shift

### Requirement: Volunteer end time
A checked-in volunteer's end time SHALL be the latest end among their shifts that have not ended and start within the next 15 minutes. The status board's closing time SHALL be the latest end time among checked-in volunteers. A volunteer with no such shift SHALL have no end time.

#### Scenario: Back-to-back shifts
- **WHEN** a checked-in volunteer has shifts 14:00–16:00 and 16:00–19:00 and it is 15:55
- **THEN** their end time is 19:00

#### Scenario: Arrived early
- **WHEN** a volunteer checks in at 15:50 for a shift 16:00–19:00
- **THEN** the status shows the room closing at 19:00

### Requirement: Shift-end reminder
Five minutes before a checked-in volunteer's end time, the system SHALL send a push to every device that volunteer subscribed while signed in, whatever that device's notification toggles. It SHALL state the end time and ask whether they are leaving then or staying. It SHALL be sent once per end time. Tapping it SHALL open Profilo.

#### Scenario: Reminder before the end
- **WHEN** a checked-in volunteer's end time is 19:00 and it is 18:55
- **THEN** their devices receive "Il tuo turno finisce alle 19:00" once, and tapping it opens Profilo

#### Scenario: End time moved after the reminder
- **WHEN** a volunteer reminded for 19:00 moves their end time to 20:00
- **THEN** they are reminded again at 19:55

#### Scenario: Volunteer without push
- **WHEN** a checked-in volunteer has no push subscription
- **THEN** no reminder is sent and the automatic check-out still happens

### Requirement: Change the end time while checked in
A checked-in volunteer SHALL see their end time on Profilo and SHALL be able to pick a new one, later or earlier, on a 15-minute step after now. The current shift's end SHALL move to that time. Checking out SHALL remain available and SHALL behave as before.

#### Scenario: Staying longer
- **WHEN** a checked-in volunteer whose end time is 19:00 picks 20:30
- **THEN** their shift ends at 20:30, the status shows the room closing at 20:30, and they are not checked out at 19:00

#### Scenario: Invalid end time
- **WHEN** a checked-in volunteer picks a time that is not after now or not on a 15-minute step
- **THEN** the request is rejected with `bad_until` and the shift is unchanged

### Requirement: Automatic check-out at shift end
A checked-in volunteer with no end time SHALL be checked out within one minute. This SHALL act as a manual check-out: if no other volunteer is checked in, the room SHALL close, all attendees SHALL be checked out and the "closed" push SHALL be sent.

#### Scenario: Last volunteer's shift ends
- **WHEN** the only checked-in volunteer's end time of 19:00 passes and they have done nothing
- **THEN** shortly after 19:00 they are checked out, the room is closed, attendees are checked out and the "closed" push is sent

#### Scenario: Another volunteer is still in
- **WHEN** one of two checked-in volunteers reaches their end time
- **THEN** that volunteer is checked out and the room stays open with the other volunteer

#### Scenario: Next shift starts soon
- **WHEN** a checked-in volunteer's shift ends at 16:00 and their next shift starts at 16:15
- **THEN** they stay checked in
