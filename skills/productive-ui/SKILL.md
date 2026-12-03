---
name: productive-ui
description: >-
  Design, build, improve, and review usable product interfaces with deliberate visual craft and reproducible task evidence. Use for dashboards, editors, queues, forms, learning tools, charts, diagrams, websites, mobile and desktop apps; for requests to improve UI/UX, reduce clutter, establish a design system, make an interface beautiful, review every screen, or compare design outcomes.
---

# Productive UI

Make the next action clear, the work comfortable, and the result correct.

## Start from the task

Read the project's instructions and existing product requirements. For an existing interface, open it and try the main task before choosing a redesign. For a new interface, infer the person, desired result, device, and content from the request. Ask only for a missing fact that materially changes the implementation.

Choose the requested mode:

| Request | Output |
|---|---|
| Build | Working interface and completed user task |
| Improve | Coherent changes, matched before/after evidence, preserved behavior |
| Review | Prioritized findings with reproducible steps |
| Full pass | Exercise every requested surface and relevant state; fix when authorized |
| Compare | Same task, baseline, environment, and evaluation protocol for each candidate |

Use a compact contract in development notes: **task → starting state → saved result → devices → behavior to preserve**. Identify frequency, cost of error, and the user's current frustration. Prioritize blocked completion, data loss, wrong information, and inaccessible actions.

Honor active work. Use an isolated copy, fixture, or test instance when a running service has ongoing tasks. Keep service restarts and production mutations outside a visual change unless explicitly authorized.

## Choose a design strategy

Name the surface's job before selecting its appearance:

| Surface | Main design decision | Evidence to seek |
|---|---|---|
| Daily operation | Scannable records, stable context, visible frequent actions | Correct result, recovery, repeated steps |
| Reading or learning | Comfortable text, clear progression, useful examples | Find, understand, resume, apply |
| Persuasion or discovery | Distinct composition, credible content, a clear next step | Comprehension and action discovery |
| Creation | Spacious canvas, contextual tools, reversible edits | Edit, undo, save, reopen |
| Monitoring | Exceptions first, time and status meaning, accessible detail | Identify issue, inspect cause, return |
| Glanceable mobile or watch | One immediate decision, large targets, short paths | Complete the task on the actual input surface |

Extract the existing visual system before changing it. Reuse successful conventions and components. When a new direction is needed, compare two or three different compositions using the same content: change information hierarchy, framing, imagery, or type character. Select the direction that supports the task and brand, then carry it through related screens.

For local fixes, refine the current direction. Keep the change focused on the requested flow.

For a mature product, name what already works and keep it. Choose the smallest coherent change that improves the observed task. A strong case may fix selection, navigation, or an editable field while retaining the whole visual language. Select showcase projects for the quality of the resulting experience and the relevance of the task.

Judge visual completion explicitly: inspect the main object, type hierarchy, spacing, alignment, surfaces, and active states at normal viewing size. Give a concrete reason the composition fits this product. Refine any draft-like region, then inspect the same screen again.

## Load the relevant references

Read the smallest set that changes the decision. Each chapter contains concrete choices and checks.

| Decision | Reference |
|---|---|
| Typography, CJK, reading measure, numeric alignment | [Typography](references/typography.md) |
| Semantic palettes, contrast, dark mode, states | [Color](references/color.md) |
| Composition, whitespace, density, responsive panels | [Layout](references/layout.md) |
| Selection, drafts, forms, touch, persistence | [Interaction](references/interaction.md) |
| Feedback, transitions, interruption, reduced motion | [Motion](references/motion.md) |
| Existing tokens, components, cross-screen consistency | [Design systems](references/design-systems.md) |
| Web, iOS, Android, desktop, Wear OS | [Platforms](references/platforms.md) |
| Charts, units, ranges, missing data, exports | [Charts](references/charts.md) |
| Architecture, flow, hierarchy, graph layout | [Diagrams](references/diagrams.md) |
| Keyboard, focus, names, contrast, enlargement | [Accessibility](references/accessibility.md) |
| Exploration, workflow coverage, regression checks | [Review](references/review.md) |
| Workspace geometry and action sequences | [Measurement](references/measure.md) |
| Fair comparisons, acceptance gates, blind judging | [Evaluation](references/evaluation.md) |

