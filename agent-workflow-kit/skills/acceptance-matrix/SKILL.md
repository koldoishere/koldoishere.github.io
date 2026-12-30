---
name: acceptance-matrix
description: Translate software or product requirements into traceable acceptance tests and report verified, failed, and blocked results. Use for release readiness, change verification, or specification coverage, not when only an unexecuted testing strategy or test-case draft is requested.
---

# Acceptance Matrix

Make it hard to confuse implemented code with an actually verified result. Scope checks to the user's requested outcome and permitted environment.

## Inputs
Requirements or user stories, relevant version/commit, expected workflow, available test environment and existing tests or fixtures.

## Workflow
1. Give each independent requirement a stable ID. Mark ambiguous criteria as unresolved rather than creating guessed behavior. Identify critical requirements whose failure blocks acceptance.
2. Create at least one observable case per mandatory requirement; include material boundary, failure, and recovery cases. Use the actual domain limits and safe synthetic inputs. Specify prerequisites, steps, expected outcomes, and evidence needed.
3. Map each case to an existing test or a new reproducible manual/automated procedure. Prefer checks of visible behavior or output invariants over implementation details. For example, assert an invalid form cannot submit and presents an error, not just that an error class exists.
4. Execute when requested and feasible using the existing environment; record the exact version, command or method, fixture, observed result, and artifact. Set `PASS` only when observed results meet the explicit expectation, `FAIL` when they do not, `NOT RUN` when unattempted, and `BLOCKED` when a prerequisite prevents evaluation.
5. Report per-requirement coverage. A failed critical check is a release blocker. A missing critical test leaves readiness unverified; a passed unit suite is not evidence of a live deployment or physical-device behavior.

## Output
Requirement-to-test table: requirement ID | test ID | setup/inputs | expected result | observed result | status | evidence. Include counts by status, unresolved requirements, blockers and recommended next tests. Record the difference between tests newly added and tests actually run.

## Stop conditions
Finish after the defined coverage is executed or explicitly marked unavailable. Bound retries and keep original failing evidence; do not retry indefinitely or relabel a failure as a pass merely because it was intermittent. Do not deploy or test outside the permitted environment solely to complete the matrix.

## Evaluation examples
- Positive: A cart must reject negative quantity and compute correct totals. Use quantity -1 for rejection, 0 according to documented behavior, and a valid synthetic fixture with exact totals. Report each separately, including any not-run browser case.
- Negative: "All tests pass" after reading code or after a lint run, without exercising the cart's total calculation.
- Rubric: Mandatory requirements have traceable cases and known expected results; observations are distinguished from expectations; status counts reconcile; one failure prevents a blanket pass.

Reference: [Playwright, Assertions](https://playwright.dev/docs/test-assertions) for web-specific checks when applicable.
