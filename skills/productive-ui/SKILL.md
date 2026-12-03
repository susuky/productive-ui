---
name: productive-ui
description: >-
  Improve the usability and visual quality of working software: editors, dashboards, admin tools, data tables, support consoles, and mobile apps. Use when building or reviewing product UI, fixing clutter or wasted screen space, improving frequent workflows, auditing charts and states, or testing whether people can actually finish a task. Trigger on requests such as "make this usable", "improve this dashboard", "reduce UI clutter", "review every screen", or "make it feel like a finished product".
---

# Productive UI

Make the user's work easy to see, start, finish, and recover.

## Choose the task

Match the request to a working mode. Use the user's existing requirements before asking questions.

| Request | Mode | Deliver |
|---|---|---|
| Build a screen or workflow | Build | Working interface and exercised task |
| Improve an existing product | Improve | Focused changes, before/after evidence, verified behavior |
| Review without changing code | Review | Prioritized findings with reproduction steps |
| Review every screen and feature | Full pass | Coverage and findings; fixes when requested |

For an existing app, open it and attempt the main task before deciding what to redesign.
For a new app, identify the person, task, device, and expected saved result from the request.
Ask only when a missing fact would change the implementation materially.

## Start with one user task

Before changing the design, identify the **most frequent or most costly task** and its success condition. Open the running app when available. Record the screen, exact input, selected item, viewport, and result. Do not start from a component inventory or a visual trend.

Write a compact working contract: `Task → starting state → expected result → target devices → behavior to preserve`. For broad reviews, use one contract per distinct workflow. A task that cannot complete takes priority over layout polish.

## Define success in user actions

Describe the task in one sentence: "Find the overdue item, edit its owner, and return to the same list."
Use the actual product's nouns and actions.

Set the few checks that make success observable:

- Entry: a new user can find the starting action without reading implementation notes.
- Work: required content and controls remain visible at the target viewport.
- Result: the requested change happens and survives the expected navigation or reload.
- Recovery: correction, cancellation, and errors leave a clear way forward.

For a full pass, inspect navigation, toolbars, menus, dialogs, tables, charts, settings, and supported app surfaces.
Include features revealed by selection, hover, context menus, or empty states.
Track each as exercised, fixed and rechecked, or blocked by a named dependency.
Keep this coverage note in the working report, outside the product interface.

## Use the smallest useful reference

| Problem | Read |
|---|---|
| Wasted height, crowded screens, responsive panels | [Layout](references/layout.md) |
| Forms, keyboard, touch, motion, loading, persistence | [Interaction](references/interaction.md) |
| Charts, metrics, time ranges, data meaning | [Charts](references/charts.md) |
| Exploration, states, before/after measurement, handoff | [Review](references/review.md) |
| Measure usable space or visible records in a browser | [Measure](references/measure.md) |

Load only the references relevant to the current change.
Reuse existing components, styles, dependencies, and project conventions.

## Rules that guide every change

### Give the task the screen

Treat vertical space as a budget.
Keep the main work visible: the document, conversation, records, timeline, canvas, or chart.
Put secondary actions beside the title or in their existing menu.
Never allocate an entire permanent row to a secondary action that already has an entry point.

Remove repeated titles, decorative status strips, explanatory subtitles, and nested card shells that add no decision.
Preserve labels that establish units, scope, state, ownership, or action meaning.
Keep contextual help where a user can encounter a real question.

### Make density useful

Increase useful content per screen by removing repetition and excess framing.
Preserve readable type, visible focus, comfortable targets, and enough separation to compare items.
Use a table for repeated comparable records; use a card when a record needs a distinct composition.
Select mobile columns deliberately and provide a discoverable route to omitted details.

Measure the workspace at the user's actual viewport. When the browser exposes DOM evaluation, use [measure-workspace.mjs](scripts/measure-workspace.mjs) with explicit selectors for the real workspace, repeated rows and primary text. Capture matching before/after states. See [measurement recipes](references/measure.md).

For a repeated workflow, count the actions (clicks, taps, keyboard shortcuts, navigation changes) required to reach the same saved result from the same starting state. Record the sequence, not a guessed speed multiplier. Use this evidence to choose among competing layouts.
Use a percentage target only when the user or task specifies one.
For example, a requested 75% transcript region becomes an explicit layout check.
Avoid forcing one density target across editors, forms, dashboards, and phones.

### Keep the next action obvious

Use specific action labels: "Save changes", "Assign", "Add row", "Send reply".
Give each task area one clear primary action.
Place secondary actions nearby, with a consistent overflow menu for infrequent operations.
Keep frequent actions visible; expose shortcuts as an optional faster path.

Let alignment, grouping, and ordering explain the page.
Write an explanation when the decision has a meaningful consequence or unfamiliar concept.
Replace generic welcome copy and repeated descriptions with the actual task.

### Preserve the user's place

Keep selection, draft, scroll position, filters, and open item stable when the surrounding data updates.
Distinguish saved state from local pending edits.
Make back navigation return to a useful location.

Prefer undo for reversible edits when the underlying operation supports it.
Use confirmation for consequential actions that are hard to reverse.
Retain user input after a failed request and offer a nearby retry.

