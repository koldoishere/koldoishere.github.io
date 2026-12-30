---
name: design-charter
description: Establish durable visual, interaction, and accessibility principles for a substantial website or product design, including tradeoffs and examples. Use when defining a new design direction or reconciling inconsistent screens, not for isolated styling fixes.
---

# Design Charter

Define principles that produce a coherent experience across screens, states, and devices instead of merely naming a style. Keep existing brand and user decisions unless the requested redesign changes them.

## Inputs
Product goal, audience, key tasks, existing visual identity, platform limitations, accessibility needs, and examples of desired or undesired design.

## Workflow
1. Identify the primary task, two or three likely friction points, and the emotional intent. Separate observed facts from design hypotheses.
2. Specify a small set of decisions linking **intent → design behavior → observable check**. Address hierarchy, typography, color semantics, density, and component states only where they affect the product. Provide a distinct direction rather than a catalogue of fashionable adjectives.
3. Choose interaction patterns for navigation, input, feedback, loading, failure, and recovery. Define keyboard and non-drag alternatives to gesture-only interactions; preserve essential information and controls when motion is reduced. Prefer actual controls and status communication to decorative motion alone.
4. Set responsive behavior using content needs rather than assuming desktop layouts work unchanged. Include long text, narrow screens, zoom/reflow and meaningful focus order. Map the relevant accessibility goals to WCAG 2.2; do not claim conformance without testing.
5. Identify the design choices that must remain consistent versus those that may vary. Flag conflicts with existing brand or platform constraints, and resolve only decisions within scope.

## Output
A charter with purpose, 3–6 distinctive principles, a compact design system direction (tokens or examples), interaction-state table, accessibility checks, allowed exceptions, and open hypotheses. Add a single representative screen description showing how principles work together when useful, not a speculative full redesign.

## Stop conditions
Finish when another designer or developer could use the charter to make consistent choices. If essential brand rules or the audience are unknown, distinguish a draft direction from an approved charter. Do not pass untested accessibility claims or produce unrequested implementation.

## Evaluation examples
- Positive: "Design a tactile drag-and-drop study app" produces clear progress, movable tasks with Move up/down controls, focus retention, reduced-motion handling, error recovery, and a visual system that makes task hierarchy recognizable.
- Negative: Automatically apply glass backgrounds, parallax and tiny decorative controls to a clinical dashboard while sacrificing contrast or discoverability.
- Rubric: Each principle predicts an observable choice; primary tasks remain usable without motion or dragging; tokens and state patterns are coherent; accessibility claims specify tests rather than declaring compliance.

Reference: [W3C WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/).
