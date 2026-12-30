---
name: release-gate
description: Assess readiness to release or hand off a specific build using supplied test, review, artifact and approval evidence; return a readiness decision and blockers without deploying or publishing.
---

# Release readiness gate

## Inputs
Target version/build, intended destination, release criteria, evidence of tests/reviews, artifact identity and user approval status. Assess only the identified version and destination.

## Workflow
1. List required technical gates and which source establishes each one. Track authorization as a separate decision, not a test result. Distinguish user-supplied policy, requirements and recommendations.
2. For each gate capture exact evidence, originating command/report if supplied, timestamp, build ID and scope. Label it pass, fail, unknown or not applicable; do not silently treat omitted checks as passed. Mark results tied to a different build as stale.
3. Identify blockers, unresolved risks, rollback or recovery evidence, and what is required to resolve gaps. Use a narrowly qualified finding when evidence is partial.
4. Return technical release readiness as READY for the stated evidence and scope only if every required technical gate is satisfied; otherwise BLOCKED for a failing requirement or UNKNOWN if only evidence is absent. If a gate is inapplicable, explain why.
5. Report permission separately from technical readiness; explicit release approval and destination still govern any later action. A readiness recommendation, fully passing evidence, and prior unrelated approvals do not constitute authorization.

## Output and stop
Use the [release checklist](references/template.md). If no exact target or evidence is given, stop with a provisional unknown result and request it. This workflow does not run tests, upload, deploy, publish, alter permissions, or retry external writes. Never claim a release was completed without verification of an explicitly authorized separate action.
