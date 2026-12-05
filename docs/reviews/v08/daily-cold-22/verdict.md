# Independent daily-use verdict — Training Atlas 22 and Kanso 21

**First verdict sealed on 2026-12-05.** This judgment was written from the frozen products and my own fictional work. The rubric and first-impression method were recorded before opening either product. Previous reviews, previous scores, repair narratives and frontend source remained unread through this verdict.

## Decision

| Product | Score | Would I adopt it daily? | World-class UI/UX? |
|---|---:|---|---|
| Training Atlas 22 | **84/100** | **Yes, with a concrete condition:** daily workout logging is attractive, understandable and reliable. Editing a program lesson on a short screen with doubled text needs a usable layout before I could depend on that state. | **No.** It misses the 90-point threshold and has a reproduced enlarged-text program-editor blocker. |
| Kanso 21 | **86/100** | **Yes for daily writing; conditional for frequent whiteboard creation.** Writing, saving, retrieval and native JSON round trips work well. The first rectangle on a new board requires rework, and returning a drawing file to an editable board requires knowing which export format to choose. | **No.** It is a capable, polished daily workspace, with a reproducible first-stroke defect and avoidable format/discovery friction. |

The two products already have convincing visual identities. Their remaining distance from the user's goal is concentrated in moments where an ordinary person expects the interface to preserve their intention: fitting a form into the available height, turning a drag into the intended shape, and reopening a downloaded artifact in its original working form.

The preregistered world-class rule is at least 90/100 plus no critical core-work, persistence or primary compact/enlarged-text blocker. Daily adoption is evaluated separately. [Rubric](rubric.md)

## Score ledger

| Category | Maximum | Atlas | Kanso |
|---|---:|---:|---:|
| First impression and visual craft | 20 | 18 | 18 |
| Information architecture and intuitive discovery | 15 | 13 | 12 |
| Core daily work and interaction quality | 25 | 23 | 21 |
| Persistence, ownership and recovery | 20 | 18 | 18 |
| Responsive and accessible usability | 15 | 8 | 13 |
| Economy of attention and workspace | 5 | 4 | 4 |
| **Total** | **100** | **84** | **86** |

### What earned and lost points

**Atlas:** The visual score reflects a coherent dark-green/olive instrument, strong numerical hierarchy and an immediately obvious active-workout action. The navigation and core-work scores reflect successful plan creation, set recording and editing, while the several layers of session settings, per-set recording and final saving add some procedural weight. Persistence earns strong credit for exact fresh-login readback and an explicit offline-to-synced transition. The two ownership points concern the generic CSV action revealing its narrower format scope after download. The accessibility deduction is substantial because a real program-editing form becomes physically inoperable at 390 × 420 with exact doubled text. The overview's uneven column occupancy costs one workspace point.

**Kanso:** The visual score reflects restrained cream/green color, editorial typography and a comfortable document surface. Discovery loses points for several nearby ellipsis/menu contexts, the less self-evident quick-capture icon and the work needed to identify the appropriate drawing return format. The first-stroke defect costs four core-interaction points. Persistence earns strong credit for full note readback, real native downloads, recovery through Undo and an editable canvas JSON round trip with exact object fields. Two ownership points reflect the asymmetric tested .excalidraw import route. The enlarged 1024-wide title consumes a large portion of the canvas screen, costing two responsive points despite working controls. The roughly 210 px featured-note area on the home screen costs one daily-workspace point.

## Normal first impression

### Atlas: immediately desirable and purposeful

The light olive workout card on the near-black green background draws the eye in the right order: today's active work, concise exercise information, then “繼續訓練.” Recovery, sleep, HRV and heart-rate numbers are distinct without competing with that action. I could identify the product's purpose, my current workout and my next step in the first scan. The view felt authored for recurring training work.

The main composition has an uneven gap under steps/calories while the neighboring chart continues. That is the clearest normal-size opportunity to improve density and rhythm. The many sidebar destinations are recognizable, but the overview would benefit from an even stronger relationship between the immediate session and the historical material. [Original first-impression record](first-impressions.md), [first screen](../../../../evidence/v08/daily-cold-22/atlas/02-first-normal-1440.png)

### Kanso: calm and inviting, with an attention cost on return visits

The cream-green featured note and serif headline give saved ideas visual value. The labeled green “新增筆記” action and broad search affordance make creating and retrieving notes easy to recognize. The compact note list has useful excerpts, notebooks and dates. This is a pleasant place to write.

