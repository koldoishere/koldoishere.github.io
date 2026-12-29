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
- Play the silent storyboard, scrub to pause, step between cuts and jump from playback to the current shot’s editor. Reduced motion disables the slow push into each frame.
- Runtime, proportional timeline and start/end timecodes computed from shot durations
- Local storage, JSON export, print layout, no external calls or assets
- Focus indication, reduced motion and accessible action labels

## Tests and limits
Run `node test.mjs` for model checks including exact cut boundaries and end-of-sequence behavior. Run `node smoke.mjs` for entry-point checks covering editing, timecodes, keyboard focus, export, deletion, playback, scrubbing and choosing a shot from the player. This script uses a small DOM double and a simulated animation clock. It does not verify native dialog layout or playback timing on hardware.
