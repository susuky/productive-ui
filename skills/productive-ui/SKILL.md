---
name: productive-ui
description: >-
  Design, build, improve or review apps, websites and components from a plain-language request. Use for UI/UX and frontend work even when the person only describes a job, a frustration or a missing capability in a mature product. Choose the visual direction, implement the flow, preserve existing work and verify the result. Includes responsive and accessible layouts, design systems, motion, charts, diagrams, extensions, native platforms, design-to-code and project workflow improvements.
---

# Productive UI

Own the design and engineering. Make the product recognizable from the work in progress. Let a newcomer see what to do and an expert repeat it without losing their place.

**Use this page alone for routine builds, fixes and extensions.** Open a specialist reference only when it changes the next decision.

## Start with the person's work

Read project instructions. Inspect the actual content, assets, route and data owner. Infer the user's next decision, what they must keep and where the result goes. Choose the layout, type, interaction and stack yourself. Ask only for missing facts that materially change the outcome or permission.

- **New.** Take one real example through a useful result, a likely correction and the next use. Then cover the remaining requested states.
- **Existing.** Operate the flow first. Preserve its strengths, shortcuts, data and permissions. Fix local issues in place. For a redesign, improve both the composition and an observed cost in daily use.
- **Mature.** Find where experts leave the product, repeat a lookup or lose their place. Enable the missing action there. Try it with work already underway. Preserve the host's fastest path and prove the gain against the original.

## Give the work a visual identity

**Choose a visual idea before choosing components.** Be bold where this subject is distinctive. Turn that detail into something people use. For a type foundry, let the visitor's words fill the page in the chosen face. Align alternatives on a shared baseline and carry a distinctive letterform into the compact picker. In a mature page editor, extend its familiar margin marks to flag overflow at the exact line and take the writer there.

- **Lead with the subject.** Give the deciding image, passage or value the strongest scale or contrast. Derive the palette from the material or existing brand. Tune type, weight, spacing and line breaks on real content. Match icon strokes to the type and align visible edges. Check loaded fonts, scripts and crops of original or licensed images. Remove redundant headings and frames. Soften repeated buttons if they dominate.
- **Make differences visible.** Order work by the decision at hand. Compare the two items most easily confused. Put their distinguishing detail in a consistent position and carry it from choice to action, including on phones. Align comparable values and units. Distinguish identity, selection, focus and completion by shape or text as well as color.
- **Design the working state first.** On a short phone, keep the work, the items being compared and the next action in view together. If idle forms crowd them out, open the fields in place on demand. Keep frequent controls reachable while scrolling and secondary actions in the existing toolbar or affected object. Use one pane when needed. Keep labels, units, readable type and comfortable touch targets.

For substantial new designs and broad redesigns, inspect strong finished products in the relevant state when available. Adapt a specific visual relationship. Render **two genuinely different compositions** of the same populated task on desktop and phone. Vary what dominates, the reading order or how the person acts on the subject. Share data and behavior in temporary previews.

Cover the header and judge each at thumbnail size. If a change of labels could turn it into another product, replace the generic representation or asset. At actual size, switch items and correct a mistake. Judge character and ease separately. Bring the clearest interaction into the strongest composition, render it again and operate it. Ship only the chosen result.

## Complete the interaction

Use native semantics and existing components. Name actions by their outcome. Show the exact selection or preview the result where a mistake matters. If an action is blocked, keep the next step visible through typing. Give precise gestures a keyboard equivalent. Keep artwork clear of hit areas.

Update in place. Keep repeated targets steady across label changes. Preserve focus, selection, filters, position, manual zoom, drafts, native editing and IME input. When a panel opens or the surface resizes, check that marks, readouts and hit areas still agree with the underlying content. Use motion to show what changed and respect reduced motion.

Show the changed value in context immediately after Save or Undo. If a filter hides it, explain where it went and keep the next action available. Identify what Undo will reverse, restore each prior value and preserve history on unchanged saves.

