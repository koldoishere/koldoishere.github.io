# INF Studio
Inspect the organization of a manually supplied UTF-8 INF sample. Prints a deterministic JSON map of section names, header lines, entry counts and structural warnings. Useful for documenting review findings before using the official tools.
```sh
python tool.py fixtures/valid.inf
python tool.py fixtures/malformed.inf
python -m unittest -v
```
The fixtures are synthetic and not installable. This parses a deliberately small subset: section headers, comments outside double quotes, blank lines, empty keys and literal CopyFiles section references. Line 0 denotes a whole-file warning. It does not interpret substitution, continuation, platform decorations, file directives or INF installation semantics. Repeated sections are review notes, not necessarily errors. No installation or driver access; not a replacement for InfVerif.
Primary references:
- https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/infverif
- https://learn.microsoft.com/en-us/windows-hardware/drivers/install/general-guidelines-for-inf-files

Input boundary: explicit regular local files only (non-symlink/reparse-point leaf); bounded UTF-8 reads. Intended for trusted, static local input, not adversarial filesystem races.
