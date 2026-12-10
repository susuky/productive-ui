# Kanso466 — author implementation record

The candidate reduces visible header commands, gives phone note titles more width, and removes the native formatting toolbar's visible closing snapshot over the text. The paper and ink character, centered reading measure, full note content, and native editing model remain.

This document records authored changes and observed verification. A new independent review starts with `REVIEWER-START.md`.

## Source and scope

The normal build uses `.artifacts/kanso-finish-466/source` and writes `.artifacts/kanso-finish-466/dist`. The frozen461 source and dist remain the before state. Direct file comparison found 573 source files in each tree, with six changes and zero additions or removals. The overlay is 108,115 bytes and the readable patch is 16,676 bytes. Exact file sizes and scope are in `SOURCE-MAP.json`.

| File | Authored change |
| --- | --- |
| src/App.tsx | Assign document properties, body search, version history, scheduling, and the assistant entry to existing menu owners. Keep the mobile capture destination named 記錄 with its native pending indicator. |
| src/visual-direction-444.css | Remove duplicated header entries, give the current note identity the freed width, and style the existing menu's property and scheduling controls. |
| src/components/DocumentTags.tsx | Anchor tags to the visible note-menu owner when the old direct trigger is hidden. |
| src/components/NoteFind.tsx | Return focus to the visible note-menu owner after closing body search. |
| src/components/NoteTasks.tsx | Place the scheduling entry inside the existing note menu and preserve a visible focus destination. |
| src/components/BlockEditor.tsx | Set the native floating popover's close transition durations to zero through its supported options. Native commands, selection, and history code stay in their existing owner. |

The source overlay, readable patch, and reconstruction helper are described in `HANDOFF.md`.

## Composition

Two materially different desktop compositions were rendered on the same real note. Route A retains the centered page and stable desktop writing row. Route B uses a leading column and reveals formatting only when the editor has focus. Route B moved the body when writing began and reduced the visible writing entry while reading. Route A is the frozen candidate. The rendered comparison and decision are retained in `COMPOSITION.md`.

The header now emphasizes the current note. Its existing switcher still exposes New Tab. Document actions live in the existing More menu. A complete title remains at the top of the document and wraps naturally on a phone. No explanatory labels or separate secondary-feature rows were added.

### Matched observations

The before and after states imported the same complete native workspace. Both original note samples were opened at the same viewport: a reading note and a structured working copy. Every pair retained the complete title and body. No pair showed horizontal page overflow.

Visible controls were measured within header bounds and hit-tested at their center, excluding the descendants of closed menus. An earlier geometry-only result is retained and corrected in `FIRST-FAILURES.md`.

| Viewport | Visible header controls, before → after | Current title width, before → after | Horizontal overflow |
| --- | --- | --- | --- |
| 1440 × 900 | 12 → 6 | 711.98 → 945 CSS px | 0 |
| 390 × 844 | 4 → 3 | 171.98 → 217.98 CSS px | 0 |
| 320 × 568 | 4 → 3 | 101.98 → 147.98 CSS px | 0 |

The six matched pairs are under `evidence/v08/kanso-finish-466/matched/`. The final authored reading and overview frames are under `final/`. `VERIFICATION.json` records the viewport, state, method, and equality results.

## Floating-toolbar lifecycle

The immediate reading screenshots prompted inspection of the installed BlockNote owner: FormattingToolbarExtension controls the open state; the React controller renders through GenericPopover, which retains a snapshot of the rendered content while its close transition runs.

A real source461 sequence typed two checklist items, pressed Escape, and clicked at 1290,500. Immediately afterward, the selection was collapsed and the toolbar's closing wrapper had opacity 0.872696 with a 250ms transition. The toolbar was absent at 500ms. Another native text-selection and blank-click sequence showed the same closing behavior.

The candidate sets both native close-duration options to zero. The same gesture produced opacity 0 immediately and no toolbar at 500ms. Selecting text still opened the native formatting commands. Applying bold, Undo, and Redo through the native controls and keyboard worked. The change addresses the visible closing snapshot while keeping the actual formatting owner.