## Apply these decisions throughout

**Protect useful space.** Keep the document, records, canvas, or conversation in view. Put secondary actions in an existing toolbar, menu, or related component. A secondary action with an existing entry point gets no separate permanent row. Remove repeated headings and nested containers that add no useful grouping. Preserve units, scope, ownership, visible field labels, and recovery messages.

**Make density readable.** Reclaim framing before shrinking content. Align comparable values; use consistent number formats. Choose table columns from the actual decision and give omitted details a discoverable route. Keep frequently used controls visible. Measure work height and visible records with the bundled [workspace meter](scripts/measure-workspace.mjs) when DOM evaluation is available.

**Give the interface character.** Establish a type hierarchy, spacing rhythm, surface hierarchy, and semantic palette. Use one or two distinctive decisions that suit the product: a strong editorial heading, precise data alignment, an expressive illustration, or a calm navigation rail. Apply them consistently. Preserve readable text and actionable contrast in every state.

**Keep the user's place.** Retain drafts, selection, filters, and scroll at the scope the task requires. Back returns to a useful location. Recover reversible actions with undo; reserve confirmation for consequential actions that are hard to reverse. Show saved state only after the storage layer confirms it.

**Make actions legible.** Use the product's nouns and verbs: “Assign owner,” “Save changes,” “Export CSV.” Give each task area a clear primary action. Put feedback near the affected control. Explain unfamiliar consequences where the decision happens.

**Use the platform.** Prefer semantic controls and the project's accessible primitives. Match device navigation and input conventions. Keep composition input separate from submission; test accepting a Chinese, Japanese, or Korean candidate before sending. Check current official guidance when adopting an unfamiliar platform API.

**Exercise real states.** Complete populated, empty, filtered-empty, loading, error, and saved flows where they apply. Check permissions, offline behavior, or conflicts when present in the product. Try long labels, realistic lists, and missing values. Make every visible control perform its stated action.

## Implement and compare

1. **Observe:** attempt the task through visible controls; capture the initial state.
2. **Decide:** identify the consequential friction and choose the relevant design references.
3. **Implement:** change one coherent flow using the existing data model and framework.
4. **Replay:** complete the original task, check the stored result, and try correction or failure.
5. **Inspect:** review actual rendering on desktop, a short viewport, and supported mobile sizes. Critique visual completion and test keyboard and relevant platform accessibility. Repeat the failing or visually weak state after each revision.
6. **Compare:** keep data, viewport, zoom, selection, and starting scroll equal. Wait for meaningful content, fonts, saved state, and displayed statistics to settle. Use measurements appropriate to the task.
7. **Deliver:** show the working result and exact checks. Link the preview, changes, and evidence.

For a full pass, follow navigation, menus, dialogs, editors, settings, and charts to their actual outcomes. Track exercised, fixed-and-rechecked, and blocked actions in the development report. Opening a screen begins its review.

Use a fresh reviewer when available. Give them the task and running app before your diagnosis. Repair observed regressions and repeat the failing path. Add a focused regression test when it protects meaningful behavior.

## Acceptance

For web interfaces, run the bundled [interface audit](scripts/audit-interface.mjs) on the changed workflow in its default and selected states. Resolve observed contrast, naming, overflow, and applicable target findings; inspect its manual paint cases. Exercise the failure path of storage the app actually uses, including optional view-state writes, and inspect browser errors before the handoff.

Release a changed workflow when its task completes correctly, necessary features remain reachable, the user's work survives expected navigation, the visual review is accepted, and applicable accessibility and device checks pass. Reject a space improvement that hides frequent controls, damages reading, or increases errors.

Report numerical outcomes with their method. Count actual deliberate actions; use timed trials or traces for speed claims. Label designed examples, observed product improvements, and controlled skill evaluations where the evidence is presented. Compare skills with the [evaluation protocol](references/evaluation.md).

Lead the handoff with what improved and the tasks now completed. Keep implementation details in development notes. Keep the product's own language short, specific, and natural.
