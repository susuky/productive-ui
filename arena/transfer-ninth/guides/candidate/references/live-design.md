# Compare design variants on a running interface

Routes: [Use the maintained live engine](#use-the-maintained-live-engine) · [Run the picker](#run-the-picker) · [Program API](#program-api) · [Accept a source-backed proposal](#accept-a-source-backed-proposal) · [Compare Svelte component structures](#compare-svelte-component-structures) · [Install edit feedback](#install-edit-feedback) · [Accept, edit source, and reload](#accept-edit-source-and-reload) · [Sources](#sources)

Use this workflow when the user wants to point at a live interface and choose between real alternatives with the agent. For ordinary autonomous design, the agent chooses the design and implements it directly. No extra mode selection or approval step is required.

The small browser helper adds a temporary element picker and comparison controls. Use CSS alternatives for layout styles, or the Svelte workflow below for real component structures. It uses the existing browser session or local Playwright page. Use the agent's normal source edit for autonomous work, or attach the source bridge below when Accept should apply an explicit proposal.

## Use the maintained live engine

Choose this route for framework-aware structural variants, live parameters or an interactive session that must survive interruption. Keep the simple picker below for a small CSS comparison or the existing Svelte source flow.

Acquire the current tool/reference package and reuse the official npm engine from [Source auditing](source-auditing.md#run-impeccables-maintained-engine):

```sh
python3 scripts/design-catalog.py production-kit --source impeccable \
  --out project/.tools/impeccable-source
```

Read the acquired `reference/live.md`. Read `reference/live-setup.md` when boot identifies missing setup. Keep the package intact so the official launcher and reference paths remain usable. The [current npm entry](https://github.com/pbakaus/impeccable/blob/main/cli/bin/cli.js) dispatches to the official platform engine. Use its installed package and platform dependency rather than copying only that entry script.

From the actual app's project directory, resolve absolute paths and launch against the existing target:

```sh
impeccable_cli="/absolute/project/.tools/impeccable/node_modules/impeccable/cli/bin/cli.js"
export IMPECCABLE_SKILL_DIR="/absolute/project/.tools/impeccable-source"
node "$impeccable_cli" --version
node "$impeccable_cli" --help
node "$impeccable_cli" live --allow-missing-context --dev-url --auto-config --target .
```

Use the returned `projectRoot`, actual page URL and session identity. Open that route in the existing browser. Reuse its dev server. Service `live-poll` through a yielded process and continue observing the same process when it waits. Follow the current returned schema and acquired workflow for the selected framework.

| Event or state | Required action |
|---|---|
| `generate` | Use the returned scaffold, source target, prop contract and CSS authoring mode. Render complete structural alternatives with the same real content; expose useful coarse parameters through the documented parameter schema. Publish the actual manifest/source and reply for this event ID. |
| `steer` | Apply the requested page-level change and reply `steer_done` for its event ID. |
| `accept` | Read `_acceptResult` and `_completionAck`; the poll may already have committed the chosen variant. Finish the cleanup it requests before the next poll. |
| `discard` | Preserve the restored original. Complete a pending discard acknowledgement with `live-complete --id EVENT_ID --discarded` when requested. |
| `variant_mount_failed` | Correct the actual variant file or manifest, then reply `done --file PATH` for the same event. |
| `manual_edit_apply` | Apply the returned source operations once; reply with the event ID and canonical `status/appliedEntryIds/failed/files/notes` result. Use `partial` or `error` for uncompleted entries. |
| Interrupted session | Run `live-status` or `live-resume`; continue the recorded session and unfinished event. |
| `exit` | Stop this helper through `live-server stop`, which removes its injection; keep an existing product server running. |

When acceptance reports `carbonize: true`, move accepted CSS into its real owner, bake the chosen parameter values, replace temporary selectors with semantic classes, unwrap the accepted content and remove the session's temporary styles/markers. Then run `live-complete --id EVENT_ID` and observe its completed phase. For a compiled component path, use its returned mechanical acceptance result and remaining work.

After acceptance and cleanup, reload the application from source and operate the real action. Check that the displayed parameter choice persists. Exercise discard and resumed work when those session paths are used. Record the engine version, source/cache paths, event IDs, accepted file and actual replay result. A downloaded package remains `not_started` until the live engine runs; an unexecuted session remains marked as such.

For a selected new-brand concept workflow, the same maintained engine can run its acquired `reference/new-work-world.md` route, including `concept-seed`. Read the returned material and relevant mode file, then carry the chosen design into the actual product. The ordinary task and active state decide which of its visual suggestions apply.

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

## Accept a source-backed proposal

The existing picker can apply source edits directly through the caller's Playwright binding. The agent still maps the selected component to its actual implementation before proposing alternatives. An edit can target CSS, utility classes, JSX, Vue/Svelte markup or another text source.

~~~js
import { attachSourceDesign } from "<skill>/scripts/live-source.mjs";

await attachSourceDesign(page, {
  root: "/absolute/project",
  variants: [{
    id: "split",
    label: "Side by side",
    selector: "#workspace",
    css: "$target { grid-template-columns: 1.4fr 1fr; gap: 40px; }",
    edits: [{
      path: "src/Workspace.css",
      before: ".workspace { grid-template-columns: 1fr; gap: 24px; }",
      after: ".workspace { grid-template-columns: 1.4fr 1fr; gap: 40px; }"
    }]
  }]
});
~~~

Select the exact element named in the proposal; use Parent to move from an inner element to its container. Preview a variant and press Accept. The tool applies its literal source edits, records changed files and shows the applied result. Close the temporary comparison and reload the app. Read `window.__puiDesign.getState().decision.source` before closing if the tool process needs the source result.

Each source region must match once. A stale or ambiguous proposal remains a visible error and the agent refreshes it against current source. Unrelated text edits in the same file remain intact. The bridge resolves existing relative files within the named project and preflights all proposed regions before writing them. It has no shell endpoint or external service.

Use `applySourceVariant(root, variant)` from the same module when another editor supplies the accepted variant. This API writes explicit literal edits. For Svelte component structures, the compiler-backed preparation below creates those edits and renders both alternatives in the existing component scope.

## Compare Svelte component structures

Use the project's own Svelte compiler when alternatives change markup, each/if blocks or form structure. Keep a stable container with a literal id, such as `<section id="orders-view">`. The supplied markup replaces that container's children and uses its existing component variables, event handlers and bindings.

`prepareSvelteVariants` resolves `svelte/compiler` from the project and finds the container in the modern AST. It compiles every complete candidate source and the temporary comparison source before returning any edits. Review the returned `candidates` and use the existing literal source bridge to install the comparison.

~~~js
import { prepareSvelteVariants } from "<skill>/scripts/svelte-source.mjs";
import {
  applySourceVariant, attachSourceDesign
} from "<skill>/scripts/live-source.mjs";

const root = "/absolute/svelte-project";
const plan = await prepareSvelteVariants(root, {
  file: "src/Orders.svelte",
  elementId: "orders-view",
  variants: [
    {
      id: "compact", label: "Compact rows",
      markup: `<ul>{#each filtered as order (order.id)}
        <li><button on:click={() => selectOrder(order.id)}>
          {order.id} · {order.customer}
        </button></li>
      {/each}</ul>`
    },
    {
      id: "details", label: "Summary and details",
      markup: `<div class="summary-grid">
        <nav aria-label="Orders">{#each filtered as order (order.id)}
          <button on:click={() => selectOrder(order.id)}>{order.customer}</button>
        {/each}</nav>
        {#if selected}<article><h2>{selected.customer}</h2>
          <p>{selected.id}</p>
        </article>{/if}
      </div>`
    }
  ]
});

await applySourceVariant(root, plan.install);
await rebuildApp(); // Use this project's normal build or dev-server refresh.
await page.reload();

let applied = false;
const controller = await attachSourceDesign(page, {
  root, variants: plan.variants, previewEvent: plan.previewEvent,
  onApplied: async () => {
    applied = true;
    await rebuildApp();
  }
});
~~~

Select the named container, preview both alternatives and continue using the product. The picker signals a temporary Svelte writable store. Each alternative renders inside the same component scope, so search, selection and bound notes retain their state while the DOM changes. **Original** restores the initial children using that same state.

**Accept** writes the selected children through exact literal source regions and removes the temporary store, listener and conditional scaffold. The outer container and unrelated source edits remain. Let the source binding finish before reloading; its applied result is available in the existing picker.

When the comparison ends, remove the picker, clean an unaccepted comparison with `plan.cancel`, rebuild and reopen:

~~~js
await controller.dispose();
if (!applied) await applySourceVariant(root, plan.cancel);
await rebuildApp();
await page.reload();
~~~

Use the product's normal draft persistence for the initial rebuild and final reopen. Check that the accepted structure and unfinished input survive, then prepare a second comparison against the current source and another literal-id container. Candidate markup should preserve the original content and actions; use the project's styles for the two layouts.

## Install edit feedback

When using Claude Code with a running project preview, install the existing rendered audit as a project-local Edit/Write hook:

~~~sh
python3 <skill>/scripts/edit-hook.py install --project /absolute/project   --url http://127.0.0.1:5173 --runtime-root /project/with/playwright   --ready "#app" --viewport 390x640 --axe
~~~

The installer adds a `PostToolUse` matcher for `Edit|Write` to `.claude/settings.local.json`, preserving unrelated settings and hooks. It stores the preview/audit configuration in `.productive-ui/edit-hook.json`. Relevant source edits run the existing audit and return its report location to the agent. The report and actual last invocation are in `.productive-ui/`.

The hook follows the [current Claude Code event contract](https://code.claude.com/docs/en/hooks). Edit/Write matches those tools; shell or external-editor changes use the existing `watch-interface.mjs` route. This hook runs in the configured project and uses the available preview, Playwright and optional axe dependency.

Remove this one hook while retaining the project's other hooks:

~~~sh
python3 <skill>/scripts/edit-hook.py remove --project /absolute/project
~~~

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

For CSS proposals, the agent/editor maps the observed element to its source and the preview changes styles in place. The Svelte helper maps an explicit literal-id container through the project compiler and keeps component state while its children change.

At the end, call `dispose()` or Cancel and close only the browser/context created for this work. The accepted code lives in the project's source files.

## Sources

- [Playwright: evaluating JavaScript](https://playwright.dev/docs/evaluating): the function executes in the page environment and serializable arguments cross the boundary.
- [MDN: Event.composedPath](https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath): visible event targets and open shadow paths.
- [Svelte compiler](https://svelte.dev/docs/svelte/svelte-compiler): modern AST nodes, source positions and compiling full component sources.
- [Svelte stores](https://svelte.dev/docs/svelte/svelte-store): writable stores and component subscriptions.
