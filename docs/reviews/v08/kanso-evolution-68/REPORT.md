# Kanso evolution 68 — writing first

The candidate moves the complete daily note closer to the first glance while preserving a readable notebook index. At 390×480 with every actual descendant at 2× text size and the HTML root fixed at 16px, the first paragraph starts 108px earlier and the clipped editor height grows from 174.2px to 282.2px (+62.0%). The same three full native notes completed editing, offline continuation, whole-browser restart and export/import into new empty accounts in both comparison arms.

The frozen candidate is `.artifacts/kanso-evolution-68/dist-final` (build05). Product source changes cover exactly five paths. The sealed61 score remains 88/100; this delivery adds measured outcomes and no replacement score.

## Daily writing decisions

The sidebar keeps its named note destinations and now shows notebook/note names on two intrinsic lines. Its occasional tasks, knowledge graph, whiteboard and material destinations move into a named 工具 menu in the existing utility row. The original destination handlers remain.

The top toolbar uses the existing 筆記 picker to reveal full notebook context and opened note titles. A single open tab no longer repeats a clipped version of the same heading. Multiple open tabs retain their existing strip and operations. Long heading text expands through the existing title control; its collapse control stays at the top of the heading. On a short phone viewport the closed heading takes roughly one line, bringing the prose into the working view.

Tags share the existing document toolbar. The temporary editor shows removable chips; Enter adds a chip, comma/full-width-comma paste adds several, Undo restores a removed chip, Cancel discards the draft, and 完成 commits. Existing tag arrays and save boundaries remain the data model. The notebook-tree 編輯標籤 action opens the same editor.

