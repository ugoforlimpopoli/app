---
name: Aula UGO
description: Is the study room open right now? One glance, then the details.
colors:
  ugo-red: "#b14a50"
  ugo-text: "#a23f45"
  ink: "#080707"
  paper: "#fbfafa"
  white: "#ffffff"
  open-green: "#1a8f4a"
  closed-red: "#b3261e"
  open-on-ink: "#4fd18a"
  closed-on-ink: "#ff7a70"
  fg: "#1a1414"
  soft: "#5b4f50"
  tint: "#f1eaea"
  line: "#e6dede"
  on-ink-soft: "#c2b7b7"
  dark-bg: "#1d1718"
  dark-fg: "#f1eaea"
  dark-soft: "#b3a5a6"
  dark-tint: "#2a2122"
  dark-line: "#362b2c"
  dark-ugo-text: "#e48a8f"
  dark-ink: "#050404"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(4.5rem, 24vw, 6rem)"
    fontWeight: 900
    lineHeight: 0.85
    fontVariation: "'wdth' 62"
    fontFeature: "'tnum'"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.8rem, 14vw, 4rem)"
    fontWeight: 900
    lineHeight: 0.9
    fontVariation: "'wdth' 62"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.4rem"
    fontWeight: 900
    lineHeight: 1
    fontVariation: "'wdth' 75"
  stamp:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 900
    letterSpacing: "0.1em"
  numeral:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 900
    lineHeight: 1
    fontVariation: "'wdth' 70"
    fontFeature: "'tnum'"
  body:
    fontFamily: "system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 800
    letterSpacing: "0.12em"
rounded:
  chip: "4px"
  bar: "5px"
  input: "8px"
  day: "10px"
  button: "12px"
  pill: "999px"
spacing:
  gutter: "16px"
  section: "1.25rem"
  stack: "0.5rem"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.fg}"
    rounded: "{rounded.button}"
    padding: ".6rem 1rem"
    height: "2.9rem"
  button-primary:
    backgroundColor: "{colors.ugo-red}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: ".6rem 1rem"
    height: "2.9rem"
  button-small:
    rounded: "{rounded.button}"
    padding: ".3rem .8rem"
    height: "2.2rem"
  status-board:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "1.25rem 16px"
  stamp-open:
    textColor: "{colors.open-on-ink}"
    typography: "{typography.stamp}"
    padding: ".05rem .7rem"
  stamp-closed:
    textColor: "{colors.closed-on-ink}"
    typography: "{typography.stamp}"
    padding: ".05rem .7rem"
  today-strip:
    backgroundColor: "{colors.tint}"
    rounded: "{rounded.input}"
    height: "3rem"
  today-strip-shift:
    backgroundColor: "{colors.ugo-red}"
    textColor: "{colors.white}"
    rounded: "{rounded.bar}"
  day-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.day}"
    height: "3.6rem"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.fg}"
    rounded: "{rounded.input}"
    padding: ".4rem .6rem"
    height: "2.6rem"
  switch:
    backgroundColor: "{colors.line}"
    rounded: "{rounded.pill}"
    width: "2.6rem"
    height: "1.5rem"
  switch-checked:
    backgroundColor: "{colors.fg}"
  chip:
    backgroundColor: "{colors.fg}"
    textColor: "{colors.paper}"
    rounded: "{rounded.chip}"
    padding: ".05rem .4rem"
---

# Design System: Aula UGO

<!-- Brand colours come from the UGO logo (web/public/ugo-logo.png). They replaced the old blue #00a2e7 and magenta #ca1a70 on 2026-12-20. The Notice Board replaced The Door Sign (grey cards, red header bar, pill badge) on the redesign of 2026-12-20. -->

## Overview
**Creative North Star: "The Notice Board"**

Aula UGO reads like the board pinned by the study room door. At the top of Stato an ink panel carries a rubber stamp, APERTA or CHIUSA, slightly askew, and under it one giant condensed number: when the room closes, or when it next opens. Below the board, on light paper, the day's shifts run as a strip of UGO red blocks with a line for now, then the actions. Calendario and Profilo are the same paper with a big condensed title at the head.

The look is the logo's: brick red and ink on warm white, printed rather than rendered. One loud display face (Archivo, squeezed narrow) does the numbers and titles; everything you read in sentences is the plain system font. It is a volunteer association's tool, informal and direct, never a university portal. Surfaces are flat: contrast comes from ink against paper, not from depth.

