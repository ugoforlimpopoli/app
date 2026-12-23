## Context

Preact + Vite PWA, ~600 lines across `main.jsx`, `pages.jsx`, `style.css`, `strings.js`. No component library; one global stylesheet with CSS custom properties. Routing is a hand-rolled `pushState` switch in `App`. The installed app and the browser page are separate roots chosen by `display-mode: standalone`. Status arrives via SSE (`/api/events`). Shifts come from `/api/shifts?from&to`.

## Goals / Non-Goals

**Goals:** replace the visual world with the Beach club comps (https://claude.ai/artifact/F9s7xapyUWkj84D2aCh6yV, row 1) and the direction contract in `.impeccable/surfaces/web-src-main-jsx.md`; restructure tabs; keep every existing behaviour (presence, volunteer check-in, QR, push).

**Non-Goals:** attendee accounts (only the Profilo shell is prepared); backend or API changes; room capacity display (no data); naming the next volunteer on the closed board (the comps show it, but `/api/status` `next` carries only `start`/`end`).

## Decisions

- **Restyle in place, no new framework.** Rewrite the tokens in `style.css` for the Beach club (`--ugo`, `--ugo-text`, `--bg`, `--fg`, `--soft`, `--tint`, `--line`, `--open`, `--closed`, `--disp`) and adjust JSX class names; the Notice Board's `--ink`/`--paper` surfaces go. Alternative (Tailwind/component lib) adds a dependency for ~50 lines of CSS.
- **One `Awning` component** draws the stripes (`repeating-linear-gradient(90deg, var(--ugo) 0 26px, var(--bg) 26px 52px)`) and the scalloped valance (one inline SVG pattern), with a `rolled` variant (a 22px bar) for the closed room. Stato, Profilo, Calendario and the landing header reuse it. Text never sits on the stripes: the status sits on the white name board (2px `--fg` border, 18px radius).
- **Display face: Bricolage Grotesque** (OFL, variable), replacing Archivo, used only for big times, page titles and the avatar initial; body, buttons and tabs stay `system-ui`. Self-hosted as one Latin-subset woff2 under `web/public/fonts/` so the PWA works offline and sends no request to Google.
- **Room-closing action set apart.** On Profilo, "Chiudo l'aula" / "Me ne vado" sits a full section gap below the stay-longer controls, so a one-handed slip cannot close the room (critique F3).
- **Time left** on Profilo is computed in the browser from `volunteer_until` and refreshed by a one-minute interval while the volunteer is checked in; no API change.
- **"Avvisami quando apre"** is a link to `/profilo#notifiche`; Profilo scrolls the notification section into view on that hash. It replaces the disabled check-in buttons on a closed Stato.
- **Dark mode** keeps the world: neutral dark grey page, stripes alternate UGO red with the page colour, the board becomes the dark surface with a light 2px border, and status colours use their lighter on-dark variants.
- **Profilo merges `Volunteer` and `Notifications`** into one `Profile` component in `pages.jsx`; `Notifications` moves from `main.jsx` unchanged in logic. `/volontari` → `history.replaceState` to `/profilo`.
- **Today strip** fetches `/api/shifts` for today on mount and on each status event change of `open`; positions are percentages of an 8:00–22:00 window, widened when a shift falls outside it. Overlapping shifts go on rows by first fit (a shift takes the first row whose last shift ended by its start); the track grows one row per row used.
- **Crest asset** copied to `web/public/comune-forlimpopoli.webp` (17 KB), rendered by one small `Credit` component used in Profilo and Landing.

## Risks / Trade-offs

- [Closed-state board needs the next shift's weekday] → reuse `day()`/`hm()` helpers; copy reviewed in `strings.js`.
- [Users with `/volontari` bookmarked or installed shortcut] → redirect keeps it working.
- [Crest caption wording implies a relationship] → ship the crest with "Comune di Forlimpopoli" only; add any "in collaborazione con / patrocinio" wording once the owner confirms it.
- [Bricolage font file adds weight] → subset to Latin, one variable woff2, cached by the service worker; `archivo.woff2` is deleted.
- [Stripes are loud and can hurt legibility] → stripes only in the awning band; every word sits on the board or the plain page.
- [Users see a second restyle days after the Notice Board shipped] → visual only; every action stays where the spec puts it.

## Migration Plan

Static frontend deploy; rollback by redeploying the previous build. After the build, the impeccable finish review checks it against the comps, then `DESIGN.md` and `.impeccable/design.json` are rewritten to the Beach club world.
