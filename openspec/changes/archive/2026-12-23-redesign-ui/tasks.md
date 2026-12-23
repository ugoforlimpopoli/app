## 1. Foundations

- [x] 1.1 Replace `web/public/fonts/archivo.woff2` with a Latin-subset Bricolage Grotesque variable woff2 and its `@font-face`; the crest stays at `web/public/comune-forlimpopoli.webp`; verify both load in `npm run build` output
- [x] 1.2 Rewrite the tokens in `web/src/style.css` for the Beach club (UGO red, white, warm neutrals, open/closed, display face), light and dark; verify `npm run build` passes
- [x] 1.3 Add/rename strings in `web/src/strings.js` (Profilo, chiude alle, apre … alle, Strumenti volontari, Accedi note, landing pitch lines, crest label); verify no hard-coded Italian in JSX
- [x] 1.4 `Awning` component (stripes, scalloped valance, `rolled` variant) and strings for "Avvisami quando apre" and the time left; verify it renders at 390px with no text on the stripes

## 2. Navigation

- [x] 2.1 Tabs Stato/Calendario/Profilo with `aria-current`, `/volontari` → `/profilo` redirect; verify by opening both paths in standalone mode
- [x] 2.2 `Credit` component with crest + "Comune di Forlimpopoli"; verify it renders on Profilo and landing only

## 3. Stato

- [x] 3.1 Brand bar (UGO logo, room name, date) over the awning; status board as the white name board on the awning when open, and on the page under the rolled awning when closed; verify with the room open and closed against a local backend, including a live close
- [x] 3.2 Restyle today's strip and put overlapping shifts on separate rows; verify with 0, 1, 2 separate and 2 overlapping shifts
- [x] 3.3 Check-in controls below the strip, notifications removed from Stato, and on a closed room the hint plus "Avvisami quando apre" (to `/profilo#notifiche`) instead of disabled buttons; verify QR check-in, leave and the link

## 4. Calendario and Profilo

- [x] 4.1 Calendario under the awning header: week strip + selected day list with "Chiusa" gaps; keep add/edit/delete for volunteers; verify creating and deleting a shift
- [x] 4.2 Profilo under the awning header for guests (notifications + Accedi + note) and volunteers (badge, end time large with time left, stay buttons, check-out set apart, name, QR, reminder, Esci); verify every former Volontari action still works and the time left updates
- [x] 4.3 Appearance setting (Sistema/Chiaro/Scuro) in Profilo, persisted and applied before first paint; neutral dark greys; verify by switching and reloading
- [x] 4.4 Dark mode for the Beach club (stripes, board, status colours); verify Stato and Profilo in Scuro

## 5. Landing page

- [x] 5.1 Redesign the browser landing (awning header with logo, pitch, Android button / iPhone numbered steps with iOS 18 disclosure / desktop); verify on iOS Safari and Android Chrome widths via screenshots
- [x] 5.2 QR arrival state: status board, check-in result, then install steps; verify by opening `/checkin?k=<code>` in a browser tab

## 6. Finish

- [x] 6.1 Run `/impeccable polish` and `/impeccable audit` on the built screens at 390×844 and fix findings
- [x] 6.2 Impeccable finish review against the Beach club comps and the direction contract; fix what it sends back
- [x] 6.3 Rewrite `DESIGN.md` and `.impeccable/design.json` for the Beach club; verify `impeccable context` reports no stale sidecar
