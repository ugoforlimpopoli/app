# Spec Delta

## Purpose

Defines when the UGO room counts as open and how volunteers and attendees check in and out, which drives the public status and the open/closed pushes.

## ADDED Requirements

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
