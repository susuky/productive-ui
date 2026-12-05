# Round-trip and first-stroke observations

## Kanso: fresh context and file import are separate observations

A new browser context started with zero cookies and no imported storage state. The original note loaded visibly with its full title and three paragraphs. A genuine JSON download from that fresh page matched the original note ID, title and complete content, including all three block IDs.

The original whiteboard loaded visibly and exported five active native elements with unchanged IDs, type, x/y, width/height, angle, text, originalText, arrow points and endpoint bindings. Four empty boundElements values normalized from null to []; the ellipse's nonempty arrow binding remained unchanged. The unnormalized equality result is retained in 25-fresh-readback-comparison.json, and the exact differences are recorded in 26-fresh-readback-semantic-comparison.json. No authored relationship was lost.

Settings → 匯入檔案 opened the actually downloaded note JSON as a new note. Its title, paragraph text, block type, paragraph properties, inline styles and order were preserved. The new note and three paragraph blocks received new IDs. Evidence: 27-note-import-comparison.json and 28-note-import-semantic-comparison.json. The report describes this as a content-preserving copy, with regenerated note/block identity.

The same visible Settings import route opened the downloaded .excalidraw file as an attachment inside a document, not as an editable whiteboard (27-board-native-import-result.*). This route's result is the observed interoperability friction. Native drawing mode's Ctrl+O did not open a file chooser in the tested state (34-native-open-keyboard-raw.log). No claim is made about untested routes.

The board menu's JSON download contained kind=canvas and native elements/files/appState. Importing that actual file through Settings opened an editable whiteboard with the original full title. Exporting it again as .excalidraw preserved all five meaningful native object records exactly against the fresh-context export, including IDs and geometry. Evidence: board-kanso-native.json, board-imported-roundtrip.excalidraw, 31-board-json-import-result.*, 32-board-import-comparison.json.

## Kanso: first-stroke failure is reproducible with normal user input

The first rectangle on the original blank board was unexpectedly small. The original raw pointer action and downloads remain in 16b-native-draw-pointer-* and board-before-move.excalidraw.

A separate blank board was created through the visible New type → Whiteboard controls. After the title field blurred, native drawing tools were opened, the visible rectangle tool was clicked, and the selected state was checked. Input began after a 350 ms settle. A real pointer pressed at (550, 400), waited 120 ms, moved to (820, 550) in 15 increments with at least 35 ms between them, then released. The complete captured sequence spans roughly 888 ms. Every recorded event targeted CANVAS, and the canvas client rectangle remained x=217, y=158, width=1223, height=742 throughout.

The visible result was a tiny selected rectangle. The downloaded native element qjiEMtYKeR6yCUxxJJ-Ge has width 8.5 and height 21, despite the 270 × 150 drag. Drawing a second rectangle in the same board with the same speed and displacement produced width 270 and height 150. These facts make the first-stroke observation a product interaction failure, not an unverified automation timing suspicion. The internal cause was not investigated before the sealed verdict.

Evidence: 32-first-stroke-pointer-events.json, 32-first-stroke-slow-native.png, first-stroke-slow.excalidraw, 33-second-stroke-same-speed.png, second-stroke-same-speed.excalidraw, and their exact action files/raw logs.

## Atlas CSV inspection correction

The initial authoredRows filter in 22-csv-export-inspection.json returned an empty array. The actual downloaded file is a UTF-8 CSV with a BOM. The corrected UTF-8 BOM-aware inspection, 36-csv-bom-aware-inspection.json, directly reads the Date Lifted, Weight (kg) and Reps headers and verifies both 2026-12-04 bench rows: 67.5 × 7 and 62.5 × 9. The 35 inspection's speculative date-format explanation is withdrawn. All original files remain available.

The Strength Level CSV has no session title, narrative note or RPE columns. Atlas displayed that scope after download. The numeric export/import preview succeeded; the report's deduction concerns how the export scope is communicated before the action, not lost workout data.
