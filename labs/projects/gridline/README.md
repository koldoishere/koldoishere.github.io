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
Run `node --test model.test.mjs dom.test.mjs`. Model checks cover room area, placement, snapping, rotation, capacity, resizing, overlapping objects, invalid stored data and pointer coordinates. Synthetic DOM checks exercise placement, drag cancellation, undo, redo, layer editing, focus and reset. Use `node --check app.mjs` for syntax.

All sample furniture concepts are fictional. The code and illustrations are original AI-assisted work.

## Refinement
Undo and redo keep up to 50 edits in memory. Use the toolbar or Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z outside text fields. A complete drag is one edit and cancelling a drag restores its starting position. The drawing and SVG export rotate cushion and other furniture details with the floor plan. Narrow screens have direct navigation to the plan, object library and inspector.
