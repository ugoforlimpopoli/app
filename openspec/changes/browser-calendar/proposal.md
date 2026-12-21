# Proposal

## Why

In a browser tab the site only shows the install page. The calendar lives in the installed app, so someone who just wants to know who is on shift this week has to install a PWA first. A read-only calendar in the browser answers that question at once. It also gives `/calendario` a link that can be shared in group chats.

## What Changes

- The browser landing page gets a secondary button, "Vedi i turni", that opens the shift calendar in the same tab. Installing stays the primary action.
- `/calendario` opened in a browser tab (not the installed app) shows the same week calendar as the installed Calendario tab, with a link back to the landing page and the crest at the foot.
- Visitors who are not signed in see the calendar read-only, as in the installed app. A volunteer whose browser already has a session gets the same shift tools as in the app, because the calendar reads `/api/me` the way the app does.
- Out of scope: the QR arrival page and the other installed-app routes (`/`, `/profilo`) in the browser, which keep showing the landing page.

## Capabilities

### New Capabilities
- `landing-page`: the page shown in a browser tab. This change adds the requirement for the browser calendar. The in-flight `redesign-ui` change also adds requirements to this capability. Both use ADDED with different requirement names, so either change can be archived first.

### Modified Capabilities
_None._ `openspec/specs/` is still empty.

## Impact

- `web/src/main.jsx`: `Browser` routes `/calendario` to a new small browser-calendar view, and `Landing` gets the button.
- `web/src/strings.js`: the button label and the back-link label.
- `web/src/style.css`: at most a rule for the back link.
- No backend change. The server already returns `index.html` for unknown paths, and `GET /api/shifts` is public.
