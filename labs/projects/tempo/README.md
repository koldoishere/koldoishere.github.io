# Tempo — Make time feel yours

Original AI-assisted, independent portfolio study. A silent, local-first personal timebox planner and focus timer. It is not a commercial or client project.

## Launch

Serve from this folder with `python -m http.server 8000`, then visit `http://localhost:8000`. No dependencies, network calls, audio, accounts or server required. Sample timeboxes are fictional. Timeboxes and up to 100 completed intervals persist in browser localStorage; running and paused timer state also persists; a running interval that expires while the tab is closed is recorded once when the page reopens.

- Choose 25-minute focus, 5-minute break, or 50-minute deep work; pause, resume or reset.
- Press play on a timebox to start immediately. Replaying the same task resumes a pause or keeps the running deadline. Switching away from a live interval asks for confirmation.
- Timer only hides the planner. Show planner or Escape brings it back. The tab title shows remaining time without the task name.
- Add, remove or complete custom timeboxes. Tasks sort by time.
- Completed intervals accumulate in private history. Breaks are separated from focused time.
- Deadline-based timer avoids drift from throttled intervals. No distracting sound.

## Tests
`node --test test.mjs` checks timer transitions and formatting, input validation, ordering and history metrics. `node --check app.mjs` checks syntax. A manual browser check should verify mobile width, mode switching, timebox add/complete/remove, localStorage persistence and timer start/pause/resume/reset. Native visual/browser verification is not asserted unless performed. 
