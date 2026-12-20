## Purpose

Defines the page shown in a normal browser tab, which persuades students to install the app and handles arrival from the room QR.

## ADDED Requirements

### Requirement: Landing page content
In a browser tab (not the installed app) the page SHALL show an ink header with the UGO logo, the title "Aula studio UGO" and a one-line pitch; then three short lines on what the app does (live status, open/close notifications, QR check-in); then the platform's install path: on Android a single install button (Chrome's prompt) or "Apri nell'app" when already installed; on iPhone numbered Safari steps with the longer iOS 18 variant behind a disclosure; on desktop the address to open on a phone plus both step lists. The crest and "Comune di Forlimpopoli" SHALL close the page.

#### Scenario: Android with install prompt available
- **WHEN** an Android Chrome user opens the site in a tab and the browser offers installation
- **THEN** one "Installa l'app" button is shown and tapping it opens Chrome's install prompt

### Requirement: Arrival from the room QR
When the page is opened from the room QR, it SHALL show the status board first, then the check-in result ("Presenza registrata" or the existing error), then the install steps.

#### Scenario: Scan while open
- **WHEN** a student scans the room QR in a browser while the room is open
- **THEN** the page shows APERTA with the closing time, then "Presenza registrata", then how to install
