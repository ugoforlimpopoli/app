# landing-page Specification

## Purpose

Defines the page shown in a normal browser tab, which persuades students to install the app and handles arrival from the room QR.

## Requirements

### Requirement: Landing page content
In a browser tab (not the installed app) the page SHALL show a striped awning header with the UGO logo, the title "Aula studio UGO" and a one-line pitch; then three short lines on what the app does (live status, open/close notifications, QR check-in); then the platform's install path. The crest and "Comune di Forlimpopoli" SHALL close the page.

#### Scenario: Opened in a browser tab
- **WHEN** a student opens the site in a browser tab
- **THEN** the page shows the awning header with the UGO logo, "Aula studio UGO" and the pitch, and ends with the crest and "Comune di Forlimpopoli"

### Requirement: Install path per platform
The landing page SHALL show one install path for the visitor's platform: on Android a single install button (Chrome's prompt) or "Apri nell'app" when already installed; on iPhone numbered Safari steps with the longer iOS 18 variant behind a disclosure; on desktop the address to open on a phone plus both step lists.

#### Scenario: Android with install prompt available
- **WHEN** an Android Chrome user opens the site in a tab and the browser offers installation
- **THEN** one "Installa l'app" button is shown and tapping it opens Chrome's install prompt

### Requirement: Arrival from the room QR
When the page is opened from the room QR, it SHALL show the status board first, then the check-in result ("Presenza registrata" or the existing error), then the install steps.

#### Scenario: Scan while open
- **WHEN** a student scans the room QR in a browser while the room is open
- **THEN** the page shows APERTA with the closing time, then "Presenza registrata", then how to install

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
