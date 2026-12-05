# Kanso — independent Phase 1 UI judgment, sealed

Reviewer: daily-cold-32. Date: 2026-12-05 UTC.

## Decision

**94/100. First impression: 18/20. World-class under my preregistered standard: yes. Personal adoption: yes.**

I would use this interface for a daily notebook and for preparing a reading-circle canvas. I created original long multilingual content, returned to it from a fresh phone session, edited it, moved it into my own notebook, found it by keyboard search, linked it into a canvas, exported and imported the native canvas, and recovered a separate note from Trash. The saved values and relationships survived those operations. The product earned the judgment through that repeated work, not through its opening screen alone.

The threshold established before opening either product was 90+ overall, at least 18/20 for first-look quality, and no major observed failure of a core daily task or destructive recovery. The observed workflow meets all three. The remaining costs are specific and small enough that I would adopt it today: the Move command takes a nested route, insertion can cover the selected sticky note, one short-delay Undo sequence produced no observable scene change, and enlarged desktop zoom controls can cover the bottom of a note card.

The scores in this file are frozen. No application source, prior report, benchmark ranking, other reviewer evidence, or UI skill implementation was read before this decision.

## Scope and evidence

The frozen frontend was /home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/dist-candidate-04. I launched the neutral fixture with a new private database at ports 19120/19121. The actual browser UI supplied all content creation and mutations. Runtime launch instructions and the native ZIP/Excalidraw file structures were the only operational material inspected.

The evaluated surfaces are the initial desktop and phone workspace, documents, notebooks, keyboard search, canvas creation and editing, native canvas import, native workspace export, and document Trash/Restore. No score is assigned to AI, courses, attachment processing, long-term synchronization, or simultaneous conflicting edits.

The rubric and the first original document inputs were saved before either UI opened. The additional canvas text was also authored and saved before opening Kanso. Evidence lives in [the review evidence directory](../../../../evidence/v08/daily-cold-32/). The complete request/result transcript is [interaction-transcript.jsonl](../../../../evidence/v08/daily-cold-32/interaction-transcript.jsonl).

Key originals:

- [Original document inputs](../../../../evidence/v08/daily-cold-32/original-inputs.json).
- [Original canvas inputs](../../../../evidence/v08/daily-cold-32/kanso-original-canvas-inputs.json).
- [Preregistered rubric](preregistered-rubric.md).
- [First-impression record](../../../../evidence/v08/daily-cold-32/kanso-first-impression.json).

## Exact score ledger

| Category | Result | Demonstrated strengths | Exact deduction |
|---|---:|---|---|
| First-look visual quality | 18/20 | Coherent title/preview hierarchy, restrained white/green treatment, differentiated leading item, thin row separators, consistent desktop rail, recognizable phone rows and direct bottom navigation. | Density −1: the leading desktop row has substantially more vertical space than its peers. Control/information clarity −1: small, subtle desktop secondary labels and icons weaken scanning. |
| Navigation and daily efficiency | 18/20 | New document/canvas controls, searchable insertion picker, keyboard search, notebook move, card-to-source navigation, return paths. | Discoverability −1: the document Move action is under More → Organize → Move, while a separate tab menu initially presents a different set of operations. Repeated interaction cost −1: inserting my source document covered the selected sticky note and required a manual move. |
| Data trust and continuity | 24/25 | Complete long document values, stable block and note IDs, native canvas relationships, edit/reload, native import, Trash/Restore, successful settled Undo/Redo. | Recovery clarity −1: the initial short-delay move/export/Undo path produced no observable scene change even though the visible Undo control changed history availability. Fresh immediate movement and a settled sequence subsequently restored exact geometry. |
| Input and interaction quality | 15/15 | Real clipboard paste, keyboard search/Enter/Escape, mobile title/body editing, long Chinese/English/Japanese/accented text, canvas editing, correction, selection, and camera input. | No deduction in the demonstrated workflows. |
| Responsive and inclusive behavior | 19/20 | All required widths, real 2× HTML text and numeric line heights, short phone scrolling, reachable mobile actions, touch pinch/pan, source-note focus. | Layout −1: at 1024 × 768 with 2× text, the floating zoom control covers the bottom of the note card after fitting the scene. Canvas-focused Space-drag exposes it, adding an interaction. |
| **Total** | **94/100** | | **Six points deducted.** |

