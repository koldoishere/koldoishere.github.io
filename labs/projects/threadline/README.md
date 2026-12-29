# Threadline · Pattern atelier

Original AI-assisted portfolio interface study: an interactive, geometric textile pattern designer. All motifs are original mathematical SVG shapes; there are no external assets, network requests, or accounts.

## Run
Serve this directory with `python -m http.server 8000` and visit `http://localhost:8000`. ES modules require HTTP.

- Select ink and motif, rotate it, then click tiles (arrow keys and Enter/Space work too).
- Customize all five palette colors; choose a resolution, symmetry and deterministic seed. Symmetry/resolution changes regenerate the swatch (undo is available). Mirrored and rotated pairs transform the motif itself, while single center-axis cells retain one motif. Older saved swatches are migrated without changing their artwork.
- Undo/redo edits, save up to 24 local swatches, load/delete, preview tiled repeats and download a standalone SVG. No data leaves the browser.

## Verification
`node --test test.mjs` runs nine model tests covering seed determinism, all six-to-sixteen resolutions and five symmetries, immutable painting, exact persistence roundtrip, invalid data, SVG repeat and dimensions. `node smoke.mjs` adds 24 deterministic DOM-double interaction/state assertions. JS syntax and HTML references are checked. Real browser render is not verified in this cloud environment if Chromium is unavailable.
