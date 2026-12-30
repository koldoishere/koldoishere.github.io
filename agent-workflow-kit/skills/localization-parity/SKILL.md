---
name: localization-parity
description: Compare explicit JSON locale dictionaries for key and simple named placeholder parity. Use when checking translated resource bundles without translating content or modifying files.
---

# Localization Parity

## Workflow
1. Obtain the explicit input paths from the user. Do not search other locations.
2. Run the local, standard-library script with the specific inputs:
   `python scripts/localization_parity.py examples/base.json examples/good.json`
3. Interpret its JSON output and exit status: 0 means checks passed, 1 means checks found discrepancies, and 2 means input was invalid or unsupported.
4. Report discrepancies and limits. Never interpret missing or invalid data as success. Do not change source files.

## Scope
Supports nested JSON objects with string leaves, depth 20, 10,000 leaves per file, and 1 MB per file. Recognizes simple {name} placeholders and escaped {{ / }} braces; ICU, positional placeholders, arrays, formatting specifiers, and nonstring leaves are unsupported. Reports structural key paths, never translation text.
The script reads only explicit input files. Direct symbolic-link inputs are rejected. Network, shell commands, credentials, and automatic changes are out of scope.

See `examples/` for fixtures and run `python -B -m unittest discover -s tests` from this skill directory.
