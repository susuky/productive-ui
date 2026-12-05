# Daily cold 22 — builder follow-up and frozen handoff

Atlas iteration 23 and Kanso iteration 22 address the concrete failures and workspace costs observed in the sealed daily review. Both candidates are built from the exact reviewed release sources. The original Atlas 84 / Kanso 86 verdict and raw evidence remain sealed. This follow-up assigns no score.

## Delivery

| Product | Frozen candidate | Narrow patch | Source |
|---|---|---|---|
| Training Atlas 23 | `/tmp/atlas-v08/dist-iteration23-release` | [atlas23.patch](atlas23.patch) | `/tmp/atlas-v08/daily-cold-22-isolated-source` |
| Kanso 22 | `/tmp/kanso-v08/dist-iteration22-isolated-release` | [kanso22.patch](kanso22.patch) | `/tmp/kanso-v08/daily-cold-22-isolated-source` |

The source freeze contains five Atlas files and eight Kanso files. [Before/after inventory](../../../../evidence/v08/daily-cold-22-followup/source-freeze.json) records each complete file and its narrow diff. Both patches passed `git apply --check` against the retained source-before tree. For Kanso's concurrent App.tsx work, [the App-only patch](kanso22-app-only.patch) and [the remaining patch](kanso22-without-app.patch) allow a contextual merge.

The parent coordinator owns integration and normal-service deployment. This worker changed its isolated sources and owned documentation/evidence only.

## Owners and changes

| Observed cost or failure | Actual owner and change | Evidence |
|---|---|---|
| Atlas lesson fields blocked by a sticky heading on a short screen | PlanEditor.css makes the section heading static. At short heights the form and footer share one scroll surface. Number fields use text-relative minimum widths and wrap into readable columns. | Original failure and current real input in Atlas steps 08–12. |
| Atlas uneven overview occupancy | OverviewBlocks groups the default energy/timeline and HRV/strength pairs into independent columns. Custom configurations use the existing direct-child layout. | Matched home captures; real nested-card drag, resize, custom-order persistence and reset in step 23. |
| Atlas session controls require interpretation | The existing modal is named “Workout notes and settings,” matching the purpose of its existing entry. Set editing and explicit session saving retain their existing transaction behavior. | Full original title/body re-entry and fresh-login readback, steps 14–20. |
| Atlas CSV format becomes clear after download | The existing button now says “Download Strength Level CSV” before the action. | Actual download and unchanged 64-row schema; native preview, steps 18–21. |
| Kanso first rectangle distorts | CanvasEditor camera restoration waited for a nonempty scene. The first authored object then triggered restored-content fitting during its pointer gesture. A scene initially empty now completes camera initialization immediately. | The same 270 × 150 drag produced 8.5 × 21 before, 270 × 150 after. Final fresh-context direct-first paths in step 21. |
| Kanso closing tools changes the meaning of a drag | Closing the palette now retains the native active tool. | Hand stays checked, canvas cursor is grab, and real pan leaves all native object fields unchanged; step 27. |
| Kanso native drawing return is unclear | The existing import route adapts .excalidraw to the existing native canvas JSON contract, preserving elements/files/appState. The board file entry uses a download icon and the native JSON choice says “Kanso JSON.” | Actual original download imported as editable canvas, re-exported and compared; step 07. |
| Kanso quick capture and nearby menus are hard to identify | The same quick-capture cell now says “速記”; the board file entry has a distinct icon and purpose. The caption stays horizontal. | Final five-size home captures, step 20. |
| Kanso large title reduces the canvas area | Canvas-only desktop heading typography and spacing are compact; the complete title still wraps. | Matched native canvas geometry at all five sizes, steps 03 and 23. |
| Kanso featured note adds daily retrieval cost | Its existing metadata and graph action share the top area. The separate footer row and duplicated secondary labels are removed; spacing and title scale are reduced. | Matched five-size home captures; final feature height is 123.72 px at 1440 × 900 for the retained featured item. |

The broader sidebar vocabulary and explicit set/session transaction model remain the existing product model. This change set addresses their observed ambiguity through names and hierarchy. The fresh independent review can judge the resulting daily flow.

## Atlas: actual input and preservation

### The blocked form is operable

Before the change, the 390 × 420 lesson editor had a 64 px internal scrolling viewport and a 208 px sticky section heading. The true click hit the heading rather than the intended weight input. The original failed action, pointer hit, scroll positions, and screenshot remain in the evidence.

After the change, the active form scroll surface is 325 × 289 px. The section heading scrolls away; the number input is 196 px wide in the enlarged compact layout. Real click, select-all, keyboard entry and blur entered 67.5 and 6, and the visible Save new version action completed. The authored bench and row prescriptions remained 3 × 67.5 × 6 and 3 × 45 × 10.

