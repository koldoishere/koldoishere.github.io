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
- Select one of six thumbnails to change the featured object. Open the story to tour the full collection.
- Open a filtered gallery result to browse only matching objects. The tour keeps its original order until closed, even when a bookmark changes. Use Previous, Next or the left and right arrow keys.
- Save and unsave objects, persisted in the browser's localStorage; saved-only view
- Mobile-responsive layout, reduced-motion setting, visible focus, semantic controls, live result/selection announcements
- No network calls, personal data collection, accounts, analytics or third-party dependencies at runtime

## QA

`python3 tests.py` runs browser interactions using Python Playwright and Chromium. Dependencies are needed only for testing. Tests cover desktop/mobile layout, filters, keyboard/dialog interaction, bookmark persistence, and clean image loads.

All stories, artifacts and years are fictional. This is a portfolio project, not a representation of a real museum.

The dependency-free `node test-logic.cjs` runs 40 application logic checks using a small DOM test double. It does not substitute for visual, keyboard, or browser-render QA. In the build environment, all 40 checks passed, including thumbnail selection, keyboard navigation and filtered tours.

Original AI-assisted portfolio study; sample data is fictional.

The [gallery field notes](../../FIELD-NOTES.md) cover the shared Chrome preview and distinguish it from optional local browser scripts.