The featured panel occupies about 210 vertical pixels. Its usefulness on a returning day depends on whether that featured item is relevant; the list below is where routine retrieval becomes efficient. Subtle gray details and clipped excerpts reward scanning but produce a quieter first impression than Atlas. The adjacent quick-capture icon is less immediately understandable than the labeled new-note button. [Original first-impression record](first-impressions.md), [first screen](../../../../evidence/v08/daily-cold-22/kanso/01-first-normal-1440.png)

## Atlas: daily work succeeded, one compact form fails

### Authored work and exact persistence

I entered a new bilingual session title, three meaningful paragraphs, and a 58-minute duration through visible controls. The title begins “週五上肢力量與呼吸節奏校準” and ends “steady tempo after a long workday.” The notes describe the load, lowering tempo, breathing, rest and the next session's comparison. Input focus, visible values and blur were checked.

I recorded bench set 3 at **67.5 kg × 6, RPE 8.5**, expanded the recorded sets, and edited repetitions to **7**. With the browser offline I recorded set 4 at **62.5 kg × 9, RPE 7.5**. Atlas showed “離線 · 已存本機 (1).” After reconnecting, it reached “紀錄已同步,” and I used the visible save action.

I also created “港灣三週力量循環｜Harbor block · consistent setup and recoverable effort,” a three-week program beginning 2026-12-07, with one authored lesson and two exercises: bench press, three sets at 67.5 × 6, and seated row, three sets at 45 × 10. I changed the displayed week's first day to Sunday and saved it.

A new browser context, without imported storage, returned to the visible account/password form. After signing in, the full session title and all three note paragraphs matched exactly, duration was 58, both edited/recorded sets and RPE values matched, the program was present, and the Sunday preference read back as 0. [Fresh readback](../../../../evidence/v08/daily-cold-22/atlas/27-fresh-readback.json), [notes readback](../../../../evidence/v08/daily-cold-22/atlas/28-fresh-notes-readback.png), [program readback](../../../../evidence/v08/daily-cold-22/atlas/29-fresh-plan-readback.png)

### The actual blocker: sticky heading exceeds the form viewport

At **390 × 420, exact 2× font sizes and numeric line heights**, the lesson editor's scrolling form viewport is **325 × 64 px**, starting at y=118. The sticky exercise-section heading is **246 × 208 px**, also starting at y=118. It covers the usable scrolling area.

A click on the intended weight field was intercepted by the heading. Real mouse-wheel input changed scrollTop to 1322, 1682 and 1382, but the 208 px heading continued to cover the 64 px working area. The user could not expose a usable weight input in that state. Restoring ordinary text size allowed the same data to be entered and saved at the same small viewport.

This is a high-priority accessibility defect. Its cause is visible geometry: fixed/sticky interface material consumes more height than the available form. The successful zero-overflow document measurement does not alter the failed operation. [Pointer reproduction](../../../../evidence/v08/daily-cold-22/atlas/18-plan-2x-pointer-reproduction.json), [failed state](../../../../evidence/v08/daily-cold-22/atlas/18-plan-2x-pointer-reproduced.png), [original raw failure](../../../../evidence/v08/daily-cold-22/atlas/17-plan-2x-original-raw.log)

The ordinary workout flow performed better. At 320 × 568 with doubled text I reached the set fields, re-entered 67.5 and reached Save. At 390 × 420 I focused the long workout note, moved to its end and read the final text through the textarea's scrolling behavior. [Set entry](../../../../evidence/v08/daily-cold-22/atlas/30-training-2x-field-visible.png), [Save](../../../../evidence/v08/daily-cold-22/atlas/31-training-2x-save-reachable.png), [note end](../../../../evidence/v08/daily-cold-22/atlas/33-training-notes-end-2x.png)

### Real CSV download and native import preview

The visible download produced `training-atlas-strength-level.csv`, with **64 rows**. BOM-aware parsing verifies the authored 2026-12-04 bench rows **67.5 × 7** and **62.5 × 9**. The file's Strength Level schema has no session-title, narrative-note or RPE columns. The UI disclosed the field differences after downloading; a more specific action label or format choice at the existing entry would set the expectation earlier.

I fed that actual downloaded file into the visible training CSV importer. Its native preview reported 64 valid rows across 21 days and two exercises, with 64 new rows, zero preserved rows and no unknown exercises. I stopped at that requested preview. [Downloaded CSV](../../../../evidence/v08/daily-cold-22/atlas/training-native-export.csv), [corrected inspection](../../../../evidence/v08/daily-cold-22/atlas/36-csv-bom-aware-inspection.json), [native preview](../../../../evidence/v08/daily-cold-22/atlas/23-native-import-preview.png)

## Kanso: strong writing and native preservation, uneven first drawing

### A real note, edited and recovered

