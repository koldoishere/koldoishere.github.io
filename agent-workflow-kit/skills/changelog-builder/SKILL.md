---
name: changelog-builder
description: Build a deterministic categorized changelog from explicit JSON entries. Use to deduplicate release-note drafts and organize optional issue references without inspecting git or publishing.
---

# Changelog Builder

## Workflow
1. Obtain the explicit input paths from the user. Do not search other locations.
2. Run the local, standard-library script with the specific inputs:
   `python scripts/changelog_builder.py examples/entries.json`
3. Interpret its JSON output and exit status: 0 means checks passed, 1 means checks found discrepancies, and 2 means input was invalid or unsupported.
4. Report discrepancies and limits. Never interpret missing or invalid data as success. Do not change source files.

## Scope
Up to 1000 entries, 1 MB input, recognized categories added/changed/fixed/deprecated/removed/security, descriptions of 1–500 printable characters, optional numeric #issue references (up to 20 per entry). Case-insensitive whitespace-normalized duplicates within a category merge issue refs; cross-category duplicates fail. Outputs structured JSON, not executable markup.
The script reads only explicit input files. Direct symbolic-link inputs are rejected. Network, shell commands, credentials, and automatic changes are out of scope.

See `examples/` for fixtures and run `python -B -m unittest discover -s tests` from this skill directory.
