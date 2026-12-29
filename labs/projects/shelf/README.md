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
Run `node --test model.test.mjs dom.test.mjs` for progress and status rules, collections, search and sorting, stored data and CSV quoting. Synthetic DOM tests exercise filters, editing, bookmark changes, persistence and focus. Use `node --check app.mjs` for syntax.

## Quick bookmark
The cover and bookmark at the top follow the chosen in-progress book. Saving its last page marks it finished. Filtering the library leaves the in-progress page input alone. The DOM tests check selection, persistence, completed books, empty state and focus.
