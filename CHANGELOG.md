# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.6.0] - 2026-12-23

### Added

- Five minutes before a checked-in volunteer's shift ends, their devices get a push asking whether they are leaving; tapping it opens Profilo.
- Profilo shows a checked-in volunteer their end time and the time left, with one tap to stay longer, "Altro orario" for any other time, and who keeps the room open when they leave.
- "Avvisami quando apre" on Stato while the room is closed (installed app): it opens the notification settings in Profilo.

### Changed

- New look across the app, the beach club: a striped awning over the status board while the room is open, rolled up when it is closed; Bricolage Grotesque for times and titles; warmer surfaces; icons in the tabs and buttons.
- Today's shifts strip puts overlapping shifts on their own rows and mutes the ones already over.
- "chiude alle" counts a shift starting within 15 minutes, matching when the room really closes.

### Fixed

- A volunteer who forgets to check out is checked out when their shift ends, and the room closes if nobody else is in, instead of showing "Aperta" until midnight. On the first run after the update, anyone already past their shift end is checked out.

## [0.5.0] - 2026-12-21

### Added

- "Vedi i turni" on the browser page: the shift calendar opens in the browser tab, read-only, without installing the app. `/calendario` links can be shared.
- Footer with a link to the source code and the app version, including the commit it was built from.

### Changed

- The Comune di Forlimpopoli crest is now a small footer that stays at the bottom of short pages.

### Fixed

- A volunteer who adds their own shift after it has started is checked in from the shift start, and the room shows as open.

## [0.4.0] - 2026-12-20

### Added

- Status board at the top of Stato: UGO logo, a stamped "Aperta"/"Chiusa", and the closing time or next opening in large numbers.
- Today's shifts on a time strip under the status, with a marker for the current time.
- Profilo tab for everyone: notification settings, appearance (Sistema, Chiaro, Scuro) and sign-in for guests; check-in/out, display name and room QR for volunteers.
- Comune di Forlimpopoli crest at the foot of Profilo and of the browser page.

### Changed

- New look across the app: ink and paper with UGO red, Archivo for times and titles, neutral dark mode.
- Calendario shows a week strip and the selected day's shifts, with gaps marked "Chiusa".
- Browser landing page: short pitch, one install button on Android, numbered steps on iPhone; arriving from the room QR shows the status and check-in result first.
- Notification settings moved from Stato to Profilo.
- The Volontari tab is replaced by Profilo; `/volontari` redirects to `/profilo`.

## [0.3.0] - 2026-12-19

### Added

- "Scansiona QR" in the installed app: scans the room QR with the camera and checks in without leaving the app (needed on iPhone, where scanned links always open Safari).
- "Apri nell'app" on the browser page when Chrome on Android detects the installed app.
- After the iPhone install steps, a hint to open the app from its icon and check in with "Scansiona QR".

### Changed

- The room QR downloads as a 2000×2000 PNG (via the share sheet where available) instead of SVG.

## [0.2.0] - 2026-12-19

### Changed

- Browser landing page shows the circled UGO logo and "Aula studio UGO App", with install steps for the detected platform (iOS 26 Safari menu, older iOS, Android Chrome) and both lists on desktop.
- In a browser tab the app shows only the logo and install steps; status, calendar and volunteer pages are available in the installed app. Scanning the room QR still checks in from the browser.
- On iPhone, notification controls appear only once the app is installed, since iOS allows push only for Home Screen web apps.

### Fixed

- Live status stuck on loading on iOS before 15.4 and on non-HTTPS origins, where `crypto.randomUUID` is missing.

## [0.1.0] - 2026-12-19

### Added

- Shift calendar: volunteers sign up for 15-minute-aligned time ranges; everyone can read it.
- Live opening status over Server-Sent Events: open since, expected closing, people present, volunteers.
- Attendee check-in/out through the room QR code; volunteer check-in asks "until when?" when no shift exists and shortens the shift on early check-out.
- Room closes when the last volunteer leaves; everyone is checked out at midnight (Europe/Rome).
- Volunteer login through Authentik, limited to the `UGO #Volunteers` group, with an editable display name.
- Printable QR code download and room code rotation.
- Web Push notifications: room opened, room closed, and a 20:00 "no volunteer tomorrow" reminder for volunteers.
- Installable PWA with install instructions for iOS and Android.
- Container image published to `ghcr.io/ugoforlimpopoli/app`.

[Unreleased]: https://github.com/ugoforlimpopoli/app/compare/v0.6.0...HEAD
[0.6.0]: https://github.com/ugoforlimpopoli/app/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/ugoforlimpopoli/app/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/ugoforlimpopoli/app/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/ugoforlimpopoli/app/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/ugoforlimpopoli/app/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/ugoforlimpopoli/app/releases/tag/v0.1.0
