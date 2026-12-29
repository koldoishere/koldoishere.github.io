# Pantry

An original AI-assisted portfolio interface study for a fictional local kitchen. The illustrated editorial design, CSS and SVG artwork are original; no third-party assets, web requests or back-end services are required.

## Run

From this folder run `python -m http.server 8000`, then open http://localhost:8000/. ES modules require an HTTP server.

- Add, edit, delete and filter pantry ingredients; use-first best-before dates are reminders, not food safety claims.
- Open the date check to see past reminders and dates within two days. Choose All ingredients to return to the full inventory.
- Match six fictional recipe ideas to inventory, filter by diet or availability, expand the ingredients and save meal ideas.
- Add missing ingredients or manual entries to a deduplicated shopping list, check off and remove items.
- Inventory, meal plan and shopping list persist in localStorage; no account or real customer data.
- Keyboard controls, labels and native dialogs, reduced-motion CSS; responsive single- and multi-column layout. Dietary filters label recipe ideas only, not allergy or medical guidance.

## Tests

Run `node --test test.mjs`, `node --check app.mjs`, and `node --check model.mjs`. Deterministic tests cover dates, reminder filters, inventory changes and validation, diet matching, past-date exclusion, shopping deduplication and storage recovery. Static HTML/JS ID and label-reference checks were also run. An optional actual-browser regression is supplied as `browser.test.cjs` (Playwright plus a working Chromium required, optionally set PANTRY_CHROMIUM).
