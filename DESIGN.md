---
name: Aula UGO
description: Is the study room open right now? One glance, then the details.
colors:
  ugo-red: "#b14a50"
  ugo-text: "#a23f45"
  ugo-deep: "#7e2f34"
  white: "#ffffff"
  fg: "#1f1718"
  soft: "#5a4c4d"
  tint: "#f6f1f0"
  line: "#e7dcdb"
  field: "#b8a9aa"
  open-green: "#1a7f45"
  closed-red: "#b3261e"
  dark-bg: "#121212"
  dark-fg: "#f2f0f0"
  dark-soft: "#a9a4a4"
  dark-tint: "#232121"
  dark-line: "#2f2c2c"
  dark-field: "#5a5656"
  dark-ugo-text: "#e48a8f"
  open-on-dark: "#4fd18a"
  closed-on-dark: "#ff7a70"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(4.5rem, 24vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
  until:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 12vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
  numeral:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "'tnum'"
  state:
    fontFamily: "system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 800
    letterSpacing: "0.12em"
  body:
    fontFamily: "system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  button:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 650
  label:
    fontFamily: "system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 800
    letterSpacing: "0.12em"
  tab:
    fontFamily: "system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 600
rounded:
  bar: "5px"
  chip: "6px"
  qr: "8px"
  strip: "10px"
  input: "12px"
  button: "14px"
  board: "18px"
  pill: "999px"
spacing:
  gutter: "16px"
  section: "1.5rem"
  stack: "0.6rem"
  row: "0.5rem"
  stripe: "26px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.fg}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: ".6rem 1rem"
    height: "3.25rem"
  button-primary:
    backgroundColor: "{colors.ugo-red}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: ".6rem 1rem"
    height: "3.25rem"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.ugo-text}"
    rounded: "{rounded.button}"
    height: "3.25rem"
  button-small:
    rounded: "{rounded.button}"
    padding: ".3rem .8rem"
    height: "2.5rem"
  awning-stripes:
    backgroundColor: "{colors.ugo-red}"
    padding: "1.5rem 16px 1.75rem"
    width: "{spacing.stripe}"
  awning-valance:
    backgroundColor: "{colors.ugo-red}"
    height: "20px"
  awning-rolled:
    backgroundColor: "{colors.ugo-red}"
    height: "27px"
  name-board:
    backgroundColor: "{colors.white}"
    textColor: "{colors.fg}"
    rounded: "{rounded.board}"
    padding: "1.25rem 1.4rem 1.4rem"
  state-open:
    textColor: "{colors.open-green}"
    typography: "{typography.state}"
  state-closed:
    textColor: "{colors.closed-red}"
    typography: "{typography.state}"
  until-board:
    textColor: "{colors.fg}"
    rounded: "{rounded.board}"
    padding: "1.1rem 1.25rem 1.25rem"
  shift-strip:
    backgroundColor: "{colors.tint}"
    rounded: "{rounded.strip}"
  shift-strip-block:
    backgroundColor: "{colors.ugo-red}"
    textColor: "{colors.white}"
    rounded: "{rounded.bar}"
  shift-strip-block-past:
    backgroundColor: "{colors.line}"
    textColor: "{colors.fg}"
    rounded: "{rounded.bar}"
  tab-bar:
    backgroundColor: "{colors.white}"
    textColor: "{colors.soft}"
    typography: "{typography.tab}"
    padding: ".55rem 0 .6rem"
  tab-active:
    textColor: "{colors.ugo-text}"
  day-selected:
    backgroundColor: "{colors.fg}"
    textColor: "{colors.white}"
    rounded: "{rounded.input}"
    height: "3.75rem"
  segmented:
    backgroundColor: "{colors.tint}"
    rounded: "{rounded.button}"
    padding: ".25rem"
  segmented-selected:
    backgroundColor: "{colors.white}"
    textColor: "{colors.fg}"
    rounded: "{rounded.strip}"
    height: "2.5rem"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.fg}"
    rounded: "{rounded.input}"
    padding: ".4rem .8rem"
    height: "3rem"
  switch:
    backgroundColor: "{colors.line}"
    rounded: "{rounded.pill}"
    width: "3rem"
    height: "1.75rem"
  switch-checked:
    backgroundColor: "{colors.fg}"
  avatar:
    backgroundColor: "{colors.ugo-red}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    size: "3.5rem"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.fg}"
    rounded: "{rounded.chip}"
    padding: ".05rem .45rem"
---

# Design System: Aula UGO

