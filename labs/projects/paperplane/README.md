# Paperplane — Form Studio
Original AI-assisted interface study by Koldo. Design and validate a fictional form locally, switch between wide/narrow previews, add/edit/remove/reorder fields, save a draft to localStorage, and export an answer-free JSON schema. No server, no data transmission, and sample answers are only temporary DOM values. Test submission performs local validation and clears successful sample answers. All visual design is original HTML/CSS and SVG.
## Run
Serve this directory via `python -m http.server 8000` then open http://localhost:8000/ (ES modules require HTTP).
## Check
`node --test model.test.mjs` covers state sanitation, persistence fallback, reorder, options, validation, and schema export, unique collision-free preview IDs, stable duplicate-ID restoration, and empty required-dropdown validation (11 model tests). `node --check app.mjs` checks module syntax. Actual visual/browser behavior requires a browser; Chromium is unavailable in the build environment.

Optional browser regression: `node browser.test.cjs` (requires Playwright and Chromium; optionally set `PAPERPLANE_CHROMIUM` to your installed executable). The attempted run using `/usr/bin/chromium` failed to start because `/usr/lib/chromium/chromium` is absent, so the browser assertions have not been verified.
