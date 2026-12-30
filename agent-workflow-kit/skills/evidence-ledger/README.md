# evidence-ledger

Validate an explicit JSON evidence ledger before making claims in reports, handoffs, QA summaries, or release notes.

Provide a JSON object with a claims array. Each unique claim has id, statement, status (verified, unverified, blocked), and sources.
A source has reference and observation, nonempty strings. Verified claims require at least one source; unverified and blocked claims may have none.
This checks completeness and consistency, not proof authenticity. Review the actual evidence yourself before presenting a verified claim. Do not fetch links or invent sources.

## Quick start

Python 3.9+, standard library only. From the skill directory:

```sh
python scripts/tool.py fixtures/example.json
python -m unittest discover -s tests -v
```

Input files capped at 2 MiB. Successful run exits 0; invalid input or failed validation exits 1 (argument errors exit 2). Results are JSON on stdout. For safe handling, use only caller-selected regular files and synthetic fixtures; no remote calls or execution of content.

Skill format references: [OpenAI skills](https://developers.openai.com/plugins/concepts/skills), [building skills](https://developers.openai.com/plugins/build/skills).