The source461 and independent464 immediate frames remain intact. The independent464 screenshots were captured directly after the gestures; their timing does not establish a toolbar remaining after the native transition ended.

## Native work and affected interactions

A new handoff note was written through the actual editor using material in the imported workshop plan. It contains two native headings, paragraphs, and two checklist items. The author used native text insertion, paragraph style changes, checklist insertion, selected-text bold, native Undo/Redo, and a notebook move. The complete authored title and body persisted after reload.

The focused checks exercised the affected owners:

| Journey | Observed result |
| --- | --- |
| Native Undo/Redo after reload | Undo changed the prior stored edit and Redo restored the complete authored value. |
| Selected-text floating toolbar | Bold applied; keyboard Undo removed it; Redo restored it. |
| More → body search and native Control+F | The queries 六人 and 電梯 each matched both occurrences. Control+F opened body search at 390px. Escape returned focus to More; complete text stayed unchanged. |
| More → edit tags | Added 交接 through the native dialog. The popover anchored to a visible owner and Done returned focus to More. |
| More → arrange tasks | The native scheduling dialog offered the note's existing checklist items. Cancel returned focus to More. |
| More → version history | The native history panel opened and closed through its retained command. |
| More → add property at 320px | The native property dialog opened with its name, type, Cancel, and Save controls. |
| 320px Insert and Block Operations | Menus opened; Escape returned to each visible trigger while the editor caret remained at position 312. Body content stayed unchanged. |
| Existing tab switcher → New Tab | Opened another tab without creating a note. |
| More → display/workspace → assistant | Opened the native assistant panel with its existing conversation and settings controls. |
| Existing capture draft | Opened the original full pending text and attachment; retained them as a pending capture. |
| Actual Chrome 200% zoom | Browser pixel ratio doubled. Full title and body remained equal; horizontal page overflow stayed zero; More remained usable. |

The Move picker retained its existing folder/file icons and first-result keyboard selection. Searching 十二月 and pressing Enter selected the first notebook result, 十二月工作坊, for the new note. The original 38 notes stayed unchanged. This refinement keeps the existing destination behavior; notebook/page interpretation remains part of the next independent actual-work review.

## Complete native transfer

All imports and exports used the original UI. The donor began with 38 notes, 148 versions, 26 media payloads, and one pending capture. Authoring added one note. The native author export contained 39 notes and 150 versions.

An empty recipient runtime and browser context imported that export. The authored record was identical immediately after import. At 320px, the recipient added a third native checklist item, reloaded, and retained the complete continued text. The recipient's native export contains 39 notes and 151 versions.

The existing neutral comparator found:

- All original 38 note records unchanged, with no missing originals.
- All 148 original version payloads unchanged.
- All 26 original media payloads present with the same bytes.
- The original pending capture record and attachment unchanged.
- Only the authored note's intended continuation and corresponding new version added between donor and recipient.

Native import changes attachment storage paths and the source origin. The media bytes and record IDs remain stable. Both native handoff archives are provided under `evidence/v08/kanso-finish-466/handoff/`.

The recipient Save picker initially stayed open. The same picker was observed, raised, and accepted with Alt+S. The export was requested once. The first picker attempts and the first comparator assertion mistake remain in the task evidence.

## Verification boundary and retained evidence

The normal application build passed. All 33 authored JavaScript step/controller files syntax-checked at freeze; both Python helpers parsed. `python3 scripts/check.py` passed. Original note records were compared again after the last menu-owner checks and remained unchanged.

Existing unchanged feature evidence is inherited from frozen461 and the original complete native workspace. This refinement did not repeat the full unrelated database, course, graph, collaboration, media-editing, and offline test matrices. Their implementation is outside the six-file delta. The affected native editor, header, menu, focus, narrow layout, zoom, and workspace transfer paths were exercised here.

The public delivery contains the exact overlay, normal-build receipt, matched frames, native handoff archives, reconstruction instructions, and observed verification. Raw browser storage, native picker images, runtime logs, and process details remain in private task evidence. The new independent reviewer receives the neutral entry before this author record.
