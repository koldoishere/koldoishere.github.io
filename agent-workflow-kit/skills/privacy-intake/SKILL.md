---
name: privacy-intake
description: Design a minimal-data intake form or privacy-conscious workflow when a user asks what information to collect, how to structure intake fields, or how to use synthetic data instead of personal records.
---

# Minimal-data intake

## Inputs
User-stated service purpose, intended recipients, necessary actions, and known retention/deletion requirements. A request to design intake is not a request to retrieve records or infer sensitive traits.

## Workflow
1. Define the intended outcome and what a recipient needs to achieve it.
2. Propose fields by purpose, type, required/optional status, audience, validation and retention need. Use a coarse or anonymous alternative where sufficient. Exclude fields not clearly required by the purpose; flag sensitive fields for separate justification and authorization.
3. Design clear consent/notice, access and retention decision points using only stated requirements. Do not make legal-compliance claims from an incomplete specification.
4. Use obviously synthetic fixtures for examples. Never include actual names, contacts, identifiers, health details, credential secrets or production records unless specifically necessary and authorized for the requested task.
5. Identify unknowns (especially retention, recipients, and cross-service sharing) and suggest a least-data default. Do not activate integrations or change permissions.

## Output and stop
Use [field inventory](references/template.md). Stop with draft intake design and unresolved questions. If purpose or recipient is missing, propose a limited non-sensitive draft and request clarification. Do not inspect private records to populate a schema, collect submissions, send, publish, or share information.
