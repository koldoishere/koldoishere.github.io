# Filmstrip — visual storyboard studio

Filmstrip is an original AI-assisted interface study, a silent storyboard planner using geometric SVG compositions rather than source media, fictional sample scenes, and no service dependencies. No music or audio is included.

## Run
Serve the directory with a static server (the application uses native ES modules):
```sh
python -m http.server 8000
```
Open http://localhost:8000/.

## Features
- Responsive shot library with six shot types and six original palettes
- Select a card or timeline block to inspect and edit title, seconds, type, look, and direction notes
- Add, duplicate, delete, drag to reorder, or use Earlier/Later keyboard-accessible buttons
- Runtime, proportional timeline and start/end timecodes computed from shot durations
- Local storage, JSON export, print layout, no external calls or assets
- Focus indication, reduced motion and accessible action labels

## Tests and limits
Run `node test.mjs` for 13 deterministic model checks and `node smoke.mjs` for actual entry-point interaction logic using a small DOM double (26 assertions including focus restoration; not rendered browser QA). The UI is implemented in native browser DOM and SVG. Chromium is unavailable in the build environment, so full rendered and interaction QA was not independently verified here. This is a portfolio demo, not a commercial production tool.
