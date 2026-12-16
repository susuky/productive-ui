# Accessibility: complete the same task

[Task pass](#finish-with-exercised-evidence) · [Criteria](#use-concrete-visual-checks) · [Rendered audit](#browser-audit-recipe) · [Axe](#independent-checks-during-editing)

## Inspect the interaction first

Use semantic elements and established accessible components. Give each control a name that describes its action. Keep a visible label on fields whose meaning matters after typing. Mark decorative icons as decorative; name icon-only actions.

Follow the main task with a keyboard. Check Tab order, Enter and Space behavior, Escape, focus visibility, and recovery after menus or dialogs close. Keep the visual reading order aligned with the DOM.

For a modal dialog, move focus inside, contain the Tab sequence, make the background inert, and return focus to the opener or a useful successor. Prefer the project's existing dialog primitive. [WAI-ARIA dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Use concrete visual checks

| Check | Working criterion |
|---|---|
| Ordinary text | WCAG AA contrast of at least 4.5:1 against its actual background |
| Large text | At least 3:1 when it qualifies as large text |
| Important control boundaries and graphics | Apply the 3:1 non-text contrast criterion where required |
| Web targets | Check WCAG 2.2's 24 × 24 CSS px minimum or its applicable exceptions |
| Frequent touch actions | Prefer a comfortable larger hit area; use platform guidance |
| Text enlargement | Preserve content and functionality at 200% |
| Reflow | Check a 320 CSS px width, with deliberate two-dimensional regions handled locally |

Check selected and hovered surfaces as well as the default state. Keep target hit areas distinct. Measure the full clickable region.

On a phone, tap the label and both inner edges of the primary action. If part of a painted control is inert, sample a 5 × 5 grid of inset points with `document.elementFromPoint()`. Check which element receives each tap. Keep decoration out of the hit path, preserve the artwork and replay the missed tap through the resulting state change.

Open a disclosure, menu or editor through its normal visible control before measuring actions inside it. Keep its closed and opened states explicit in the record. For text enlargement, record the actual computed title, body and control font sizes after the page settles and after a rerender. Use the browser or platform setting when available; when a temporary CSS test is needed, preserve native control appearance and verify that the intended text actually reached 200%. Keep ordinary zoom, viewport changes and text-only enlargement as separate observations.

Use [text-enlargement.mjs](../scripts/text-enlargement.mjs) for controlled browser measurements. It captures every HTMLElement, including HTML and HEAD, and records original/requested/actual font size, numeric line height and native appearance. Nonnumeric line heights remain explicit. Its constructed stylesheet avoids turning a measurement into authored formatting in rich-text editors.

```js
const initial = await page.evaluate(enlargeText, 2);
await page.getByRole('button', { name: 'Outline' }).click();
const rerendered = await page.evaluate(observeEnlargedText, 'outline-open');
// Save rerendered before measuring the newly rendered state.
const current = await page.evaluate(enlargeText, 2);
await page.evaluate(restoreText);
```

Import these functions from the linked helper. Treat newly added nodes as unmeasured until their original state is captured; keep the first incomplete observation. The CLI provides the same measurement through `--text-scale 2 --ready SELECTOR --after-click SELECTOR` and emits `text-scale-unmeasured` for newly rendered elements.

For in-place editing, record the reading, pending edit and saved/reloaded states separately. Opening an editor can replace a text cell with a newly mounted input; verify that input at 200% before measuring its fit. Use the real workload value, including its sign, decimal precision and units, and inspect the entire visible value alongside Save and nearby actions. Keep the same task data when returning to ordinary text size so the density comparison remains meaningful.

Sources: [contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow).

## Browser audit recipe

Run the bundled [interface audit](../scripts/audit-interface.mjs) in an existing browser evaluation setup. Use the project's root selector and explicit readability targets:

```js
import { auditInterface } from './path/to/productive-ui/scripts/audit-interface.mjs';
const findings = await page.evaluate(auditInterface, {
  root: '#app', minTextPx: 12, targetPx: 24
});
```

The text-size threshold is a project target. Increase it when the task or device needs larger text.

The audit reports observed text and controls, including current input values, selected options, placeholders and SVG text. It checks contrast for supported backgrounds, small text, missing control names, target sizes, and page overflow. Native controls and disclosure summaries are included, along with interactive ARIA roles such as tabs, switches, checkboxes, menu items, textboxes, listboxes, options, sliders and tree items. Controls in inert subtrees are excluded; their rendered text can still receive readability findings. Opacity-zero subtrees and closed disclosure contents are excluded from rendered checks.

Common control-name sources include `aria-labelledby`, `aria-label`, associated labels, image alternatives, visible or screen-reader-only descendant text, native button values and titles. Explicitly referenced hidden labels can supply names. Hidden decorative descendants and unlabelled field values do not supply names. For complex widgets, inspect the browser accessibility tree alongside the findings.

Inspect rendered screenshots for manual background cases, including gradients, images, and overlapping surfaces. Then exercise focus, navigation, and the task's result.

Keep the exact selector, viewport, thresholds, and findings with the comparison. Resolve findings against the control's role and applicable exceptions. Report observations and remaining failed checks directly.

## Independent checks during editing

For web work with Playwright, run the bundled rendered checks and axe-core together. Add the project's development dependency using its package manager when needed; the audit command loads it from the project:

~~~sh
npm install --save-dev @axe-core/playwright
node path/to/productive-ui/scripts/audit-page.mjs http://localhost:5173 --axe --ready main --format sarif --out .artifacts/interface.sarif
~~~

The --axe result includes axe's original violations, passes, incomplete checks and rule documentation. Each violated node also enters the normal JSON/SARIF findings as axe:<rule-id>. Both engines must finish before the command reports success. Exit 0 means no reported findings, 2 means actual findings, and 1 means execution failed. Inspect incomplete checks and the actual task before deciding the interface is finished.

Keep checks running while editing a live development preview:

~~~sh
node path/to/productive-ui/scripts/watch-interface.mjs http://localhost:5173 --watch src --axe --ready main --out .artifacts/interface.json
~~~

Watch the actual source directories; keep the output outside them. The watcher audits immediately and after source changes, queues changes made during an active audit, and records each run's exit code. Stop it when the work is finished. In CI, run the ordinary audit command after the project's build and preview are ready. Use --after-click for a directly reachable menu or state.

For an authenticated or stateful test, use the project's existing authorized browser context. Open the actual menu, editor or error state, wait for its visible content, then run `page.evaluate(auditInterface, {root: '#app'})` and `new AxeBuilder({page}).analyze()` with the real root selector. Import AxeBuilder from `@axe-core/playwright`. Preserve both original results and a viewport screenshot beside the operated task; inspect axe's incomplete checks in that painted state. See the [official stateful example](https://playwright.dev/docs/accessibility-testing#configuring-axe-to-scan-a-specific-part-of-a-page).

Sources: [axe-core API](https://github.com/dequelabs/axe-core/blob/develop/doc/API.md), [official Playwright integration](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright).

## Forms and live updates

Associate errors with their fields. Explain what must change and preserve input. On a failed submission, focus an appropriate error summary or field according to the form's size and existing pattern.

Announce meaningful result changes with a restrained status region. Avoid announcing every keystroke, polling cycle, or decorative update. Keep focus stable when a list refreshes; a rerender should not send the user back to the top.

Use actual disabled state when an action is unavailable and expose the reason nearby when it is not obvious. Required fields, selection, and errors need more than color.

Constrain text and numeric `<input>` controls with `width: 100%; max-width: 100%; min-width: 0;` inside `minmax(0, 1fr)` field tracks so default `size="20"` intrinsic width does not trigger horizontal overflow at 320px under 200% text enlargement.

## Charts, content, and input

Give charts an accessible summary and access to the meaningful values through focusable detail or a table. Keep the same filters and units across those routes.

Test mixed-language input, pasted text, and composition. Accepting an IME candidate should leave the user in control of submission. Exercise the real target browser's event flow.

Check text selection, copy and paste, reduced motion, and touch interaction. Test a screen reader for the changed critical flow when available.

## Finish with exercised evidence

Scope the pass to the changed task and its affected default, open, pending, error and completed states. Use the existing [current review method](source-auditing.md#retrieve-a-focused-review-method) when a specialist inspection is needed.

1. Complete the route with Tab/Shift+Tab, Enter/Space, the widget's arrow keys and Escape. Inspect visible focus, its unobstructed target and where focus returns after completion or dismissal.
2. Inspect the changed control's accessible name, role, value and state in the browser accessibility tree. For changed assistive-technology behavior, walk that route with the target screen reader and record the actual announcements, reading order and completed result.
3. Run the rendered/axe checks in the exposed states above, inspect their paint and operate the same completion at the affected narrow width and enlarged text. Repair the owning cause, then repeat its first failing action with the same complete input.

Keep one compact result: **task/state and input mode → observed failure and applicable criterion → owning repair → replay result**. Name the keyboard and screen-reader flows actually exercised. Carry an unexecuted flow as the next concrete check.
