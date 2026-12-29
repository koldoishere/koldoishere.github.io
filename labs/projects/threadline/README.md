# Threadline · Pattern atelier

Paint geometric textiles and export a repeating vector pattern. All six motifs use original mathematical SVG geometry.

Serve the full collection as described in the [gallery README](../../README.md), then visit `/projects/threadline/`.

## Working with a swatch

- Pick an ink or edit any of the five colors. Select a motif and rotate it. Hover or focus a cell to see exactly which mirrored cells will change. Click to paint, or navigate with the arrow keys and press Enter or Space.
- Adjust the grid between 6 and 16 cells per side. Changing size, symmetry or seed generates a fresh design. Next pattern advances the seed. Undo and redo restore earlier versions, including the color story. In the canvas, use Ctrl or Cmd with Z to undo and add Shift to redo.
- Review the repeat before exporting. The SVG uses the same repeat count as the preview.
- Save up to 24 swatches in browser storage. When full, the collection asks you to free a slot before adding another. If storage is unavailable, saves last only for this session.

## Verify

Run `node --test test.mjs` for generation, symmetry, immutable painting, persistence, validation and exports. Run `node smoke.mjs` for interaction tests with a simulated DOM, including keyboard focus, full collection behavior, unavailable storage and custom colors.
