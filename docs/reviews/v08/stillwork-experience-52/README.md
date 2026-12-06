# Stillwork experience 52

## Outcome

Direction A is implemented in `docs/studies/stillwork/refinement-36/demo/`. The parent selected it after inspecting both rendered directions with the complete original native content. The candidate has a fixed navigation rail, a subject-first conversation entry, an immediate document creation action, and a focused reading view.

The original Stillwork refinement 35 review remains **87/100, daily adoption Yes, world-class No**. This implementation has no new score. A subsequent independent reviewer can evaluate the new candidate.

The operated replay completed **46 recorded checks with zero differences**. It covers complete original authored text, middle edits, Undo, search, quota failure and retry, offline reload, an entire persistent browser close/reopen while offline, online native export, import into a new empty context, and re-export. The frozen original native payload was also independently imported into the final candidate and re-exported with every workspace field and ID equal.

## Scope

All writes are confined to:

- `.artifacts/stillwork-experience-52/`
- `docs/reviews/v08/stillwork-experience-52/`
- `evidence/v08/stillwork-experience-52/`
- `docs/studies/stillwork/refinement-36/`

Frozen input: `docs/studies/stillwork/refinement-35/`. The original review, the frozen app, and canonical `docs/demo/` were not changed. No Git staging or commit was performed.

## Rendered directions and selection

| Direction | Navigation and composition | First use | Long-form reading | Decision |
|---|---|---|---|---|
| A | Fixed left global navigation; list index beside the main content; full-height workspace | Subject leads, contact fields sit together, message follows; the actual Save button remains in the existing heading | Manrope, bounded prose width, a clear selected document, content begins near the top | Selected by the parent after viewing the original-content screenshots |
| B | Top navigation; inset reading surface; index on the right | Contact metadata sits in a narrow left column beside subject and message | Georgia; prose appears before the right-side index | Retained as an operated comparison; its frame and extra top structure reduce the first reading viewport |

Both directions were rendered from empty storage and with `workspace-native-export.json` imported through the actual native UI. Both also completed their first real conversation Save and New document → complete long text → Save workflow. The resulting original authored fields were compared directly with the pre-input originals.

The blank canvas is the first content workspace. The existing model contains conversations and documents; no whiteboard feature was added.

Prototypes:

- [Direction A](directions/a/demo/)
- [Direction B](directions/b/demo/)
- [Final refinement 36](../../../studies/stillwork/refinement-36/demo/)

## What changed

### First conversation

The initial four-field card became a content-aligned entry surface. Subject is the first and largest field, Name and Email share a row, and Message owns the writing area. Save remains in the existing heading and submits the same form through its native `form` attribute. All four input names and the actual persistence handler are retained.

### First document

The empty document workspace offers one visible New document action at the writing origin. The unused index, duplicate New button, and inactive Saved action are removed from this empty composition. Clicking New document uses the existing creation flow and focuses the title.

### Reading and editing

The first-action observation showed that all four format buttons were disabled in Preview, while their row remained visible. Write focused the document body. Clicking Saved only reported “Document is saved.”

The final reading view hides that disabled format row. Edit is the primary next action. The title is read-only in preview and becomes editable with the body after Edit. Saved is a disabled neutral status; a real change enables the primary Save button. Undo returns the document to its exact previous full value and restores Saved when it matches the saved document.

The original Documents heading remains available to assistive technology in the compact mobile view without consuming another visible row. The mobile scene picker uses its current visible scene name as the accessible name.

### Responsive composition

The fixed navigation rail uses a bounded `rem` width. At normal text it is approximately 204px wide; at true 2× text it grows to 340px. The original fixed 204px prototype overflowed at 2×; its first screenshot is retained.

The compact document view retains the existing single action row. The content column, existing back control, and native document actions remain reachable at 320px and 390×480.

### Offline assets

The existing directory-scoped worker now precaches the exact `demo.js?v=52` and `experience.css?v=52` resources and uses the new candidate cache name. The storage key and native workspace format remain unchanged.

## Original input and native comparisons

The originals were copied into this scope before interaction:

- `evidence/v08/stillwork-experience-52/authored-workspace.json`
- `evidence/v08/stillwork-experience-52/workspace-native-export.json`
- `evidence/v08/stillwork-experience-52/expected-edits.json`

The replay’s additional offline replacement was written to `replay-attempt1/original-authored-inputs.json` before entering it. Page readback was never used as the authored-text baseline.