Subcriteria arithmetic: visual 7+4+4+3=18; navigation 6+7+5=18; trust 15+5+4=24; input 5+5+5=15; responsive 7+8+4=19.

### Visual first impression

I recorded the first judgment before substantive tasks. The initial desktop has a clear focal document and a tidy navigation rail. The phone preserves the same recognizable row model without forcing the desktop sidebar into the viewport. The leading row's extra height and the subdued secondary desktop text are visible in the first screenshots; they are the full basis of the two visual deductions.

Evidence: [desktop first look](../../../../evidence/v08/daily-cold-32/kanso-01-initial.png), [phone first look](../../../../evidence/v08/daily-cold-32/kanso-02-phone-initial.png).

## Daily document workflow

### Creation, real paste, interruption, and continuation

I created the reading-circle document with the original title:

“週末讀書會：整理《看不見的城市》引文與雙語講義 — reading circle / 読書会 📚”

Its content included a Chinese meeting instruction, three numbered bilingual preparation points, Japanese text, accented French words, a URL with query parameters, and the final three-part handout instruction. A browser input shortcut that inserted an entire multiline string with one insert_text event initially produced only the first paragraph. I retained that attempt. I then used the actual clipboard with Ctrl+V. The full content appeared, including numbered list semantics and the link. The native export contains the complete text and each block type.

The fresh phone session opened the same note. I changed the title to the preregistered edited title and appended the complete update paragraph. Reloading the phone retained both. Returning to desktop showed the phone edit. Moving the document into my own notebook preserved its note ID and all original five block IDs. The final native audit found those five complete original block objects exactly equal to the corresponding first five final blocks; the appended paragraph has its own new ID.

Evidence: [real paste](../../../../evidence/v08/daily-cold-32/kanso-06-note-real-paste.png), [fresh phone](../../../../evidence/v08/daily-cold-32/kanso-09-fresh-phone-note.png), [phone edit](../../../../evidence/v08/daily-cold-32/kanso-10-phone-note-edit.png), [phone reload](../../../../evidence/v08/daily-cold-32/kanso-11-phone-note-reloaded.png), [complete native audit](../../../../evidence/v08/daily-cold-32/kanso-complete-native-audit.json).

The rendered editor's plain innerText omits the typed numeric prefixes and introduces paragraph separation. The native values show numberedListItem blocks for the three numbered entries, so this was a semantic paste conversion. The URL retained its complete href and visible text, including week=12 and lang=zh-TW. I compared complete native objects rather than treating an innerText string mismatch as data loss.

### Navigation and search

The initial attempt to organize the note used the tab menu. That menu offered tab-level actions, while the document's Move command was reached through the main More menu, Organize, and Move. The notebook picker itself was efficient: searching for “生活實驗室 / Everyday atelier” and pressing Enter completed the move.

Ctrl+K focused the global search combobox. Enter opened the matching reading-circle note, and Escape closed the absent-query result. The absent original query produced “沒有符合的項目.” Search retained the destination notebook context.

Evidence: [tab menu](../../../../evidence/v08/daily-cold-32/kanso-05-note-menu.png), [Organize menu](../../../../evidence/v08/daily-cold-32/kanso-37-organize-menu.png), [moved note](../../../../evidence/v08/daily-cold-32/kanso-38-note-moved-notebook.png), [matching search](../../../../evidence/v08/daily-cold-32/kanso-40-search-match.png), [empty search](../../../../evidence/v08/daily-cold-32/kanso-41-search-empty.png).

