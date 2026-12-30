# test-report-normalizer

Normalize caller-provided JUnit XML into deterministic test totals for agent QA reporting, without executing tests.

Accept a UTF-8 JUnit XML report with testsuite or testsuites root. Count concrete testcase nodes, classify failure/error/skipped distinctly and compare any declared aggregate counts with actual descendants. Reject DTD/entity declarations, malformed XML, empty reports or incompatible outcome markers. Do not claim that passing fixture tests proves a production build.

## Quick start

Python 3.9+, standard library only. From the skill directory:

```sh
python scripts/tool.py fixtures/example.xml
python -m unittest discover -s tests -v
```

Input files capped at 2 MiB. Successful run exits 0; invalid input or failed validation exits 1 (argument errors exit 2). Results are JSON on stdout. For safe handling, use only caller-selected regular files and synthetic fixtures; no remote calls or execution of content.

Skill format references: [OpenAI skills](https://developers.openai.com/plugins/concepts/skills), [building skills](https://developers.openai.com/plugins/build/skills).

A successful normalization exits 0 even if the report contains failures; use the `all_passed` field to determine whether every reported testcase passed. This avoids confusing report validity with test outcomes.
