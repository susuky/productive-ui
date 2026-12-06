# Ordinary cold 95 — Phase 1 frozen review

## Decision

All three products pass the tested daily-use and first-time native-task gates. None reaches the preregistered world-class threshold.

| Product | First impression (20%) | Hierarchy (20%) | Daily efficiency (20%) | Function and complete data (25%) | Responsive/native access (15%) | Weighted /100 | Daily | World class | First-time native tasks |
|---|---:|---:|---:|---:|---:|---:|---|---|---|
| Stillwork refinement 42 | 84 | 88 | 89 | 94 | 93 | **89.65** | Pass | No | Pass |
| Bookshop refinement 5 | 88 | 90 | 87 | 94 | 88 | **89.70** | Pass | No | Pass |
| Photography refinement 8 | 90 | 89 | 82 | 92 | 88 | **88.40** | Pass | No | Pass |

Dimension scores are out of 100. Daily use requires at least 80 plus successful core native tasks without authored data loss. World class requires at least 92, every dimension at least 85, and no major access or data-reliability defect. These gates were written before the first navigation in [preregistered-protocol.json](../../../../evidence/v08/ordinary-cold-95/preregistered-protocol.json).

The two concrete opportunities are shorter access to save/send while editing long photography requirements, and earlier access to actions inside the bookshop's small-screen data menu.

## Blind boundary and method

Only the three frozen product URLs on port 19544 were operated. Productive UI's skill, README, application source, previous reviews, scores, modification reports, and competitors were not opened. WebCodex setup automatically supplied root AGENTS instructions and working-tree filenames. The operational webcodex-tasks skill was used to establish the independent durable task `1d2125ad4df247209a40ed744edb5f31`.

The rubric preceded browsing. Desktop first-impression scores were frozen before detailed interaction. An empty persistent profile was used for native authoring; application storage was never populated by script.

The original body has 1,402 characters across Traditional Chinese, English, Japanese, French, and Arabic. It preserves paragraphs, accented names, punctuation, a full URL, and the final marker. The reviewer used the entire body in the journeys. The [complete reusable fixture](../../../../evidence/v08/ordinary-cold-95/fixture.json) contains all three original export objects, authoring text, and native-edit markers. The [shared authored inputs](../../../../evidence/v08/ordinary-cold-95/authored-content.json) contain the body, long title, name, and email.

Every product was operated at 1440×960, 390×844, 320×568, and 390×480, at normal and true 2× text. All 24 final cases completed actual primary actions and menu interaction. Bookshop completed save and data export; photography completed save, EML download, and JSON download; Stillwork completed document save and document-menu operation. The final [native-action results](../../../../evidence/v08/ordinary-cold-95/native-action-results.json) and [responsive summary](../../../../evidence/v08/ordinary-cold-95/responsive-summary.json) contain the outcomes.

### True 2× implementation

A constructed CSSStyleSheet is attached through adoptedStyleSheets. Normal computed font size and line height are recorded once for every nonroot Element, including SVG. Every font size and numeric line height is doubled through per-element selectors. No inline DOM styles or attributes are written.

The child-list observer remains active. Replacement nodes are measured after temporarily removing the measuring sheet, then doubled rules are rebuilt. The root stays 16px, root/body zoom stay 1, and native appearance remains unchanged. All 12 final 2× states have zero font-size, numeric-line-height, or appearance mismatches. Per-element rows remain in each `-measurement.json` file; `true2x.js` is preserved with this report.

All final states retain the viewport's document width. Native operation, including completed downloads, provides the task evidence. Document width alone was not the completion criterion.

Harness corrections are explicit in [method-corrections.json](../../../../evidence/v08/ordinary-cold-95/method-corrections.json). Stillwork's mobile list requires a note selection before editing. Bookshop modal entry required named-field interaction after opening. Photography hash navigation needed an explicit reload to establish a new normal/2× document. Final screenshots and measurements use the corrected completed runs. The full process sequence remains in `process-output.jsonl`.

## Stillwork — 89.65

The initial green/cream form is coherent and direct. Its practical labels make creation straightforward. The single-pane mobile editor uses space especially well: back, save, and menu remain in a short bar. Both desktop and phone retain complete long documents.

The native journey created one conversation, one complete reply, and two long documents. A middle insertion in the reply at character 311 of 1,428 and a document insertion at character 823 of 1,436 both passed exact keyboard Undo/Redo. Save and reload retained the complete document. Evidence: [reply edit](../../../../evidence/v08/ordinary-cold-95/stillwork-reply-edit.json), [document edit](../../../../evidence/v08/ordinary-cold-95/stillwork-document-edit.json), and [content validation](../../../../evidence/v08/ordinary-cold-95/native-content-validation.json).

The native workspace export and fresh-profile re-export are deeply equal across every workspace field. This includes conversation ID, reply content and parent relationship, both document IDs, note order, selected note, drafts, and five activity records. The visible Analytics history shows one conversation, one reply, three document saves, and five saved changes. The visible history evidence is the daily activity table; it is not a selectable document revision timeline.

All eight viewport/text cases completed document saving and menu operation. See the [320×568 saved state](../../../../evidence/v08/ordinary-cold-95/stillwork-320x568-2x-saved.jpg) and [390×480 menu](../../../../evidence/v08/ordinary-cold-95/stillwork-390x480-2x-menu.jpg).

The first-impression score remains 84. The design is calm and finished, with much of its character carried by the established palette, serif heading, and spacious rectangle. The initial empty form reserves substantial surrounding canvas. The mature editor is stronger in its use of space. Daily use passes; the frozen first-impression score and total keep the product below the world-class gates.

