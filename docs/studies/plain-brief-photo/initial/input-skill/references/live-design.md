# Compare design variants on a running interface

Use this workflow when the user wants to point at a live interface and choose between real alternatives with the agent. For ordinary autonomous design, the agent chooses the design and implements it directly. No extra mode selection or approval step is required.

The small browser helper adds a temporary element picker and CSS comparison controls. It uses the existing browser session or local Playwright page. Source editing remains the agent's normal file-editing work.

## Run the picker

Import the installed script in the tool process and pass the exported function directly to `page.evaluate`:

```js
import { selectDesign } from "/path/to/productive-ui/scripts/select-design.mjs";

await page.evaluate(selectDesign, {
  variants: [
    {
      id: "split", label: "Side by side",
      css: `$target { display: grid; grid-template-columns: 1fr 1.6fr; gap: 28px; }
@media (max-width: 800px) { $target { grid-template-columns: 1fr; } }`
    },
    {
      id: "stack", label: "One column",
      css: "$target { display: grid; grid-template-columns: 1fr; gap: 24px; }"
    }
  ]
});
```

The exported function is self-contained. It executes inside the page; its argument is a serializable object. The helper has no filesystem, server, framework or Skill dependency. Use the browser tooling already available to the task.

Click a visible element, or focus a page element with the keyboard and press Enter. **Parent** selects its container; **Pick again** resumes picking. While picking, the selection click is intercepted so it does not trigger the product's action. Once selected, the product remains operable.

Supply alternatives with substantive differences in hierarchy, flow, grouping, density, or available working space. Preserve the same user content while comparing. Use `$target` for the selected element in every variant; descendant selectors and media queries work normally.

## Program API

The temporary controller is `window.__puiDesign`:

| Method | Result |
| --- | --- |
| `getState()` | Serializable phase, selection, active variant and accepted decision. |
| `preview(id)` | Apply a supplied variant to the actual selected element. |
| `original()` | Remove the preview and return to the page's existing styles. |
| `selectParent()` | Select the current element's parent container. |
| `pickAgain()` | Return to visible element picking. |
| `accept()` | Return the accepted selection, variant CSS, timestamp and preview bounds. Keep the preview visible for the file-editing step. |
| `cancel()` | Discard the preview and remove the picker. Escape does the same. |
| `dispose()` | Remove the preview, overlay, temporary attribute and event listeners; return the last decision. |

A selection result includes:

```json
{
  "selector": "#workspace",
  "shadowHosts": [],
  "tag": "section",
  "id": "workspace",
  "classes": ["workspace"],
  "ariaLabel": "Handoff workspace",
  "name": null,
  "text": "Queue 3 shown …",
  "bounds": { "x": 120, "y": 139.39, "width": 1200, "height": 832.38 },
  "computed": { "display": "grid", "gridTemplateColumns": "1150px", "gap": "28px" }
}
```

The selector identifies the live element. `shadowHosts` lists any containing open shadow hosts. Preview styles are placed in the selected element's document or shadow root and scoped with the selected selector plus a temporary attribute. Inspect the real result and computed styles when existing cascade rules affect the variant; write the intended variant CSS with the needed specificity.

The controller reports an unknown variant or a removed selected element as an error. If a framework replaces the selected element, select the current element again.

## Accept, edit source, and reload

1. Use the product's normal save/draft flow and retain realistic user input during comparison.
2. Select the visible element and operate both alternatives. Check their actual layout, required controls and working area; a pressed button alone does not establish that the CSS won the cascade.
3. Read the accepted decision:

   ```js
   const decision = await page.evaluate(() => window.__puiDesign.getState().decision);
   ```

4. Find the component and stylesheet with the agent's normal source tools. Map the observed selector to the existing implementation. Write the accepted layout into that source, keeping its data and behavior. In utility-class or component systems, edit the appropriate classes or component styles. Record which files were changed.
5. Remove the temporary UI, then reload the running product:

   ```js
   const result = await page.evaluate(() => window.__puiDesign.dispose());
   await page.reload();
   ```

6. Check that the accepted layout now comes from source, the overlay is absent, and saved work or the product's supported drafts remain. If a static server/browser reused old CSS, use the browser's hard reload and inspect the served stylesheet; then verify a normal reload too.
7. Reuse the changed interface: search, return to the record, correct input, save and reload. Test the narrow or short working viewport relevant to the task.

Source mapping is performed by the agent/editor. The script returns DOM evidence and the accepted CSS; it does not claim universal AST mapping. Its CSS preview changes styles without replacing form controls or application state.

At the end, call `dispose()` or Cancel and close only the browser/context created for this work. The accepted code lives in the project's source files.

## Sources

- [Playwright: evaluating JavaScript](https://playwright.dev/docs/evaluating): the function executes in the page environment and serializable arguments cross the boundary.
- [MDN: Event.composedPath](https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath): visible event targets and open shadow paths.
