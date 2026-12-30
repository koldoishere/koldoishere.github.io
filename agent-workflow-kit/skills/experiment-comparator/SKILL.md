---
name: experiment-comparator
description: Compare explicit baseline/candidate metric JSON using per-metric absolute tolerance and direction. Use for reproducible local experiment regression gates without inventing missing measurements.
---

# Experiment Comparator

## Workflow
1. Obtain the explicit input paths from the user. Do not search other locations.
2. Run the local, standard-library script with the specific inputs:
   `python scripts/experiment_comparator.py examples/base.json examples/good.json examples/thresholds.json`
3. Interpret its JSON output and exit status: 0 means checks passed, 1 means checks found discrepancies, and 2 means input was invalid or unsupported.
4. Report discrepancies and limits. Never interpret missing or invalid data as success. Do not change source files.

## Scope
Metrics are maps from metric name to {value,unit}; thresholds map the identical names to {direction,tolerance}. Direction is higher or lower; tolerance is non-negative absolute change in the same unit. Supports 1–1000 metrics and finite decimal numbers only, limited to 100 significant digits and adjusted exponents from -300 to 300. Comparisons use exact decimal arithmetic; numeric delta and tolerance are display values, with exact decimal strings in delta_exact and tolerance_exact. Missing/extra names and mismatched units are unknown and never pass. No statistical significance is inferred.
The script reads only explicit input files. Direct symbolic-link inputs are rejected. Network, shell commands, credentials, and automatic changes are out of scope.

See `examples/` for fixtures and run `python -B -m unittest discover -s tests` from this skill directory.