**Key Characteristics:**
- An ink status board at the top of Stato: rotated stamp, giant condensed time, then count and volunteers.
- Logo palette only: UGO red, ink, paper. Green and red mean open and closed, and always come with the word.
- Archivo, condensed and heavy, only for display; system-ui for everything else.
- Light paper pages, hairline rules instead of cards, uppercase tracked labels instead of headings.
- Flat: no shadows, gradients or glass anywhere.

## Colors
A two-colour brand (red and ink on paper) taken from the logo, plus a strict pair of status colours with a brighter variant for use on ink.

### Primary
- **UGO Red** (#b14a50): the logo's brick red. Primary buttons, today-strip shift blocks, the avatar, the dot under calendar days with shifts, feature bullets, focus ring, selection.
- **UGO Red Text** (#a23f45; dark mode #e48a8f): the red when it is text: the active tab, install step numbers, the iOS help link. Darker than the fill so small text holds contrast; lighter in dark mode for the same reason.

### Neutral
- **Ink** (#080707; dark mode #050404): the logo's lettering. The status board, the landing header, the selected calendar day. In dark mode it drops a step so the board still sits below the dark page.
- **Paper** (#fbfafa): the logo's warm white. Light page background and text on ink. Text on filled UGO red is plain white (#ffffff).
- **Fg / Soft** (#1a1414 / #5b4f50; dark #f1eaea / #b3a5a6): body text and secondary text, both warm-tinted toward the red.
- **Tint / Line** (#f1eaea / #e6dede; dark #2a2122 / #362b2c): the today-strip track and the "you are here" message; hairline rules, input borders, the off switch.
- **On-ink Soft** (#c2b7b7): secondary text on the board and the landing header.
- **Dark mode:** page becomes `dark-bg` (#1d1718) with `dark-fg` text; ink, red fills and the on-ink colours keep their values.

### Status
- **Open Green / Closed Red** (#1a8f4a / #b3261e): the room's state on paper.
- **Open / Closed on Ink** (#4fd18a / #ff7a70): the same two states lifted for the ink board; used only by the stamp.

### Named Rules
**The Logo Palette Rule.** Brand colour is UGO red and ink, nothing else. No blue, no magenta.

**The Sign Colour Rule.** Green and closed-red mean only "open" and "closed", and always sit beside the word (APERTA, CHIUSA). Closed red is close to UGO red, so colour alone never carries the state.

**The Crest Distance Rule.** The Comune di Forlimpopoli crest is red and green, so it appears only as the credit at the foot of Profilo and the landing page, never near the room's status.

## Typography
**Display Font:** Archivo (self-hosted variable `web/public/fonts/archivo.woff2`, weight 100–900, width 62–125%), falling back to system-ui. Used at 900 and pulled narrow, it gives the board its printed, poster voice.
**Body Font:** the system UI font (`system-ui, sans-serif`). Native, fast, tool-like; everything read as a sentence.

### Hierarchy
- **Display** (Archivo 900, clamp(4.5rem, 24vw, 6rem), 0.85, width 62%, tabular): the big time on the board. With no next opening it drops to 2rem text.
- **Headline** (Archivo 900, clamp(2.8rem, 14vw, 4rem), 0.9, width 62%, uppercase): the landing title.
- **Title** (Archivo 900, 2.4rem, 1, width 75%): page titles (the month on Calendario, "Profilo").
- **Stamp** (Archivo 900, 1.2rem, 0.1em, uppercase): APERTA / CHIUSA.
- **Numeral** (Archivo 900, 1.5rem, 1, width 70%, tabular): shift start times in the day list. Calendar day numbers (1.2rem), the avatar initial (1.4rem) and install step numbers (1.15rem) use the same face at 900.
- **Body** (system-ui 400, 16px, 1.45): everything else; 16px minimum so iOS inputs don't zoom. Secondary text is 0.9rem in `soft`.
- **Label** (system-ui 800, 0.72rem, 0.12em, uppercase): section labels ("Turni di oggi", "Strumenti volontari") and the board's top bar. The volunteer chip uses the same voice at 0.68rem, 0.08em.

**The One Loud Face Rule.** Archivo is for numbers, the stamp and titles only. Running text, buttons, tabs and form labels stay in system-ui.

## Layout
One centred column, max 40rem, with 16px gutters. Sections stack with a 1.25rem gap, controls inside a section with 0.5rem. Pages start 1.5rem from the top and leave 5rem plus the safe-area inset at the bottom to clear the fixed tab bar. The status board and landing header are full-bleed ink bands whose content aligns to the same 40rem column. The board and page titles respect the top safe-area inset. No breakpoints: display sizes scale with `clamp()`; the week is a 7-column grid.

## Elevation & Depth
Flat. No shadows anywhere, including the round logo. Hierarchy comes from the ink bands against paper, from type size, and from hairline rules (1px `line`). The scanner is the only overlay: full-screen black.

**The Flat Board Rule.** No shadows, no gradients, no glass.

## Shapes
Small radii that grow with the element: chip 4px, shift blocks 5px, inputs, today strip and QR 8px, calendar days and messages 10px, buttons and the scanner frame 12px, switch fully round, avatar and logo circular. The board, the landing header and the stamp are square-cornered: the stamp is a 3px `currentColor` box rotated -3deg. Lists are separated by full-width hairlines top and bottom, never by one-sided accent bars.

## Components
- **Status board** (signature): ink band. Top bar with the place and date in on-ink-soft labels; the stamp; the display time with a small system-ui caption above it ("chiude alle", "apre domani alle"); then a meta line with the count and volunteer names in bold paper. `aria-live="polite"`.
- **Stamp:** 3px border in its own colour, Archivo 900 uppercase, rotated -3deg; open-on-ink green or closed-on-ink red, always with the word.
- **Today strip:** a 3rem tint track (8px radius) on an hours axis (8–22, widened to fit), with shift blocks in UGO red carrying white 0.7rem/800 times, a 2px `fg` line for now, and a 0.68rem `soft` hour scale beneath.
- **Buttons:** outline. Transparent with a 1.5px `fg` border, 12px radius, 700 weight, min-height 2.9rem. Primary is filled UGO red with white text; danger is UGO red text and border (closed-red stays reserved for the room state; errors use red text too); small is 2.2rem high at 0.9rem. Disabled is 45% opacity. Focus is the global 2px UGO red outline, offset 2px.
- **Tabs:** fixed bottom bar, Stato / Calendario / Profilo, labels only on `bg` with a 1px top line; `soft` at rest, the `aria-current="page"` tab in UGO red text.
- **Calendar:** page title is the month; week navigation with small buttons; seven day buttons (no border, 10px radius) with weekday, Archivo day number and a 5px UGO red dot when the day has shifts; the selected day (`aria-pressed`) turns ink. The day list is rows of Archivo start time and name, with gaps shown as muted "Chiusa" rows; your own shifts are tappable rows.
- **Inputs:** 1.5px `line` border, 8px radius, min-height 2.6rem; field labels 600 at 0.9rem above.
- **Switch:** native checkbox with `role="switch"`, 2.6×1.5rem pill; off is `line`, on is `fg` with the knob in `bg`; the knob slides in 0.15s ease-out.
- **Profile head:** UGO red circular avatar with the Archivo initial, the name, and an uppercase `fg` chip ("Volontario/a").
- **Landing header:** ink band with the round UGO logo (4.5rem, white backing), the condensed uppercase headline, and the pitch in on-ink-soft. Below: red-dot feature list and numbered install steps whose numbers are Archivo in UGO red text.
- **Credit:** Comune di Forlimpopoli crest (2.5rem) and name, after a hairline, at the foot of Profilo and the landing page only.
- **Scanner:** full-screen black overlay with the camera feed in a 12px-rounded frame and white outline buttons.

## Do's and Don'ts
### Do:
- **Do** put the open/closed answer first on any screen where it applies, on the ink board.
- **Do** take every brand colour from the logo: UGO red #b14a50, ink #080707, paper #fbfafa.
- **Do** pair every status colour with its word; on ink use the on-ink variants (#4fd18a, #ff7a70).
- **Do** set times and titles in Archivo 900 condensed, and all sentences in system-ui.
- **Do** separate content with 1px `line` hairlines and uppercase tracked labels rather than cards.
- **Do** keep the Comune crest at the foot of Profilo and the landing page.

### Don't:
- **Don't** bring back blue #00a2e7 or magenta #ca1a70.
- **Don't** make it look like an institutional or university portal: no grey density, no bureaucratic forms.
- **Don't** add shadows, gradients, glass or layered cards.
- **Don't** use green or closed-red for anything other than the room's state.
- **Don't** put the Comune crest near the status board or any open/closed signal.
- **Don't** use one-sided accent bars (a coloured border on one side of a row or card).
- **Don't** use Archivo for body text, buttons or tabs.
