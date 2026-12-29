# Paperplane — Form Studio
Original AI-assisted interface study by Koldo. Design and validate a fictional form locally, switch between wide/narrow previews, add/edit/remove/reorder fields, save a draft to localStorage, and export an answer-free JSON schema. No server, no data transmission, and sample answers are only temporary DOM values. Test submission performs local validation and clears successful sample answers. All visual design is original HTML/CSS and SVG.
## Run
Serve this directory via `python -m http.server 8000` then open http://localhost:8000/ (ES modules require HTTP).
## Check
Run `node --test model.test.mjs` for draft restoration, question ordering and duplication, private sample answers, validation and schema export. The synthetic DOM test runs the studio's event handlers. Use `node --check app.mjs` for module syntax.

The optional `node browser.test.cjs` regression requires Playwright and Chromium. Set `PAPERPLANE_CHROMIUM` if using a local executable.

## Editing refinements
Phone layouts include sticky links to form details, questions and the test form. Select a question to focus its label or duplicate it with independent options. Sample answers survive reordering and label edits in the current DOM only. Switching a field type, removing that question, restoring the sample, clearing answers or passing validation clears the affected answers.
