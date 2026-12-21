## Purpose

Defines the page shown in a normal browser tab, which persuades students to install the app and handles arrival from the room QR.

## ADDED Requirements

### Requirement: Calendar link on the landing page
The browser landing page SHALL show a "Vedi i turni" button that opens the shift calendar at `/calendario` in the same tab. It SHALL be styled as a secondary action, so the install action stays the most prominent one.

#### Scenario: Open the calendar from the landing page
- **WHEN** a visitor opens the site in a browser tab and taps "Vedi i turni"
- **THEN** the tab shows the shift calendar at `/calendario`, without asking the visitor to install the app

### Requirement: Shift calendar in a browser tab
Opening `/calendario` in a browser tab SHALL show the week calendar that the installed app shows on its Calendario tab, with a link back to the landing page and the crest at the foot. A visitor who is not signed in SHALL see the shifts read-only, with no controls to add or change shifts.

#### Scenario: Visitor browses the week
- **WHEN** a visitor who is not signed in opens `/calendario` in a browser tab
- **THEN** the page shows this week's shifts with volunteer names and lets the visitor move between weeks and days, with no "Aggiungi turno" control

#### Scenario: Back to the landing page
- **WHEN** the visitor taps the back link on the browser calendar
- **THEN** the tab shows the landing page with the install instructions

#### Scenario: Shared link
- **WHEN** someone opens a shared `/calendario` link in a browser tab
- **THEN** the calendar is shown directly, without the landing page first
