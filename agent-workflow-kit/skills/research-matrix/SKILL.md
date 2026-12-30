---
name: research-matrix
description: Compare sources and support important factual claims with traceable evidence, uncertainty, and conflicting findings. Use for evidence-based research, comparisons, or decisions with changing information, not for simple creative brainstorming.
---

# Research Matrix

Produce a claim-level record so a reader can independently check the evidence and see which conclusions are trustworthy.

## Inputs
Research question, time horizon, scope, supplied source material, permitted research tools and decision criteria if available.

## Workflow
1. Convert the question into a bounded set of claims or comparisons needed to make the decision. Record the relevant date and jurisdiction/platform/version if applicable.
2. Prefer authoritative primary evidence for each claim. For changing facts, confirm availability and date. Check whether a source actually supports the exact statement: product documentation can establish a feature, but not prove its quality or performance for a specific user. Respect tool availability and source access permissions.
3. Capture source identity, direct link or supplied artifact location, date, relevant section and a short faithful paraphrase. Do not treat a search snippet, repeated press release, or multiple copies of one underlying source as independent corroboration.
4. Assign each claim `supported`, `contradicted`, `mixed`, or `unverified`. Label inference separately, state the premise, and identify the uncertainty that could change the recommendation. If reliable sources conflict, compare scope, method and dates before preferring one.
5. Summarize the decision with conditions and a practical next step. Do not fabricate citations, benchmark values, access, or consensus. If source retrieval fails, report the failed check and evidence gap.

## Output
A concise synthesis followed by a matrix: claim ID | precise claim | evidence location and date | source type | status | important limitation. Attach citations next to supported claims rather than burying them in a bibliography. Separate the decision and evidence from suggestions for further checks.

## Stop conditions
Stop when material claims are supported at a level appropriate to the decision, or when permitted sources cannot resolve the remaining uncertainty. Do not keep searching merely to confirm a preferred conclusion or repeat an unsupported claim. Additional research that requires new access, external communication, or significant new scope needs separate authorization.

## Evaluation examples
- Positive: For a product comparison, an official feature matrix confirms integrations; an independent measured test supports a performance comparison; neither proves the integration works on a user's account. Mark account availability unverified pending the user's evidence.
- Negative: Conclude a service is unreliable from three blog posts all repeating the same press release, or cite a link supporting a different product version.
- Rubric: Each key claim is independently traceable; changing information has dates; contradictory evidence is surfaced; facts, extrapolation and unavailable evidence are clearly distinguished.

Authoring reference: [OpenAI, Build skills](https://developers.openai.com/plugins/build/skills).
