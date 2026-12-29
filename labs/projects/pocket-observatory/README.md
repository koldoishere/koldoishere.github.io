# Pocket Observatory

A local-only budget scenario studio designed for exploring fictional personal spending. A warm-paper workspace, navy instrumentation, tactile data visualization and transparent calculations make the model approachable.

**Run:** Open `index.html` in a modern browser (Chromium, Firefox, or Safari supporting HTML dialog). No build, accounts, APIs, services, or network access required. For a local web server run `python -m http.server 8000` in this directory and open localhost:8000.

## Features

- January–March 2027 fictional budgets, editable monthly income and line-item expenses.
- Select a slice or legend item to show its share of monthly spending and filter the ledger. Use the adjacent link to reach the matching rows. The ledger also supports search and four-column sorting.
- Choose any combination of food, transport, lifestyle and other spending. The slider reduces the selected expenses only. The comparison shows total flexible spending before and after the modeled cut. Housing, bills and recorded expenses stay unchanged.
- Local storage; guarded state loading, reset confirmation, and CSV export. CSV downloads contain only the currently selected month; values that resemble spreadsheet formulas are escaped.
- Desktop and mobile layouts, keyboard-accessible control alternatives, focus indicators, dialog labels, inline validation, focus restoration after filtering/editing/deleting, and reduced-motion support.

The original data is synthetic, all calculations are arithmetic examples, and the project is not financial advice. No payments, bank integrations, data collection, or real money transactions occur. Local storage is not a secure vault: avoid sensitive records.

## Testing

`node --check app.js` verifies syntax. Run `node tests.cjs` with Playwright and a Chromium binary installed (set `CHROMIUM_PATH` if needed). Browser tests exercise realistic UI actions and responsive layouts. Playwright is a development-only requirement.

`node smoke.cjs` runs deterministic model and event-handler tests (including scenario scope and reset, category shares, persistence, CSV safety, sorting, filtering, focus restoration, inline validation and selected text contrast ratios) without third-party dependencies. It passed in the build environment. The optional Playwright script could not launch because the local Chromium executable was missing. The [gallery field notes](../../FIELD-NOTES.md) record the separate managed Chrome checks, including the change to savings when Food is excluded.

## Design

Navy editorial navigation, warm paper, restrained sage and gold, system typography, original SVG chart/mark, responsive grid, no remote asset dependencies.

Original AI-assisted portfolio study; sample data is fictional.
