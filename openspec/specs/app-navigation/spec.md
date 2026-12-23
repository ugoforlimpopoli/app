# app-navigation Specification

## Purpose

Defines the installed app's tabs and routes, and where shared branding (the UGO logo and the Comune di Forlimpopoli crest) appears.

## Requirements

### Requirement: Three tabs for everyone
The installed app SHALL show a bottom tab bar with exactly three tabs, in this order: Stato (`/`), Calendario (`/calendario`), Profilo (`/profilo`), for signed-in and anonymous users alike. The active tab SHALL be marked visually and with `aria-current="page"`.

#### Scenario: Anonymous user sees all tabs
- **WHEN** a user who is not signed in opens the installed app
- **THEN** the tab bar shows Stato, Calendario and Profilo

#### Scenario: Old volunteer path
- **WHEN** the installed app is opened at `/volontari`
- **THEN** it shows the Profilo tab and the address becomes `/profilo`

### Requirement: Crest placement
The Comune di Forlimpopoli crest SHALL appear, with the text "Comune di Forlimpopoli" and alt text naming it, at the foot of the Profilo tab and of the landing page, and nowhere on the Stato tab.

#### Scenario: Crest kept away from room status
- **WHEN** the Stato tab is shown
- **THEN** the crest is not displayed on it
