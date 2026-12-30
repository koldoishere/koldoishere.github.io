---
name: artifact-manifest
description: Create or verify SHA-256 hashes of a small explicit set of user-selected local deliverables to support reproducible handoffs.
---

# Artifact Manifest

Provide a JSON list of entries with path (relative to an explicit --root folder), and for verify mode also sha256. Use --mode create or --mode verify. Only regular files, no symlinks in the path, and no directory scanning. Select ordinary deliverables only; do not supply secret or credential files. Output does not alter files. Hash comparison verifies bytes, not execution or provenance.

Run from this skill directory:

```sh
python scripts/tool.py fixtures/example.json --root fixtures --mode create
```

Replace the example with the specific user-approved input. Inspect the JSON and report limitations; exit 1 marks malformed data or a failed validation/comparison. Read README.md when you need usage examples.
