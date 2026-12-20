## Purpose

Defines what the Stato tab shows so a student can tell at a glance whether the room is open, until when, and what happens later today.

## ADDED Requirements

### Requirement: Status board leads the screen
The Stato tab SHALL open with a status board, headed by the UGO logo and the room name, showing the room state as the word "APERTA" or "CHIUSA" (each paired with its state colour), followed by the most useful time in large numerals: when open, the closing time if known ("chiude alle HH:MM"), otherwise the opening time ("aperta dalle HH:MM"); when closed, the next shift start ("apre <giorno> alle HH:MM") or "Nessun turno in programma". When open it SHALL also show the number present and the volunteers' names. The board SHALL update live as status events arrive.

#### Scenario: Open with an end time
- **WHEN** the room is open since 14:30 with a volunteer staying until 19:00 and 14 people present
- **THEN** the board shows "APERTA", "chiude alle" 19:00, 14 presenti and the volunteer's name

#### Scenario: Closed with a next shift
- **WHEN** the room is closed and the next shift starts Monday at 9:00
- **THEN** the board shows "CHIUSA" and "apre lunedì alle 9:00"

### Requirement: Today's shifts strip
Below the board, the Stato tab SHALL show today's shifts on a horizontal time strip with a marker at the current time, each shift labelled with its start and end. With no shifts today it SHALL say so in words.

#### Scenario: Two shifts today
- **WHEN** today has shifts 9:00–12:00 and 14:30–19:00 and it is 16:00
- **THEN** both shifts appear on the strip and the "now" marker sits inside the second

### Requirement: Attendee check-in action stays on Stato
The attendee check-in/check-out controls and their messages SHALL remain on the Stato tab, below the strip, with unchanged behaviour. Notification settings SHALL no longer appear on Stato.

#### Scenario: Scan to enter
- **WHEN** an attendee who is not checked in opens Stato in the installed app while the room is open
- **THEN** a primary "Scansiona QR" action is shown below the strip