### Short title and document recovery

I also created a short note titled “帶藍色資料夾 📘.” Its final body was the original rain-plan sentence, “Bring 8 printed copies, two pencils, and the blue folder.” An earlier unrelated plant-task body was corrected and preserved in the transcript and [correction input record](../../../../evidence/v08/daily-cold-32/kanso-short-note-correction-input.json).

Moving the note to Trash immediately left the full content visible with persistent Restore and Permanently Delete actions. I exported the complete trashed state, restored through the visible button, reloaded, and exported again. The restored note retained its ID, block ID, complete content, notebook ID, creation time, and position. Only updated_at and list_updated_at differed from the pre-trash checkpoint. The trashed checkpoint additionally had trashed=true.

Evidence: [Trash state](../../../../evidence/v08/daily-cold-32/kanso-53-short-note-trash-action.png), [restored and reloaded](../../../../evidence/v08/daily-cold-32/kanso-54-short-note-restored-reloaded.png), [full before/trashed/restored values](../../../../evidence/v08/daily-cold-32/kanso-trash-restore-complete-native-values.json).

### Document identifiers

| Object | Exact ID |
|---|---|
| Long document | ec5c3523-99f9-4984-9613-a339ec446abe |
| Own notebook | 14835fce-63df-43aa-a4ca-5a05e504f753 |
| Opening paragraph | 2e0768eb-6bb5-408f-90ed-3269e60e4e39 |
| Numbered English/Chinese entry | 6cc59d6a-3762-402b-b61d-96adc01adcee |
| Numbered Japanese entry | ed2d0408-f094-4b64-b997-1ac5f40c932a |
| Numbered café entry | 9e49b715-754a-40aa-8394-2cd38252d1fd |
| Closing instruction and link | e74bf96a-7ae2-483f-90cf-d08bdc21c749 |
| Appended update paragraph | d5e93afa-46b8-4d26-a058-eda328d15a91 |
| Short document | 2ca80999-ca6b-4668-a6b2-e742786f1048 |
| Short document paragraph | 62ec5eed-db8f-499f-a558-b7145dc12ec4 |

The notebook's parent_id is inbox. The long document's final notebook_id is the own notebook ID above. The short document remains in inbox. Complete records are preserved in the native workspace exports, not reduced to this ID table.

## Canvas workflow and native fidelity

### Original content, selection, editing, and relationships

I created a canvas titled “讀書會佈置與雨天備案 — Reading circle field notes / 読書会の準備.” Two long sticky notes described the host sequence and rain plan. Both included Chinese, English, Japanese, and accented text. I edited the first sticky by adding the preregistered update sentence. Its full originalText survived reload.

I moved the cards through actual pointer drags, drew an arrow from Host sequence to Rain plan, and added the original arrow label “先確認場地，再印講義 / room before print.” The arrow's startBinding points to the Host rectangle, its endBinding points to the Rain rectangle, and the label's containerId points to the arrow. All corresponding boundElements remain in the complete native exports.

The insertion picker found my source document from “週末讀書會” and accepted Enter. The inserted note card retained the complete source note ID and a link to that document. It appeared over the selected Host sticky, obscuring it; I moved the inserted group away. That observed extra arranging step accounts for one navigation point.

Evidence: [long sticky editing](../../../../evidence/v08/daily-cold-32/kanso-20-long-sticky.png), [two notes](../../../../evidence/v08/daily-cold-32/kanso-22-two-notes.png), [connected scene](../../../../evidence/v08/daily-cold-32/kanso-24-connected.png), [edited sticky reload](../../../../evidence/v08/daily-cold-32/kanso-32-canvas-text-reloaded.png), [searchable insertion](../../../../evidence/v08/daily-cold-32/kanso-33-insert-note-search.png), [overlapping insertion](../../../../evidence/v08/daily-cold-32/kanso-34-linked-note.png), [arranged result](../../../../evidence/v08/daily-cold-32/kanso-35-linked-note-arranged.png).

