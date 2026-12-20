## Context

Preact + Vite PWA, ~600 lines across `main.jsx`, `pages.jsx`, `style.css`, `strings.js`. No component library; one global stylesheet with CSS custom properties. Routing is a hand-rolled `pushState` switch in `App`. The installed app and the browser page are separate roots chosen by `display-mode: standalone`. Status arrives via SSE (`/api/events`). Shifts come from `/api/shifts?from&to`.

## Goals / Non-Goals

**Goals:** replace the visual world per the mockup; restructure tabs; keep every existing behaviour (presence, volunteer check-in, QR, push).

**Non-Goals:** attendee accounts (only the Profilo shell is prepared); backend or API changes; room capacity display (no data); dark-mode redesign beyond keeping the existing tokens legible (the ink board already works in both).

## Decisions

- **Restyle in place, no new framework.** Rewrite `style.css` around new tokens (`--ink`, `--paper`, `--ugo`, `--open`, `--closed`, `--tint`, `--disp`) and adjust JSX class names. Alternative (Tailwind/component lib) adds a dependency for ~50 lines of CSS.
- **Display face: Archivo (variable, width axis) from Google Fonts**, used only for the status word, big numerals, page titles and shift times; body stays `system-ui`. Self-host the woff2 under `web/public/fonts/` so the PWA works offline and sends no request to Google. Alternative: system condensed fonts are inconsistent across iOS/Android.
- **Profilo merges `Volunteer` and `Notifications`** into one `Profile` component in `pages.jsx`; `Notifications` moves from `main.jsx` unchanged in logic. `/volontari` → `history.replaceState` to `/profilo`.
- **Today strip** fetches `/api/shifts` for today on mount and on each status event change of `open`; positions are percentages of an 8:00–22:00 window, widened when a shift falls outside it.
- **Crest asset** copied to `web/public/comune-forlimpopoli.webp` (17 KB), rendered by one small `Credit` component used in Profilo and Landing.

## Risks / Trade-offs

- [Closed-state board needs the next shift's weekday] → reuse `day()`/`hm()` helpers; copy reviewed in `strings.js`.
- [Users with `/volontari` bookmarked or installed shortcut] → redirect keeps it working.
- [Crest caption wording implies a relationship] → ship the crest with "Comune di Forlimpopoli" only; add any "in collaborazione con / patrocinio" wording once the owner confirms it.
- [Archivo font file adds weight] → subset to Latin, one variable woff2 (~60 KB), cached by the service worker.

## Migration Plan

Static frontend deploy; rollback by redeploying the previous build. Update `DESIGN.md` and `.impeccable/design.json` to the new world after the build.
