# Jieguang — camera lending log

**Open the app:** [Personal lending log](app/) · [Separate example collection](app/?demo=1)

A small, working website for keeping track of cameras, lenses and accessories lent to friends. The interface is in Traditional Chinese. The personal collection begins empty; the example collection has separate browser storage.

## Use it

1. Choose **新增借出**, enter the friend's name and select the equipment. A new camera or lens can be added directly in the same form.
2. Record the lending date, an optional expected return date and any accessory or condition notes.
3. Choose **歸還** when equipment comes back. Select just the items received to record a partial return.
4. Use **我的器材** to add or edit equipment, lend an available item, or archive equipment that is no longer used.
5. Use **借用紀錄** to revisit completed loans. A loan's item names open its complete detail and notes.

Closing an unfinished loan keeps its draft. **繼續填寫** resumes it, including after reload. The result notice offers **復原** after a saved change.

The header's **資料與備份** menu downloads a JSON backup and imports a previously downloaded backup. Records are stored in the current browser. To move the collection between devices, download a backup on one device and import that file on the other. The installed service worker keeps the app available offline after its first visit over HTTPS or localhost.

## Run

This is a static app with no build step or external asset dependency. The existing docs server exposes:

- http://127.0.0.1:5840/studies/plain-brief-gear/initial/app/
- http://127.0.0.1:5840/studies/plain-brief-gear/initial/app/?demo=1

App source files:

| File | Responsibility |
|---|---|
| [app/index.html](app/index.html) | Semantic shell, navigation and entry points |
| [app/styles.css](app/styles.css) | Shared visual rules, responsive lists and native dialog sheets |
| [app/app.js](app/app.js) | Inventory, lending, partial returns, editing, draft, search, history, backup and undo |
| [app/icon.svg](app/icon.svg) | Original aperture icon |
| [app/manifest.webmanifest](app/manifest.webmanifest) | App identity for installation |
| [app/sw.js](app/sw.js) | Static offline cache |

## Design decisions

The main object is the equipment still outside the owner's home. A warm-paper ledger aligns each item, friend and return date. Dark green names and an original yellow aperture mark give the working surface its identity.

Two original compositions were rendered with the same three loans: an aligned ledger and borrower cards. The ledger was selected because the equipment stays comparable down one edge and its phone layout spends less room on repeated framing. The exact previews, original reference screenshots and decision notes are retained in this directory.

On phones, search and filtering expand from the existing task row. At 390 × 640, the final workspace begins at y = 206 rather than y = 269 in the earlier build, recovering 63 CSS pixels. The main type remains 17px. This is a clipped-geometry measurement; the saved JSON also reports the separate sampled pointer-reachability method.

The new-loan form shows available equipment. Already-borrowed equipment remains discoverable with its current borrower in the inventory. Full-width phone sheets keep their own save and recovery actions visible at short heights.

## Actual browser verification

The core browser run completed **31 of 31 checks**. The focused phone and finish run completed **19 of 19 checks**. The final interface audit covered **10 states** and returned **zero findings and zero manual-background cases**.

Completed paths include:

- Creating two pieces of equipment in one loan, with a long CJK/Latin title and complete multi-paragraph notes.
- Editing the return date, navigating between inventory and loans, preserving a search, and browser Back/Forward.
- Partial return, undo, reload, final return and the completed-loan history.
- Standalone equipment creation, editing, archive, archive undo, archive filtering and restore.
- Closing and resuming an unfinished loan after reload.
- Downloading an actual backup file, inspecting its complete records and notes, rejecting an invalid file, cancelling an import, restoring the downloaded backup and undoing that import.
- A failed write injected at the app's actual browser-storage boundary, retained input, a reachable retry, and a subsequent successful reload.
- Keyboard dialog focus, Escape returning focus to the opener, touch lending and touch partial return.
- First save after a fresh online entry performed offline, followed by an offline reload.
- 1280 × 820 desktop, 390 × 640 phone, 320 × 568 narrow phone, 390 × 400 short phone, and independently enlarged 200% text.
- Composition-event Enter protection exercised through browser-dispatched composition events.
- No application JavaScript errors in the exercised journeys.

Short-height testing used a 390 × 400 browser viewport. The exact dimensions, hit targets, synthetic event setup and output assertions are retained in the scripts and results.

The first browser attempt stopped at the inline type select's exact label. Its name was clarified and the original failed result retained. Later manual screenshot inspection found the browser's native dialog maximum width shrinking the phone sheet even after automated checks passed; that visible defect was corrected and the affected phone run replayed.

## Evidence

| Evidence | File |
|---|---|
| Final desktop | [evidence/final-desktop.png](evidence/final-desktop.png) |
| Final phone list | [evidence/final-390x640.png](evidence/final-390x640.png) |
| Final phone editor | [evidence/final-editor-phone.png](evidence/final-editor-phone.png) |
| 200% text editor | [evidence/final-editor-enlarged-phone.png](evidence/final-editor-enlarged-phone.png) |
| Long-content phone | [evidence/final-long-content-phone.png](evidence/final-long-content-phone.png) |
| Partial return | [evidence/final-partial-return-phone.png](evidence/final-partial-return-phone.png) |
| Partial return after reload | [evidence/final-partial-return-result-phone.png](evidence/final-partial-return-result-phone.png) |
| Failed write and reachable retry | [evidence/final-failed-save-short-phone.png](evidence/final-failed-save-short-phone.png) |
| Actual downloaded backup | [evidence/actual-backup.json](evidence/actual-backup.json) |
| Core operation results | [run-log/browser-results-initial.json](run-log/browser-results-initial.json) |
| Phone operation results | [run-log/browser-results-final.json](run-log/browser-results-final.json) |
| Final interface audits | [run-log/interface-audit-final.json](run-log/interface-audit-final.json) |
| Workspace geometry | [run-log/workspace-measurements.json](run-log/workspace-measurements.json) |
| Observed defects and repairs | [run-log/repairs.md](run-log/repairs.md) |
| Product decisions | [run-log/design-decisions.md](run-log/design-decisions.md) |
| Shared-task exposure record | [run-log/context-exposure.md](run-log/context-exposure.md) |

Replay the saved checks from the repository root while the docs server is running:

~~~sh
node docs/studies/plain-brief-gear/initial/run-log/browser-test.mjs
node docs/studies/plain-brief-gear/initial/run-log/phone-and-finish.mjs
~~~

These scripts create their own browser contexts and operate visible controls.

## Input and provenance

The complete ordinary-language brief is in [run-input/brief.md](run-input/brief.md). The entire Skill used for this run was copied into [run-input/skill](run-input/skill/) at 2026-12-05T04:17:51.817298+00:00; subsequent work used that snapshot.

During initial connector troubleshooting, task_get exposed shared task summaries and recent snippets before the snapshot and before design work. The precise known timestamp interval, actual excerpts, stage and later-use classification are documented in [run-log/context-exposure.md](run-log/context-exposure.md). This delivery retains that exposure in its provenance.

All app icons and illustrations are original inline SVG or CSS work. Official Things images were inspected as design references and stored only as evidence. Their original URLs are in [run-log/design-decisions.md](run-log/design-decisions.md) and [run-log/reference-observation.json](run-log/reference-observation.json).

This directory is the first delivery. The final source list and timing record are stored in run-log/source-files.json and run-log/completion.json. Later user-requested iterations belong outside this frozen initial directory.
