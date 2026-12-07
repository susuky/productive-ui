# Kanso cold-209 — Phase 1 sealed product review

**Sealed on 2026-12-07 UTC, before any Productive UI Skill/reference reading or external Skill repository reading. Score: 94/100. First glance: 8/10. Daily willingness: Yes. World-class judgment for the tested workshop-notes workflow: Yes.**

This result applies to the exact immutable frontend `.artifacts/release-integration-202/kanso-dist-latest-stable`, with `/assets/index-Cxi0QbWP.js` observed in the running browser. It was served through the existing native Kanso server API into independent empty data folders on ports 24520–24523. No candidate source, canonical app, Git, Skill, actual app data/config, or other review was changed or read. The only pre-existing workspace read was the specifically supplied native ZIP; an untouched byte-identical copy is retained as `evidence/v08/kanso-cold-209/original-authored-workspace.zip`.

## Why I would use it every day

The screen starts quietly and makes the first note obvious. The more valuable result appeared later: I could write and rearrange real paragraphs, use native Undo/Redo, save, reload, edit again, capture a thought with two original files on a narrow screen, choose a nested notebook, search the contents of an attached text file, move work into a new notebook, then take the complete workspace elsewhere. These actions worked through the normal interface.

The strongest quality is continuity. After preparing the complete workspace through Settings → Offline download, I closed every owned Chrome process and every owned server runtime. The old Chrome PID list was empty before a new Chrome opened at `about:blank`. Offline mode was applied before the first product navigation. All 11 saved notes appeared with the offline indicator. I edited an original long reading note, used native Undo/Redo, created a new note with a new file while offline, and left another capture unfinished with its attachment. Native exports retained the saved work and the unfinished draft.

A separate runtime and a separate browser profile, both absent before the test, imported that native export through its real file chooser. The original edited text matched exactly. The unfinished draft reopened with identical text and its original attachment. Two successive edits followed by Save/reload remained exact. Reconnecting the original runtime also retained the offline edits, new capture, and unfinished draft. All original media bytes survived each transfer. These are decisive daily-use qualities.

## Frozen rubric scores

| Criterion | Score | Evidence and deduction |
|---|---:|---|
| Orientation and daily focus | 10/12 | Starting and retrieving work are clear; desktop and mobile navigation stay compact. Long one-paragraph capture titles occupy very tall rows, slowing return visits. |
| Capture and organization | 15/16 | 390/320 capture, multi-file chooser, nested destination, new notebook and note move succeed. Concise capture titles depend on a useful first line; existing long captures dominate the list. |
| Writing and revision | 20/20 | Native long input, cut/paste reordering, Undo/Redo, Save/reload and subsequent edits preserve exact rendered text. Original rich headings and paragraphs remain usable. |
| Reliability and continuation | 18/20 | Actual whole-browser/server cold offline continuation succeeds, including media and queued edits. A first cold note open briefly emitted a misleading not-downloaded message; download settings initially rendered 0.0 MB before the correct stored state appeared. |
| Ownership and transfer | 16/16 | Full recursive object comparisons and direct byte comparisons preserve the complete authored workspace, relationships, versions, source media and unfinished capture. All genuine field/path/timestamp changes are retained below. |
| Small screen and enlarged text | 10/10 | 390×844 capture/read/search, 320×720 capture and long editing, and actual Chrome 200% page zoom work. Native Chrome settings changed the CSS viewport from 1440×1000 to 720×500 with devicePixelRatio 2. |
| Visual craft | 5/6 | Consistent green accents, readable typography, strong editor hierarchy and restrained toolbars. The long-title list treatment is less refined than the writing and capture surfaces. |
| **Total** | **94/100** | No unrecoverable loss, blocked core task, or major layout obstruction was observed. |

The first-glance score was sealed separately before exploration in `01-first-glance.md`. It has not been replaced by the later product score.

## Reproducible findings

### F1 — Long capture titles consume the mobile overview (moderate)

Open the supplied native workspace and view the overview at 390×844. Several single-paragraph captures use a long first segment as their title. Their titles wrap to five or six lines and are followed by a preview repeating the opening content. Only about four complete entries fit in the initial viewport. This makes finding work after a break slower and can make similar captures difficult to distinguish. The compact bottom navigation and search remain usable. Evidence: `010-workspace-overview.png`, `011-phone-overview.png`, with personally viewed screenshots recorded in the ledger. A concise first line in my own capture produced the clean `016-phone-authored-capture.png`, demonstrating the content condition that avoids the problem.

### F2 — Initial offline status can contradict available content (minor, transient)

The full workspace was visibly marked downloaded before cold shutdown. On the first cold opening of the original reading note, the body text included “這篇筆記尚未下載至此裝置” and a retry action even though the entire editor was readable and editable. Native Undo/Redo and the subsequent native export preserved the intended text. On reopening the same note, the warning was absent; the next original interview note also opened without it. This is retained as a transient state-message defect, not counted as a failed offline continuation. Evidence: driver request `cold-original-work-edit`, `026-cold-original-before.txt`, `026-cold-original-after.txt`, `041-offline-original-top-status.png`, and `043-offline-first-open-interview.png`.

### F3 — Offline storage initially reports zero while loading (minor)

Reopen Settings → Offline download after a completed package. The initial snapshot showed “0.0 MB 已使用” without the package. Two seconds later it showed 58.0 MB used and the complete workspace as downloaded. A loading state would describe the situation more accurately. Evidence: `023-offline-package-status.txt/.png` and `024-offline-package-settled.txt/.png`.

