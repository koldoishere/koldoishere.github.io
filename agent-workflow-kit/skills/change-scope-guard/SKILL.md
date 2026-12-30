---
name: change-scope-guard
description: Compare an explicitly supplied changed-file list with a reviewed set of allowed and excluded repository-relative path prefixes.
---

# Change Scope Guard

Provide JSON fields changed, include and exclude, each an array of paths. Each list allows up to 10,000 paths of up to 4,096 characters. Use canonical relative POSIX paths; each prefix matches itself and descendants at component boundaries. Exclude wins. No wildcard, absolute or traversal segments are accepted. A clean result describes only the supplied list, not the repository itself. Do not modify files, invoke git or scan the workspace.

Run from this skill directory:

```sh
python scripts/tool.py fixtures/example.json
```

Replace the example with the specific user-approved input. Inspect the JSON and report limitations; exit 1 marks malformed data or a failed validation/comparison. Read README.md when you need usage examples.
