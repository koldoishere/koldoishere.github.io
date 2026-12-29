# Mosaic | Color Lab
Original AI-assisted portfolio study, using a fictional design palette. An interactive color palette and contrast checker for WCAG 2.x contrast criteria, not a complete accessibility certification. All assets are local CSS and HTML. No network access or tracking. Palette data stays in browser localStorage.

## Run
Serve this directory over HTTP, for example `python -m http.server 8000`, then visit the site. On Fieldwork, open its linked portfolio card.

- Edit five swatches with accessible native color pickers or hex inputs.
- Choose a preset or surprise palette, swap foreground/background, inspect five criteria, and apply a mathematically verified AA suggestion.
- View the sample components and export CSS or JSON.

## Verification
Run `node --test model.test.mjs app.test.mjs` for reference ratios, threshold decisions, suggestions, hex parsing, storage, export and highest-contrast pair selection. The synthetic DOM test checks swatch controls, presets, the sample and artwork updates. Use `node --check app.mjs` for syntax.

## Palette interaction
Text and Base on each swatch set the preview colors directly. The artwork uses the active palette, and the ratio links to the complete checks. Use highest contrast compares all ten distinct pairs and keeps the underlying palette intact. A best pair can still fail a threshold.
