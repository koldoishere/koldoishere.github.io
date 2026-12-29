# Mosaic | Color Lab
Original AI-assisted portfolio study, using a fictional design palette. An interactive color palette and contrast checker for WCAG 2.x contrast criteria, not a complete accessibility certification. All assets are local CSS and HTML. No network access or tracking. Palette data stays in browser localStorage.

## Run
Serve this directory over HTTP, for example `python -m http.server 8000`, then visit the site. On Fieldwork, open its linked portfolio card.

- Edit five swatches with accessible native color pickers or hex inputs.
- Choose a preset or surprise palette, swap foreground/background, inspect five criteria, and apply a mathematically verified AA suggestion.
- View the sample components and export CSS or JSON.

## Verification
Run `node --test model.test.mjs app.test.mjs` for contrast math, reference values, WCAG threshold edge cases, suggestion verification, hex parsing, storage and CSS export. `node --check app.mjs` checks JS syntax. Real browser rendering has not been verified because the cloud Chromium runtime is absent.
