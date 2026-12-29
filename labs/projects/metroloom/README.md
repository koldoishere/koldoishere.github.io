# Metroloom · A city in motion

An editorial transit-explorer demo for **Loom City**, a wholly invented network. A schematic SVG map mixes printed transit-poster typography, vivid line colours, and interactive station controls with a working route solver.

## Run locally

No build step or dependencies for the app. Run a static web server in this project folder (a server is needed for ES modules):

```sh
python -m http.server 8080
```

Open <http://localhost:8080>. It also works when hosted under a subfolder on a static host. No API keys, remote data, tracking, or external asset downloads.

## Features

- 18 fictional stations and five train lines, with two-way weighted rail segments.
- Interactive SVG network highlighting a calculated journey; station details and shortcuts to set endpoints.
- Compare the duration and number of transfers for both options as soon as the endpoints change. Try Hillside to Depot to see a 24-minute journey with two transfers and a 36-minute journey with one.
- Select Ride route to replay the trip or drag the timeline to inspect any minute. The marker travels along the line and waits during transfers. Reduced motion moves the marker between stops in discrete steps.
- Reverse the trip, select a station, zoom or reset the map.
- Textual route directions, line identifiers, keyboard-operable station map, native input controls, focus indicators, responsive layout, and reduced-motion support.
- Travel time includes four illustrative minutes for each line change. Not to geographic scale and not actual navigation advice.

## Algorithm

`metro.mjs` exports the network, transfer cost, and `findRoute`. The solver uses Dijkstra over a state comprising a station and its current line, so switching lines adds a transfer penalty. In fastest mode the cost is elapsed time; fewest-transfers uses a lexicographic-equivalent score, prioritizing transfers, then duration (the demo network's possible route costs are far under 10,000 minutes). Route reconstruction groups contiguous segments into legs. The same-station case returns zero.

## Verify

```sh
node test.mjs
```

The tests check all 324 ordered station pairs for symmetry, consistency, valid adjacent segments, transfer accounting, and both fastest/fewest optimality against an independent Bellman–Ford solver. A second pass checks 648 journey timelines against route durations, transfer counts, and exact station coordinates at segment boundaries. Same-station trips have no replay.

Optional actual browser UI suite:

```sh
python -m pip install playwright
python -m playwright install chromium
python ui-test.py
```

Use `CHROMIUM_PATH=/path/to/chrome` for a preinstalled Chromium executable. The test exercises map, route, swapping, keyboard station interaction, preference selection, zoom, same-station handling, mobile overflow, and page errors.

## Scope

Original demo, fictional stations and times. No live transport or route data, predictions, ticketing, backend, user accounts, or payment functions.

Original AI-assisted portfolio study; sample data is fictional.

Independent source QA: all 324 optimal routes and 324 path invariants still pass. Added invalid station/mode guards, 90 bounded map viewports, and 7 contrast pairs. Zoom follows the inspected or keyboard-focused station with four discrete increments.

The [gallery field notes](../../FIELD-NOTES.md) cover the shared Chrome preview and distinguish it from optional local browser scripts.
