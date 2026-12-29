# Handoff — Spec Desk
An original AI-assisted independent product-design portfolio study. All six sample components are fictional. No real project information, external account or network service is needed.

## Run
From this folder run `python -m http.server 8000` and open http://localhost:8000/. ES modules need HTTP.

## Features
- Search names, categories, descriptions, and acceptance criteria; filter by Draft, Review, Ready, or Shipped.
- Add, edit or delete component specs. Edit criteria (one per line) and check tasks; progress updates instantly.
- Four editable hex color tokens, live preview and contrast ratios with normal/large AA/AAA text thresholds.
- Export an independent JSON bundle or Markdown spec sheet. LocalStorage remembers local edits.
- Responsive, keyboard-accessible controls, native modal, reduced-motion CSS and original geometric artwork.

Contrast evaluation is limited to the two selected color pairs; it is not a comprehensive accessibility audit. The project is a portfolio demo, not production software. No remote data is collected.

## Verification
Run `node test.mjs`, `node --check app.mjs`, `node --check model.mjs`. Nine deterministic model tests cover filtering, CRUD, progress, validation, local persistence recovery, text contrast, and Markdown escaping and per-occurrence completion reconciliation for duplicate criteria. Real browser visual/interaction testing was unavailable because Chromium's executable is missing.
