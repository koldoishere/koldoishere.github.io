# Latency Notebook

Offline Windows diagnostics educational companion — Python 3.10+, standard library only.

Analyze sanitized DPC/ISR aggregate timings. kind is DPC or ISR; total is finite nonnegative aggregate timing, at most 1e9 in the supplied unit, unit is us or ms. Results normalize to microseconds. Percentiles describe input aggregate rows only, not distributions of individual events. Mixed sampling windows cannot be compared reliably; there is no diagnosis or live profiling.

## Quick start

From this directory:
```
python app.py fixtures/good.csv
python -m unittest -v
```
Use the synthetic fixture as your input template. Input file must be explicit, UTF-8, regular, at most 256 KiB. Structured data allows 5,000 rows. Results are JSON, not spreadsheet formulas. Errors produce a generic message and exit status 2. No machine collection, OS instrumentation, upload, external dependencies, or network.

## Source
Concept reference only; this project does not implement Microsoft's proprietary file formats or claim compatibility with native Windows error records: [Latency Notebook technical context (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-hardware/test/wpt/cpu-analysis).

## Verification
Tests cover a positive synthetic fixture, an adversarial fixture, oversized files, and directory rejection. These are local parser and calculation checks, not verification on a physical Windows machine. Keep real exports anonymized and never include sensitive raw logs in examples.
