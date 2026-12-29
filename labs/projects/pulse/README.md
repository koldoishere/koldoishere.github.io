# Pulse — Event operations studio

Original AI-assisted portfolio study, a fictional creative festival with original CSS geometry and entirely sample data. No real event, email sending, RSVP link, external service, or account is involved. All guest records are hypothetical; do not use real personal data.

## Run

From the directory: `python -m http.server 8000`, then open http://localhost:8000/.

- Local mock attendee workflow: search, RSVP filters/sorting, edit, add (up to 500 fictional records), delete, live counts, chart, reset.
- Program: day and session-type filters, original three-day fictional schedule.
- Invitation: local preview/print only, with no delivery or real signup.
- Export filtered fictional rows to CSV, with formula-leading cells neutralized.
- Responsive interface, keyboard navigable controls, semantic headings/table, reduced-motion rules.

## Tests
Run `node --test model.test.mjs dom.test.mjs` for ten model tests and five deterministic synthetic-DOM interaction suites, including capacity, input validation and focus restoration. Run `node --check app.mjs` for syntax checks. The environment lacks a usable Chromium executable, so actual browser rendering is not claimed.
