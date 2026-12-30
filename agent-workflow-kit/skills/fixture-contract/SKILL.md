---
name: fixture-contract
description: Check synthetic JSON fixture records against an explicit required-field and primitive-type contract before a test or demo.
---

# Fixture Contract

Provide a JSON object containing schema and records. Schema maps field names to type and required boolean, optionally allow_extra boolean at top level (default false).
Supported types: string, integer, number, boolean, object, array, null. Nested properties are not interpreted. Limits: 256 schema fields, 10,000 records, 100,000 field/record checks, and 10,000 reported issues; exceeding a budget is invalid, never success. An integer excludes booleans; number includes finite ints and floats. This is a deliberately limited validation format, not a JSON Schema implementation. Use synthetic fixtures and never add private data to make a fixture pass.

Run from this skill directory:

```sh
python scripts/tool.py fixtures/example.json
```

Replace the example with the specific user-approved input. Inspect the JSON and report limitations; exit 1 marks malformed data or a failed validation/comparison. Read README.md when you need usage examples.
