# Type Foundry — The typography laboratory

An original interactive type system studio built as an independent, AI-assisted interface study. It uses **only system font stacks**, CSS and JavaScript—no dependencies, hosted assets, external APIs or user data.

## Features

- Create an eight-step modular scale by adjusting its base and ratio.
- Choose a heading and body font family, tweak tracking and leading, and preview responsive editorial layouts.
- Edit the headline and compare the two type families, or inspect every scale step.
- Choose text/background colors, swap them, and assess WCAG contrast guidance for normal and large text.
- When normal text falls below 4.5:1, adjust the ink toward black or white while preserving the paper color. The action uses the unrounded contrast value.
- Jump between controls, specimen and export. The masthead previews the chosen font pairing and scale ratio.
- Copy or download the resulting CSS design tokens.
- Preferences persist locally; Reset restores the default specimen.

## Launch

From this folder: `python -m http.server 8000`; open http://localhost:8000.
The HTTP server is necessary for JavaScript module imports. All interaction runs in the browser.

## Verify

`node --test model.test.mjs` checks modular arithmetic, font selection, settings bounds, WCAG contrast formulas and CSS output. `node --check app.mjs` checks syntax.

An optional browser regression harness lives at `browser-test.cjs` (requires Playwright and its browser). Run rendering and browser interaction checks separately from the model tests. Contrast guidance covers chosen specimen text/background only, not a certification of overall accessibility. At narrow screen widths some specimen text is capped to fit the viewport; exported CSS retains the selected scale.