I wrote “港邊晨讀與專注實驗：把零散觀察整理成能再做一次的問題｜Harbor notebook — an ordinary week” and three paragraphs about a 06:40 harbor reading experiment, a 25-minute session, distractions and the next comparison. The body was entered as native rich-text paragraphs. At doubled text on 320 × 568, I appended a Chinese sentence to the last paragraph and used real Ctrl+Z to remove it; the original three paragraphs remained.

A genuinely new browser context visibly reopened the original title and complete note. Downloading JSON from that page matched the original note ID, complete content and all three native paragraph IDs exactly. Importing the actual original JSON through Settings → 匯入檔案 opened a new note with exact title, paragraph text, paragraph properties, inline styles and order. The copied note and paragraphs received new IDs. [Original note JSON](../../../../evidence/v08/daily-cold-22/kanso/note-native-original.json), [fresh readback](../../../../evidence/v08/daily-cold-22/kanso/24-fresh-note-visible.png), [import comparison](../../../../evidence/v08/daily-cold-22/kanso/28-note-import-semantic-comparison.json)

### Native canvas creation, movement, files and round trip

I created a true native board titled “港邊閱讀實驗地圖：觀察、回想與比較｜Harbor lab · observe, recall, compare, repeat.” Through native drawing tools and pointer/keyboard actions I made two text objects, a rectangle, an ellipse and an arrow. The text reads “觀察 06:40 / Harbor reading · 25 minutes” and “週日回看 / Compare five sessions.”

Dragging the ellipse moved its native x/y from **554.5/93 to 514.5/123**, preserving its ID and **210 × 150** dimensions. Its connected arrow endpoint updated. The final rectangle is **270 × 150**. Actual `.excalidraw` and PNG downloads contained the completed board, and the PNG was visually inspected. [Move comparison](../../../../evidence/v08/daily-cold-22/kanso/18-native-move-comparison.json), [native file](../../../../evidence/v08/daily-cold-22/kanso/board-native-final.excalidraw), [PNG](../../../../evidence/v08/daily-cold-22/kanso/board-native-final.png)

The new browser context read back all five native objects. IDs, type, position, dimensions, angle, text/originalText, arrow points and endpoint binding matched. Four empty `boundElements` fields normalized from null to empty arrays; the real ellipse-arrow relationship remained unchanged. Both the raw comparison and that exact normalization are retained.

The board menu's JSON download contains Kanso's native `kind=canvas` with elements, files and appState. Importing that real file through the visible file importer opened an editable board with its original title. Re-exporting its canvas produced an exact match for the five meaningful native records, including identity and geometry. [Fresh comparison](../../../../evidence/v08/daily-cold-22/kanso/26-fresh-readback-semantic-comparison.json), [native JSON](../../../../evidence/v08/daily-cold-22/kanso/board-kanso-native.json), [editable imported board](../../../../evidence/v08/daily-cold-22/kanso/32-imported-native-board-visible.png), [round-trip comparison](../../../../evidence/v08/daily-cold-22/kanso/32-board-import-comparison.json)

### The first rectangle is unreliable

The original blank board's first rectangle was unexpectedly small. I retained that attempt and reproduced the operation on a separately created blank board after the title and native tool had settled.

The controlled sequence pressed at (550, 400), waited 120 ms, moved to (820, 550) in 15 paced increments, and released roughly 888 ms after pointer-down. All events targeted CANVAS, whose rectangle remained unchanged. The **270 × 150 pointer displacement produced an 8.5 × 21 native rectangle**. A second rectangle on the same board, using the same speed and displacement, produced **270 × 150** correctly.

The visible result and actual native files agree. This is a reproduced product interaction defect. It makes the user's very first drawing action feel untrustworthy and adds delete/redraw work. The internal implementation cause was not examined before this verdict. [Full pointer sequence](../../../../evidence/v08/daily-cold-22/kanso/32-first-stroke-pointer-events.json), [first result](../../../../evidence/v08/daily-cold-22/kanso/32-first-stroke-slow-native.png), [first native file](../../../../evidence/v08/daily-cold-22/kanso/first-stroke-slow.excalidraw), [second native file](../../../../evidence/v08/daily-cold-22/kanso/second-stroke-same-speed.excalidraw)

### Return-format friction

Importing the downloaded `.excalidraw` through Settings created a document containing that file as an attachment. The successful editable return path used the board's JSON export. The tested native Ctrl+O command did not open a file chooser. The interface should make the editable return format identifiable at the existing export/import controls. A user should not have to discover the distinction by importing the wrong format first. [Attachment result](../../../../evidence/v08/daily-cold-22/kanso/27-board-native-import-result.png), [JSON result](../../../../evidence/v08/daily-cold-22/kanso/31-board-json-import-result.png)

