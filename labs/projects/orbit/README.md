# Orbit — Climate in perspective
An original AI-assisted portfolio study: explore synthetic 2025 daily observations of four **fictional** cities, compare climate patterns and investigate a month in detail. No real weather measurements or forecasts are included. Local-only web application with no external network calls, services or dependencies.

## Run
From the project directory, run `python -m http.server 8000`, then open `http://localhost:8000/`. ES modules require HTTP (not direct file opening).

## Features
- Four fictional climates, one full synthetic calendar year, seasonal and metric filtering
- Three metrics: average daily temperature (°C), precipitation (mm/day), and sunlight (hours/day)
- Monthly averages chart, selectable month and daily calendar heatmap
- Compare two cities' monthly means and their difference in an accessible table
- Download the filtered sample CSV; no personal information collected
- Responsive layout, keyboard controls, reduced-motion styling
- Deterministic generated values: sinusoidal seasonal pattern plus seeded noise; no scientific accuracy promised

## Tests
Run `node --test model.test.mjs` for calendar lengths, deterministic values, seasons, summaries, aligned CSV output, winter chart gaps, heatmap contrast and keyboard navigation. The synthetic DOM test exercises comparison, peak selection, chart targets and date focus. Use `node --check app.mjs` for syntax.

## Explorer refinements
Peak and Low jump to the exact daily measurement. Compare mode aligns the second city's value on that date, and month selection shows both means under the chart. The calendar is one Tab stop. Use arrow keys by day or week and Home or End to reach the first or last day of the selected month.