### Undo and Redo: exact outcomes

An early sequence moved Host, exported, clicked blank canvas, and used keyboard Undo/Redo with short waits. The exported geometry did not change. The subsequently exposed toolbar Undo was enabled; after clicking it, the complete six-element scene remained unchanged while Redo became available. This is retained as an ambiguous history step and costs one recovery-clarity point. I do not classify Undo as generally broken.

A fresh move of Rain followed immediately by visible Undo restored its exact position. A separate settled sequence used 1.2 seconds between actions and native captures. Host moved from (222.5, 219) to (252.5, 259), Undo restored (222.5, 219), and Redo restored (252.5, 259). The bound text and the arrow geometry followed the movement. Object IDs, text, bindings, style values, and other functional fields matched their corresponding checkpoints. The full comparison shows only the native version, versionNonce, and updated fields advancing for the three affected elements.

The exact four complete scenes and all-field differences are retained. The recovery result is supported by full native values and screenshots, not by the number of objects remaining.

Evidence: [initial unchanged sequence](../../../../evidence/v08/daily-cold-32/kanso-move-undo-redo-complete-values.json), [toolbar observation](../../../../evidence/v08/daily-cold-32/kanso-undo-control-observation.json), [fresh immediate Undo](../../../../evidence/v08/daily-cold-32/kanso-immediate-undo-observation.json), [settled complete sequence](../../../../evidence/v08/daily-cold-32/kanso-settled-undo-redo-complete.json), [moved](../../../../evidence/v08/daily-cold-32/kanso-29-settled-moved.png), [undone](../../../../evidence/v08/daily-cold-32/kanso-30-settled-undo.png), [redone](../../../../evidence/v08/daily-cold-32/kanso-31-settled-redo.png).

### Native export/import

I used the visible “白板 .excalidraw” action to export the arranged eleven-element scene, then the visible import action and file chooser to import that same native file. Kanso created a new canvas with the import filename as its title and displayed “已匯入 1 篇筆記.”

The imported canvas retained all eleven element IDs, complete texts, geometry, groups, arrow endpoint bindings, label container ID, source-note ID/link, styles, and native metadata. Four card text elements normalized empty boundElements from null to []. No element ID was added or removed. A subsequent reload/export was exactly equal for all element fields, appState fields, and files.

The earlier edited-sticky reload also normalized three empty text boundElements values from null to []. Its other element fields, complete text, and relationships were retained. These normalizations are explicitly recorded; I do not call those checkpoints byte-for-byte identical.

Evidence: [import confirmation](../../../../evidence/v08/daily-cold-32/kanso-36-canvas-import-ui.png), [complete three-state native round trip](../../../../evidence/v08/daily-cold-32/kanso-canvas-full-native-roundtrip.json), [all-field import/reload differences](../../../../evidence/v08/daily-cold-32/kanso-canvas-full-import-differences.json), [complete edited/reloaded and Undo audit](../../../../evidence/v08/daily-cold-32/kanso-complete-native-audit.json).

| Canvas object | Exact ID |
|---|---|
| Original canvas document | 9cbd28d1-a8de-4ce1-b2ed-60da6aec26c3 |
| Imported canvas document | fb0f28c4-79ad-4d8a-8fdf-d5f2a8b171d1 |
| Host rectangle | dHoZVLt-aYNxV0hbBDrEj |
| Host text | 1vDPS-uDE2OTASKyMqsps |
| Rain rectangle | SKlc5GkFCVRiaEC7ibSFm |
| Rain text | NCCXEUEVGPiSqi8Eg3PLh |
| Host → Rain arrow | oLZTuXSeg8TDcEd1f_k7y |
| Arrow label | eVH5Wn24q9PMkvHOVMAl2 |
| Linked note rectangle | 0eadab69-1b86-4271-9120-7fc8b4becec6 |
| Linked note title | 0eadab69-1b86-4271-9120-7fc8b4becec6-title |
| Linked note first excerpt | 0eadab69-1b86-4271-9120-7fc8b4becec6-excerpt |
| Linked note second excerpt | 0eadab69-1b86-4271-9120-7fc8b4becec6-excerpt-1 |
| Linked note third excerpt | 0eadab69-1b86-4271-9120-7fc8b4becec6-excerpt-2 |

