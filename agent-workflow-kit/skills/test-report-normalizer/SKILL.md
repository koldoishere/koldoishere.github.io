---
name: test-report-normalizer
description: Normalize caller-provided JUnit XML into deterministic test totals for agent QA reporting, without executing tests.
---

# Test Report Normalizer

Accept a UTF-8 JUnit XML report with testsuite or testsuites root. Count concrete testcase nodes, classify failure/error/skipped distinctly and compare any declared aggregate counts with actual descendants. Reject DTD/entity declarations, malformed XML, empty reports or incompatible outcome markers. Do not claim that passing fixture tests proves a production build.

Run from this skill directory:

```sh
python scripts/tool.py fixtures/example.xml
```

Replace the example with the specific user-approved input. Inspect the JSON and report limitations; exit 1 marks malformed data or a failed validation/comparison. A successfully parsed report exits 0 even with test failures. Check `all_passed`, not just the exit code. Read README.md when you need usage examples.
