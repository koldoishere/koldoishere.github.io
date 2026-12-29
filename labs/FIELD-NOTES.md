# Fieldwork · What changed in the working gallery

The former landing page filled the opening screen with an introduction. The first interactive project now occupies that space. Threadline opens with a pattern ready to paint. The project list shows artwork drawn from each study, and only the selected app runs.

## Design principles

- Put the working object within reach. Keep the pattern, chart, itinerary or sequence close to the controls that change it.
- Make a change easy to inspect and reverse. Preserve live work while resizing, and show the effect in the app itself.
- Let each project keep its own visual identity. Keep project selection, preview sizing and source links consistent around it.
- Keep examples local and fictional. Use keyboard controls and reduced motion, and give people a standalone route for each project.

## Project goals and results

| Check | Observed result |
|---|---|
| Start one app and preserve its state when resizing | One live preview. A painted Threadline tile stayed edited through Mobile, Expand preview and Back to gallery. |
| Make project selection work with a keyboard | The slash key focused search. Arrows and Enter opened Filmstrip. Design returned 6 of 20 studies. Clearing an empty result restored all 20. |
| Keep the gallery controls visible while leaving room for work | At 11 widths from 320 to 1600px, the toolbar stayed inside its bounds. Each expand and restore cycle kept the same app document. At 390 × 800, expanding Museum of Tomorrow increased the preview height from 586 to 752px. |
| Keep project documents within their width | 60 of 60 checks passed with zero horizontal document overflow at widths of 360, 390 and 768 CSS pixels. |
| Bring a chosen working element into the first 800 pixels of each standalone project | At 390px wide the count rose from 7 to 20. At 1260px wide it rose from 11 to 20. |
| Keep the gallery lightweight | Gallery HTML, styles, modules and all 20 SVG thumbnails totaled 57,592 uncompressed bytes. The active app loads separately. |

## Empirical research

The comparison used the original local build with the preliminary Museum of Tomorrow, Paperplane and Pulse overflow repairs already applied. For each project, Chrome loaded the earlier and revised page in separate 800px-high frames of the same width. After the load event and two animation frames, the measurement recorded the rounded top edge of the same element in each document, in CSS pixels from the top. A browser scrollbar can reserve part of the frame width.

The median top edge moved from 923 to 489.5px at 390px wide, and from 713.5 to 452.5px at 1260px. This measures where one selected element begins. Large work areas may still need scrolling, and the gallery toolbar occupies some height when browsing. The table also records a separate interaction check in the working gallery.

| Project | Element ID | 390px before → after | 1260px before → after | Change and observed behavior |
|---|---|---:|---:|---|
| Signal Atlas | `scrub` | 1047 → 746 | 828 → 734 | Inspect an hour on the chart. Simulating an incident changed the system status to Degraded. |
| Forma | `play` | 576 → 293 | 937 → 275 | Playback and history sit by the curve. Applying Wave enabled Undo. |
| Orchard | `plant-grid` | 811 → 678 | 701 → 514 | A daily summary leads to reversible care logs. Needs water narrowed the collection. |
| Pocket Observatory | `reduction` | 1306 → 622 | 657 → 541 | Model changes by category. Excluding Food changed sample savings from $100.05 to $43.80. |
| Museum of Tomorrow | `featured` | 432 → 336 | 127 → 100 | Open a featured artifact or tour the filtered selection. An artifact opened from the narrow gallery. |
| Metroloom | `start` | 567 → 264 | 571 → 291 | Compare routes and replay the selected journey. The route advanced on the map. |
| Waypoint | `add` | 1242 → 412 | 688 → 418 | Plan stops near the itinerary and flag overlapping times. Day 02 opened Into the hills. |
| Type Foundry | `base` | 1248 → 483 | 1055 → 621 | Adjust a live specimen. Choosing Golden set the ratio to 1.618 in the CSS. |
| Circuit Canvas | `inputs` | 529 → 504 | 593 → 456 | Trace each combination through the circuit. Next state advanced to 2 of 4. |
| Tempo | `toggle` | 837 → 580 | 1004 → 666 | Launch a timebox and tuck away the planner. Timer-only mode exposed Show planner. |
| Pantry | `newItem` | 1119 → 536 | 918 → 475 | Bring stock entry and date filters together. Check dates became active when selected. |
| Filmstrip | `cards` | 723 → 385 | 534 → 371 | Play a silent animatic with shot timing. Time advanced to 00:05 and Edit shot focused the title. |
| Paperplane | `add-field` | 642 → 562 | 683 → 513 | Duplicate questions without rebuilding them. Switching preview widths retained the sample answer. |
| Orbit | `city` | 988 → 354 | 837 → 449 | Compare two cities on the same day. Selecting Solara made a second series available for inspection. |
| Mosaic | `shuffle` | 858 → 312 | 726 → 381 | Pick a foreground and background or compare all ten pairs. Highest contrast changed 1.27:1 to 10.26:1. |
| Gridline | `plan` | 491 → 422 | 496 → 319 | Move furniture with undo and redo. Adding and removing the same sofa restored the original plan. |
| Pulse | `query` | 1359 → 720 | 1057 → 771 | Use the RSVP summary to filter the guestbook. Awaiting RSVP returned 2 of 8 guests. |
| Shelf | `search` | 1345 → 724 | 1009 → 765 | Update a bookmark from the reading panel. The second selection showed 42% read and 74 pages left. |
| Threadline | `grid` | 1241 → 176 | 477 → 170 | Paint with a live symmetry guide. A mirrored edit survived width changes and keyboard undo kept the tile focused. |
| Handoff | `addSpec` | 1213 → 496 | 892 → 298 | Check outstanding criteria beside the progress dial. Incomplete isolated 4 of 6 components. |

### What the first pass missed

At 390px wide, the first revision still placed the Signal Atlas hour slider at 930px, the Pulse guest query at 941px and Shelf search at 830px. Putting the hour control ahead of the plot, tightening the RSVP summary and reflowing the bookshelf controls brought them to 746, 720 and 724px. A separate review moved Pocket Observatory’s spending control ahead of the breakdown so its result is easier to compare.

### Repeating the checks

Run `bash run-tests.sh` from `labs/` for the deterministic suites, gallery tests and JavaScript syntax checks. Serve the directory as described in the [README](README.md). To compare layout, open each project at the documented frame sizes with sample data, select the element by its ID and record its top edge before scrolling. Compare document scroll width with client width. Try the listed interaction through the gallery and watch the resulting state.

Chrome checks used a managed preview, including visual review at narrow and wide widths. The responsive matrix used browser frames, with a heading and rendered content required for every entry. No physical phone, cross-browser study, independent user research or accessibility certification is implied. The optional local Playwright run for Pocket Observatory lacked a Chromium executable. Its scenario was checked separately in managed Chrome. No visitor analytics were collected.