The linked card's customData.noteId and link target the long document ID. Its title originalText contains the full edited title, although the rendered summary deliberately displays an ellipsis.

### Phone canvas and camera

The phone initially fitted the entire scene, which made the long sticky text small. Real two-finger pinch enlarged the canvas; a real two-finger translation panned it downward. The browser's visualViewport scale remained 1, with width 390 and height 844. The native scene retained all functional values; camera input did not move the objects.

Selecting the note card by touch enabled the Focus action. Focus produced a larger, readable card summary and a direct Original Note action. Tapping Original Note opened the complete long document. A sticky selection did not enable the note-card Focus control; selecting the actual linked document did. This behavior is retained in the failed-attempt ledger.

Evidence: [initial phone canvas](../../../../evidence/v08/daily-cold-32/kanso-42-phone-canvas.png), [pinch](../../../../evidence/v08/daily-cold-32/kanso-43-phone-canvas-pinch.png), [pan](../../../../evidence/v08/daily-cold-32/kanso-44-phone-canvas-pan.png), [touch coordinates and viewport](../../../../evidence/v08/daily-cold-32/kanso-phone-touch-camera-actions.json), [focused card](../../../../evidence/v08/daily-cold-32/kanso-47-phone-note-focused.png), [original document opened](../../../../evidence/v08/daily-cold-32/kanso-48-phone-source-note-opened.png).

## Responsive and true 2× text checks

Both document and canvas views were operated at 1440×900, 1024×768, 768×900, 390×844, 320×568, and 390×420. The page scrollWidth equalled the viewport width at every normal and enlarged checkpoint. The screenshots and element geometry preserve the actual content and controls; this width measurement is not the sole usability evidence.

For each enlarged state, I captured the complete HTML and every connected HTMLElement before changing anything. I read all original computed font sizes and line heights in one pass, then assigned exactly twice each original font size and each numeric line height in a separate pass. “normal” line heights stayed “normal” and are reported explicitly. SVG and bitmap canvas text are not HTMLElements. The browser viewport scale stayed 1. Canvas text was separately exercised with the actual pinch gesture.

| Viewport | Document connected HTML elements | Canvas connected HTML elements | Settled font/line mismatches |
|---|---:|---:|---:|
| 1440×900 | 495 | 752 | 0 |
| 1024×768 | 495 | 752 | 0 |
| 768×900 | 488 | 745 | 0 |
| 390×844 | 497 | 576 | 0 |
| 320×568 | 497 | 576 | 0 |
| 390×420 | 497 | 576 | 0 |

The editor replaced 27 paragraph-related DOM nodes during enlargement. The initial measurement attempt retained stale references and encountered an empty computed value. I saved that failure. The final settled records contain every currently connected element, its corresponding original tag/class, original/requested/actual font and line height, and whether its DOM object was replaced. The structural correspondence was exact and all settled sizes matched. This is a harness measurement correction, not a product content fault.

The first mobile matrix was in the focus mode entered through the linked card. I retained it, exited through the visible End Focus Mode control, and completed the full navigation matrix separately. The final evidence thus includes both the reading presentation and the normal mobile navigation.

At 390×420 and 2× text, the original full title was expandable. Four real touch swipes brought the complete appended paragraph into view at approximately y=66–234 while the top and bottom navigation remained available. The full native long-document record after these checks was exactly equal to the saved post-move checkpoint.

