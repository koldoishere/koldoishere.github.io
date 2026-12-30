---
name: decision-record
description: Write or review a decision record comparing concrete alternatives, trade-offs, evidence, and reversibility when a user asks to document or choose an architecture or product decision.
---

# Decision record

## Inputs
A decision question, scope, constraints, alternatives or a current approach, and any supplied evidence. If a user wants a recommendation rather than historical documentation, distinguish that intent.

## Workflow
1. Restate the decision and identify hard requirements versus preferences. Mark time-sensitive facts and unverified assumptions.
2. Compare the actual options, including retaining the current approach when viable, against the same criteria. Identify costs, benefits, dependencies, failure modes and uncertainty; do not invent weights or numerical scores.
3. For each reasonable option identify what makes reversal easy or difficult: data compatibility, migration, lock-in, and rollback evidence. Separate an experiment from an irreversible commitment.
4. Recommend a choice only when evidence warrants it; otherwise explain what evidence would change the choice. For an already-made decision, record it rather than pretending to decide again.
5. Record decision status (proposed, accepted by user, superseded, or unresolved), known evidence, unresolved questions and review trigger. Never infer approval from the existence of a draft.

## Output and stop
Use [record template](references/template.md) for a formal ADR; otherwise deliver a compact equivalent. Stop after documenting the recommendation and remaining questions. If a missing constraint prevents a defensible decision, list the options and ask for that specific constraint. Do not implement, publish or contact anyone under this skill alone.