The same entry was exercised at 1440 × 900, 1024 × 768, 390 × 640, 320 × 568 and 390 × 420, at ordinary and exact doubled text. The current-node records include HTML root and every HTMLElement. Each computed font size and numeric line height is precisely doubled; nonnumeric normal remains normal. The final lesson matrix has zero numerical or replacement failures. The real exercise picker also searched, selected, added and removed a third exercise before saving the original two-exercise lesson.

[Before geometry](../../../../evidence/v08/daily-cold-22-followup/atlas/08-before-short-owner-geometry.json) · [After geometry](../../../../evidence/v08/daily-cold-22-followup/atlas/10-after-short-owner-geometry.json) · [Five-size real-input matrix](../../../../evidence/v08/daily-cold-22-followup/atlas/11-lesson-geometry-inputs.json)

### Existing work survives

At short height and doubled text, the original bilingual session title and all three meaningful paragraphs were re-entered through the actual controls, including the final English paragraph. After saving, a new browser context signed in through the visible account/password form. It read back the full title and notes exactly, duration 58, and these values:

| Set | kg | Reps | RPE |
|---|---:|---:|---:|
| 3 | 67.5 | 7 | 8.5 |
| 4 | 62.5 | 9 | 7.5 |

The fourth set was edited offline from 9 to 8, then restored to 9 and saved while still offline. Reconnection reached the visible synced state. The fresh context also read Sunday as the saved week start.

The actual Strength Level CSV contains 64 rows and is row-for-row equal to the original real download. The existing importer accepted that new download and displayed 64 valid rows across 21 days and two exercises, with no unknown exercise mapping. A second real download succeeded at 390 × 420 with exact doubled text. The format still exports its existing Strength Level columns; the action now names that format before download.

[Fresh visible-login readback](../../../../evidence/v08/daily-cold-22-followup/atlas/20-fresh-readback.json) · [CSV comparison](../../../../evidence/v08/daily-cold-22-followup/atlas/18-csv-comparison.json)

### Overview editing remains functional

The added paired wrapper received a specific structural check. A real HTML drag moved the energy card out of its nested column onto HRV trend. The paired structure dissolved and all 14 blocks remained. Keyboard input changed energy width to one third; moving the workout card later activated the existing flow layout. Done followed by reload preserved the custom order and width. Edit → Reset layout → Done → reload restored the original 14 blocks, widths and paired composition.

[Reorder, resize, persistence and reset](../../../../evidence/v08/daily-cold-22-followup/atlas/23-overview-reorder-resize-reset.json)

## Kanso: first stroke, files and native scene

### The first content action works

The reproduced baseline gesture moved from (550,400) to (820,550), with a 120 ms initial hold and 15 paced increments. The actual native rectangle measured 8.5 × 21 despite the 270 × 150 pointer displacement.

The repaired candidate produced 270 × 150 under both paced and ordinary input. The final decisive path used a genuinely fresh browser context, created a new untitled blank board, selected Rectangle, and drew its first content before any export, import, title edit or selection of an existing object. Only then was the native file downloaded. Both final native files contain the intended 270 × 150 rectangle. Full event sequences retain CANVAS targets and timing.

[Final direct-first native file, paced](../../../../evidence/v08/daily-cold-22-followup/kanso/21-final-fresh-direct-first-paced.excalidraw) · [Ordinary input](../../../../evidence/v08/daily-cold-22-followup/kanso/21-final-fresh-direct-first-ordinary.excalidraw)

### Real downloads return as editable content

The original board-native-final.excalidraw download was selected through the visible Settings file chooser. It opened as a native editable canvas. The new .excalidraw, PNG and Kanso JSON downloads were captured; the PNG was visually inspected.

The five original object IDs, types, x/y, width/height, angles, text, originalText, points, arrow endpoint binding, groups, styles and related meaningful fields survived. Four unbound boundElements values normalized from null to empty arrays. The ellipse-arrow binding stayed intact. The original long-titled board, reopened in a fresh context and genuinely exported, has the same result.

The original note's fresh native download retains its ID, full bilingual title, complete three-paragraph content and original paragraph IDs. Importing the original note JSON through the visible importer preserves paragraph text, properties, inline formatting and order; the copied note and paragraphs receive new IDs.

[Drawing import comparison](../../../../evidence/v08/daily-cold-22-followup/kanso/07-imported-native-comparison.json) · [Fresh original board comparison](../../../../evidence/v08/daily-cold-22-followup/kanso/23-fresh-original-native-comparison.json) · [Note import comparison](../../../../evidence/v08/daily-cold-22-followup/kanso/22-note-import-comparison.json)

### Move, Undo and hidden-palette Hand mode

