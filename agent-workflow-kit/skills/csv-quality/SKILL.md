---
name: csv-quality
description: Check an explicitly supplied UTF-8 CSV for row shape, required columns, missing values and duplicate composite keys. Use for local data quality reports without exposing cell contents.
---

# Csv Quality

## Workflow
1. Obtain the explicit input paths from the user. Do not search other locations.
2. Run the local, standard-library script with the specific inputs:
   `python scripts/csv_quality.py examples/good.csv --required id,name --key id`
3. Interpret its JSON output and exit status: 0 means checks passed, 1 means checks found discrepancies, and 2 means input was invalid or unsupported.
4. Report discrepancies and limits. Never interpret missing or invalid data as success. Do not change source files.

## Scope
CSV uses comma delimiter and a header; at least one data row is required to pass; at most 10,000 data rows, 100 columns and 1 MB. More than 10,000 discrepancies invalidates the input budget. Headers are case-sensitive, unique and nonempty after stripping whitespace. Missing means empty or whitespace-only. Keys are compared after trimming whitespace. Results identify row numbers and column indices, not values.
The script reads only explicit input files. Direct symbolic-link inputs are rejected. Network, shell commands, credentials, and automatic changes are out of scope.

See `examples/` for fixtures and run `python -B -m unittest discover -s tests` from this skill directory.
