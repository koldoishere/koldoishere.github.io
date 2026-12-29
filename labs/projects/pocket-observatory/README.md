# Pocket Observatory

A local-only budget scenario studio designed for exploring fictional personal spending. A warm-paper workspace, navy instrumentation, tactile data visualization and transparent calculations make the model approachable.

**Run:** Open `index.html` in a modern browser (Chromium, Firefox, or Safari supporting HTML dialog). No build, accounts, APIs, services, or network access required. For a local web server run `python -m http.server 8000` in this directory and open localhost:8000.

## Features

- January–March 2027 fictional budgets, editable monthly income and line-item expenses.
- Category chart and linked table filters; search and four-column sorting.
- Flexible spending scenario slider and calculated monthly savings and leftover; all changes are illustrative and do not alter the records.
- Local storage; guarded state loading, reset confirmation, and CSV export. CSV downloads contain only the currently selected month; values that resemble spreadsheet formulas are escaped.
- Desktop and mobile layouts, keyboard-accessible control alternatives, focus indicators, dialog labels, inline validation, focus restoration after filtering/editing/deleting, and reduced-motion support.

The original data is synthetic, all calculations are arithmetic examples, and the project is not financial advice. No payments, bank integrations, data collection, or real money transactions occur. Local storage is not a secure vault: avoid sensitive records.

## Testing

`node --check app.js` verifies syntax. Run `node tests.cjs` with Playwright and a Chromium binary installed (set `CHROMIUM_PATH` if needed). Browser tests exercise realistic UI actions and responsive layouts. Playwright is a development-only requirement.

`node smoke.cjs` runs deterministic model and event-handler tests (including persistence, CSV safety, sorting, filtering, focus restoration and inline validation; includes contrast-ratio checks for adjusted text colors) without third-party dependencies. It passed in the build environment. Full Playwright verification was attempted but could not launch Chromium because its runtime binary was missing; visual rendering and actual browser behavior remain unverified.

## Design

Navy editorial navigation, warm paper, restrained sage and gold, system typography, original SVG chart/mark, responsive grid, no remote asset dependencies.

Original AI-assisted portfolio study; sample data is fictional.