A real drag moved the imported ellipse by (-40,+30). Its dimensions remained 210 × 150 and the connected arrow followed. Native Undo restored ellipse position and every ID, text and binding. The raw exact-equality assertion failed on two arrow numeric fields: width and the corresponding points coordinate changed from 53.063523821099636 to 53.06352382109958, a difference of -5.684341886080802e-14 px. That failed assertion and both actual downloads remain; the correction enumerates the two fields.

Selecting Hand, closing the palette and dragging from the rectangle's border panned the camera. The native Hand input stayed checked, the canvas cursor was grab, and reopening the palette displayed Hand selected. All meaningful native fields remained exactly equal to the post-Undo scene. A fresh context re-exported the same five objects exactly.

[Undo raw precision record](../../../../evidence/v08/daily-cold-22-followup/kanso/26-undo-precision-correction.json) · [Hand collapse and pan](../../../../evidence/v08/daily-cold-22-followup/kanso/27-hand-collapse-pan-comparison.json) · [Fresh readback](../../../../evidence/v08/daily-cold-22-followup/kanso/27-fresh-move-undo-comparison.json)

### Canvas area and complete text

| Viewport | Before normal height | After normal height | Before 2× height | After 2× height |
|---|---:|---:|---:|---:|
| 1440 × 900 | 702 | 770 | 531.91 | 681.91 |
| 1024 × 768 | 570 | 612 | 319.91 | 497.91 |
| 390 × 640 | 478 | 478 | 474.91 | 474.91 |
| 320 × 568 | 406 | 406 | 406 | 406 |
| 390 × 420 | 264 | 264 | 264 | 264 |

Desktop gains preserve the complete authored title. The effective compact canvas geometry is retained. Every final matrix state has zero exact-doubling failures or unmatched replacement nodes.

At 390 × 420, native keyboard zoom and Space+drag exposed both complete canvas text objects independently: “觀察 06:40 / Harbor reading · 25 minutes” and “週日回看 / Compare five sessions.” The final current-node audit covers 613 HTMLElements, including HTML root, with zero enlargement failures. The true native download before and after these camera operations has all meaningful object fields exactly equal.

[Upper complete text](../../../../evidence/v08/daily-cold-22-followup/kanso/29-short-2x-full-upper-text.png) · [Lower complete text](../../../../evidence/v08/daily-cold-22-followup/kanso/29-short-2x-full-lower-text.png) · [Native comparison](../../../../evidence/v08/daily-cold-22-followup/kanso/29-short-pan-comparison.json)

## Build, source provenance and methods

The builder exposure began at 2026-12-05T14:02:26.403105Z, after the original verdict was sealed. The current Productive UI skill and relevant art direction, typography, refinement, engineering, layout, interaction, measurement and accessibility references were read and snapshotted. [Exposure log](exposure-log.json)

Source-copy provenance names the frozen daily-cold-21-isolated-source trees for both products. The source-before inventory was recorded at 14:17:29.769695Z; final source froze at 14:54:31.806918Z. The final bytes were compared directly with their snapshots after browser closure and were unchanged.

Kanso's baseline and candidate App.tsx both include setSettings(false) in successful importFiles and exportWorkspace. Neither contains a workspace-restored listener. The three App hunks are the native adapter import, the import-loop adaptation and the quick-capture caption. The parent must preserve its current concurrent expense, backup and listener edits when integrating these hunks.

Atlas Vite build passed. Kanso's final build includes tsc --noEmit and Vite and passed. Atlas's whole-root typecheck encountered references to omitted backend/test trees in the isolated copy; the scoped web plus domain typecheck passed. All raw build/typecheck attempts remain. The repository structure/link check passed its maintained-link gate and reported archived broken links outside this worker's owned changes.

The interface helpers are retained alongside actual operation evidence. Kanso's final home helper observed 110 text nodes and 31 controls with no findings; its short canvas helper observed one DOM text node and five controls. The saved Atlas helper had an empty selected scope and supplies no audit coverage; the actual lesson input, current-node font matrix, pointer hit and scroll geometry are its verification evidence.

[Method corrections](method-corrections.md) preserves the initial fixture-secret mismatch, exact failed test assumptions, the intermediate quick-capture wrapping fix, and the desktop-only zoom-control assumption. The original files are never overwritten by their corrections.

## Closure

The owned Chrome, Atlas fixture and Kanso fixture all exited 0. The fixture-group process exited 0 and all 457 bytes were drained. Only ports 6451–6454 and the private fictional data directory were used. Credentials, databases, browser state and private logs are excluded from the public manifest.

[Cleanup receipt](cleanup.json) · [Public manifest](../../../../evidence/v08/daily-cold-22-followup/public-manifest.json)