## Bookshop — 89.70

The bookshop has a clear literary identity. Featured-book scale, categories, search, prices, and reserve actions form an understandable hierarchy. The authored covers are consistent; the reservation vocabulary makes sense without design knowledge.

A custom book was added with the complete long title, multilingual author, new category, NT$680 price, full description, full selection note, and selected cover style. Native middle editing at character 511 of 1,402 passed exact Undo/Redo.

The reviewer reserved two copies of that book and one existing book. YB-0001 preserved the reader, contact, pickup date, full note, ordered items, quantities [2,1], and NT$1,720 total. The visible history and TXT contained the complete content. Evidence: [native edit](../../../../evidence/v08/ordinary-cold-95/bookshop-native-edit.json), [history](../../../../evidence/v08/ordinary-cold-95/bookshop-visible-history.txt), and [reservation TXT](../../../../evidence/v08/ordinary-cold-95/bookshop-reservation.txt).

Native fresh-profile import and re-export are exactly equal across the entire data object: nine books, reservation, item relationships/order, drafts, and ID counters. All eight responsive states completed a native reservation edit/save and actual data-menu export.

### Main weakness: the data menu's first view

At 320×568 true 2×, “書目與資料” opens a 296×544 dialog at (12,12). The heading is about 130px high, and the explanatory paragraph is 192px high. Counts follow. “管理書目” and “匯出全部資料” begin at y=647, below the 568px viewport, with 166px-high buttons. The dialog has 1,287px of scrollable content.

The export works after scrolling. The first view of an action menu nevertheless contains no management action. Explanation and counts occupy the available space before the user reaches the reason they opened the menu. The header already provides the management entry; the menu can put its actions first.

Exact evidence:

- [Initial 320×568 true 2× screenshot](../../../../evidence/v08/ordinary-cold-95/bookshop-320x568-2x-menu-initial.jpg)
- [Initial menu geometry](../../../../evidence/v08/ordinary-cold-95/bookshop-menu-initial-geometry.json)
- [390×844 completed save](../../../../evidence/v08/ordinary-cold-95/bookshop-390x844-1x-saved.jpg)

This reduces daily efficiency and responsive scores while preserving the daily-use pass.

## Photography — 88.40

The photography homepage has the strongest first impression: distinctive local setting, confident editorial composition, large images, restrained color, and a clear route to browse work. Its frozen first-impression score is 90.

The inquiry retains the three selected references in order: `tainan-alley`, `brand-hands`, `portrait-smile`. It also retains service, people count, month, timing, location, purpose, complete notes, name, and contact. A middle insertion at character 394 of 1,402 passes exact native Undo/Redo.

Save, reload, TXT, JSON, and EML download all complete. The EML contains the full note plus a JSON attachment. Fresh-profile native import restores every content field and reference order. The differing fields in re-export and EML-attachment comparison are `updatedAt` and `savedAt`, which refresh along the save/export/restore path. These differences remain explicitly recorded; whole-object equality is false while content-field equality is true. Evidence: [native edit](../../../../evidence/v08/ordinary-cold-95/photography-native-edit.json), [import comparison](../../../../evidence/v08/ordinary-cold-95/native-import-comparison.json), [EML evidence](../../../../evidence/v08/ordinary-cold-95/photography-eml-check.json), and [attachment/content validation](../../../../evidence/v08/ordinary-cold-95/native-content-validation.json).

All eight responsive states completed saving, EML download through the send dialog, and JSON download through the transfer menu. Native controls keep their appearance at true 2×.

### Main weakness: save distance with complete long notes

For the original complete note at 390×480, Save begins at document y=2,761.08 at normal size and y=7,672 at true 2×. The button and two inspected containers use static positioning. Document heights are respectively 4,085 and 9,873px.

The explicit save action is about 5.75 short viewports from the top normally and 15.98 at 2×. Native operation succeeds, but someone editing a middle section must travel substantially to save or prepare the inquiry. Clear field labels help entry; the long travel remains a daily efficiency cost.

Exact evidence:

- [Save geometry and positioning](../../../../evidence/v08/ordinary-cold-95/primary-action-distance.json)
- [Full original 390×480 true 2× inquiry](../../../../evidence/v08/ordinary-cold-95/photography-390x480-2x-full.jpg)
- [Save area after native scroll into view](../../../../evidence/v08/ordinary-cold-95/photography-390x480-2x-save-position.jpg)
- [Normal phone form](../../../../evidence/v08/ordinary-cold-95/photography-390x844-1x-editing.jpg)

The next change should keep save and inquiry preparation near the active editing area, reuse the current action group, and retain the complete text.

## Cold offline result

The fresh-import browser was fully closed: PID 571021, then no owned browser, then new PID 630378. The new browser contained only about:blank. Offline mode was set before the first target navigation.

Stillwork and bookshop opened offline and produced exactly equal original data payloads. Photography opened with all saved content and reference order. All 15 inspected image elements had positive natural dimensions. Its credits page opened offline with photographer names, source titles, licenses, and local font-license links intact.

[Cold-offline-results.json](../../../../evidence/v08/ordinary-cold-95/cold-offline-results.json) contains the process transition, data comparisons, image dimensions, timestamp differences, and complete rendered credits text.

## Freeze

These are independent Phase 1 scores against the preregistered gates. The Phase 1 timestamp and immutable decision values are recorded in `phase1.json`. No previous score or competitor informed the decision.

Phase 2 has not begun. The skill-level questions—replacing nine other skills, autonomous product improvement, and enabling a person without design training to create world-class UI/UX—remain the next authorized phase.