Evidence: [normal-navigation document matrix](../../../../evidence/v08/daily-cold-32/kanso-note-navigation-responsive-matrix.json), [canvas matrix](../../../../evidence/v08/daily-cold-32/kanso-canvas-responsive-matrix.json), [short 2× view](../../../../evidence/v08/daily-cold-32/kanso-note-navigation-390x420-2x.png), [expanded title](../../../../evidence/v08/daily-cold-32/kanso-49-short-2x-expanded-title.png), [last paragraph reached](../../../../evidence/v08/daily-cold-32/kanso-50-short-2x-end-reached.png), [touch scroll geometry](../../../../evidence/v08/daily-cold-32/kanso-short-2x-touch-scroll.json), [exact final note comparison](../../../../evidence/v08/daily-cold-32/kanso-note-final-full-comparison.json).

### Enlarged desktop canvas overlap

At 1024×768, the settled fitted scene used 71% zoom before enlargement, after enlargement, and after refitting. The enlarged floating zoom widget covered the lower part of the linked card. This is the responsive deduction. The controlled recheck rejects my earlier suspicion that enlargement always reset the camera to 100%; the early matrix capture was timing-sensitive.

An initial Space-drag without first focusing the canvas left the view unchanged. After clicking the canvas, Space-drag moved the view upward and exposed the card's complete excerpt. The complete native scene after that camera gesture was unchanged. The retained filename for the first attempt contains “clears-controls,” but the screenshot itself shows the unchanged view; the successful result is screenshot 59.

Evidence: [after enlargement](../../../../evidence/v08/daily-cold-32/kanso-56-1024-canvas-after-text-change.png), [refit still overlaps](../../../../evidence/v08/daily-cold-32/kanso-57-1024-canvas-text-refit.png), [controlled zoom values](../../../../evidence/v08/daily-cold-32/kanso-canvas-text-change-camera-recheck.json), [successful focused Space-drag](../../../../evidence/v08/daily-cold-32/kanso-59-2x-canvas-focused-keyboard-pan.png), [complete native audit](../../../../evidence/v08/daily-cold-32/kanso-complete-native-audit.json).

## Preserved unsuccessful attempts and attribution

The complete exceptions and their original code are in [kanso-preserved-failed-attempts.json](../../../../evidence/v08/daily-cold-32/kanso-preserved-failed-attempts.json), with the full chronological transcript beside it. Behavioral non-results are also retained in their native files and screenshots.

| Attempt | Observed outcome and correction | Attribution |
|---|---|---|
| Multiline insert_text into rich editor | Only first paragraph appeared. Real clipboard Ctrl+V retained all original paragraphs, numbered semantics, and link. | Harness input-event choice. |
| Reading workspace download as UTF-8 JSON | Decode failed. The actual download was a ZIP with workspace.json and native binary document/version members. Original download retained as ZIP. | Native format assumption. |
| Broad drawing-tools locator | Matched the main toggle and two hidden toolbar-scroll buttons. Exact visible toggle succeeded. | Locator setup. |
| Insertion search located as textbox | Timed out; the UI exposes a combobox. Using that actual input and Enter worked. | Locator role assumption. |
| Exact “整理” text locator | Matched both the menu and a separate organize control. Visible menu target worked. | Locator ambiguity. |
| absent_search dictionary lookup | Missing key raised before input; resumed with the already-authored original absent-query string. | Harness variable error. |
| Sticky selected, note-card Focus tapped | Focus was visibly disabled for sticky selection. Selecting the linked note enabled it and opened a readable focused card. | Control scope discovered through UI. |
| Initial short-delay Undo/Redo sequence | No observable native scene change; a fresh immediate Undo and settled full sequence worked. | Product history/feedback ambiguity; −1, not a general Undo failure. |
| Initial enlarged-node measurement | Replaced DOM nodes yielded empty computed values. Settled current-element records verified full 2× coverage. | Harness measurement timing. |
| First mobile size matrix | Card Focus had left the document in focus mode. Exited through visible control and repeated the full navigation matrix. | Test-state correction. |
| Initial 1024 enlarged canvas framing suspicion | Early capture showed a clipped scene. Settled recheck held 71% zoom across enlargement/refit. The zoom-widget overlap remained visible. | Timing suspicion rejected; actual overlay cost retained. |
| First Space-drag | No visible pan before canvas focus. Clicking canvas then Space-drag worked. | Focus setup. |
| Remote observation stall and cursor storage | Continued the same durable read job; no mutation repeated. | Remote harness transport. |
| Initial failure inventory query | Queried the transcript wrapper instead of nested result and returned no failures. Correct nested extraction preserved all actual exceptions. | Report tooling correction. |

