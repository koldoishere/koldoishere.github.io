# Gridline — Spatial Studies

An original small conceptual room editor for the Koldo Portfolio Labs. Cream, muted graphite and green rule lines evoke an architectural studio; a catalogue, live drawing and inspector turn the layout into an interactive tool.

## Run
Serve the folder with any static HTTP server. For example:
```sh
python3 -m http.server 8080
```
Open `http://localhost:8080/`. ES modules need HTTP (not a direct file URL).

## Interactions
- Select a library object and click the room view to place it. Press the same library button twice to add it at the room centre with the keyboard.
- Select an item in the plan or the keyboard-accessible Layers list. Drag, enter X/Y positions in meters, or use nudge buttons. Rotate by 90°, remove, and resize the rectangular room.
- Snap to half-meter units or use quarter-meter placement. The room is bounded from 4–12 meters on each side; objects clamp to its edges.
- Floor area and open-floor percentage update from the union of axis-aligned furniture footprints; rugs are decorative and excluded. Overlaps are allowed by design. The tool is an illustrative concept, not structural, architectural compliance, or construction advice.
- Download JSON, an SVG concept drawing, or reset. State is saved locally in the browser when storage is available. No external dependencies or network requests.

## Verification
```sh
node --check app.mjs
node --check model.mjs
node --test model.test.mjs dom.test.mjs
```
Model tests cover initial area, move constraints, grid rounding, rotation, ID generation, removal, resizing, union area, invalid local-storage handling and pointer conversion. Synthetic DOM integration tests execute the actual app module with a small DOM test double: palette/layers render, keyboard-equivalent two-button placement, rotate/nudge/delete, canvas placement/drag, resize and reset. They do not replace actual browser or visual testing; browser rendering was not verified in this environment.

Original AI-assisted code and illustrations; all sample furniture concepts are fictional.

Independent source QA: 13 model/DOM-double tests now pass, covering prototype-key restoration, capacity and ID rollover, foreign-pointer drag prevention, focus after removal, and targeted text contrast. Browser rendering remains unverified.
