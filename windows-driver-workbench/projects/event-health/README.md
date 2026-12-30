# Event Health

Offline Windows diagnostics educational companion — Python 3.10+, standard library only.

Review sanitized event-summary CSV or JSON array using exactly timestamp, severity, source. Timestamp is ISO 8601 with offset. Severity is corrected, uncorrected or unknown; source is an anonymized label. Results aggregate by UTC day, severity and label; no individual diagnosis, hardware fault determination, raw event parsing or event log access.

## Quick start

From this directory:
```
python app.py fixtures/good.csv
python -m unittest -v
```
Use the synthetic fixture as your input template. Input file must be explicit, UTF-8, regular, at most 256 KiB. Structured data allows 5,000 rows. Results are JSON, not spreadsheet formulas. Errors produce a generic message and exit status 2. No machine collection, OS instrumentation, upload, external dependencies, or network.

## Source
Concept reference only; this project does not implement Microsoft's proprietary file formats or claim compatibility with native Windows error records: [Event Health technical context (Microsoft Learn)](https://learn.microsoft.com/windows-hardware/drivers/whea/whea-hardware-error-events).

## Verification
Tests cover a positive synthetic fixture, an adversarial fixture, oversized files, and directory rejection. These are local parser and calculation checks, not verification on a physical Windows machine. Keep real exports anonymized and never include sensitive raw logs in examples.
