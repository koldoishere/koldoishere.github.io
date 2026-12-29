# Shelf — A reading room

A distinct bookshop-editorial portfolio interface with original CSS/typographic cover art and a fictional six-book library. It is a local-only AI-assisted portfolio study, not a commercial reading service; the books, authors and data are invented.

## Run

```sh
python -m http.server 8000
```

Open http://localhost:8000/. No service dependencies, downloads, or accounts are required. Uses ES modules and browser localStorage.

## Working features

- Live text search, reading-status filters, collections and sort order
- Add, edit, remove books; title, author, publication year, original cover palette, pages and progress
- Create your own collection, then choose it when editing or creating books
- Live reading statistics and progress meters
- Browser localStorage; graceful session-only fallback if unavailable
- CSV export uses quoted values and neutralizes spreadsheet formula-leading strings
- Responsive keyboard-accessible controls, native dialog focus, reduced motion

## Checks

`node --test model.test.mjs` covers seed metrics, progress/status consistency, collections and CRUD, filters and sort, storage validation, and CSV quoting. `node --test dom.test.mjs` runs a deterministic synthetic DOM test of actual app event wiring (filter, collection creation, CRUD, status, and persistence); this is not browser rendering verification. `node --check app.mjs` checks syntax. No real browser claim unless verified; environment's Chromium executable is unavailable.
