# Design

## Context

`web/src/main.jsx` renders `<App />` in standalone mode and `<Browser />` otherwise. `Browser` has no router. It shows `QrCheckin` when the URL has `?checkin` and `Landing` for everything else. `Calendar({ me })` in `pages.jsx` already decides by itself what each visitor may do:
- the "Aggiungi turno" button shows only when `me` is set;
- a shift is tappable for editing only when the server marks it `mine`, which `GET /api/shifts` works out from the session cookie.

## Goals / Non-Goals

**Goals:** reuse `Calendar` unchanged, and keep the browser side free of client-side routing.

**Non-Goals:** tabs or any other installed-app chrome in the browser; changes to `Calendar` itself.

## Decisions

- **Route by path in `Browser`**: `/calendario` shows the browser calendar view, and every other path behaves as today. The button and the back link are plain `<a href>` links that cause a full page load. The server already returns `index.html` for unknown paths, so this needs no `pushState`. The browser side has only two views, so a router would be overkill.
- **Pass the real `me` (`useMe()`), not `null`**: `mine` comes from the server, not from `me`. With `me={null}`, a volunteer whose browser holds a session could edit their own shifts but could not add new ones, which is inconsistent. Reading `/api/me` gives that volunteer the same tools as in the app, and visitors without a session (`me = null`) get the read-only calendar the spec requires.
- **Thin wrapper view**: a back link to `/` labelled with the place name, then `Calendar`, then `Credit`. No status board: the calendar is the content, and the landing page is one tap away.

## Risks / Trade-offs

- [Android with the PWA installed: `/calendario` might open in the installed app instead of the tab] → Following an in-page link in Chrome stays in the tab. Either way the visitor sees the calendar, so nothing breaks.
- [An extra `/api/me` request on the browser calendar] → It is one small request that the installed app already makes on every launch.
