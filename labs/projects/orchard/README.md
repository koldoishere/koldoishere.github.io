# Orchard — a little grows every day

A locally stored botanical journal for tending houseplants. Orchard is designed around small daily actions: check care reminders, mark a watering, and return to a calmer garden.

## Run

Open `index.html` in a modern browser, or serve the directory:

```sh
python -m http.server 8080
```

Navigate to http://localhost:8080/. No packages, backend, account, external data or API keys are required. The initial four plants are fictional examples. Care intervals are user-defined reminders, not prescriptive plant-care or horticultural guidance.

## Features

- Illustrated SVG plant cards with a botanical editorial design.
- Live care counts, due/on-track filters, name/type/location search and two sort modes.
- Create, edit and remove plants; schedule care every 1–90 days.
- Mark watering once a day to calculate the next care date and append an immutable watering note.
- Calendar with month navigation and projected recurring watering days, including today's overdue reminders.
- Local device storage, responsive layout, keyboard support, dialog labels, focused controls and reduced-motion styles.
- No personal data leaves the device. Delete a plant to remove it from the collection; journal entries remain as historical notes. Clearing browser/site storage deletes journal data.

## Project structure

- `index.html`: accessible app shell and editor dialog
- `style.css`: responsive botanical interface
- `model.js`: storage validation, date arithmetic, care and journal operations
- `app.js`: DOM rendering, original plant illustrations and interaction handlers
- `tests/model.test.cjs`: Node test runner
- `tests/browser.py`: Playwright Chromium browser integration test

## Tests

```sh
node --test tests/model.test.cjs
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

You can point to an existing Chromium installation with `ORCHARD_CHROMIUM=/path/to/chromium`. The test uses a local file URL and writes screenshots to the system temporary directory. Browser contexts use isolated storage.

Verification on the build environment: model test suite passed all seven tests, and both scripts passed Node syntax checks. Browser launch was attempted using the present system wrapper but its Chromium executable was missing, so the browser suite and actual viewport screenshots are not verified in that environment. All code and SVG illustrations are original.

Original AI-assisted portfolio study; sample data is fictional.

Second-pass regression: duplicate stored identities are removed while valid plants survive; editor and calendar focus are preserved across re-rendering. Browser focus assertions are supplied but were not executed in this environment.