| Authored value | Actual native destination | Checked behavior |
|---|---|---|
| Name | `tickets[0].name` | Full multilingual value |
| Email | `tickets[0].email` | Exact original address |
| Subject | `tickets[0].subject` | Full Traditional Chinese subject |
| Message | `tickets[0].body` and `preview` | Full source text, exact middle replacement, surrounding text retained |
| Reply | `tickets[0].replies[0]` | Full multiline bilingual reply |
| Document title | `notes[0].title` | Full bilingual title |
| Document body | `notes[0].body` and the actual editor | Full original, middle edit, Undo, repeat edit, offline replacement, save and transfer |

Strict comparisons include all ticket and note fields, record IDs, `noteDrafts`, `noteOrder`, `selectedNote`, and every activity field and relationship. The frozen original payload is compared as the complete native workspace object.

Intentional metadata is recorded separately:

- Empty-workspace creation generates record IDs and event IDs/timestamps. These actual generated values become the full native transfer baseline; the seven authored values continue to use the pre-input originals.
- A successful offline Save appends one document activity event for record ID 1. All earlier event fields and IDs remain equal. The failed Save adds no stored event.
- Each native export generates its own `exportedAt`; both exact values are recorded.
- `documentView` is local presentation metadata excluded by the existing native workspace format. Its full before-close and after-reopen values are retained and were also compared equal, including preview/detail state and cursor/scroll positions.

Every comparison file contains complete `expected`, `actual`, and `differences` values. No hashes or other integrity mechanisms were added.

## Operated replay

The actual browser was bundled Chromium at `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`, launched with persistent profiles owned by this task.

1. Start with absent `productive-ui-demo-v1` storage.
2. Enter the complete original conversation at true 2× text and save through the visible Save control.
3. Open the actual conversation edit dialog, select the middle marker, enter the replacement with the browser keyboard, and save.
4. Enter and save the full original reply. Search a real match, a zero-result query, and clear the query.
5. Create the first document at 390×480; enter the full original title and body and save.
6. Preview → Edit; replace the middle marker; Undo to the exact original full text; repeat the edit and save.
7. Search a document body phrase, a zero-result query, and clear it without changing the document.
8. Verify the installed service worker and exact asset URLs; clear only this context’s HTTP cache and go offline.
9. Inject a controlled `QuotaExceededError` for the app’s storage key, edit a middle phrase, and press Save. Confirm the entire old stored object is unchanged and the full working text remains in the form.
10. Restore the native storage method and press Save while still offline. Compare every native field with the expected updated document and one new activity event.
11. Reload offline. Close the entire browser context, reopen the persistent profile with offline mode enabled from launch, and load the app again.
12. Return online, export through the actual native download, open a new empty context, import through its file chooser and confirmation dialog, and re-export. Compare complete native values and all IDs.
13. Separately import the frozen original native file into the final build, render it at every required viewport, and re-export it with all workspace fields equal.

Primary report: `evidence/v08/stillwork-experience-52/replay-attempt1/report.json`.

The 46 records include native/text comparisons and explicit workflow/layout assertions. They are not a quality score.

## Responsive and text evidence

Desktop: 1440×1000. Narrow phone: 320×800. Short phone: 390×480. Text stress: actual font size and numeric line height doubled for every HTMLElement, including HTML, with appearance preserved. Device pixel ratio was not used as text enlargement.

The final original-content reading and writing snapshots each measured 164 elements; the conversation snapshot measured 161. Each fresh snapshot had zero font-size mismatches, zero numeric line-height mismatches, zero appearance changes, and no disconnected or added elements at capture.

Action observations after DOM updates are retained separately. The helper is restored and a fresh original-font snapshot is taken for the newly rendered writing state rather than treating new nodes as already measured.

### Before/after images

All paths below are relative to `evidence/v08/stillwork-experience-52/`.

| View | Before | Final A |
|---|---|---|
| Empty conversations, desktop | `before-empty-conversations-desktop.jpg` | `final-empty-conversations-desktop.jpg` |
| Empty documents, desktop | `before-empty-documents-desktop.jpg` | `final-empty-documents-desktop.jpg` |
| Original reading, desktop | `before-original-reading-desktop.jpg` | `final-original-reading-desktop.jpg` |
| Original reading, 320px | `before-original-reading-320.jpg` | `final-original-reading-320.jpg` |
| Original reading, 390×480 | `before-original-reading-390x480.jpg` | `final-original-reading-390x480.jpg` |
| Original reading, true 2× | `before-original-reading-2x.jpg` | `final-original-reading-2x.jpg` |
| Original conversation, desktop | `before-original-conversations-desktop.jpg` | `final-original-conversation-desktop.jpg` |
| Original conversation, 320px | `before-original-conversation-320.jpg` | `final-original-conversation-320.jpg` |
| Original conversation, 390×480 | `before-original-conversation-390x480.jpg` | `final-original-conversation-390x480.jpg` |

