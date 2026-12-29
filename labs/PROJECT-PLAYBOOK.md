# Project playbook

These portfolio experiments follow three ongoing practices. They are AI-assisted independent studies, not claims of commissioned work, production traffic, or complete real-world products.

## Design principles

- Make the main task obvious; use typography, spacing and hierarchy to guide action.
- Every interaction has a purpose. Provide meaningful empty, error, success and reset states.
- Prefer local, predictable data for a prototype. Explain what is synthetic; keep private information and external credentials out.
- Support keyboard use, visible focus, responsive layout and reduced motion. Treat accessibility as an ongoing verification task, not a badge.
- Give each study its own visual language instead of applying the same dashboard shell repeatedly.

## Project goals

- Twenty independently usable experiments, each with a clear goal, genuine local interaction, documented run instructions and source code.
- Keep every existing unrelated repository file intact.
- Verify model and UI logic where possible, entry-point assets and syntax; distinguish deterministic tests from rendered-browser verification.
- Maintain a navigable index and publish reviewed source, rather than screenshots without behavior.
- Record repeatable results and remaining limitations. Never claim conversion, security, accessibility certification or production validation from a synthetic test alone.

## Empirical research

Start with a real problem and identify the simplest meaningful metric. Inspect existing behavior and relevant references. Implement an isolated change, rerun deterministic tests, and compare the observed result against the goal. An independent reviewer checks edge cases, keyboard/focus, contrast, state and input handling. Re-check changes before publishing. Where browser tooling is unavailable, label actual rendered QA as pending and run the strongest available source/model/DOM tests instead.

For each lab, see its README and test files for exact run commands, scope and limitations.
