# Circuit Canvas

An original, AI-assisted digital logic interface study. All data and exercises are synthetic educational examples. This is a browser simulation, not an electrical schematic for physical equipment.

## Run

Serve the project folder using `python -m http.server 8000`, then open `http://localhost:8000/`. ES modules need HTTP. No installation or third-party service is required.

## Features

- Six interactive circuits: half adder, full adder, AND, OR, XOR and NOT
- Step through each input state and watch the equation, SVG signals and active truth-table row change together
- Complete truth tables with row loading, reset, and Boolean equations
- Six practice challenges with feedback, score, circuit replay, a return link and restart
- Responsive layout, keyboard controls, visible focus, accessible SVG descriptions and reduced motion

## Tests

`node --test logic.test.mjs` exhaustively verifies all 26 circuit input combinations, arithmetic equivalence for both adders, valid quiz options, and invalid input handling. `node --check app.mjs` verifies JavaScript syntax. Run `node ui.test.cjs` for DOM interaction checks (see script for harness scope). Browser testing is optional via `python browser_test.py` with Playwright/Chromium available.

The DOM checks also cycle through every input combination, replay all six quiz circuits and check focus after transitions. They do not measure browser layout.
