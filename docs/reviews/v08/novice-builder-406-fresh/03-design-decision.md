# Design decision — a note you can return to

## User goal and working hypothesis

The sealed brief is in `00-task-understanding.md`; the pre-source adoption criteria are in `01-sealed-criteria.md`. I treated the task as a daily writing problem: find earlier context, make a correction, consult another note, and continue the same passage after an interruption.

I read the fixed `.artifacts/skill-refinement-405/candidate/skills/productive-ui` skill and its refinement, interaction, engineering and measurement references. The first product impressions were recorded in `02-first-impressions.md` before reading application source. The supplied task ID was unavailable; this work used task `2d861d78191d4f47b7139c5a8b682ff7`.

## What the complete product revealed

The populated baseline already had a strong identity: deep green navigation, warm paper, a serif document title, an appropriate reading width, and a compact desktop toolbar. The phone kept the document prominent and gave navigation a stable position in the existing dock. Those qualities remained useful with the full Traditional Chinese notes and original attachments.

The recurring cost appeared during an ordinary reference journey. Workspace search for “保養” opened the long workshop plan at scrollTop 564. I moved to the final paragraph, wrote a useful follow-up, opened the tool-library note, and returned. The full text survived, but the view moved from 986 back to 564. A second operation reproduced the same result. The current passage and the old search destination were competing.

A second cost appeared inside the same long document: the workspace search exposed a single note result, while the term occurred repeatedly in the body. There was no next-occurrence operation in the current note. These two observations determined the work.

Evidence: `baseline-continuity-repeat.json`, `baseline-main-text-before.txt`, `baseline-main-text-after.txt`, and the before screenshots under the evidence directory.

## Resulting design

### Return to the current passage

After an explicit search or deep link resolves, its document jump is marked on the existing history entry. Back and initial reload then use the application's existing reading-position restoration. A new explicit search still has its own requested destination.

This change uses the existing history and reading-position machinery. The matched baseline journey changed from 986 → 564 to 986 → 986. After the two complete transfers and additional writing, the same journey and a reload both retained 1142 → 1142, with the entire body unchanged.

### Find within the note

A search icon occupies the existing toolbar and opens a small, nonmodal search panel. Ctrl/Cmd+F opens it from the document. The panel contains the query, occurrence count, previous and next controls, and close. Enter and Shift+Enter step through occurrences. Escape returns to the current text so typing can continue at the chosen occurrence.

Matching ranges use the CSS Custom Highlight API. Warm yellow marks other matches; the existing dark green identifies the current occurrence. The implementation works with DOM ranges and leaves the native document structure intact. It watches editor changes to update results while the writer continues working.

The panel adapts to the viewport and enlarged text. Its temporary controls wrap when needed; normal writing retains the existing toolbar height. On narrow phones the existing format and history actions use their familiar icons with full accessible names. This recovered width for the current note title.

The feature includes Traditional Chinese, English, German and Finnish labels through the existing catalog. The recorded interactive matrices used Traditional Chinese; the other catalog entries were compiled with the application.

### Native editing remains the continuation

I used the new search to find the third “保養”, close the panel, and write “與安全檢查” in place. The full expected body, native undo, native redo, and reload were compared. The final cold/offline round also used a rapid query → Escape → typing sequence and retained the exact expected correction after offline reload.

The current search result remains an editor position, so a return from search does not require a second navigation step or a copied text fragment.

## Observations that changed the implementation

1. At 320px and 200% text, visible format/history labels compressed the title to 19px. Actual screenshots exposed this even though controls remained reachable. Compact icons restored title space, and the complete 12-state matrix was repeated. The first matrix and screenshots remain under names beginning `before-header-correction-`.
2. The rich editor consumed Escape before a bubbling listener received it. An independent editor-focused replay reproduced the open panel. The listener now captures Escape while the panel is open and keeps the composition guard. The replay closed the panel correctly.
3. A very rapid close cancelled the animation frame that had been saving the result caret. The failed cold-round correction inserted no text. Range selection is now saved synchronously; only geometric scrolling waits for the frame. The identical rapid interaction then passed target-text, undo, redo and reload comparisons, including in the final offline round.

The original failures are retained in `find-escape-independent.json`, `cold-caret-first-failure.json`, `whole-cold-offline.json`, and their screenshots. The successful replays are separate records.

## Work completed in the product

The main plan gained three useful follow-up paragraphs and one original phrase was revised. All 43 original blocks remain: 42 are identical, and the other differs only in its text content. Three new blocks contain this session's writing.

The first blank receiver produced “十二月修繕｜回訪提問與承接名單”. The second received that complete note, added a handoff paragraph, corrected its wording, and produced “十二月修繕｜週五回訪整理與下一場安排”. Both environments reloaded their new writing successfully. Original draft text and its attachment remained in the capture dialog throughout.

## Reference and implementation footprint

The visual reference was the populated Kanso product itself. I also observed Chrome's native find panel for the query/count/previous/next/close relationship. The technical reference for range highlighting was the W3C CSS Custom Highlight specification:
https://www.w3.org/TR/css-highlight-api-1/

The candidate changes six files: App.tsx, NoteSurface.tsx, DocumentFind.tsx, DocumentFind.css, the existing translation catalog, and Vite's isolated cache path. Unchanged source files point to the frozen baseline. The source patch is `candidate.patch`; `candidate-freeze.json` records the frozen paths and file sizes.

The candidate was frozen at 2026-12-09 18:38:15 UTC. Subsequent work recorded evidence, inspected final rendering, and closed owned runtime processes. The independent reviewer entry contains only the ordinary request, launch instructions, and complete input paths.