## Compact layouts, exact doubled text and actual canvas area

All five required sizes were captured at normal text size. Atlas's training screen, Kanso's authored note and Kanso's native board were also measured with every current HTMLElement's computed font size and numeric line height doubled, including HTML. Nonnumeric `normal` remained `normal`. Replaced editor/native-toolbar nodes were remeasured; corrected final matrices contain no unmatched node or numerical failure.

Atlas's HTML root was **16 → 32 px**, line height **25.6 → 51.2 px**. Kanso's root was **16 → 32 px**, line height **normal → normal**. Atlas's training matrix contains 1,058 elements per viewport. Kanso's corrected note matrix contains 650 desktop or 659 compact elements. The 1024-wide native board changed its toolbar DOM after the canvas height changed; the current 740 elements were rebaselined and all passed. [Measurement corrections](method-corrections.md)

Kanso's actual canvas dimensions show where the work area goes:

| Viewport | Normal canvas | Doubled-text canvas | Observation |
|---|---:|---:|---|
| 1440 × 900 | 1223 × 702 | 1223 × 531.91 | Long enlarged title consumes additional height. |
| 1024 × 768 | 807 × 570 | 807 × 319.91 | Title pushes canvas start to y=448.09; the largest work-area penalty. |
| 390 × 640 | 390 × 478 | 390 × 474.91 | Compact header preserves nearly all canvas area. |
| 320 × 568 | 320 × 406 | 320 × 406 | Canvas remains available; drawing tools can scroll horizontally. |
| 390 × 420 | 390 × 264 | 390 × 264 | 44 px Fit/drawing controls remain reachable. |

I opened drawing controls at 390 × 420 with doubled text, selected the native hand tool and used Fit. With native zoom increased, documented Space+drag panning exposed both complete text objects at readable size. Canvas text is rendered by the native scene; its viewing size follows native zoom. The corrected small-screen screenshots show both labels independently, and the final current-node measurement has zero failures. [Canvas geometry](../../../../evidence/v08/daily-cold-22/kanso/20-canvas-geometry-matrix.json), [1024 correction](../../../../evidence/v08/daily-cold-22/kanso/22-canvas-1024-rebaseline.json), [upper text](../../../../evidence/v08/daily-cold-22/kanso/36-mobile-2x-space-pan-upper-text.png), [lower text](../../../../evidence/v08/daily-cold-22/kanso/36-mobile-2x-space-pan-lower-text.png)

One mobile pan attempt initially moved the selected rectangle after collapsing drawing tools reset the hand selection. Two real Undo operations restored every meaningful native field exactly, verified by another genuine export. The original attempt, correction and comparison remain available. This is recorded as mode friction and a corrected interaction interpretation, with no invented data-loss claim. [Undo comparison](../../../../evidence/v08/daily-cold-22/kanso/36-mobile-pan-correction-comparison.json)

## Highest-value next work

1. **Atlas: make the lesson editor's content area operable at short heights and enlarged text.** Let the form's hierarchy adapt to the actual remaining height. The acceptance condition is entering and saving both exercises at 390 × 420 with all computed numeric text dimensions exactly doubled.
2. **Kanso: preserve pointer intent from the first shape.** A new empty board must create the intended rectangle with both ordinary and paced dragging. Test the first object independently of subsequent objects, retaining native geometry in the acceptance record.
3. **Kanso: make the editable return path obvious within existing menus.** Identify the native workspace format and route drawing imports to editable boards where supported. Keep this information at the format choice; an extra full-width explanatory row would consume the work area without fixing discovery.
4. **Both: spend vertical space on current work.** Rebalance Atlas's overview gap, make Kanso's enlarged desktop board title less dominant, and preserve the effective compact canvas header behavior.

These acceptance conditions connect visual refinement to a person's actual intention. They are concrete work a design-engineer skill should surface autonomously when its goal is a world-class product for someone without design training.

## Provenance and evidence handling

Training Atlas used `/tmp/atlas-v08/dist-iteration22-release` on private fixture port 6351. Kanso used `/tmp/kanso-v08/dist-iteration21-isolated-release` on private fixture/preview ports 6352/6353. Chrome was an owned headless instance on 6354. Fictional databases, credentials and browser state were isolated under the review's private directory. The normal user's databases and shared services were untouched by this review.

All original content, downloads, screenshots, accessible snapshots, current-node measurements, action scripts, raw failed attempts and explicit corrections are retained. The public manifest excludes the entire private subtree. No frontend source, previous review or repair narrative informed this sealed judgment. The machine-readable point ledger and provenance sit beside this report; process closure and complete output draining are recorded separately in cleanup.json.