## Complete preservation results

The ZIPs are original native downloads, not reduced reconstructed fixtures. Every root key and nested field was compared. Arrays of objects with IDs are compared by ID with a separate complete ID-order change; other arrays are compared positionally. No timestamps, aliases, attachments, settings, history or metadata were discarded from comparison. Every ZIP entry is listed, including renamed or modified entries. Attachment bytes are then compared by stable attachment ID across filename relocation.

| Transition | Full recursive changes | What actually changed |
|---|---:|---|
| Supplied original → merged workspace | 47 | Existing aliases reordered; my own note and two versions added; attachment storage paths and source origin relocated; export time changed. Existing authored note objects remained unchanged. |
| Online baseline → cold offline pending work | 10 | One new capture and attachment; a new paragraph in the original reading note; its update timestamps; `captureDrafts: []`; export time and ID-order changes reflecting additions. |
| Pending work → unfinished capture included | 2 | One complete capture draft added and export time changed. Its original file is included in the ZIP. |
| Offline export → independent empty restore | 18 | Ten attachment storage paths, source origin and export time changed; six default fields were added to the offline-created note (`icon`, `list_created_at`, `parentPageId`, `parent_page_id`, `position`, `trashed_by_parent`). The draft object stayed recursively identical. |
| Restored workspace → two next saves | 8 | Two intentional paragraph additions to the original reading note, its update timestamps, a version record and export time. All other content and draft state persisted. |
| Offline export → original runtime reconnected | 15 | An alias and version were added, the queued attachment received a server storage path, six default note fields appeared, queued-edit update timestamps changed on synchronization, export time changed. The draft object stayed recursively identical. |

All 7 supplied attachment payloads were byte-identical after initial import. All 9 baseline attachment payloads remained byte-identical in the cold offline export. All 10 attachment payloads remained byte-identical after independent restore, next saves, and reconnect. The unfinished draft file was 86 bytes and remained byte-identical across restore, next saves and reconnect; its entire recursive draft record was unchanged. All document/version binaries are also individually listed in the byte audits; changed document binaries correspond to intentional editing, and original version binaries remain preserved. Changed Markdown is retained in full textual diffs, including source-origin URL relocation.

Complete difference artifacts: `009-original-to-merged-full-diff.json`, `028-online-to-offline-pending-full-diff.json`, `030-unsaved-draft-full-diff.json`, `033-pending-to-restored-full-diff.json`, `036-restored-next-saves-full-diff.json`, `045-pending-to-reconnected-full-diff.json`, consolidated without omitted fields in `051-portability-field-summary.json`. Logical media and binary-entry comparisons are `046` through `050`, each accompanied by a complete Markdown diff.

## Test and evidence ledger

Original inputs: own complete `original-workshop-notes.txt`, `original-quick-capture.txt`, `original-offline-capture.txt`, `original-offline-tool-list.txt`, `original-unsaved-capture.txt`, `original-unsaved-draft-attachment.txt`, extracted untouched `original-media/workshop-layout.png`, and the supplied native workspace copy.

Native outputs: `006-own-baseline-native.zip`, `009-imported-merged-native.zip`, `022-online-before-cold-native.zip`, `028-cold-offline-pending-native.zip`, `030-offline-with-unsaved-draft-native.zip`, `033-independent-restored-before-edit-native.zip`, `036-independent-after-next-saves-native.zip`, `045-reconnected-native.zip`.

Native interaction evidence includes exact before/after/Undo/Redo texts (`003-native-undo-redo.json`), next-edit text, cold original text, restored next-edit text, actual downloads, viewport screenshots, the whole-browser shutdown/restart sequence (`025-cold-browser-sequence.json`), actual Chrome setting and viewport metrics (`038-actual-chrome-zoom-metrics.json`), and all driver inputs. Representative screenshots were personally viewed; `viewed-ledger.md` distinguishes these from screenshots only captured. Browser testing used real Chromium with persistent owned profiles and Playwright native controls/keyboard, at the stated viewport sizes; Chrome zoom was changed through Chrome's own Appearance settings.

## Preserved correction history

- Initial connector discovery timed out twice, then recovered. No duplicate runtime was created.
- Export closed Settings; an attempted subsequent Import locator timed out. Settings was reopened and the actual file chooser used.
- The notebook name existed both in a native select and a move dialog. An ambiguous locator failed before mutation, then was scoped to the dialog.
- Offline scope was a native combobox rather than a button. The incorrect locator failed; the combobox was then selected normally.
- Optional `psutil` was unavailable before the cold operation made changes. Owned child PIDs were read from `/proc/<owned-pid>/.../children`, and the cold sequence was executed once successfully.
- One output read started six bytes after the known cursor; the complete segment was reread from the correct cursor. No output was omitted from the evidence.
- Offline storage's initial zero state was allowed to settle before cold shutdown; the final package explicitly showed downloaded.
- A visual title concern was resolved by inspecting the saved native title and current screenshot: the title was preserved and the editor had retained its scroll position.

These harness corrections are not product failures. F1–F3 above are the product observations. No source changes were made to resolve them.

## Phase 1 boundary

This file seals the score, first-glance judgment, daily-use decision, world-class judgment, complete original evidence and reproducible findings. Phase 2 may explain Skill implications, but it must preserve this product score.
