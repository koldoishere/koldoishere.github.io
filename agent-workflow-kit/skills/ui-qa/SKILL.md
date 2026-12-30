---
name: ui-qa
description: Verify a rendered interface through real screenshots, user-flow checks, responsive states, and accessibility evidence. Use for visual or interaction review of an existing build or prototype, not when only a design description is requested.
---

# UI QA

Evaluate the rendered experience instead of inferring visual or functional correctness from source code. Screenshots and interactive checks are complementary, not interchangeable.

## Inputs
A permitted local or preview build, target version, supported devices and flows, known design requirements, and available browser or screenshot tooling. Existing design references are optional.

## Workflow
1. Establish scope and baseline: version, browser, viewport, scale, route, state, and any fixtures. Use local/synthetic data; avoid personal details and actions against production unless permitted. Keep the baseline unchanged during review.
2. Capture real images of each key screen at relevant desktop and narrow widths. Record route, dimensions, state, and screenshot path. Inspect the actual images using available visual tools. If a screenshot is absent, unreadable, or stale, say so; do not invent a visual finding.
3. Follow the primary task with pointer and keyboard where applicable; capture loading, empty, validation, error, and success states relevant to the request. Verify responsive overflow, visible focus, labels, target sizes, contrast, and reduced-motion behavior when in scope. Use runtime measurements and accessibility tooling if available; note limitations of automated checks.
4. For each issue, record observed behavior, expected behavior from requirements or a clearly labeled usability heuristic, reproducible steps, affected environment, and evidence. Rank by impact: blocker (task impossible), high (severe friction or inaccessible essential flow), medium (workaround), low (cosmetic). Keep suggestions distinct from observed defects.
5. If asked to fix, make focused changes and repeat the affected checks; preserve before/after images where useful. Report newly introduced regressions and untested conditions explicitly.

## Output
A short risk summary, evidence manifest and issue list: ID | severity | route/state/viewport | reproduction | observed vs expected | screenshot/test artifact | status. Include a test coverage list with `pass`, `fail`, `not run`, or `blocked` and the reason. Distinguish actual captures from generated mockups and reference images.

## Stop conditions
Stop after agreed routes and states are reviewed or remaining checks are blocked. If no render/browser is available, provide a clearly labeled source-only review with a precise plan for obtaining visual evidence. Do not claim broad accessibility conformance or mobile quality from a single screenshot, and do not capture sensitive content unnecessarily.

## Evaluation examples
- Positive: For a checkout preview, capture 1440×900 and 375×812 screenshots, tab to the submit button, try an invalid fixture, and record a clipped error at 375px with exact reproduction. The desktop check can pass independently.
- Negative: Declare an app "pixel perfect and WCAG compliant" from a CSS diff or generated concept image when no browser was run.
- Rubric: Every visual defect is linked to a real capture or observed action; important states and viewport limits are named; unavailable checks stay unverified; severity reflects user impact rather than preference.

References: [W3C WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) and [Playwright, Assertions](https://playwright.dev/docs/test-assertions).
