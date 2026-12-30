# Trace Explorer

Offline Windows diagnostics educational companion — Python 3.10+, standard library only.

Summarize explicitly supplied timing observations by category. Values are milliseconds, finite nonnegative, bounded to 1e9. Category consists of 1–64 ASCII letters, digits, space, underscore, period or hyphen. The JSON result groups observations, giving count, total, p50/p95 (linear interpolation), and maximum. No overlap or causal interpretation is possible from these observations. Filter a category with `python app.py fixtures/good.csv --category Storage`. An unmatched filter yields zero rows. This is not an ETL reader or live ETW collector.

## Quick start

From this directory:
```
python app.py fixtures/good.csv
python -m unittest -v
```
Use the synthetic fixture as your input template. Input file must be explicit, UTF-8, regular, at most 256 KiB. Structured data allows 5,000 rows. Results are JSON, not spreadsheet formulas. Errors produce a generic message and exit status 2. No machine collection, OS instrumentation, upload, external dependencies, or network.

## Source
Concept reference only; this project does not implement Microsoft's proprietary file formats or claim compatibility with native Windows error records: [Trace Explorer technical context (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-hardware/test/wpt/event-tracing-for-windows).

## Verification
Tests cover a positive synthetic fixture, an adversarial fixture, oversized files, and directory rejection. These are local parser and calculation checks, not verification on a physical Windows machine. Keep real exports anonymized and never include sensitive raw logs in examples.