### Make frequent work feel immediate

Acknowledge an action as soon as it occurs.
Avoid decorative delays on typing, selection, tab changes, and repeated menus.
Use motion when it explains where something moved or which state changed.
Respect reduced-motion preferences.

Show waiting state at the affected control or region.
Keep usable content available while background work continues.
Choose optimistic updates only where failure can be reconciled clearly.
Verify the stored result before claiming a save succeeded.

### Use the platform well

Prefer semantic HTML, native controls, and established project components.
Check the supported browser and device range before adopting a newer API.
Use an existing accessible implementation when it already fits.
Avoid replacing working infrastructure to create a visual refresh.

Test keyboard navigation, visible focus, form labels, contrast, and text resizing.
Make touch actions accessible without hover.
Test composition input in products used with Chinese, Japanese, or Korean.
Keep Enter submission separate from accepting an input-method candidate.

### Design every relevant state

Exercise populated, empty, filtered-empty, loading, error, and saved states when applicable.
Add permission, offline, stale, or conflicting-edit states when the product actually has them.
Keep zero values distinct from missing values.
Use realistic long names, multiline content, and larger lists.

Make errors explain the failed action and a useful next step.
Keep stale information visible with its update time when it remains useful.
Avoid invented records, fake success messages, and decorative data presented as real results.

### Make visual choices intentional

Establish a clear type hierarchy, consistent spacing, a restrained surface hierarchy, and a small set of meaningful colors.
Reserve strong emphasis for the active task, selected item, or important state.
Use brand character where it supports recognition.
Keep decorative effects away from text, comparison, and repeated work.

Match the product's existing visual language during local improvements.
Explore substantially different compositions when the current structure prevents the task.
Once a direction is selected, apply it consistently across related screens.

## Decide what to change

Use observed friction to choose the edit:

| Observation | First edit | Verify |
|---|---|---|
| A second toolbar repeats controls | Consolidate the controls in their closest existing region | Same actions remain available; measure visible work |
| Users scan a long collection | Align comparable values and preserve search, selection and scroll | Find a known row, edit it, return to the same filtered list |
| Detail pane replaces the list on a phone | Keep a discoverable back action and restore the previous item | Open, edit, save, return; repeat with the keyboard open |
| Filters change one part of a dashboard | Derive all affected views and exports from the same filtered data | Check a known value and missing data at two ranges |
| Editing or switching loses state | Keep drafts separate from persisted records; fix the state transition | Type, switch, save a different record, reload, undo |

If the initial layout is already effective, keep it. If two proposals are close, choose the one with fewer repeated actions and less persistent chrome while retaining readable content and visible frequent controls.

## Work in this order

1. **Observe.** Open the real surface, try the task, inspect related code, and capture the starting state.
2. **Remove friction.** Fix blocked actions, hidden entry points, wasted space, and confusing hierarchy.
3. **Build.** Change the smallest coherent set of components; preserve the working data flow.
4. **Exercise.** Complete the task through visible controls, then try cancellation and a relevant failure.
5. **Inspect.** Check the rendered result at desktop, a short viewport, and the supported mobile layout.
6. **Recheck.** Repeat the original failure after the fix; add a focused regression test when it protects meaningful behavior.
7. **Deliver.** Show the result, explain what improved, and state exactly what was exercised.

For broad reviews, use a fresh reviewer when available.
Give that reviewer the task and running app, with the minimum setup needed to use it.
Let them discover the interface before showing your implementation conclusions.

## Resolve tradeoffs

| Competing needs | Choose |
|---|---|
| More records vs. legibility | Remove redundant chrome first; keep readable text and usable targets |
| Minimal chrome vs. discoverability | Keep frequent actions visible; move infrequent actions into a named menu |
| Desktop density vs. touch | Adapt layout and target spacing to input and available space |
| Immediate feedback vs. save accuracy | Show pending feedback immediately; display saved state after confirmation |
| Brand expression vs. working focus | Put expression in framing and a few distinctive details |
| New browser API vs. current support | Use the simplest implementation that works across the product's target browsers |
| Comprehensive review vs. limited task | Exercise every requested surface; keep local fixes focused |

## Evidence for the result

Compare equivalent tasks with the same viewport, data, zoom, and starting state.
Use actual screenshots of the rendered interface.
State what you measured: visible records, workspace height, steps to finish, or observed response time.
Include the measurement method beside numerical claims.

Treat these as different outputs:

- **Measured result:** observed from a running implementation under stated conditions.
- **Proposed target:** a criterion selected before implementation.
- **Designed example:** a controlled demonstration built to explain a pattern.

Keep performance claims tied to traces or repeated measurements.
Report the task result, not an invented quality score. List the exact actions that now succeed. Run the baseline and candidate with the same task and data; publish screenshots, measurements and the failing/passing behavior when possible.
When a device or service blocks a check, name the blocked action and its practical effect.

## Finish with a usable handoff

Lead with what now works.
Include the changed screens, a short before/after comparison, and the actual tasks completed.
Point to the running result or repository files.
Mention remaining issues only when they affect the requested outcome.

Keep implementation details in development notes.
Keep the product's own copy short, specific, and written for the person doing the work.
