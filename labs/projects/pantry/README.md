# Pantry

An original AI-assisted portfolio interface study for a fictional local kitchen. The illustrated editorial design, CSS and SVG artwork are original; no third-party assets, web requests or back-end services are required.

## Run

From this folder run `python -m http.server 8000`, then open http://localhost:8000/. ES modules require an HTTP server.

- Add, edit, delete and filter pantry ingredients; use-first best-before dates are reminders, not food safety claims.
- Match six fictional recipe ideas to currently available inventory, filter by preference, and save meal ideas.
- Add missing ingredients or manual entries to a deduplicated shopping list, check off and remove items.
- Inventory, meal plan and shopping list persist in localStorage; no account or real customer data.
- Keyboard controls, labels and native dialogs, reduced-motion CSS; responsive single- and multi-column layout. Dietary filters label recipe ideas only, not allergy or medical guidance.

## Tests

Run `node --test test.mjs`, `node --check app.mjs`, and `node --check model.mjs`. Eight deterministic tests cover dates, use-first ordering, inventory CRUD/validation, diet matching, past-date exclusion, shopping deduplication and storage recovery. Static HTML/JS ID and label-reference checks were also run. An optional actual-browser regression is supplied as `browser.test.cjs` (Playwright plus a working Chromium required, optionally set PANTRY_CHROMIUM). Attempted launch returned an absent browser binary; a physical browser layout review or real browser interaction test was not performed here.

Second-pass regression: storage recovery keeps valid records and removes invalid/duplicate identities; named dialogs and stable keyboard focus are supplied. Browser focus assertions were added but not executed in this environment.
