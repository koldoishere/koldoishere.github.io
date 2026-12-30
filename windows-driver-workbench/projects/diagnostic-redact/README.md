# Diagnostic Redact

Offline Windows diagnostics educational companion — Python 3.10+, standard library only.

Redact limited common forms from explicitly supplied UTF-8 diagnostic text: Windows drive/UNC paths, email addresses, UUIDs, pointer-like hexadecimal values, and explicit username/user/account fields. Counts reflect applied rules, not all occurrences; path and explicit identity-field rules conservatively redact to end of line, including adjacent prose, to avoid leaking partial values. This is not a credential scanner, complete sanitizer or guarantee of anonymity. Review output manually before sharing. No data leaves the machine.

## Quick start

From this directory:
```
python app.py fixtures/good.txt
python -m unittest -v
```
Use the synthetic fixture as your input template. Input file must be explicit, UTF-8, regular, at most 256 KiB. Results are JSON, not spreadsheet formulas. Errors produce a generic message and exit status 2. No machine collection, OS instrumentation, upload, external dependencies, or network.

## Source
Concept reference only; this project does not implement Microsoft's proprietary file formats or claim compatibility with native Windows error records: [Diagnostic Redact technical context (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/setupapi-text-logs).

## Verification
Tests cover a positive synthetic fixture, an adversarial fixture, oversized files, and directory rejection. These are local parser and calculation checks, not verification on a physical Windows machine. Keep real exports anonymized and never include sensitive raw logs in examples.