<!-- Brand colours come from the UGO logo (web/public/ugo-logo.png). The Beach Club replaced The Notice Board (ink board, rubber stamp, Archivo condensed) on 2026-12-22; the Notice Board had replaced The Door Sign on 2026-12-20. -->

## Overview
**Creative North Star: "The Beach Club"**

The room is open when the awning is down. Aula UGO borrows the Romagna beach club, where a striped awning and a name board say a bagnino is on duty. On Stato, while a volunteer is in, a band of UGO red and white stripes hangs from the brand bar and ends in a scalloped valance; on it sits a white name board with a 2px ink border carrying the word APERTA with its dot and one big time. When the room is closed the awning is rolled up into a thin striped bar and the same board sits on the white page, saying when the room next opens. Calendario and Profilo hang a short awning at the top and put a big Bricolage title under it.

The look is warm, bright and informal, a volunteer association's tool, never a university portal and never the cold ink poster it replaced. One chunky display face (Bricolage Grotesque 800) does times and titles; everything read as a sentence is the plain system font. Surfaces are flat: the awning is the one field of colour on each screen, and everything below it is white page, hairlines and outlined controls.

**Key Characteristics:**
- A UGO red and white striped awning heads every screen; down while the room is open, rolled to a bar while it is closed.
- A white name board with a 2px ink border and 18px corners carries the status, never the stripes themselves.
- Bricolage Grotesque 800 for times, titles and the avatar initial; system-ui for everything else.
- Logo palette: UGO red and ink on white. Green and closed-red mean only open and closed, always with the word.
- Flat: no shadows, no glass. The stripes are the only pattern.

## Colors
UGO red and warm ink on a white page, with a strict pair of status colours and neutral greys in dark mode.

