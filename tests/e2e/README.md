# UI regression suite

`npm run test:e2e` builds the app and runs these checks in Chromium at 360, 390, 834 and 1440 px:
navigation on every device size, horizontal overflow, layout collisions, dialog keyboard behaviour,
error states with Try again, toasts, focus rings, page titles, upload limits, axe accessibility,
and the feed card (one-line byline, 44 px actions, optimistic Raise, delete without reload).

The suite needs no backend. `playwright.config.mjs` starts the app with demo mode on
(`NEXT_PUBLIC_ENABLE_DEMO_AUTH=true`) and Supabase unset. Tests opt in per browser with
`localStorage` switches (`citisense:demo-session`, `citisense:demo-data`); see
`src/core/lib/demoMode.js`. Demo mode is off in production.

Add a check here whenever you fix a UI bug, so it stays fixed.
