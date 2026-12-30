---
name: offline-link-audit
description: Audit inline local Markdown document links against an explicitly supplied local root. Use when checking README or documentation links offline without making changes.
---

# Offline Link Audit

## Workflow
1. Obtain the explicit input paths from the user. Do not search other locations.
2. Run the local, standard-library script with the specific inputs:
   `python scripts/offline_link_audit.py --root examples good.md`
3. Interpret its JSON output and exit status: 0 means checks passed, 1 means checks found discrepancies, and 2 means input was invalid or unsupported.
4. Report discrepancies and limits. Never interpret missing or invalid data as success. Do not change source files.

## Scope
Checks a conservative inline Markdown link subset: ordinary link destinations without spaces, optional fragments, no reference-style or inline HTML links. External links and fragment-only links are skipped without fetching. Absolute paths and paths escaping root are rejected; anchor existence is not checked. Accepts at most 100 explicitly named documents, each ≤1 MB and ≤5000 recognized links, with 10 MB and 20,000 links maximum across the audit. Direct document symlinks are rejected. Unsupported Markdown syntax is not counted.
The script reads only the explicitly named Markdown documents and checks local target existence under their root; it does not read target contents. Network, shell commands, credentials, and automatic changes are out of scope.

See `examples/` for fixtures and run `python -B -m unittest discover -s tests` from this skill directory.