Two actual compositions were rendered on the same 1602-character note: A retained the readable index; B used the existing navigation toggle to hide it. Both retained a 722px reading measure and the same vertical prose start. A was selected because it keeps one-click access to the three related notes; B remains available through the existing toggle. Original prototype and repaired A/B images are retained. The external craft reference was the official [iA Writer focus page](https://ia.net/writer/how-to/write-with-focus), inspected on 2026-12-06.

## Matched before/after geometry

Authoritative matrix: `evidence/v08/kanso-evolution-68/native-final-04/metrics-summary.json`. Both arms import the identical native source ZIP through the actual UI into empty accounts. Before uses frozen integrated59; after uses build05. Both use the same review42 backend. Values below are CSS pixels.

| Viewport / text | First paragraph before → after | Earlier | Clipped editor height before → after | Height gain |
| --- | ---: | ---: | ---: | ---: |
| 1440×960 / normal |319.5 →235.8|83.7|643.5 →727.2|13.0%|
| 320×780 / normal |209.1 →137.6|71.5|515.9 →587.4|13.9%|
| 390×480 / normal |179.4 →107.9|71.5|245.6 →317.1|29.1%|
| 1440×960 / fixed-root2× |468.0 →339.6|128.4|495.0 →623.4|25.9%|
| 320×780 / fixed-root2× |310.2 →202.2|108.0|414.8 →522.8|26.0%|
| 390×480 / fixed-root2× |250.8 →142.8|108.0|174.2 →282.2|62.0%|

Every matrix state has zero page horizontal overflow. The additional desktop/short root-included2× captures produced the same paragraph positions. The reported height is the meter's clipped editor geometry; its 5×5 hit test also records whether the sampled editor points are reachable.

The text helper records each actual Element's original and requested computed font size, numeric line-height and native appearance. All fixed-root matrix captures retain HTML 16px, have zero font/line-height/appearance mismatches and no added or disconnected elements during the capture. Phone prose is 17→34px with 29.75→59.5px line-height. Full per-element records accompany each screenshot.

### Rendered evidence

| State | Before | After |
| --- | --- | --- |
| Desktop |[Before](../../../../evidence/v08/kanso-evolution-68/native-final-04/before-desktop-normal.png)|[After](../../../../evidence/v08/kanso-evolution-68/native-final-04/after-desktop-normal.png)|
| 320px, fixed-root2× |[Before](../../../../evidence/v08/kanso-evolution-68/native-final-04/before-320-fixed2x.png)|[After](../../../../evidence/v08/kanso-evolution-68/native-final-04/after-320-fixed2x.png)|
| Short phone, fixed-root2× |[Before](../../../../evidence/v08/kanso-evolution-68/native-final-04/before-short-fixed2x.png)|[After](../../../../evidence/v08/kanso-evolution-68/native-final-04/after-short-fixed2x.png)|

Expanded context and tag screenshots use `controls-final-05`: [tags after Enter](../../../../evidence/v08/kanso-evolution-68/controls-final-05/after-tags-post-input-320-fixed2x.png), [full notebook and note context](../../../../evidence/v08/kanso-evolution-68/controls-final-05/after-context-320-fixed2x.png), [expanded heading](../../../../evidence/v08/kanso-evolution-68/controls-final-05/after-title-expanded-short-fixed2x.png), and [tools menu](../../../../evidence/v08/kanso-evolution-68/controls-final-05/after-tools-menu.png). Fresh-page single-enlargement captures verify all 1004 actual elements in the tag draft and 998 in the expanded title; all prose stays 17→34px and root 16px. The complete title is in the expanded textarea and its full scroll height fits its intrinsic height.

## Native authoring and data continuity

`native-final-04/verification.json` passed; the process exited 0. `controls-final-05/verification.json` also passed and exited 0. Both runs recorded no page errors.

| Actual UI action | Observed result |
| --- | --- |
| Original source ZIP → empty account → native export | All workspace fields and all other archive entries equal; only export time and source origin change |
| Whole middle paragraph selection → replace → Undo | Actual 130-character selection; complete 1602-character note restored exactly |
| Before tag entry | Enter with only「協作」saved that whole replacement list; comma-separated full list was required |
| Candidate tag entry | Enter appended a chip without submitting; comma paste appended/deduplicated tags; removal/Undo/Cancel/Done/reopen all matched exact arrays |
| Search「三十秒」 | Matching full note and excerpt visible |
| Move to Inbox → original notebook | Same note ID returned to the original notebook ID |
| Open「資料頁」 | Original second-note ID, complete title and 1341-character body reached |
| Offline workspace download → offline reload → continue writing → reconnect | Complete original note plus 93-character continuation saved as 1695 characters |
| Whole browser close/reopen | All three complete titles, bodies and tags read back exactly |
| Final native export → fresh empty import → whole browser close/reopen → native export | Zero workspace-data field differences, including IDs and relationships; zero other archive-entry differences |

The preserved originals are 1519/1341/936 characters; sealed61's final first note is 1602 characters. Both full original JSON and sealed61 expected JSON are retained beside the complete native ZIP. Each export, extracted workspace object, complete UI readback, edit selection and recursive comparison remains in the evidence directory.

The untouched native archive contains three notes, two notebook records including Inbox, six original versions, six aliases and one internal relationship. The comparison includes every field under settings, workspaces, courses, tasks, agent state and asset collections as well as notes. It directly compares all twelve non-workspace entries, including document and revision binary files and complete Markdown exports.

Real actions produce explicitly recorded changes: the first note's offline suffix, updated/list-updated timestamps and one added version. The existing backend regenerates the derived relationship record's `id` and `created_at` during editing in both before and after arms. Its source, target, block reference and other relationship fields remain equal, and the link works before and after transfer. All six original version records and their binary entries remain unchanged. Source-final→imported-final comparisons include those newly generated IDs and return zero differences. See each `*-all-original-to-authored-field-changes.json` and `*-authored-data-continuity.json` for full values.

## Problems found and corrected

The first A rendering exposed inherited breadcrumb grid alignment; it was repaired before selection. At 320px/2×, the first tag popover's minimum button widths pushed Cancel outside the panel; equal flexible actions fixed it. The first scoped tag audit found a 3.3:1 placeholder due inherited opacity; a scoped opaque placeholder resolved the finding. Final tag-panel interface and axe audits have zero findings/violations. The existing sidebar keyboard shortcut remains small and has the same contrast finding as before.

The initial build lacked the copied Vite plugin scripts. Those unmodified actual scripts were copied to both source snapshots; build05 passes `tsc --noEmit && vite build`. Existing bundle-size and module-directive warnings remain in the build log.

Replay setup failures are retained: TIME_WAIT was initially mistaken for a listening port; source-origin array leaves were initially classified as data; one added proof line had indentation corrected before launch. An incremental preview offline attempt used an old page with rebuilt lazy chunks; the final replay uses fresh profiles with frozen assets and passes offline continuation.

The supplemental dynamic font capture also exposed compounded paragraph measurements when re-enlarging a page after a React update. Those native-final03/04 dynamic recaptures remain as diagnostics. The authoritative `controls-final-05` snapshots begin each expanded state from a fresh page and apply 2× once; their original paragraph size is explicitly 17px. The full replay now follows that corrected sequence. Its cancelled draft export also has zero data differences from the source archive.

## Source handoff

Exactly five affected paths: `src/App.tsx`, new `src/components/DocumentTags.tsx`, `src/components/WorkspaceNavigation.tsx`, `src/components/NoteTabs.tsx`, and `src/workspace-modern.css`.

Full copied before/after roots, portable touched-file copies, a unified patch and exact-path manifest are supplied. The patch dry-run applies cleanly to the frozen before source. SearchPanel, RecordProperties, editorClipboard, ReferenceBlocks, KnowledgeDesk and all copied root configuration files remain byte-identical. Actual Kanso source, user databases and deployment were not changed by this task.

[BUILD-AND-REPLAY.md](BUILD-AND-REPLAY.md) contains the exact root-review launcher, native fixture path, build command and runnable full/targeted replays. Owned browsers and runtime process groups are closed by the replay; final process/port cleanup is recorded in `evidence/v08/kanso-evolution-68/cleanup.json`.
