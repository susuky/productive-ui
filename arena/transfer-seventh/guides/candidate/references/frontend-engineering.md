# Frontend engineering: make the design hold during use

[Runtime](#enter-through-the-existing-runtime) · [State owner](#give-each-value-one-owner) · [Async result](#make-async-work-follow-current-intent) · [Save boundary](#tie-saving-to-the-storage-boundary) · [Drafts](#continue-durable-drafts) · [Native handoff](#transfer-the-complete-workspace) · [Cold return](#continue-after-a-cold-offline-return) · [Acknowledgment](#acknowledge-the-submitted-values) · [Controls](#build-controls-with-their-behavior) · [Export](#export-the-actual-content-kind) · [Installed update](#verify-the-installed-offline-entry)

## Enter through the existing runtime

Run the delivered entry with its actual assets, application modules and existing data. Follow a familiar action through the mounted component, its command, the live document or service and a downstream consumer. Use the project's framework, router, controls, build and tests. Consult the installed version's official documentation when an API determines the design.

For a new app, establish one working path before multiplying screens. For an extension, let the host keep ownership of selection, history and focus. Invoke its real command from the new entry. A second focus call can take input back after a panel opens. Compare first and repeat use by typing naturally and reading both the intended receiver and the underlying document.

Read an ongoing edit from its current owner. A preview, route or saved copy may still describe the last completed render. Use an identifiable change in the original tool and consume it immediately through the new feature. Then let the original tool use the result. Keep the host's existing distinction between drafts, committed work and exported output.

Reuse the existing preview and installed dependencies. Isolate mutable test data; keep a small source preimage for the files you change. Share unchanged media and dependency directories instead of copying whole repositories, uploads or build trees into every run. Keep one useful build per active direction. When a run finishes, close its browser and temporary services, retain the original native data, decisive before/after views, source changes and results, then remove its disposable profiles, caches and intermediate runtime copies. Check available disk space against the project’s stated budget before a large build or capture.

## Give each value one owner

| Value | Default owner | Implementation decision |
|---|---|---|
| Saved record | Existing data service or durable local store | Render acknowledged values; refresh affected consumers after mutation |
| Shareable location, filter, selected record | Router and URL | Initialize from the URL; derive views from stable IDs |
| Unsaved field values | Feature draft state | Retain through the product's expected navigation and failed saves |
| Open menu, hover, temporary focus | Local component | Clear when its owning interaction ends |
| Density, pane width, preference | Existing preference store | Use its intended lifetime and failure behavior |

Compute filtered lists, totals, and selected records from their source. Keep a selected ID stable when sorting or refreshing. Resolve an editable detail against the active result set so a filtered-out record cannot remain as an unrelated editor. Keep its draft keyed by the original ID. Replay: edit without saving, enter a query with no match, clear it, resume the same draft, save and reload. For browser history, push a meaningful destination; replace repeated edits within the same location, such as typing a query. Exercise entry URL, Back, Forward, and reload. Use the router's API so its state stays synchronized. See [History API behavior](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API).

Keep a component boundary around a meaningful behavior: a form owns its draft and field errors; a record pane owns selection-dependent content; a reusable control owns focus behavior. When different sibling roles render the same record, key each by role and record identity, such as `title:${id}` and `tags:${id}`; keep those keys stable through ordinary updates. See [React's sibling-key rules](https://react.dev/learn/rendering-lists#rules-of-keys). Extract repeated behavior or independently changing regions. Keep a one-off arrangement local.

## Check scope and precision at the boundary

Pick the smallest example that can expose a wrong result. Write down the expected outcome from the original data before using the interface.

| Boundary | Exercise | Inspect |
|---|---|---|
| A view and the data behind it | Narrow the view, change records with different prior values, then reverse the change | Which IDs changed, their individual restored values, the untouched records and any later independent edit |
| A calculated document | Use a fractional quantity whose subtotal lands exactly halfway between two display units | Apply the product's rounding rule at the agreed stage using exact units or the existing decimal library. Compare line items, total, saved document and recipient output |
| A control available before startup finishes | Delay the script or initial response. Type into the visible field and let initialization complete | The user's latest input, matching results, focus and URL survive. Keep one usable copy of the control in the accessibility tree |
| Two clients or tabs | Make distinct edits from the same starting state. Return to the first and continue | Both independent changes remain. A conflict on the same value follows the product's explicit resolution rule |

For a group action, show the affected count close to the action while it is available. Decide what happens when the view changes with a selection. Keep hidden selections discoverable or clear them when leaving their scope. Restore the affected values by identity so a correction cannot rewind unrelated work.

## Make async work follow current intent

Prefer the framework's loader or existing query client; use its request keys, cancellation, and mutation handling. React's [data-fetching guidance](https://react.dev/learn/synchronizing-with-effects#fetching-data) explains cleanup and framework integration.

For a handwritten read, key it by every input that determines the result. Start a request-specific `AbortController`, pass its signal, and abort the previous read when its identity changes or the view ends. Check `response.ok`; HTTP error responses can resolve `fetch`. Gate result, error, and loading updates against the current request identity. Treat intentional cancellation as an ended read. See [Fetch cancellation and response handling](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).

**Worked case:** select record A, then B while A is slow. Show B's pending state; a late A response must leave B's title, values, actions, and loading state intact. Delay A deliberately in the existing test tools, finish B first, then release A.

Keep useful previous content during refresh when its identity remains clear. On a change of identity, label retained content or replace it with a stable placeholder. Never display A's detail under B's heading.

Tie generated output to the current input and settings. Mark the existing output action pending as soon as the person changes a parameter, including the debounce interval before computation begins. Re-enable Download or Apply when the accepted result belongs to those visible settings. Keep a previous preview useful while identifying its updating state. Replay a parameter edit followed immediately by Download, then another edit during computation; inspect the actual resulting file. A successful replacement should clear the transient error from the failed input it supersedes.

## Tie saving to the storage boundary

For shared browser storage, start two tabs from the same record. Save in one, return to a suspended editor in the other and save a correction. Also submit together and reload immediately. Read both results from a fresh tab. Use the store’s transaction or serialize the read and write. When the saved version changed, preserve the pending edit for recovery and show which version is current.

Use the existing deletion and restoration protocol for Undo. A locally restored row must retain its original ID, content and relationships through the actual persistence boundary. For a synchronized product, exercise deletion, Undo, accepted synchronization and a fresh login with no copied browser state; inspect the complete native record. Follow a rejected restore through the existing validation, transaction and outbox path and repair that transition. Keep ordinary writes to deleted records subject to their established rules.


For an offline-capable flow, exercise the first write after a fresh online entry, before any earlier save has warmed its dependencies. The local write path and its required validation must be available offline. If a cached first-use dependency fails to load, clear that rejected attempt so reconnecting and Retry can recover through the normal path. Confirm the locally saved record survives reload and later synchronization.

Trace the actual write used by the product: server response, IndexedDB transaction completion, or successful synchronous storage call. For a local-first Save or portable Download, follow an observed browser-termination failure through the complete next launch. Keep the existing workspace write and recoverable intent alive until its durable transaction completes; acknowledge that completion before the download or saved state. Move through editing, saving, saved, and failed states at that boundary. Disable duplicate submission while that mutation is pending. Keep input and place a retry action near a failed save. Explicit Save must read the current field value, including the latest keystrokes. Replay the last keystroke, explicit Save and immediate reload without an extra autosave delay; compare the complete native content and pending state. If navigation interrupts an asynchronous write, retain the existing recoverable edit intent until commitment; reopen the complete draft with its actual pending state through that same recovery path.

### Continue durable drafts

For sustained writing, keep recoverable working copies in the existing durable store, with a separate saved baseline when an explicit Save has meaning. Reload an unsaved new record and an unsaved existing record; save another record and a neighboring draft; verify every value and pending label remains attached to its own item. Restored Undo should return to a meaningful prior checkpoint.

### Transfer the complete workspace

A whole-workspace transfer includes the work in every participating view: records and relationships, replies, pending values, saved baselines and meaningful ordering. Send the complete interactive import or save through an ordinary request; unload-oriented keepalive requests have a small body budget that a growing native history can exceed. Include unfinished capture text, its destination, attached files, unsubmitted new-record forms and current preferences; finish the existing queued draft write before collecting the transfer. For an offline product, restore into an independent empty context that is already offline before its first navigation. Export the actual current workspace, import that file into an empty context, then resume the complete draft with its attachment, Undo to its saved baseline where available, and reload. Retain a narrower existing export with its scope named; a notes-only import should preserve unrelated conversation work. When claiming complete transfer or recovery, finish meaningful new work in the restored environment, export it, and restore that actual file into a second genuinely empty environment. Compare the complete final records, unfinished work and original media, then operate the new work there.

### Continue after a cold offline return

For an offline workspace, close the whole browser and temporary services, then reopen with connectivity already disabled before the first navigation. Edit meaningful content, save, reload and use the actual native export. Import that file into a fresh workspace and compare complete records, history, relations, ordering and media. Preserve native archive sections that the current screen does not expose, including source-import records. Compare online and offline collection membership, including nested descendants. When retaining an online archive for offline use, reuse ordinary local edits at export time; measure whether routine saves cause unnecessary full downloads or extra remote backup jobs. Refresh from observed source changes through the existing protocol.

For synchronized offline work, make a meaningful local edit and export while its status is still pending synchronization. Restore that actual file into an empty workspace and inspect the complete edit. Repeat after synchronization and compare the business values. Collect the durable local working state and pending changes through the existing data owner; a remote snapshot alone may be older than the visible work. Keep export status tied to the complete collected result.

### Acknowledge the submitted values

When autosave permits more edits during a request, keep a submitted snapshot: an acknowledgment applies to that snapshot, and newer text remains unsaved. Use the existing sequencing mechanism for overlapping writes. Let a mutation finish in an owner that survives an intentionally closing panel.

Treat adjacent fields in one row as the same correction while focus moves between them. Submit the latest row draft at its intended commit boundary. Merge a changed field with the latest neighboring values; clear only draft values acknowledged by that submission. Replay rapid changes to several adjacent fields through autosave, reload and the product's native transfer.

When a whole-record Save includes row-level drafts, apply the acknowledgment to both state owners. Match the submitted business values; a refreshed server revision or other bookkeeping change should leave those acknowledged values saved. Consume the submitted draft while retaining edits made after submission. Reopen the record from its summary and its inline editor, then reload: values, completion counts and pending labels should agree. Exercise both the whole-record and row-level save paths.

Browser storage can throw; keep the write inside the error handling that controls the saved indicator. Optional filter or scroll writes should leave navigation operable when they fail. See [Storage.setItem exceptions](https://developer.mozilla.org/en-US/docs/Web/API/Storage/setItem#exceptions).

Verify a successful edit by leaving, returning, and reloading. Exercise the actual write failure through the visible Save action, including explicit submission after a draft write fails. Keep committed in-memory records aligned with the failed persistence result: compute the next values separately or restore the previous committed state, while preserving the full draft. Inspect the native export during failure, then retry and reload; a new record should appear exactly once, and failed completion or property changes should retain the original committed values and IDs.

Verify what the write means, including untouched values. Prefilled plans, defaults and suggestions remain pending until the person explicitly records them as actual results. Replay a partly completed task, inspect its stored rows after reload, then inspect the history and aggregate totals derived from those rows. Apply the same semantics through validation, batched writes and sequential writes.

Place feedback in the layout that owns the action. A dialog's save/error message belongs beside its footer controls, with room for both the message and retry. A fixed toast can cover those controls even when every element passes a contrast and target-size audit. This occurred during the Margin, Queue and fresh festival reviews. At the shortest supported viewport, trigger success, failure and Undo, then click the actual Save, Retry, navigation and Close controls while the message is present. Inspect their rendered bounds and pointer hit targets; confirm the intended control receives the action. Keep the Save target stationary through pointer down, field blur, pointer up and click. Revealing feedback on blur can move the button before the first click completes; let the invoked completion action own that feedback or reserve its existing space. Keep live announcements concise and avoid stealing focus after a routine save.


## Remove examples without removing personal work

When a product starts with sample records, keep sample cleanup scoped to unchanged examples. A global demo-mode flag must not turn that action into a reset after someone creates a record, edits an example, or registers a real participant inside an example. Preserve the changed record and its real children; remove only the untouched sample content. Use the model's existing IDs and fields, with a clear preview of what the action removes.

Replay three ordinary transitions: create personal work beside examples; edit an example and add a real child record; import a backup containing both. Run sample cleanup, download the actual result, Undo, reload, and import the downloaded result into a fresh context. Compare the authored fields and relationships directly. The action's label, confirmation and stored effect must agree.

## Build controls with their behavior

Start with links, buttons, labels, inputs, selects, and forms. Use the project's accessible primitives for dialogs, tabs, menus, and comboboxes. Style their supplied states. A form should submit from its normal keyboard route; a field error should identify its field and preserve entered text.

For a modal, provide a name, useful initial focus, contained Tab navigation, Escape handling, and return focus to a meaningful control after closing. Follow the [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Keep a persistent selection visibly different from keyboard focus. When rendering disables or replaces the focused control, choose a useful successor and restore focus after the update. Exercise end-of-list navigation and remove/undo; see [Keyboard and text input](interaction.md#keyboard-and-text-input).

Route app shortcuts around text editing. Guard submission during composition using the target browser's composition events and [isComposing](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing). Test accepting a Chinese, Japanese, or Korean candidate, continuing the sentence, then submitting deliberately.

## Make precision and responsive behavior real

For continuous controls (comparison sliders, timeline scrubbers, chart brushes), use one source of truth for the semantic value. Derive the pixel position from it after a resize or orientation change; avoid storing a pixel offset and a competing normalized value. Test exact endpoints and a center value with pointer and keyboard. Use existing semantics or a named slider, exposed value, logical increments and visible focus. A visual control can be retained while making its operation precise.

A new image or canvas should enter a useful initial view. Fit frames content in the actual visible working area, accounting for controls at either edge. Track whether the person is still using automatic Fit: manual zoom or pan becomes deliberate view state and survives ordinary panel or viewport changes; an explicit Fit returns to automatic framing. Verify that both compared views share the same transform. Inspect initial loading, intentional zoom and pan, portrait and landscape, short viewports, and an explicit Fit after manipulation.

## Preserve the flow across available space

Capture a reading or editing anchor before navigation changes the outgoing layout. Restore a stable content block and, for an active caret, its text position; allow wrapping and viewport height to change its pixel offset. Place that anchor inside the unobstructed reading area, below any active sticky toolbar and above fixed navigation. Keep the content anchor when those tools fold or return. When an action targets content loaded by a child component, restore or scroll after the actual target row has rendered. Resolve its stable identity inside the unobstructed area, and replay the cold-route action with the complete original input. A subsequent explicit chapter or item command takes priority over restoration. Keep frequently used canvas tools in the same positions when selection adds context; put selection-specific actions in the space reserved for them.

Switch list/detail to a single-pane route when both panes lose useful width. Preserve the selected ID and return position across that switch. Use flexible tracks and `min-width: 0` where long content would force overflow. Exercise long CJK titles, enlarged text, a short viewport, and the active software keyboard. Keep completion actions reachable in each layout. Test text enlargement separately from viewport resizing and whole-page zoom: a fixed-width select or fixed-height heading may fail only when its text grows. Preserve its full choice and action through intrinsic width, wrapping or an appropriate alternate layout.

Size an embedded preview from the useful width of its own pane. In short or enlarged layouts, keep the primary completion action sticky and let estimates and status remain in normal flow; measure the unobstructed working height and actual scrolling needed to reach the next input. Use the existing pending-status action to review the changed business fields and their consequences, such as a revised price, and return focus when that review closes.

## Optimize the delay the trace reveals

Record the slow interaction with realistic data. Separate input delay, handler work, rendering, and network wait using the browser performance tools. [INP guidance](https://web.dev/articles/optimize-inp) explains these phases. Remove or defer measured nonessential work; batch layout reads and writes when the trace shows forced layout. Add virtualization only for an observed list bottleneck, preserving selection, keyboard access, and search behavior.

Acknowledge selection and typing promptly. Reserve media and placeholder geometry to keep work stationary. Repeat the same trace after the change and report the observed interval and environment.

## Finish one coherent flow

Run existing build and relevant checks, then operate the rendered task through its saved result. Inspect default, selected, focused, pending, and failed states. Repair clipping, shifting alignment, weak contrast, and unfinished assets in the actual view. The handoff should show a working path, the important checks, and the code locations that own it.


## Exercise the content's real geometry

Compare restored native control values with the complete authored text, including leading blank lines and Unicode. Native-file equality can coexist with a changed textarea value: the HTML parser consumes the first LF after a textarea opening tag. Account for that parsing step when rendering the existing control, then verify its actual value, native Undo/Redo and first Save/reload. Preserve the input node and its editing history through ordinary keystrokes. Update adjacent status text only when its message changes; replacing its text node on every key can split native Undo into single characters. Type a short phrase, then use one Undo and Redo, including after draft restoration. See the [HTML textarea parsing rule](https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-inbody).

When changing rich-text input, exercise each affected entry path with the complete same prose: whole-text insertion, the system clipboard and native paste shortcut, and normal typing with Enter. Read the resulting editor value and the actual native export; compare paragraph boundaries and Unicode directly. Perform Undo/Redo, Save and reload on the changed path. Keep this check alongside the existing serializer so fixing one input method preserves the document’s established formatting.

For an image, canvas, diagram, or zoomable document, replay the main action with inputs that differ in intrinsic size and aspect ratio. A small fixture can conceal a bad transform: the Squoosh study's technical image fitted correctly while its large photograph moved completely outside the phone. Keep the layout origin separate from scale and translation, and measure the transformed content inside the actual unobstructed area. Replay Fit, numeric zoom, pan, resize, and the original export after the repair.

For a locally opened or offline deliverable, exercise that exact delivery path. A font that loads over HTTP may be rejected from a file URL. Keep licensed assets with the deliverable and choose a loading form that preserves the intended typography in its supported environment. Use the observed failed path to choose the fix.

## Export the actual content kind

Choose an exporter for the object being exported. A text document, native canvas and image may share a menu while requiring different renderers. Keep editable formats attached to the original model; use the actual scene for image, SVG or PDF and its readable source text for Markdown. A successful download must contain the intended object, scope and current saved state. Open each offered output in its reader: inspect PDF pages, standalone HTML assets, readable text, archive entries and the native model after import. Replay the same existing data so a shared document serializer cannot silently print a canvas scene as JSON.

For a customer-facing HTML or similar handoff, make the complete text and associated original files usable from the downloaded document. Include accessible image and original-download links with portable sources. Open the downloaded document outside the app, read the full content and follow its file links. Preserve those originals through native workspace transfer.

Choose media defaults from the decoded content when the initial choice determines what survives export. For a transparent image, inspect actual alpha values and select a compatible output before its first download; keep an explicit codec choice or saved preference authoritative. Decode the actual file and compare its dimensions and alpha against the source. Replay an opaque input and an explicit preference as well.


## Verify the installed offline entry

When a service worker supports offline use, test the exact published entry and asset URLs, including query parameters. Install in a fresh browser profile, wait for service-worker control, clear only the ordinary HTTP cache, then disconnect and reopen the same route. Inspect the actual stylesheet, module execution and complete saved content. Precache the URLs the entry requests; the Coffee study's first offline reopen lost its typography and list because its HTML used versioned URLs while its precache listed unversioned files. Replay the installed route after the precise repair. On a shared origin, resolve offline requests from the current installation's cache and limit old-version cleanup to that installation. Warm the stable and archived entries together, close the whole browser and server, then reopen both offline and continue saving their complete native work; a global cache lookup can otherwise return an older entry.

Also upgrade a previously used browser with its complete work and fresh HTTP cache still present. Compare the actual loaded application and stylesheet response bodies with the intended source after the new worker takes control. A new Cache Storage name can still be filled with old HTTP-cached files. Fetch current precache entries during installation, for example with `new Request(url, {cache: "reload"})` in the existing list. Close the whole browser and server, reopen offline before the first navigation, and continue the complete pending work. Retain the original loaded files, the precise repair and the resulting native export.
