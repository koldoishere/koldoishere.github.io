# Signal Atlas

An original, offline-friendly observability dashboard for a **fictional** environment. No network calls, live telemetry, secrets, authentication, or monitoring agents. Every metric and event is deliberately synthetic. Built with native HTML, CSS, SVG and JavaScript ES modules.

## Run
Open a static HTTP server in this directory (for example, `python3 -m http.server 8000`), then visit `http://localhost:8000`. The ES modules require HTTP rather than directly opening a file. Static hosting also works.

## Explore
- Compare the 6-, 12-, and 24-hour sample windows; toggle request volume and latency independently.
- Inspect any hour with the keyboard-accessible scrubber.
- Simulate a gateway incident, see the synthetic metrics and service health change, and inspect the injected event.
- Search events across title, service, ID, message and severity; filter by level.
- Reset to baseline. Small-screen layout, visible focus, reduced-motion preference, semantic data table and native dialog.

The metric cards show the fixed 24-hour snapshot independently of the selected trend window. The trend uses separate fixed normalized axes (requests / 3,000 and latency / 180ms), so the two lines are relative rather than directly comparable. Incident uptime is a defined scenario illustration, not a measurement.

## Tests
`node --test model.test.mjs` (Node 18+) runs deterministic checks of ranges, sample degradation, service health, event filtering, chart point bounds, and static checks for the chart labels and dialog title. No dependencies.

Optional browser regression: use a local Playwright install with Chromium, then run `node browser.test.cjs` (set `CHROMIUM_PATH` if needed). The test hosts its own temporary local server and writes screenshots under `/tmp` or `PREVIEW_DIR`. Browser verification was blocked in the original cloud environment because the Chromium binary was unavailable.

Original AI-assisted portfolio study; sample data is fictional.
