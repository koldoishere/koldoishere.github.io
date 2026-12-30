# change-scope-guard

Compare an explicitly supplied changed-file list with a reviewed set of allowed and excluded repository-relative path prefixes.

Provide JSON fields changed, include and exclude, each an array of paths. Each list allows up to 10,000 paths of up to 4,096 characters. Use canonical relative POSIX paths; each prefix matches itself and descendants at component boundaries. Exclude wins. No wildcard, absolute or traversal segments are accepted. A clean result describes only the supplied list, not the repository itself. Do not modify files, invoke git or scan the workspace.

## Quick start

Python 3.9+, standard library only. From the skill directory:

```sh
python scripts/tool.py fixtures/example.json
python -m unittest discover -s tests -v
```

Input files capped at 2 MiB. Successful run exits 0; invalid input or failed validation exits 1 (argument errors exit 2). Results are JSON on stdout. For safe handling, use only caller-selected regular files and synthetic fixtures; no remote calls or execution of content.

Skill format references: [OpenAI skills](https://developers.openai.com/plugins/concepts/skills), [building skills](https://developers.openai.com/plugins/build/skills).