No score deduction is based on a wrong locator, a native format decoding mistake, the measurement exception, or the remote transport stall.

## Concrete work that would change the judgment

The current conclusion is adoption and a world-class pass under the preregistered bar. These observed improvements would remove the six deducted points:

1. Reduce the leading desktop row's extra vertical allocation while retaining its hierarchy, and strengthen the small secondary navigation labels/icons. Reassess against the first-look screenshots: the same content should scan faster without losing the current restrained appearance.
2. Put Move at a more immediate document-action level or make the document/tab action distinction clearer. The acceptance task is moving the current note into an existing notebook with fewer discoveries than More → Organize → Move.
3. Insert a source note beside occupied/selected content, or give direct placement control. The acceptance scene is this Host/Rain canvas: insertion should leave Host readable without a compensating drag.
4. Make the short-delay move/export/Undo sequence visibly understandable and restore the preceding meaningful scene state on the expected history action. Retain the complete native comparison, including geometry, text, bindings, and metadata differences.
5. Reserve canvas space for enlarged floating zoom controls, or place them where fitted content remains unobscured. At 1024×768 and exact 2× HTML text, the note card's final excerpt should be readable immediately after Fit All.

The values that make adoption compelling should remain: keyboard-driven search and pickers, full multilingual block preservation, direct persistent Trash recovery, native element relationships, mobile focus-to-original navigation, and compact touch controls. Each was exercised in this review.

## Native deliverables

- [Original workspace ZIP](../../../../evidence/v08/daily-cold-32/kanso-workspace-before.zip).
- [Edited/moved workspace ZIP](../../../../evidence/v08/daily-cold-32/kanso-workspace-after.zip).
- [Trashed-state workspace ZIP](../../../../evidence/v08/daily-cold-32/kanso-workspace-trashed.zip).
- [Restored final workspace ZIP](../../../../evidence/v08/daily-cold-32/kanso-workspace-final.zip).
- [Complete final workspace JSON](../../../../evidence/v08/daily-cold-32/kanso-workspace-final-complete.json).
- [Canvas before import](../../../../evidence/v08/daily-cold-32/kanso-canvas-roundtrip-before.excalidraw).
- [Imported native canvas](../../../../evidence/v08/daily-cold-32/kanso-canvas-roundtrip-imported.excalidraw).
- [Imported canvas after reload](../../../../evidence/v08/daily-cold-32/kanso-canvas-roundtrip-imported-reloaded.excalidraw).
- [Full four-state Undo/Redo scene values](../../../../evidence/v08/daily-cold-32/kanso-settled-undo-redo-complete.json).
- [Complete audit of native differences](../../../../evidence/v08/daily-cold-32/kanso-complete-native-audit.json).

All native values are retained in full, including existing IDs and application metadata. No custom hashes, checksums, or fingerprint systems were added. Runtime credentials, database files, and server logs remain private. The public evidence was checked against private credential values without printing those values; no matching public files were found.

**Phase 1 Kanso judgment sealed. Phase 2 has not begun.**
