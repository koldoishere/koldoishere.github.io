# Forma · Geometry Studio

A front-end laboratory for visualizing cubic Bézier curves. Four editable points, De Casteljau construction, Bernstein weights, sample-density controls, parameter stepping/animation and standalone SVG export. Original editorial design, native browser controls, keyboard-accessible point editor and responsive layout. No accounts, dependencies, external assets or remote data.

## Run

From this directory:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. ES modules are served with HTTP; double-clicking index.html is not the supported entry point in browsers restricting local modules.

## Interactions

- Drag the four handles or focus a handle and use arrows (Shift+arrow moves 10 px).
- Enter coordinates precisely, select presets, or reset to Sweep.
- Scrub t between 0 and 1, step by .05, or play the trace at half, normal or double speed. The speed button cycles through the three settings.
- Undo or redo up to 50 shape edits while keeping the current t. A drag counts as one edit. With a handle focused, Ctrl/Cmd+Z undoes and Shift+Ctrl/Cmd+Z redoes.
- Toggle construction lines, tangent, sample markers and parameter intervals (24 intervals means 23 interior markers).
- Export the full cubic curve as an independent SVG.
- Inspect the current point, estimated arc length, unit tangent and Bernstein weights.

The SVG coordinates use positive x rightward, positive y downward. Arc length is numerically approximated via polyline sampling; the derivative is undefined in direction where speed is zero. Sample points are evenly spaced in parameter t, not by arc length. All computations and edits are local.

## Tests

```sh
node --test tests/geometry.test.mjs tests/dom.test.mjs
```

The DOM test is a deterministic synthetic harness for state and keyboard handlers; it does not establish visual layout or native browser behavior.

Optional browser regression requires Playwright and Chromium (set CHROMIUM_PATH if not installed at /usr/bin/chromium):

```sh
node tests/browser.cjs
```

The browser regression launches its own local test HTTP server. No deployment or network service is needed. A missing Chromium executable in the build environment prevented this browser regression from running; the mathematical and synthetic DOM suites now cover 17 cases, including history and mid-playback speed changes.

Original AI-assisted portfolio study; sample data is fictional.
