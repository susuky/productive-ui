# Measure the work, not the decoration

[Viewport pass](#inspect-the-changed-layout-across-widths) · [Text enlargement](#measure-two-text-enlargement-states) · [Geometry](#browser-recipe) · [Active controls](#measure-required-controls-inside-the-active-surface) · [Audit CLI](#repeat-rendered-checks-in-ci)

Use geometry to compare two implementations of the same screen. Pick the actual region where the task happens (the list, editor, canvas, or chart). Choose repeated rows only when the task uses repeated comparable records.

## Inspect the changed layout across widths

List the changed routes and states that expose their controls. Choose the real desktop, 390px, 320px and the relevant short viewport. Add both sides of each affected media-query boundary and container-query crossing; resolve query units in the target browser. Follow an observed mid-band failure to its first and worst width.

Use the existing browser journey with complete content. For each selected width, start with a fresh route load, then open the changed menu, dialog or editor through its visible control. Also resize an already active task across the changed boundary and back; compare its selected record, full pending value and return position. A project-local [upstream viewport method](source-auditing.md#retrieve-a-focused-review-method) supplies a broader sweep when the requested scope needs one.

For a directly reachable state, run the existing audit from the application project; set these variables to the Skill, preview URL and evidence directory:

~~~sh
node "$pui_dir/scripts/audit-page.mjs" "$preview_url" --viewport 390x480 --axe --ready main --out "$report_dir/390x480.json"
~~~

Use the actual ready selector; repeat for the selected widths. For an operated or authenticated state, run `page.evaluate(auditInterface, options)` and AxeBuilder on its existing page. Capture a readable viewport screenshot, scroll to the next required action, and measure any uncertain clipping with `measureWorkspace` below. Operate that action; inspect wrapping, overlay collisions and the complete label in the paint.

Keep the first failure and compare the same state after the repair. Record **route/state → viewport and relevant container width → visible failure or awkwardness → owning change → action result**. Recheck the touched width bands and a previously successful desktop state. Keep native browser zoom and the text-enlargement measurements below as their own observed states.

## Measure two text-enlargement states

A rem-sized navigation rail can grow with the HTML font and conceal cramped labels. Inspect both modes on the same complete authored task: all text enlarged together with the root, then descendants enlarged while the root retains its original size. Neither mode uses page zoom.

~~~js
import {enlargeText, observeEnlargedText, restoreText} from './path/to/productive-ui/scripts/text-enlargement.mjs';
const withRoot = await page.evaluate(enlargeText, 2);
// Inspect the actual frame and operate its required controls.
await page.evaluate(restoreText);
const fixedRoot = await page.evaluate(enlargeText, {factor: 2, includeRoot: false});
// Inspect reflow again; rootFontSize records the unchanged root.
const afterInteraction = await page.evaluate(observeEnlargedText, 'after-interaction');
~~~

The includeRoot: false option keeps the HTML font fixed while body and other container fonts still grow. A rail sized in body em units can therefore grow too. Record the actual root, body and working-region dimensions in each mode.

When that growth gives labels extra room, also inspect direct text and controls while preserving layout-container fonts:

~~~js
await page.evaluate(restoreText);
const fixedContainers = await page.evaluate(enlargeText, {factor: 2, directText: true});
// rootFontSize and bodyFontSize record the unchanged layout fonts.
// Read full labels and operate the same control in its original-width region.
~~~

This mode doubles the premeasured fonts and numeric line heights of direct text-bearing descendants and native controls. HTML, body and containers without direct text keep their fonts; child content can still make a region reflow. Record each actual width, wrapping and control outcome, alongside the separate native browser zoom result.

The helper captures original computed fonts and numeric line heights together, preserves native appearance, and applies a temporary constructed stylesheet so editor formatting is unchanged. Keep the measurement records, including nonnumeric line heights and new or disconnected elements. After an actual rerender, retain the observation before taking a fresh snapshot. Inspect visible composition, full labels, input bounds and useful content; document width alone can miss an empty first frame or a clipped internal control.

## Browser recipe

The bundled `scripts/measure-workspace.mjs` exports a read-only function that can run inside a browser. No package installation is needed to read it. With an existing Playwright test setup:

```js
import { measureWorkspace } from './path/to/productive-ui/scripts/measure-workspace.mjs';

const result = await page.evaluate(measureWorkspace, {
  workspace: '#ticket-workspace',
  records: '[data-ticket]',
  text: '.message-body'
});
console.log(result);
```

The records selector is relative to the workspace. Omit records or text when that measurement does not apply. If using a browser tool with an evaluate action, read the function and pass it with the same arguments. The function does not click, edit, store, or transmit page content.

Compare clipped geometry, sampled pointer reachability, record counts, text size, and horizontal page overflow at the same viewport, zoom, data and scroll position. Compare document scroll width with its client width, and record window inner width separately: the scrollbar gutter is unavailable layout space. Inspect the painted text inside a control as well as its box; a fitting button can still have an overflowing label.

For a finished-state screenshot, let existing finite entrance animations finish and allow the browser to paint. Retain the first capture if it caught an unfinished frame. Keep the viewport, text sizes and motion behavior unchanged while qualifying the capture.

For native browser zoom, record physical and CSS viewport sizes, device pixel ratio and the actual zoom setting. If a capture shows only a background while the working DOM is present, retain that capture, inspect the visible browser state and try the browser’s native screenshot API under the same conditions. Keep the zoom and computed text sizes unchanged. Identify a collection failure separately and judge the painted interface from a qualified capture.

| Result | Meaning |
|---|---|
| `workspace.visibleWidth` / `visibleHeight` | Element rectangle intersected with the viewport and clipping ancestors |
| `workspace.fullyWithinClip` | The complete rectangle fits inside those clipping bounds |
| `workspace.hitTest` | A 5 × 5 grid of equal-area cell centres tested with `elementFromPoint`; a hit on the element or any descendant is reachable |
| `workspace.fullyVisible` | Compatibility field: fully within clipping bounds, with all sampled points reachable |
| `workspaceShare.heightPercent` / `areaPercent` | Clipped rectangle share of the viewport; `method: "clipped-geometry"` identifies these existing fields |
| `workspaceShare.hitTestAreaEstimatePercent` | Clipped area share multiplied by the sampled reachable fraction; an estimate |
| `records.fullyWithinClip` / `fullyVisible` | Counts using the same geometry and sampled-reachability definitions |

An opaque, pointer-intercepting overlay covering an 800 × 600 workspace in an 800 × 600 viewport produces 100% geometric area, 0% estimated reachable area, and `fullyVisible: false`. Fixed or sticky siblings are detected when they intercept sample points. Opacity-zero subtrees and closed disclosure contents are excluded. Inert records retain their geometry and fail the reachability check.

`hitTest.visualCoverage: "not-measured"` is explicit in every bounds result. Use screenshots to assess painted coverage, including pointer-transparent overlays, transparent pointer blockers, thin overlaps between grid points, irregular shapes, and transforms. A hit on any descendant counts as part of the selected region, so select the list, editor or canvas rather than a whole app containing its own dialogs. Publish geometric share and estimated reachable share with their method labels; reserve pixel-area claims for a pixel measurement.

## Measure required controls inside the active surface

A toolbar, menu or settings panel can crop its children while the document still fits the viewport. The rendered audit reports partially visible controls cut by a hidden or clipped ancestor as `control-clipped-by-ancestor`, including the ancestor and lost width/height. It distinguishes an inner scrollable panel, where the next action must be reached and operated by scrolling. Check native select borders and arrows at their enlarged text size. After opening the state needed for the task, measure each required input, selector and action at its actual enlarged text size. Use the control as the workspace selector so the clipping ancestors and pointer samples apply to that control.

```js
const required = ['#quality', '#resize-width', '#resize-height', '#download'];
const controls = [];
for (const selector of required) {
  controls.push({
    selector,
    fontSize: await page.locator(selector).evaluate(el => getComputedStyle(el).fontSize),
    bounds: await page.evaluate(measureWorkspace, { workspace: selector })
  });
}
```

Choose the selectors from the actual task. Observe the initial state before scrolling it. When a panel intentionally scrolls, perform that visible scroll and verify the next action in the reached state; keep both observations. Open the view menu and exercise the required options, then change the settings and obtain the actual result. Record page overflow alongside each required control’s clipping and reachability.

Inspect the screenshots for painted labels, focus and icons against each supported surface. Geometry and pointer reachability can both pass for a nearly invisible close icon. Record the computed font sizes, relevant clipping bounds, actual action outcome and visible state together.

## Repeat rendered checks in CI

The packaged [audit-page.mjs](../scripts/audit-page.mjs) runs the same rendered audit against an HTTP preview using the current project's installed Playwright. Run it from that project:

```sh
node path/to/productive-ui/scripts/audit-page.mjs http://127.0.0.1:5173 --viewport 390x480 --text-scale 2 --out artifacts/ui.json
node path/to/productive-ui/scripts/audit-page.mjs http://127.0.0.1:5173 --format sarif --out artifacts/ui.sarif
```

JSON records the viewport, actual text scale, observed text and controls, findings, and paint cases requiring inspection. SARIF identifies each finding by preview URL and DOM selector. Exit 0 means the rendered checks returned no findings; 2 means findings were recorded; 1 means execution failed, with `executionSuccessful: false`. Keep the produced report as a CI artifact even when the command fails. A failed navigation or missing preview is recorded as a failed run.

Use this command for reproducible default or deep-linked states. Use `page.evaluate(auditInterface, options)` inside the project's existing browser journey for menus, drafts, failures and other operated states. Select the relevant surface with `--root` when auditing a focused preview. Read the visual result and resolve manual paint cases alongside these measurements.

## Workflow recipe

Record the shortest discoverable route to the same result before and after. Count deliberate input actions; one typing sequence into a field counts as one action. Include navigation and confirmation. Report the sequence and any retained state. Example:

- Before: open Filters → choose status → apply → open ticket → edit owner → save → reopen list → reapply filter.
- After: choose visible status → open ticket → edit owner → save → return to preserved list.

This is an illustrative sequence. Measure the actual product's behavior rather than adopting these counts.

## Finish gate

A candidate passes when the requested task completes, the saved result is correct after the relevant navigation, previously available features remain accessible, and applicable keyboard, narrow-screen, and error-recovery paths work. Publish exact blocked checks separately. Larger working area is valuable when these checks remain true.
