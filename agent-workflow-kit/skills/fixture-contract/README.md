# fixture-contract

Check synthetic JSON fixture records against an explicit required-field and primitive-type contract before a test or demo.

Provide a JSON object containing schema and records. Schema maps field names to type and required boolean, optionally allow_extra boolean at top level (default false).
Supported types: string, integer, number, boolean, object, array, null. Nested properties are not interpreted. Limits: 256 schema fields, 10,000 records, 100,000 field/record checks, and 10,000 reported issues; exceeding a budget is invalid, never success. An integer excludes booleans; number includes finite ints and floats. This is a deliberately limited validation format, not a JSON Schema implementation. Use synthetic fixtures and never add private data to make a fixture pass.

## Quick start

Python 3.9+, standard library only. From the skill directory:

```sh
python scripts/tool.py fixtures/example.json
python -m unittest discover -s tests -v
```

Input files capped at 2 MiB. Successful run exits 0; invalid input or failed validation exits 1 (argument errors exit 2). Results are JSON on stdout. For safe handling, use only caller-selected regular files and synthetic fixtures; no remote calls or execution of content.

Skill format references: [OpenAI skills](https://developers.openai.com/plugins/concepts/skills), [building skills](https://developers.openai.com/plugins/build/skills).
