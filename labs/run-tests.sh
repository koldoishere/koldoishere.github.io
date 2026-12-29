#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
run() { local project="$1"; shift; printf '\n=== %s ===\n' "$project"; (cd "projects/$project" && "$@"); }
run signal-atlas node --test model.test.mjs
run forma node --test tests/geometry.test.mjs tests/dom.test.mjs
run orchard node --test tests/model.test.cjs
run pocket-observatory node smoke.cjs
run museum-of-tomorrow node test-logic.cjs
run metroloom node test.mjs
run waypoint node --test model.test.mjs dom.test.mjs
run type-foundry node --test model.test.mjs
run circuit-canvas node --test logic.test.mjs
run circuit-canvas node ui.test.cjs
run tempo node test.mjs
run pantry node --test test.mjs
run filmstrip node test.mjs
run filmstrip node smoke.mjs
run paperplane node --test model.test.mjs
run orbit node --test model.test.mjs
run mosaic node --test model.test.mjs app.test.mjs
run gridline node --test model.test.mjs dom.test.mjs
run pulse node --test model.test.mjs dom.test.mjs
run shelf node --test model.test.mjs dom.test.mjs
run threadline node test.mjs
run threadline node smoke.mjs
run handoff node --test test.mjs
node --test gallery.test.mjs
node --check studio.mjs
node --check catalog.mjs
find projects -type f \( -name '*.js' -o -name '*.mjs' -o -name '*.cjs' \) -print0 | xargs -0 -n1 node --check
echo 'PASS: all 20 project suites and JS syntax checks.'
