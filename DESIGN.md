---
name: Aula UGO
description: Is the study room open right now? One glance, then the details.
colors:
  ugo-red: "#b14a50"
  ink: "#080707"
  paper: "#fbfafa"
  open-green: "#1a8f4a"
  closed-red: "#b3261e"
  fg: "#1b1b1f"
  muted: "#666666"
  card: "#f4f6f8"
  line: "#d0d7de"
  dark-bg: "#121316"
  dark-fg: "#e6e6ea"
  dark-muted: "#9a9aa3"
  dark-card: "#1e2024"
  dark-line: "#33363c"
  dark-brand-text: "#d0686e"
typography:
  hero:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
  badge:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
  title:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
  body:
    fontFamily: "system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 600
rounded:
  shift: "6px"
  input: "8px"
  button: "10px"
  card: "12px"
  pill: "999px"
spacing:
  gutter: "16px"
  card: "1rem"
  stack: "0.5rem"
components:
  button-primary:
    backgroundColor: "{colors.ugo-red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    padding: ".65rem 1rem"
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.fg}"
    rounded: "{rounded.button}"
    padding: ".65rem 1rem"
  status-badge-open:
    backgroundColor: "{colors.open-green}"
    textColor: "{colors.paper}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: ".2rem 1rem"
  status-badge-closed:
    backgroundColor: "{colors.closed-red}"
    textColor: "{colors.paper}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: ".2rem 1rem"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  shift:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.shift}"
    padding: ".4rem .6rem"
---

# Design System: Aula UGO

<!-- Brand colours come from the UGO logo (web/public/ugo-logo.png). They replaced the old blue #00a2e7 and magenta #ca1a70 on 2026-12-20. -->

## Overview
**Creative North Star: "The Door Sign"**

Aula UGO behaves like the *Aperto / Chiuso* sign hanging on the study room door. A student opening the app on the street gets the answer before anything else: open or closed, how many inside, until when. Everything else (calendar, check-in, notifications, the volunteer tools) sits below that sign, quieter and in order.

The look is the logo's: brick red and ink on warm white, hand-made rather than corporate. It is a volunteer association's tool, informal and warm, never a university portal. Surfaces are flat and tonal; nothing floats.

**Key Characteristics:**
- One dominant status answer per screen, readable at arm's length.
- Logo palette only: UGO red, ink, paper. Green and red status colours are reserved for open/closed.
- Flat, tonal cards on a plain background; no shadows except the round logo on the landing page.
- System font, compact phone-first column, bottom tab bar within thumb reach.

## Colors
A two-colour brand (red and ink on paper) taken from the logo, plus a strict pair of status colours.

### Primary
- **UGO Red** (#b14a50): the logo's brick red. Header bar, primary buttons, active tab, shift markers, theme colour. 5.3:1 on paper, so it is also safe for text.

### Neutral
- **Ink** (#080707): the logo's lettering. Your own shifts and the strongest emphasis.
- **Paper** (#fbfafa): the logo's warm white. Page background (light mode) and text on red.
- **Card / Line / Muted** (#f4f6f8 / #d0d7de / #666666): tonal surfaces, dividers and secondary text; dark mode swaps them for the `dark-*` tokens.
- **Dark mode:** ink becomes `dark-fg` for your own shifts, and red text (the active tab) lightens to `dark-brand-text` (#d0686e) to keep 4.5:1; filled red surfaces stay UGO red.

### Status
- **Open Green** (#1a8f4a) and **Closed Red** (#b3261e): only on the status badge and in messages about the room's state.

### Named Rules
**The Logo Palette Rule.** Brand colour is UGO red and ink, nothing else. No blue, no magenta.

**The Sign Colour Rule.** Green and closed-red mean only "open" and "closed". Closed red sits right next to UGO red, so the closed badge always carries its word ("Chiusa"), never colour alone.

## Typography
**Font:** the system UI font (`system-ui, sans-serif`). A native, fast, tool-like voice; personality comes from the logo and the copy, not the font.

### Hierarchy
- **Badge** (700, 1.6rem): the open/closed pill; the one loud element.
- **Hero** (700, 1.5rem): the landing-page title under the logo.
- **Title** (700, 1.05rem): card headings (`h2`); day headings are 0.95rem and capitalised.
- **Body** (400, 16px, 1.45): everything else; 16px minimum so iOS inputs don't zoom.
- **Label** (600, 0.9rem): tab labels, small buttons, inline messages.

## Layout
One centred column, max 40rem, with 16px gutters and 6rem bottom padding to clear the fixed tab bar. Cards stack with a 1rem gap. The header and tab bar respect the safe-area insets. No breakpoints: the same column scales from phone to desktop.

## Elevation & Depth
Flat. Depth comes from tone: cards (`card`) on the page background (`paper` / `dark-bg`), shifts back on `paper` inside cards. The only shadow is the round logo on the landing page (`0 2px 12px rgb(0 0 0 / .15)`).

**The Flat Door Rule.** No card shadows, no gradients, no glass.

## Shapes
Soft, small radii that grow with the element: shifts 6px, inputs 8px, buttons 10px, cards 12px, status pill and logo fully round. Borders are 1px `line`; shifts get a 4px left bar in UGO red (ink for your own).

## Components
- **Status badge:** the door sign. A full pill in open green or closed red with the state word, then a big line with the count and a muted line with volunteers and the time.
- **Buttons:** paper with a 1px line and 10px radius. Primary is filled UGO red with paper text; danger is closed-red text and border; small is .35rem .7rem at 0.9rem. Disabled is 50% opacity.
- **Cards (`section`):** tonal panels holding one job each (status, check-in, notifications, calendar).
- **Shift:** a row with a 4px left bar; tappable when it is your own.
- **Tab bar:** fixed at the bottom, labels only, muted with the active tab in UGO red.
- **Header:** UGO red bar with the round logo (32px) and the name in paper.
- **Scanner:** full-screen black overlay with the camera feed in a 12px-rounded frame.

## Do's and Don'ts
### Do:
- **Do** put the open/closed answer first on any screen where it applies.
- **Do** take every brand colour from the logo: UGO red #b14a50, ink #080707, paper #fbfafa.
- **Do** pair every status colour with its word.
- **Do** keep layouts flat and tonal.

### Don't:
- **Don't** bring back blue #00a2e7 or magenta #ca1a70.
- **Don't** make it look like an institutional or university portal: no grey density, no bureaucratic forms.
- **Don't** add heavy shadows, layered cards or skeuomorphic effects.
- **Don't** use green or closed-red for anything other than the room's state.
