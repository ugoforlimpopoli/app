## 1. Foundations

- [x] 1.1 Add Archivo variable woff2 (Latin subset) under `web/public/fonts/` with `@font-face`, and copy the crest to `web/public/comune-forlimpopoli.webp`; verify both load in `npm run build` output
- [x] 1.2 Rewrite `web/src/style.css` around the new tokens (ink, paper, UGO red, open/closed, tint, display face), light and dark; verify `npm run build` passes
- [x] 1.3 Add/rename strings in `web/src/strings.js` (Profilo, chiude alle, apre … alle, Strumenti volontari, Accedi note, landing pitch lines, crest label); verify no hard-coded Italian in JSX

## 2. Navigation

- [x] 2.1 Tabs Stato/Calendario/Profilo with `aria-current`, `/volontari` → `/profilo` redirect; verify by opening both paths in standalone mode
- [x] 2.2 `Credit` component with crest + "Comune di Forlimpopoli"; verify it renders on Profilo and landing only

## 3. Stato

- [ ] 3.1 Status board (stamp, big time, present count, volunteers) for open and closed states; verify with the room open and closed against a local backend
- [x] 3.2 Today's shifts strip with now marker and empty state; verify with 0, 1 and 2 shifts today
- [ ] 3.3 Move check-in controls below the strip and remove notifications from Stato; verify QR check-in and leave still work

## 4. Calendario and Profilo

- [ ] 4.1 Restyle Calendario as week strip + selected day list with "Chiusa" gaps; keep add/edit/delete for volunteers; verify creating and deleting a shift
- [ ] 4.2 Build Profilo for guests (notifications + Accedi + note) and volunteers (badge, check-in/out, name, QR, reminder, Esci); verify every former Volontari action still works

- [x] 4.3 Appearance setting (Sistema/Chiaro/Scuro) in Profilo, persisted and applied before first paint; neutral dark greys; verify by switching and reloading
- [x] 4.4 UGO logo in the Stato board header; verify on screenshot

## 5. Landing page

- [ ] 5.1 Redesign the browser landing (ink header, pitch, Android button / iPhone numbered steps with iOS 18 disclosure / desktop) ; verify on iOS Safari and Android Chrome widths via screenshots
- [x] 5.2 QR arrival state: status board, check-in result, then install steps; verify by opening `/checkin?k=<code>` in a browser tab

## 6. Finish

- [ ] 6.1 Run `/impeccable polish` and `/impeccable audit` on the built screens at 390×844 and fix findings
- [x] 6.2 Update `DESIGN.md` and `.impeccable/design.json` to the new world; verify `impeccable context` reports no stale sidecar
