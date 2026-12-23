---
version: 1
slug: "web-src-main-jsx"
primary_target: "web/src/main.jsx"
related_targets: ["web/src/pages.jsx","web/src/style.css"]
---

# Surface brief: Aula UGO app (Stato, Profilo; Calendario and landing inherit)

- **Scope:** replacement visual world for the installed PWA. Stato and Profilo comped first; Calendario and the browser landing page inherit the world.
- **Mode:** Operate.
- **Audience and job:** students checking at a glance whether the room is open and until when; volunteers checking in, staying longer or leaving in one tap (PRODUCT.md).
- **User's steer:** the Notice Board felt cold and harsh. Fresh direction wanted, not a refinement.
- **Constraints:** UGO red and ink are the brand (PRODUCT.md). Green and closed-red mean only open and closed, always next to the word. Comune crest only at the foot of Profilo and landing. Italian copy from `web/src/strings.js`. Standard controls and the existing three-tab bottom nav.
- **Approved comps:** https://claude.ai/artifact/F9s7xapyUWkj84D2aCh6yV (row 1, "Beach club").

## Direction contract

THESIS: The room is open when the awning is down. Aula UGO borrows the Romagna beach club, where a striped awning and a name board say a bagnino is on duty, and refuses both the generic green/red status card and the cold ink poster it replaces.

OWN-WORLD: UGO red (#b14a50) and white vertical stripes, 26px wide, ending in a scalloped valance; a white name board with a 2px ink border and 18px corners carries the status; bleached white ground, warm-tinted neutrals (#f6f1f0, #e7dcdb, #6b5c5d, #1f1718); Bricolage Grotesque 800 for times and titles, system-ui for everything read as a sentence; 14px-radius buttons, red fill for the primary, ink outline for the rest.

STORY: A student opens the app, sees the awning down and "APERTA, chiude alle 19:00" on the board, sees who is in and the day's shifts, and taps "Sono arrivato/a" or scans the QR. Closed, the awning is rolled up and the board says when it next opens. A volunteer on Profilo sees their end time large, stays 30'/1h with one tap, and leaves with a button set apart from the rest.

FIRST VIEWPORT: Stato at 390x844: brand bar (logo, "Aula studio UGO", date); the striped awning band (about 290px) holding the name board (word with dot, caption, 96px Bricolage time, count and volunteers); valance; "Turni di oggi" two-lane strip with a now line; primary "Sono arrivato/a" and outline "Scansiona QR"; bottom tab bar. Closed: the awning collapses to a 22px rolled bar and the board sits on white. Profilo: a 56px awning with valance heads the page, then the Bricolage title.

FORM: Romagna beach club (stabilimento balneare), position 3 of 7 in the ordered list; seed:b0e602bbacf63318. Raises kept: one flat field of colour leads each screen (guide map); times in tabular figures on one rail (cassette J-card); destructive and room-closing actions a full section gap from other buttons (developer console).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions

- Dark mode, resolved in the build: neutral dark-grey page (the `profile` spec requires neutral greys, not brand-tinted), stripes alternate UGO red with the page colour, the board is the page colour with a light 2px border, status colours use their lighter on-dark values.
- Calendario and landing page are not comped; they inherit the awning header, board and type.
