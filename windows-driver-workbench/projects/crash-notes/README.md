# Crash Notes
Summarize manually sanitized crash observations using a deliberately narrow text format, with counts and missing-field indicators. No dump or kernel-memory access, no debugger execution, and no automated diagnosis.
```sh
python tool.py fixtures/summaries.txt
python tool.py fixtures/malformed.txt
python -m unittest -v
```
Manually create one [SUMMARY] block per exported observation, using only BUGCHECK_CODE (hex identifier, not parameters), MODULE_NAME (simple sanitized label), SYMBOL_STATUS and SUMMARY_STATUS. These are not raw WinDbg output fields or a complete parser; normalize a manual export into the fixture layout. Unsupported fields/values are omitted rather than echoed. Raw crash dumps, addresses, stack traces and machine identifiers are out of scope. Module labels and counts do not establish a root cause, fault, exploitability or attribution.
Primary reference: https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/analyzing-a-kernel-mode-dump-file-with-windbg

Input boundary: explicit regular local files only (non-symlink/reparse-point leaf); bounded UTF-8 reads. Intended for trusted, static local input, not adversarial filesystem races.
