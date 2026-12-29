# Circuit Canvas

An original, AI-assisted digital logic interface study. All data and exercises are synthetic educational examples. This is a browser simulation, not an electrical schematic for physical equipment.

## Run

Serve the project folder using `python -m http.server 8000`, then open `http://localhost:8000/`. ES modules need HTTP. No installation or third-party service is required.

## Features

- Six interactive circuits: half adder, full adder, AND, OR, XOR and NOT
- Live SVG logic gate/wire signals and current input/output values
- Complete truth tables with row loading, reset, and Boolean equations
- Six-question practice challenge, feedback, score and restart
- Responsive layout, keyboard controls, visible focus, accessible SVG descriptions and reduced motion

## Tests

`node --test logic.test.mjs` exhaustively verifies all 26 circuit input combinations, arithmetic equivalence for both adders, valid quiz options, and invalid input handling. `node --check app.mjs` verifies JavaScript syntax. Run `node ui.test.cjs` for DOM interaction checks (see script for harness scope). Browser testing is optional via `python browser_test.py` with Playwright/Chromium available.

Verification in the build environment: 9 Node tests covering all 26 truth-table combinations and 180 deterministic DOM/markup assertions passed. The real browser test could not launch because the environment has no Playwright Chromium executable; visual/real browser verification remains outstanding.
