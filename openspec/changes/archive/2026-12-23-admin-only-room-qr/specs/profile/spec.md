## MODIFIED Requirements

### Requirement: Volunteer profile
For a signed-in volunteer, Profilo SHALL show, in order: their name with a "Volontario/a" badge; the volunteer check-in/check-out control (including the "until when" prompt); a "Strumenti volontari" group with display-name editing, the room QR section (admins only, see "Room QR section"), and the notification settings including the shift reminder; then "Esci". All behaviour SHALL match the current Volontari page.

#### Scenario: Volunteer opens the room
- **WHEN** a signed-in volunteer not in the room taps the check-in control on Profilo
- **THEN** the check-in flow runs exactly as on the former Volontari page

#### Scenario: Volunteer who is not an admin
- **WHEN** a signed-in volunteer who is not an admin opens Profilo
- **THEN** no room QR section is shown

## ADDED Requirements

### Requirement: Room QR section
For an admin, Profilo SHALL show a "QR code aula" section inside "Strumenti volontari" that is collapsed every time Profilo opens, showing only its title. Opening it SHALL show the QR, the PNG download and regenerate-with-confirmation, behaving as before.

#### Scenario: Admin opens Profilo
- **WHEN** an admin opens Profilo
- **THEN** the "QR code aula" section shows only its title, with the QR and its buttons hidden

#### Scenario: Admin expands the section
- **WHEN** an admin taps the "QR code aula" title
- **THEN** the QR, "Scarica QR (PNG) per la stampa" and "Genera nuovo codice" appear

### Requirement: Admin role
A volunteer SHALL be an admin if their account was in the admin group (default `UGO #Admins`) at their last sign-in. Admins SHALL still need the volunteer group to sign in. Group changes SHALL take effect at the next sign-in.

#### Scenario: Admin signs in
- **WHEN** a user in both `UGO #Volunteers` and `UGO #Admins` signs in
- **THEN** they get the volunteer profile and the admin tools

#### Scenario: Admin-only account
- **WHEN** a user in `UGO #Admins` but not in `UGO #Volunteers` completes login
- **THEN** they see the existing "not a volunteer" error and are not signed in

#### Scenario: Removed from the admin group
- **WHEN** an admin is removed from `UGO #Admins` and then signs in again
- **THEN** they are no longer an admin
