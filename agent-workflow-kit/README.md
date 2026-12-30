# Agent Workflow Kit

Twenty focused original Codex-style agent skills and local tools for repeatable non-offensive software, design and research work. Inspect a package's SKILL.md for its invocation scope, inputs, procedure, outputs and stop conditions. Some packages include offline deterministic helper scripts when those improve reliability; others contain only workflow guidance and example evaluation fixtures.

## Review and validate

Run `python validate_kit.py` from the kit folder to check the 20 entrypoints and execute the ten bundled local-helper test suites. This is a limited offline structural check, not a live agent evaluation or installation. Review SKILL.md before using each skill.

## Skill map

| Skill | Use |
|---|---|
| goal-contract | Translate a vague request into concrete scope and success criteria |
| design-charter | Capture product design principles and interaction constraints |
| research-matrix | Track verified claims, source provenance and uncertainty |
| acceptance-matrix | Map requirements to observable acceptance checks |
| ui-qa | Review actual screenshot or rendered implementation evidence |
| decision-record | Record alternatives, rationale, reversibility and tradeoffs |
| docs-drift | Compare provided docs with project manifests |
| test-plan | Plan boundary, invalid input and regression fixtures |
| privacy-intake | Minimize data needed for a requested workflow |
| release-gate | Distinguish tests and approval evidence from unknowns |
| evidence-ledger | Validate an explicitly supplied claim/source record |
| test-report-normalizer | Normalize explicit JUnit reports |
| fixture-contract | Check a simple data fixture against explicit requirements |
| change-scope-guard | Compare supplied changed paths with authorized scope |
| artifact-manifest | Hash and verify explicitly selected regular files |
| offline-link-audit | Check local doc links without requesting external sites |
| csv-quality | Validate tabular record shape, keys and required fields |
| localization-parity | Check explicit locale key and placeholder parity |
| experiment-comparator | Compare compatible baseline and candidate values |
| changelog-builder | Prepare structured release entries from provided records |

Each package is designed to support one workflow, not take unrestricted action. Review the instructions and source before using or installing. No third-party skills, permissions or agent settings have been installed or changed. The [OpenAI skill-authoring guide](https://developers.openai.com/plugins/build/skills) and [skill concept documentation](https://developers.openai.com/plugins/concepts/skills) inform the structure. Deterministic structure/script tests and fixtures do not establish live model invocation success.

The kit follows Design Principles, Project Goals and Empirical Research. Use appropriate evidence, preserve user scope, improve through tested changes and report limits honestly.
