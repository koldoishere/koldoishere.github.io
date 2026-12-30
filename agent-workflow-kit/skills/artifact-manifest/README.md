# artifact-manifest

Create or verify SHA-256 hashes of a small explicit set of user-selected local deliverables to support reproducible handoffs.

Provide a JSON list of entries with path (relative to an explicit --root folder), and for verify mode also sha256. Use --mode create or --mode verify. Only regular files, no symlinks in the path, and no directory scanning. Select ordinary deliverables only; do not supply secret or credential files. Output does not alter files. Hash comparison verifies bytes, not execution or provenance.

## Quick start

Python 3.9+, standard library only. From the skill directory:

```sh
python scripts/tool.py fixtures/example.json --root fixtures --mode create
python -m unittest discover -s tests -v
```

Input files capped at 2 MiB. Successful run exits 0; invalid input or failed validation exits 1 (argument errors exit 2). Results are JSON on stdout. For safe handling, use only caller-selected regular files and synthetic fixtures; no remote calls or execution of content.

Skill format references: [OpenAI skills](https://developers.openai.com/plugins/concepts/skills), [building skills](https://developers.openai.com/plugins/build/skills).

Artifact hashing requires POSIX descriptor-relative file access. Windows agents should run this tool on WSL or a trusted POSIX machine. The explicitly chosen root is resolved; all descendants are opened without following symlinks. Limits are 64 MiB per artifact and 256 MiB total. For verification, supply an array containing the entries from a trusted prior manifest (the `entries` field in create output).
