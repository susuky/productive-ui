# Measure the work, not the decoration

Use geometry to compare two implementations of the same screen. Pick the actual region where the task happens (the list, editor, canvas, or chart). Choose repeated rows only when the task uses repeated comparable records.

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

Compare the visible region height and area, fully visible record count, text size, and horizontal page overflow. The function accounts for clipping by scrolling ancestors. It measures rendered geometry; for overlapping fixed chrome, dialogs, keyboard or unusual transforms, inspect the screenshot and measure the actual remaining region. Keep the data, viewport, zoom and initial scroll identical.

## Workflow recipe

Record the shortest discoverable route to the same result before and after. Count deliberate input actions; one typing sequence into a field counts as one action. Include navigation and confirmation. Report the sequence and any retained state. Example:

- Before: open Filters → choose status → apply → open ticket → edit owner → save → reopen list → reapply filter.
- After: choose visible status → open ticket → edit owner → save → return to preserved list.

This is an illustrative sequence. Measure the actual product's behavior rather than adopting these counts.

## Finish gate

A candidate passes when the requested task completes, the saved result is correct after the relevant navigation, previously available features remain accessible, and applicable keyboard, narrow-screen, and error-recovery paths work. Publish exact blocked checks separately. Larger working area is valuable when these checks remain true.