### Primary
- **UGO Red** (#b14a50): the logo's brick red. Awning stripes and valance, primary button fill, shift blocks on the strip, the avatar, the calendar day dot, feature bullets, the focus ring, the deep-link call ring, selection. Same value in dark mode.
- **UGO Red Text** (#a23f45; dark #e48a8f): the red as text: the active tab, the back link, install step numbers, `details` summaries, error messages and the danger button. Darker than the fill on white, lighter on dark, so small text holds contrast.
- **UGO Deep** (#7e2f34): only the 4px underside of the rolled awning, the shadow of the furled cloth.

### Neutral
- **White** (#ffffff; dark #121212): the page, the alternate stripe, the valance scallops and the name board. The stripe and board always take the page colour, so in dark mode the awning is UGO red alternating with dark grey.
- **Fg** (#1f1718; dark #f2f0f0): text, the board's 2px border, outline buttons, the now line, the selected calendar day, the switch when on.
- **Soft** (#5a4c4d; dark #a9a4a4): secondary text, captions, section labels, the hour scale, tabs at rest.
- **Tint** (#f6f1f0; dark #232121): the shift strip track, the segmented control track, the success message.
- **Line** (#e7dcdb; dark #2f2c2c): hairline rules, the tab bar top edge, the switch when off, ended shift blocks.
- **Field** (#b8a9aa; dark #5a5656): input and select borders.
- **Dark mode** is neutral grey, not brand-tinted: only the greys above change, plus UGO Red Text and the status colours.

### Status
- **Open Green / Closed Red** (#1a7f45 / #b3261e): the state word and its dot on the board.
- **Open / Closed on Dark** (#4fd18a / #ff7a70): the same two states lifted for the dark page.

### Named Rules
**The Logo Palette Rule.** Brand colour is UGO red and ink on white, nothing else. UGO red is both the brand and the primary fill.

**The Sign Colour Rule.** Green and closed-red mean only "open" and "closed", and always sit beside the word (APERTA, CHIUSA) with a dot that is filled when open and hollow when closed. Closed red is close to UGO red, so colour alone never carries the state.

**The Crest Distance Rule.** The Comune di Forlimpopoli crest is red and green, so it appears only in the credit at the foot of Profilo and the browser pages (landing and its calendar), never near the room's status.

## Typography
**Display Font:** Bricolage Grotesque 800 (self-hosted static woff2, `web/public/fonts/bricolage-grotesque-800-latin.woff2` and `-latin-ext.woff2`, split by unicode-range), falling back to system-ui. Chunky and friendly, set tight at -0.02em.
**Body Font:** the system UI font (`system-ui, sans-serif`). Native and plain; everything read as a sentence, every control and every label.

### Hierarchy
- **Display** (Bricolage 800, clamp(4.5rem, 24vw, 6rem), 0.9, -0.02em, tabular): the big time on the name board. With no next opening it drops to a 2rem text line.
- **Until** (Bricolage 800, 4.5rem, 0.95, -0.02em, tabular): the volunteer's end time on Profilo.
- **Headline** (Bricolage 800, clamp(2.6rem, 12vw, 3.75rem), 0.95): the landing title on its board.
- **Title** (Bricolage 800, 2.75rem, 1, -0.02em): page titles under the short awning ("Profilo", the month on Calendario).
- **Numeral** (Bricolage 800, 1.5rem, 1, tabular): shift start times in the day list. Calendar day numbers (1.25rem), the avatar initial (1.75rem) and install step numbers (1.15rem) use the same face and weight.
- **State** (system-ui 800, 16px, 0.12em, uppercase): APERTA / CHIUSA with its dot.
- **Body** (system-ui 400, 16px, 1.45): everything else; 16px minimum so iOS inputs don't zoom. Hints and captions are 0.9–0.95rem in `soft`.
- **Button** (system-ui 650, 1.05rem): button text; small buttons 0.95rem.
- **Label** (system-ui 800, 0.75rem, 0.12em, uppercase, `soft`): section labels such as "Turni di oggi", "Resto fino alle", "Tema".
- **Tab** (system-ui 600, 0.72rem; 700 when current): tab bar labels under their icons.

Times everywhere use tabular figures (the board, the strip, the until time, quick-stay buttons, the hour scale).

**The One Loud Face Rule.** Bricolage is for times, titles and the avatar initial only. Sentences, buttons, tabs, labels and the state word stay in system-ui.

## Layout
One centred column, max 40rem, with 16px gutters. Sections stack with a 1.5rem gap, controls inside a section with 0.6rem, rows of controls with 0.5rem. The awning and the brand bar are full-bleed; the board inside them aligns to the 40rem column. The brand bar and the short awning respect the top safe-area inset; pages leave 6rem plus the bottom inset to clear the fixed tab bar. Each screen leads with one flat field of colour (the awning) and nothing else coloured competes with it. Actions that end or close something sit apart: the leave / close-room button gets an extra 1rem above the stack gap, more than a section gap from the stay buttons. No breakpoints: display sizes scale with `clamp()`, the week is a 7-column grid.

## Elevation & Depth
Flat. No shadows anywhere. Hierarchy comes from the awning against the white page, from the 2px ink border of the board, from type size and from 1px `line` hairlines. The only suggestion of depth is the rolled awning's 4px UGO Deep underside. The scanner is the only overlay: full-screen black.

**The Flat Awning Rule.** No shadows, no gradients beyond the hard-stop stripes, no glass.

## Shapes
Radii grow with the element: shift blocks 5px, the chip 6px, the QR 8px, the strip track, success message and segmented options 10px, inputs and calendar days 12px, buttons and the segmented track 14px, the name board and until board 18px; the switch, avatar and logo are round. The awning's stripes are square, 26px wide, and its edge is a row of 13px-radius scallops (one red, one page-colour, per 52px). Lists are separated by full-width hairlines, never by one-sided accent bars.

## Components
- **Awning** (signature): `repeating-linear-gradient(90deg, UGO red 0 26px, page 26px 52px)` vertical stripes. *Down* (room open, landing): the stripes hold the board with 1.5rem / 16px / 1.75rem padding, then a 20px SVG valance of half-round scallops alternating red and page colour, the page-colour ones outlined in a 1.5px red edge. *Short* (Calendario, Profilo, browser calendar): empty stripes 3.5rem plus the top inset tall, then the valance. *Rolled* (room closed): a 27px bar, 22px of stripes between a 1px red top edge and a 4px UGO Deep underside; the board then sits on the page below it. The awning is decorative (`aria-hidden`); text never sits on the stripes.
- **Name board** (signature): page-colour panel, 2px `fg` border, 18px radius, 1.25rem / 1.4rem padding, 0.9rem gap. State word with dot, a 0.95rem `soft` caption ("chiude alle", "apre domani alle"), the display time, then a meta line with the count and volunteer names in bold. Inside `header aria-live="polite"`. On the landing it carries the round logo, the headline and the pitch.
- **Brand bar:** round logo (2.25rem, white backing) and "Aula studio UGO" in system-ui 700, date in `soft` on the right, above the awning.
- **Shift strip:** "Turni di oggi" label, then a `tint` track (10px radius) on an hours axis (8–22, widened to fit any shift). Overlapping shifts go on separate rows (lanes): one row is 2.5rem tall, two or more rows are 1.25rem each, 0.25rem apart. Blocks are UGO red with white 0.7rem/700 tabular "14–17 Anna" text; shifts that have ended turn `line` with `fg` text. A 2px `fg` line marks now; a 0.7rem `soft` hour scale sits beneath. Screen readers get full times in a visually hidden span.
- **Buttons:** outline by default: transparent, 1.5px `fg` border, 14px radius, system-ui 650 1.05rem, min-height 3.25rem, optional 1.25rem stroke icon. Primary is filled UGO red with white text. Danger is UGO Red Text text and border (closed-red stays reserved for the room's state). Small is 2.5rem high at 0.95rem. Disabled is 45% opacity. Focus is the global 2px UGO red outline, offset 2px.
- **Call ring:** a 3px UGO red outline offset 3px on the control a deep link came for (the "Avvisami quando apre" link lands on Profilo's notification switch or enable button via `#notifiche`).
- **Until board** (Profilo, volunteer in the room): the name board's 2px border and 18px radius, a `soft` caption, the end time in Until type with minutes left beside it, an auto-checkout hint. Below, "Resto fino alle" with quick-stay primary buttons showing the end time plus 30 minutes and plus 1 hour, and a select for another time; the leave / close-room outline button sits apart.
- **Tab bar:** fixed bottom, Stato / Calendario / Profilo, each a 1.5rem stroke icon over a 0.72rem label, on the page colour with a 1px `line` top edge; `soft` at rest, the `aria-current="page"` tab in UGO Red Text at 700.
- **Icons:** stroke-only on a 24-unit grid, 2px stroke, round caps and joins, `currentColor` (home, calendar, profile, QR, bell, previous, next, plus). Never glyphs or an icon font.
- **Calendar:** month as page title; week navigation with small buttons; seven day buttons (no border, 12px radius) with weekday, Bricolage day number and a 5px UGO red dot when the day has shifts; the selected day (`aria-pressed`) fills `fg` with page-colour text. The day list is rows of Bricolage start time and name, with gaps as muted "Chiusa" rows; your own shifts are tappable rows.
- **Segmented control** (theme): 3-column `tint` track, 14px radius, 0.25rem padding; options 2.5rem, 10px radius, `soft`; the pressed one is page colour with a 1.5px `fg` border.
- **Inputs:** 1.5px `field` border, 12px radius, min-height 3rem, page-colour fill; field labels 600 at 0.95rem above.
- **Switch:** native checkbox with `role="switch"`, 3×1.75rem pill; off is `line`, on is `fg` with the knob in the page colour; the knob slides in 0.15s ease-out.
- **Profile head:** UGO red round avatar (3.5rem) with the Bricolage initial, the name at 1.35rem, an uppercase outlined chip ("Volontario/a", 1.5px `fg` border, 6px radius).
- **Messages:** success is a `tint` panel, 10px radius, 700; errors are UGO Red Text at 600.
- **Credit:** Comune di Forlimpopoli crest (1.5rem) and name, version and maintainer, after a hairline at the foot of Profilo and the browser pages.
- **Scanner:** full-screen black overlay, camera feed in a 12px-rounded frame, white outline buttons.

## Do's and Don'ts
### Do:
- **Do** put the open/closed answer first on Stato, on the name board under the awning.
- **Do** lower the awning only while a volunteer is in; roll it to the 27px bar when the room is closed or still loading.
- **Do** keep text on the white board or the page; the stripes carry no text.
- **Do** pair every status colour with its word and dot; on dark use #4fd18a and #ff7a70.
- **Do** set times and titles in Bricolage Grotesque 800 with tabular figures for times, and all sentences in system-ui.
- **Do** use UGO red #b14a50 for the primary fill and outline everything else in `fg`.
- **Do** set destructive and room-closing actions apart from the other buttons by more than a section gap.
- **Do** keep dark mode neutral grey (#121212 page) with the stripes alternating UGO red and the page colour.

### Don't:
- **Don't** make it look like an institutional or university portal, or bring back the cold ink poster.
- **Don't** use green or closed-red for anything other than the room's state, and never without the word.
- **Don't** put the Comune crest near the awning, the board or any open/closed signal.
- **Don't** add shadows, gradients, glass or layered cards.
- **Don't** use one-sided accent bars (a coloured border on one side of a row or card).
- **Don't** use Bricolage for body text, buttons, labels or tabs.
- **Don't** use glyph or filled icons; icons are 2px stroke SVG in `currentColor`.
