# Handoff · Spec Desk

Review a fictional design system, check criteria and export component specs or styling tokens. Serve the collection using the [gallery instructions](../../README.md) and open `/projects/handoff/`.

## Features

- Search six sample components by title, category, description or acceptance criteria. Combine status filters with **Incomplete** to find unchecked items and specifications with no criteria.
- Edit a component or add a new one. Enter each requirement on a separate line. Unchanged requirements retain their completion state. A progress bar on each card and a workspace dial show the results.
- Adjust four color tokens using a picker or hex code. The preview reports text contrast for the body and primary button pairs. These two checks cannot establish full accessibility compliance.
- Export specifications as JSON or Markdown. Export the current token values as CSS custom properties. Edits are stored in this browser when storage is available.

## Verify

Run `node test.mjs` for the eleven deterministic model tests, including filtering, progress, empty criteria, duplicate requirements, editing, persistence recovery, contrast and exports.
