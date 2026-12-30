---
name: test-plan
description: Draft a scoped, evidence-linked test plan with happy paths, boundaries, regressions, fixtures and expected outcomes when a user requests testing strategy or test cases for a described feature or change.
---

# Test plan

## Inputs
Feature or change description, requirements, expected environment, known prior defects, and test data constraints. Treat existing requirements as the oracle; distinguish acceptance criteria from proposed checks.

## Workflow
1. State scope, test level and assumptions. Identify what is explicitly out of scope.
2. Map requirements and changes to concrete observable behaviors. Derive happy paths, invalid input, minimum/maximum values (including just below and above), empty values, transitions and plausible regressions. Only include categories relevant to the feature.
3. For each case, record the traceable requirement or risk, prerequisites/fixture, steps, exact expected outcome, and priority. Use fixed synthetic data by default. Never require production records when a representative fixture suffices.
4. Distinguish manual vs automated candidates; list the required environment or dependencies and any test oracle ambiguity. Call expected results pending when requirements are missing.
5. Identify coverage gaps and exit criteria based on observable evidence rather than arbitrary percentages.

## Output and stop
Use the [test matrix](references/template.md). This skill designs tests; do not execute tests, mutate systems, access real records, or claim a passed test. If a core expected result is undefined, include a pending case and ask the user to confirm the desired behavior. Do not invent a specification.