Trace each change to its destination. Distinguish visible, selected and all records in actions, totals and exports. Separate loading, empty and failure. Acknowledge only committed values, retain newer edits and offer recovery beside a failed action. For shared work, use the authorized shared store and verify continuation in another client.

## Verify the delivered result

Batch screenshots and relevant checks into the real journey. Inspect findings and keep verbose output local. Start cold, finish the task, correct a mistake, return and repeat the affected neighboring action. Inspect the reopened record, downloaded file or received result independently. Check full values, relationships, original media and an untouched neighbor.

| Change | Exercise |
|---|---|
| Layout or controls | Compare settled initial and active frames at desktop, 390px, 320px and the relevant short height. Check contrast, wrapping, clipping, keyboard focus and completion. Tap labels and inner edges. Correct an item near the viewport edge and check that the result and focus remain visible. |
| Web UI | Run the rendered audit and axe in the exercised state. Inspect the active layout at 200% text with the root enlarged and again with its size fixed. |
| Editing or storage | Type, switch, resume, save, reload immediately and exercise Undo/Redo. Test affected failed writes, stale tabs, restart, offline return or installation updates. |
| Requests or transfer | Exercise pending, late response, failure and retry with newer work. Open a native transfer in an empty workspace and continue editing. |

Run project checks and add regression coverage for changed behavior. Reuse unchanged evidence. Fix the most consequential observed defect and replay it with matched input, viewport and state. For substantial work, give a fresh reviewer the original request and rendered alternatives when available. Ask for visual preference first, then have them operate the result. Resolve concrete objections. Report the working entry, observed gain and actual checks. Retain the original input and first failure outside the product.

## Specialist index

Read only what changes the next decision. Use bundled helpers directly from this skill's `scripts/` directory.

- **Browser checks** — Use `page.evaluate(auditInterface)` from `audit-interface.mjs` and `new AxeBuilder({page}).analyze()` from the project's `@axe-core/playwright`. From `text-enlargement.mjs`, evaluate `enlargeText` with `2`, restore with `restoreText`, then use `{factor: 2, includeRoot: false}` and restore. [Accessibility](references/accessibility.md) · [Measurements](references/measure.md) · [Source audits](references/source-auditing.md)
- **Product judgment** — [Refinement](references/refinement.md) · [Mature opportunities](references/quality-frontier.md) · [Review](references/review.md) · [Skill evaluation](references/evaluation.md)
- **Visual direction** — [Composition](references/art-direction.md) · [Examples](references/reference-examples.md) · [Typography and CJK](references/typography.md) · [Color](references/color.md) · [Layout and RTL](references/layout.md) · [Motion](references/motion.md)
- **Complex behavior** — [Editing and interaction](references/interaction.md) · [Async, storage and delivery](references/frontend-engineering.md)
- **Production** — [Design systems and Figma](references/design-systems.md) · [Brand assets](references/brand-production.md) · [Inspo and Together](references/provider-design.md) · [Stitch](references/stitch-workflow.md) · [Native screens and walkthroughs](references/screen-outputs.md)
- **Platforms** — [Web and native](references/platforms.md) · [Apple guidance](references/apple-guidance.md) · [Apple styling, heritage and Brazilian Portuguese](references/apple-materials.md) · [Chrome extensions and store release](references/chrome-extensions.md)
- **Data and diagrams** — [Choose chart encoding before drawing](references/charts.md) · [Editable diagrams](references/diagrams.md) · [Editorial](references/editorial-diagram.md) · [Publication](references/publication-diagrams.md) · [Import](references/diagram-import.md) · [Schedule networks](references/schedule-networks.md)
- **Special requests** — [Scenario reports and state workbenches](references/component-labs.md) · [Explain a live effect](references/interface-mechanisms.md) · [Live design edits](references/live-design.md) · [Autonomous sessions](references/autonomous-session.md) · [Learn from project history](references/learning-from-work.md)
