# Tasks

## 1. Browser calendar

- [x] 1.1 Add the "Vedi i turni" button label and the back-link label to `web/src/strings.js`; verify no hard-coded Italian in the new JSX
- [x] 1.2 Route `/calendario` in `Browser` to a view with a back link to `/`, `Calendar` with `me` from `useMe()`, and `Credit`. Verify with `npm run build` and with a local backend: in a browser tab without a session, `/calendario` shows this week's shifts, has no "Aggiungi turno", lets you change week, and its back link returns to the landing page
- [x] 1.3 Add the secondary "Vedi i turni" link to `Landing`, after the features (and after "Apri nell'app" when shown). Verify with screenshots at 390×844 that it opens `/calendario` and the install action stays the most prominent one
- [x] 1.4 Turn the crest into a small footer pinned to the bottom of short pages (landing, QR arrival, browser calendar, Profilo; above the tab bar in the installed app): crest + "Comune di Forlimpopoli" · "Maintained with ❤️ by @niccolozanotti" linking to the repo · `v<version>+<short sha>` (sha from `GIT_SHA` in CI, `git` locally). Verify the built bundle carries the version, and check `/calendario` with an empty week and Profilo at 390×844

## 2. Checks

- [x] 2.1 Run `openspec validate browser-calendar --strict` and confirm it passes

## Workflow follow-up

- Archive after `redesign-ui` or before it; both only ADD to `landing-page`.
