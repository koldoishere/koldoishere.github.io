# Museum of Tomorrow · MOT/2074

An original fictional museum catalogue and speculative-design portfolio concept. Six imagined artifacts, original vector illustration, editorial typography, Swiss-inspired layout, and a working client-side archive.

## Run

Open `index.html` directly in a modern browser, or serve this directory with:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000. No build, external assets, APIs, or credentials are needed.

## Features
- Original vector artifact illustrations, fabricated descriptions and dates
- Live category and text filtering (including material, story, year and name), with clear empty states
- Featured object and exhibit details in a keyboard-operable native dialog, including sequential browsing
- Save and unsave objects, persisted in the browser's localStorage; saved-only view
- Mobile-responsive layout, reduced-motion setting, visible focus, semantic controls, live result/selection announcements
- No network calls, personal data collection, accounts, analytics or third-party dependencies at runtime

## QA

`python3 tests.py` runs browser interactions using Python Playwright and Chromium. Dependencies are needed only for testing. Tests cover desktop/mobile layout, filters, keyboard/dialog interaction, bookmark persistence, and clean image loads.

All stories, artifacts and years are fictional. This is a portfolio project, not a representation of a real museum.

The dependency-free `node test-logic.cjs` runs 31 application logic checks using a small DOM test double. It does not substitute for visual, keyboard, or browser-render QA. In the build environment, all 31 passed, JavaScript parsed, and all six SVGs parsed/rasterized. Browser regression execution was blocked because the system Chromium wrapper had no installed browser binary. Run the real `tests.py` suite in an environment with Chromium before calling browser QA complete.

Original AI-assisted portfolio study; sample data is fictional.
