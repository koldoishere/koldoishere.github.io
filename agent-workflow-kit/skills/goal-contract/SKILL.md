---
name: goal-contract
description: Define or reconcile actionable outcomes, scope, constraints, and done criteria before a substantial ambiguous project or handoff. Use when requirements conflict or success is unclear, not for routine fixes with clear instructions.
---

# Goal Contract

Turn an unclear assignment into a short, reviewable agreement without turning simple work into a planning ceremony. Explicit user instructions supersede this workflow.

## Inputs
- The original request and relevant existing deliverables or confirmed decisions.
- Known constraints, dates, audience, permissions, and success measures.

## Workflow
1. Extract **outcome** (what changes for whom), required deliverables, and non-negotiable constraints. Quote short user-supplied requirements when ambiguity matters.
2. Separate `required`, `proposed`, `excluded`, and `unresolved` items. Preserve scope when new information arrives. Never promote a suggestion into a requirement without evidence.
3. For each required outcome, define an observable test of completion, including what counts as evidence. Distinguish functional completion from publication, delivery, or approval.
4. Note decisions the user delegated and decisions still reserved by the user. If an uncertainty does not prevent reversible progress, explicitly label the assumption and proceed with work that does not depend on its resolution.
5. Check the contract for incompatible constraints and missing dependencies. Ask only questions that block meaningful progress or would substantially change the result.

## Output
Produce a compact contract: goal, audience, requirements with IDs, exclusions, constraints, evidence required, open questions, and permissible first actions. For revisions, state only material changes and what existing work remains valid. Use measurable criteria only when they are defensible; do not invent targets just to fill a template.

## Stop conditions
Finish when the requirements and their completion evidence are clear enough to proceed. If an essential decision or prerequisite is missing, return the contract and precise blocker instead of guessing. Do not use agreement on the contract as automatic authorization for additional actions.

## Evaluation examples
- Positive: "Redesign our help center and keep all support URLs unchanged" yields a redesign objective, URL preservation as a requirement, a redirect/link check, and no change to external support policies.
- Negative: "Fix the typo in the heading" already has a complete acceptance condition; correct it directly rather than creating a contract.
- Rubric: Every mandatory condition has a source and observable criterion; assumptions are labeled; exclusions remain excluded; missing approvals or dependencies remain explicit.

Authoring reference: [OpenAI, Build skills](https://developers.openai.com/plugins/build/skills).
