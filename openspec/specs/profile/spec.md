# profile Specification

## Purpose

Defines the Profilo tab, shared by guests and signed-in users, so account features can grow to attendees without new navigation.

## Requirements

### Requirement: Guest profile
For a user who is not signed in, Profilo SHALL show the notification settings (enable/disable plus the opened/closed toggles) and an "Accedi" button that starts the existing login, with a note that sign-in is currently for UGO volunteers.

#### Scenario: Guest manages notifications
- **WHEN** a guest opens Profilo
- **THEN** they can enable notifications and toggle "Quando l'aula apre" and "Quando l'aula chiude" without signing in

#### Scenario: Non-volunteer signs in
- **WHEN** a user whose account is not in the volunteer group completes login
- **THEN** they return to the app and see the existing "not a volunteer" error

### Requirement: Volunteer profile
For a signed-in volunteer, Profilo SHALL show, in order: their name with a "Volontario/a" badge; the volunteer check-in/check-out control (including the "until when" prompt); a "Strumenti volontari" group with display-name editing, the room QR section (admins only, see "Room QR section"), and the notification settings including the shift reminder; then "Esci". All behaviour SHALL match the current Volontari page.

#### Scenario: Volunteer opens the room
- **WHEN** a signed-in volunteer not in the room taps the check-in control on Profilo
- **THEN** the check-in flow runs exactly as on the former Volontari page

#### Scenario: Volunteer who is not an admin
- **WHEN** a signed-in volunteer who is not an admin opens Profilo
- **THEN** no room QR section is shown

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

### Requirement: Checked-in volunteer's end time
While a volunteer is checked in with an end time, Profilo SHALL show that time in large numerals with the time left until it, refreshed at least once a minute, and SHALL keep the check-out button a full section apart from the stay-longer controls.

#### Scenario: Time left on the shift
- **WHEN** a volunteer checked in until 19:00 opens Profilo at 16:20
- **THEN** Profilo shows 19:00 in large numerals and "tra 2 h 40'"

### Requirement: Appearance setting
Profilo SHALL offer an "Aspetto" choice of Sistema, Chiaro or Scuro to every user. Sistema follows the device setting; Chiaro and Scuro override it. The choice SHALL persist on the device and apply before the first paint on the next launch. Dark mode SHALL use neutral greys, not brand-tinted ones.

#### Scenario: Force dark on a light phone
- **WHEN** a user on a phone set to light mode picks "Scuro" and later reopens the app
- **THEN** the app opens in dark mode
