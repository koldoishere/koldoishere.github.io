# Pool Trend

Offline Windows diagnostics educational companion — Python 3.10+, standard library only.

Compare anonymized allocation summary snapshots. Timestamp must be ISO 8601 with offset; tag must be a synthetic stable label; bytes must be a nonnegative integer no greater than 1e12. Duplicate tag/time rows are rejected. Compare totals only where consecutive snapshots have identical tag coverage. Sampling and workload context are unknown; growth does not diagnose leaks. Does not read memory, invoke PoolMon, or inspect pool contents.

## Quick start

From this directory:
```
python app.py fixtures/good.csv
python -m unittest -v
```
Use the synthetic fixture as your input template. Input file must be explicit, UTF-8, regular, at most 256 KiB. Structured data allows 5,000 rows. Results are JSON, not spreadsheet formulas. Errors produce a generic message and exit status 2. No machine collection, OS instrumentation, upload, external dependencies, or network.

## Source
Concept reference only; this project does not implement Microsoft's proprietary file formats or claim compatibility with native Windows error records: [Pool Trend technical context (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/poolmon).

## Verification
Tests cover a positive synthetic fixture, an adversarial fixture, oversized files, and directory rejection. These are local parser and calculation checks, not verification on a physical Windows machine. Keep real exports anonymized and never include sensitive raw logs in examples.
