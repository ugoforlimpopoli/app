# status-screen Specification

## Purpose

Defines what the Stato tab shows so a student can tell at a glance whether the room is open, until when, and what happens later today.

## Requirements

### Requirement: Status board leads the screen
The Stato tab SHALL open with a status board, headed by the UGO logo and the room name, showing the room state as the word "APERTA" or "CHIUSA" (each paired with its state colour) followed by the most useful time in large numerals. The board SHALL update live as status events arrive.

#### Scenario: First thing on Stato
- **WHEN** a student opens Stato
- **THEN** below the logo and room name the board shows "APERTA" or "CHIUSA" and a time, before any other content

### Requirement: Time and people on the board
When the room is open, the board SHALL show the closing time if known ("chiude alle HH:MM"), otherwise the opening time ("aperta dalle HH:MM"), plus the number present and the volunteers' names. When it is closed, the board SHALL show the next shift start ("apre <giorno> alle HH:MM") or "Nessun turno in programma".

#### Scenario: Open with an end time
- **WHEN** the room is open since 14:30 with a volunteer staying until 19:00 and 14 people present
- **THEN** the board shows "APERTA", "chiude alle" 19:00, 14 presenti and the volunteer's name

#### Scenario: Closed with a next shift
- **WHEN** the room is closed and the next shift starts Monday at 9:00
- **THEN** the board shows "CHIUSA" and "apre lunedì alle 9:00"

### Requirement: The awning shows the room state
While the room is open, the status board SHALL sit on the full striped awning. While it is closed, the awning SHALL be shown rolled up to a thin bar and the board SHALL sit on the plain page.

#### Scenario: The room closes while Stato is open
- **WHEN** the last volunteer checks out while a student is looking at Stato
- **THEN** the awning changes to its rolled-up bar and the board shows "CHIUSA" with the next opening, without a reload

### Requirement: Today's shifts strip
Below the board, the Stato tab SHALL show today's shifts on a horizontal time strip with a marker at the current time, each shift labelled with its start and end. Overlapping shifts SHALL be drawn on separate rows so neither hides the other. With no shifts today it SHALL say so in words.

#### Scenario: Two shifts today
- **WHEN** today has shifts 9:00–12:00 and 14:30–19:00 and it is 16:00
- **THEN** both shifts appear on the strip and the "now" marker sits inside the second

#### Scenario: Overlapping shifts
- **WHEN** today has shifts 14:00–17:00 and 16:00–19:00
- **THEN** they appear on two rows and both labels are fully readable

### Requirement: Attendee check-in action stays on Stato
The attendee check-in/check-out controls and their messages SHALL remain on the Stato tab, below the strip, with unchanged behaviour. Notification settings SHALL no longer appear on Stato. While the room is closed, Stato SHALL show the existing closed hint and an "Avvisami quando apre" link that opens Profilo at the notification settings, instead of disabled check-in buttons.

#### Scenario: Scan to enter
- **WHEN** an attendee who is not checked in opens Stato in the installed app while the room is open
- **THEN** a primary "Scansiona QR" action is shown below the strip

#### Scenario: Ask to be told when it opens
- **WHEN** an attendee opens Stato while the room is closed and taps "Avvisami quando apre"
- **THEN** Profilo opens at the notification settings, where "Quando l'aula apre" can be switched on
