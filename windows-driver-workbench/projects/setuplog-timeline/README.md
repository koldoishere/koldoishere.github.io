# SetupLog Timeline
Summarize manually sanitized, UTF-8 SetupAPI-style text by section, time and severity markers. Output omits raw headers and messages, keeping only section indices, line numbers, parsed timestamps, counts and review notes.
```sh
python tool.py fixtures/clean.txt
python tool.py fixtures/malformed.txt
python -m unittest -v
```
Use a manually redacted text export; never collect device logs automatically. Recognizes simplified opening/closing headers and literal severity prefixes. This is not a comprehensive SetupAPI decoder: timestamp semantics, continuation, exit codes and other markers are not interpreted. Counts are not proof of actual install outcome. Synthetic fixtures only.
Primary reference: https://learn.microsoft.com/en-us/windows-hardware/drivers/install/setupapi-text-logs

Input boundary: explicit regular local files only (non-symlink/reparse-point leaf); bounded UTF-8 reads. Intended for trusted, static local input, not adversarial filesystem races.
