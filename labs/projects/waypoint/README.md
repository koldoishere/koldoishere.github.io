# Waypoint — Travel studies
An independent, AI-assisted fictional itinerary planner with original vector coastline artwork, an editorial layout, accessible controls and reduced-motion styling. Isla Aurea, its activities, dates and credits are illustrative; nothing is real travel advice, booking, navigation, or financial data.

## Run
Serve the directory over HTTP (`python -m http.server 8000`) and open its index. No dependencies, API keys, accounts, or backend. JavaScript ES modules are used.

## Functional features
- Three independently editable daily agendas with day and trip totals. Overlap warnings include visits that continue past midnight.
- Add, edit and remove activities; reorder visible activities with keyboard-accessible up/down buttons without changing the scheduled clock time or hidden-item slots.
- Search or filter by cost and time. Clear all filters in one step. Edits hidden by the current filters prompt you to show them.
- Saves in the browser's localStorage (with invalid state recovery); reset restores original sample.
- Export all days as CSV; print currently selected day. CSV formula-prefix protection.
- Responsive desktop/mobile layout, original SVG artwork, dialog forms, status announcements, visible keyboard focus and prefers-reduced-motion.
- All data stays on device; no network calls.

## Tests
`node --test model.test.mjs dom.test.mjs`
Model tests cover initial data, summary, filtering, same-day reorder, validation, restore and safe CSV. A synthetic DOM harness exercises the delivered app event wiring for day selection, filtering, reordering, add/edit/delete, persistence, export, print and reset. Tests also cover overlapping visits, adjacent start times, filter recovery and focus after a save. The DOM harness does not measure layout or native touch behavior.
