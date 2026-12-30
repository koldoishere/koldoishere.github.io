---
name: evidence-ledger
description: Validate an explicit JSON evidence ledger before making claims in reports, handoffs, QA summaries, or release notes.
---

# Evidence Ledger

Provide a JSON object with a claims array. Each unique claim has id, statement, status (verified, unverified, blocked), and sources.
A source has reference and observation, nonempty strings. Verified claims require at least one source; unverified and blocked claims may have none.
This checks completeness and consistency, not proof authenticity. Review the actual evidence yourself before presenting a verified claim. Do not fetch links or invent sources.

Run from this skill directory:

```sh
python scripts/tool.py fixtures/example.json
```

Replace the example with the specific user-approved input. Inspect the JSON and report limitations; exit 1 marks malformed data or a failed validation/comparison. Read README.md when you need usage examples.