Both directions’ first-pass images are retained with the `direction-a-` and `direction-b-` prefixes. The final images use the complete original frozen native content, without substituting shortened copy.

## Findings retained and corrections

| Observed issue | Preserved evidence | Correction |
|---|---|---|
| Fixed A rail overflowed at true 2× | `direction-a-original-reading-2x.jpg`, original measurements, `direction-first-pass.css` | Rail width follows bounded rem sizing |
| Hidden skip link leaked into the enlarged top edge | First 2× screenshots | Hide by its actual height with a transform; show normally on focus |
| New form labels were 11.375px because the document root is 14px | `watcher-before-reading-refinement.json` | Increase the small label scale to at least 12px |
| Edit had white text over an inherited light background, ratio 1.21 | `replay-attempt1/active-reading-desktop-audit.json`, `direction-a-refined-reading-desktop.jpg` | Match the existing heading selector specificity and use the intended dark background |
| Wordmark visible and accessible text had different spacing | Initial axe reports and DOM snapshots in `worker.log` | Preserve the visible mark and add matching word separation/name |
| Compact document layout hid the document heading from accessibility | `replay-attempt1/final-reading-390x480-audit.json` | Move the existing heading to a visually hidden position within the compact workspace |
| Mobile scene picker’s “Choose workspace” override omitted the visible current scene | `replay-attempt1/final-empty-documents-390x480-audit.json` | Let the native summary use its visible current scene name |
| Copied direction documents retained four broken relative links | Shared source gate finding reported by Atlas51 | Replace owned README files and remove only the owned stale REFINEMENT-43 copies |

Final rendered and axe audits for desktop reading, short-phone reading, desktop empty entry, and short-phone empty conversation/document states report no findings. The first reports remain available alongside the corrected reports.

Harness events are preserved in `harness-events.jsonl`, `image-tool-events.json`, and `worker.log`: the initial helper filename shadowed Python’s `inspect`, four image reads occurred before capture existed, an optional axe internal-method diagnostic was unavailable, and one connector write timed out before any task job or source mutation existed. The failed operation was investigated before being submitted once. The product replay itself completed on its first attempt.

## Design references

Two official visual references were actually loaded and captured:

- [Linear Inbox documentation](https://linear.app/docs/inbox), `reference-linear-inbox.jpg`: compact list hierarchy, status attached to its row, and a readable current item. This informed the clear selected index and local action placement.
- [Notion writing and editing documentation](https://www.notion.com/help/writing-and-editing-basics), `reference-notion-editor.jpg`: a title-led document surface and editing tools attached to the editing context. This informed the bounded text column and removal of a disabled formatting row during reading.

These were visual/source references. No operated comparative performance result is claimed for Linear or Notion.

## Exact integration handoff

The canonical source was read-only. At the final integration check, its `index.html`, `demo.js`, and `sw.js` matched the frozen source-before versions through direct full-text equality.

| Candidate source | Canonical destination | Purpose |
|---|---|---|
| `docs/studies/stillwork/refinement-36/demo/index.html` | `docs/demo/index.html` | Load the new experience stylesheet and versioned script; direction class and accessible names |
| `docs/studies/stillwork/refinement-36/demo/demo.js` | `docs/demo/demo.js` | First-use rendering and reading/editing control state |
| `docs/studies/stillwork/refinement-36/demo/experience.css` | `docs/demo/experience.css` | New composition, responsive rail, typography, state treatment |
| `docs/studies/stillwork/refinement-36/demo/sw.js` | `docs/demo/sw.js` | Cache the exact new runtime resources |

The existing `demo.css`, `finish.css`, `v08.css`, font, assets, and native data format are unchanged. The precise patch is `evidence/v08/stillwork-experience-52/canonical-integration.patch`; full source-before and source-after snapshots are beside it.

JavaScript syntax checks for the changed app and service worker exit 0. The shared `scripts/check.py` gate exits 0. Validation and runtime closure are recorded in `validation.json` and `runtime-closure.json`. The task’s owned browsers, watcher, and worker are closed and drained before final handoff.
