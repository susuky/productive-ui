# Review: operate the interface

[Coverage](#define-coverage-from-the-request) · [Explore](#explore-as-a-new-user) · [Task](#exercise-the-task-through-change) · [Rendering](#inspect-the-actual-rendering) · [Comparison](#compare-fairly) · [Fixes](#prioritize-and-fix) · [Independent pass](#use-an-independent-pass) · [Handoff](#report-the-outcome)

## Take the requested design role directly

Read the existing product and its design context before choosing an intervention. Keep one project design note with the actual audience, working object, visual language, successful behavior and accepted tradeoffs; reuse [design systems](design-systems.md) for that context. The person can name the outcome in ordinary language.

| Request | Work to perform | Delivered result |
|---|---|---|
| Critique this interface | Operate the main task; judge composition, hierarchy, type, material, interaction and output. Choose the consequential issue and explain it with the actual state. | Prioritized findings, a specific visual/interaction direction and the observable reason for each. |
| Polish or refine it | Keep the successful identity; finish the selected control, typography, spacing, motion and returning state. | The implemented correction and matched active/default views. |
| Simplify or make it clearer | Remove repeated framing; bring deciding facts together and shorten the recurring task. Preserve complete content and capabilities. | A clearer composition and an operated end-to-end task. |
| Normalize or extract the system | Read existing tokens/components; resolve the actual inconsistencies and carry shared roles into a second consumer. | Reusable tokens/components and the corrected consumers. |
| Adapt it to another screen or platform | Recompose at the content's breakpoint and implement the target platform's input/navigation behavior. | A complete task operated in the target layout/runtime. |
| Make it more distinctive | Find the product's strongest actual object or material; render two different compositions and choose the one with clear purpose and character. | A convincing first frame, active state and completed output in one visual language. |

Use the existing [live comparison](live-design.md) when a person wants to point at the rendered interface, compare alternatives and accept a source edit. Use [source auditing](source-auditing.md) for maintained diagnostics and host feedback. These are available from this Skill's normal workflow.

## Make a useful design critique

Give the interface a clear overall judgment, then support it with the state the person encounters. Review these relationships together:

- **Purpose and hierarchy:** the working object, deciding values and next action should read in their actual order of use.
- **Visual character:** type, image, surface and space should express this product's subject. Identify the specific relationship that makes it recognizable.
- **Continuity:** selection, focus, pending edits, history and the next action should carry the person's work through a correction.
- **Craft across states:** inspect actual painted text, crops, alignment, control feedback and transitions in both default and active work.
- **Recipient experience:** open the delivered artifact as its recipient. Put the result they came to inspect or use in the first useful frame, with its full supporting detail reachable in context.

For a weak relationship, state its consequence, the concrete change and the comparison that would settle it. When building or improving, implement the chosen change before handing back. Keep the current visual system where it earns its place; change the composition when small adjustments leave the main issue intact.

## Define coverage from the request

For a local change, inspect the changed flow and the adjacent behavior it affects.
For a change review, establish the actual base and head revisions, read their diff, and follow the changed component into its routes and consumers. Replay the same task against the base when needed to distinguish an introduced defect, a regression and a pre-existing issue. Give each finding its observed user consequence and source location; preserve unrelated working changes.
For a full product review, enumerate the visible navigation and the features revealed within it.
Include dialogs, settings, contextual menus, charts, editors, and alternate app surfaces the user named.

Use a compact working table:

| Surface | Task | Observed result | Follow-up |
|---|---|---|---|
| Name of actual view | Action a user takes | Outcome you observed | Fix, recheck, or concrete blocker |

Do not count opening a page as testing the actions on that page.
Follow the feature to its saved result.

## Explore as a new user

Start from the normal entry point. For a hosted or embedded app, enter through its actual host, library, or import route as well as the direct standalone page. Check the CSS, scripts, lesson links, and downloads that this route must serve.
Begin at the ordinary entry URL, make a selection through the UI, then check reload, browser Back and Forward, and the app's own return controls.
Use visible labels, buttons, menus, and navigation.
Complete the task without editing the database, calling internal handlers, or preselecting hidden state.

Inspect source and logs to diagnose issues after encountering them.
Use fixture data when it makes the task reproducible.
Keep setup actions separate from the UI steps that are being evaluated.

Try the natural first action a person might take:
drag a movable-looking object, click a chart point, edit a title, press Undo, resize a pane.
Check whether the interface's appearance correctly suggests its behavior.

## Exercise the task through change

1. Open the task from its normal entry point.
2. Create or select a realistic item.
3. Change the relevant value using the interface.
4. Save or complete the operation.
5. Navigate away and return.
6. Reload when persistence is expected.
7. Try the correction or recovery route.

Include long text, empty data, or an error only where it exposes a plausible failure in this workflow.
For editors, test paste, selection, undo, redo, and composition input.
For forms, test field errors and input retention.
For drag operations, verify both visual position and stored order.
For charts, inspect values as well as appearance.


When a preceding action closes a dialog asynchronously, use a real click to focus the next field after it accepts pointer input, then type normally. Do not fill a background field through an open modal or force its value. If a saved value appears wrong, first confirm that input events reached the actual field; preserve the event trace and correct a mistaken test attribution before changing product logic.

## Inspect the actual rendering

Check the main desktop size, a short desktop viewport, and the supported mobile layout.
Inspect overlays and controls while active.
Check text enlargement, keyboard focus, and reduced motion.
Use screenshots to inspect clipped content, spacing, type hierarchy, and crowded states.
Accept screenshots only after meaningful content and visible statistics have settled. Inspect the saved image itself. Place the matched before and after beside each other and name the remaining visual issue; fix it and repeat. Preserve a successful original composition.

If mobile behavior depends on the operating-system keyboard, exercise that behavior on the target surface.
State an unavailable device check by naming the exact behavior left unobserved.

## Compare fairly

Keep the same viewport, zoom, fixture data, starting state, and task in each version.
Choose a small set of measurements tied to the problem.

| Measurement | Method |
|---|---|
| Usable work height | Measure the unobscured content region in the rendered viewport |
| Visible records | Count complete useful rows at the initial scroll position |
| Task steps | Count user actions under a defined starting state |
| Completion | Verify the requested result, including expected persistence |
| Response time | Use a trace or repeated timed runs with the environment stated |

Define whether the measurement includes scrolling, keyboard input, or confirmation.
Keep raw observations alongside any derived values.
Use "target" for an intended threshold and "observed" for a measured result.
Describe controlled demo outcomes as designed examples.
Avoid inferring saved time from click counts alone.

## Prioritize and fix

Fix blocked completion, data loss, wrong results, and inaccessible actions first.
Then fix discoverability, wasted space, confusing feedback, and inconsistent interaction.
Refine typography, spacing, color, and motion until the changed flow looks complete in its default and active states. Record a visual acceptance judgment with the specific reason.

Keep local improvements small enough to review.
For structural changes, complete one coherent flow before expanding across the product.
Use the existing design system and data flow where they fit.

Add regression coverage for an actual discovered failure or an important changed behavior.
Prefer a test that completes the user's task over one that repeats implementation details.
Re-run the original failing steps after the fix.

## Use an independent pass

When a fresh reviewer is available, give them the task, running surface, and minimal setup.
Let them find the controls and inspect the result without the author's diagnosis.
Resolve findings against the implementation and observed behavior.

## Report the outcome

Lead with the working result.
Show a before/after image or direct comparison.
List the tasks actually completed and the important states exercised.
Link the running result, changed files, or reproduction steps.

Use specific outcomes instead of an invented score.
Name a remaining blocker only when it affects the requested task.
