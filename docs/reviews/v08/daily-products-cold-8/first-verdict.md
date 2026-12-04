# Daily products cold review 8 — first verdict

## Atlas — frozen before Kanso use and before the rubric

Frozen 2026-12-04, after the operations below. I had not read the design-quality rubric, prior reviews, scores, source patches, or product implementation notes. The only product setup material read was the authorized synthetic fixture script. The task service exposed a packaging-related latest-command output while identifying the existing task; it contained no product diagnosis or score and did not inform this judgment.

**Daily willingness: yes.** The default overview answers the two questions I would open this app for: what am I doing now, and how did I recover? The active workout is unmistakable, the recovery numbers are legible, and continuing the workout takes one obvious action. Recording a set, returning, reloading, and reopening it preserved the actual weight, repetitions, and RPE. This makes the experience credible for repeated use.

**World-class UI/UX across the operated scope: not yet.** The overview and sleep detail have a strong visual identity and good hierarchy. The weaker part is the analysis flow: custom-range controls occupy nearly the whole first phone screen, while the HRV chart uses several colored horizontal segments and percentage labels whose meaning is not explained in the visible chart. At 320 px, the night-HRV heading wraps into two lines next to three action icons. These are concrete comprehension and density costs in a frequent inspection flow, not failures of the tested data operations.

### What felt particularly good

- The pale active-workout panel against the dark green canvas creates a clear primary action without filling the whole interface with cards. Recovery and sleep use distinct but restrained colors. The sidebar and phone bottom navigation are compact enough to support a substantial product.
- At 390×640, the active workout, recovery, sleep, HRV, and resting heart rate fit within the initial view. At 320×568, the active workout plus recovery and sleep remain readable, with the next metrics immediately below.
- The workout page collapses recorded sets and highlights the next editable row. The remaining row at 320×568 keeps weight, repetitions, RPE, completion, and its menu on one line. In a 390×360 focused-input simulation, the field and its row remained visible and the bottom navigation no longer consumed the short editing area.
- A source-night link is written as an action I can understand. The sleep view presents actual sleep time, efficiency, and a clearly labeled stage chart in one desktop view. Returning restored the selected date and custom range, and reload preserved both.
- The overview pencil opens direct editing. The handle's menu offers move earlier/later, width, and hide. Moving sleep before recovery and removing VO₂max persisted after reload.

### What keeps this below the strongest products

1. **The HRV chart is visually more complicated than its explanation.** The headline gives one selected night's value; the chart adds a raw blue trace, a dashed baseline, colored horizontal lines, repeated values such as 66, and percentages. Only the baseline is identified in the visible legend. I would have to infer what the colored summaries mean before using them confidently.
2. **The custom-range mobile view spends the first screen on controls.** At 390×640, the title/action row, date-range bar, selected date, large value, measurement time, period presets, two date inputs, and Apply fill the visible space. The graph starts below the bottom navigation. A compact range state after applying would make repeated comparison faster.
3. **The smallest analysis header loses its composure.** At 320 px, “夜間 HRV” breaks into two lines while coach, device, and overflow icons keep their width. The 390 px version is composed; 320 px visibly feels like a squeeze. The rest of the reviewed narrow workflow is more successful.
4. **Customization has a large metric catalog.** It is workable and compactly packed, but the mobile selection list spans more than one screen. Discovering movement through a drag-shaped handle also requires trying that handle. Once found, the menu is clear.

### Actual operations and results

| Operation | Result |
| --- | --- |
| Fresh synthetic account; ordinary login | Successful. Fixture contains 1,311 synthetic rows and fixes browser date to 2026-12-04T12:00:00Z, Asia/Taipei. |
| Read today's plan and last night's recovery | Active “上肢力量 · A”; 2/12 sets; recovery 74, sleep 7h20m, HRV 67.6 ms, resting HR 53.3 bpm. |
| Continue workout and enter a set | Bench press set 3: 67.5 kg × 7, RPE 8; progress changed to 3/12. |
| Return to Today, reload, reopen workout | Entered values and 3/12 progress preserved. |
| Select previous date | 2026-12-03; headline HRV 71.3 ms. |
| Custom range | 2026-11-20 through 2026-12-03 applied through normal date controls. |
| Open selected source night and return | Sleep for 2026-12-03 opened; return restored the exact selected date/range. Reload preserved them. |
| Adapt overview | VO₂max unchecked, grip metric checked, sleep moved before recovery; saved and reloaded. Removed VO₂max and the new ordering visibly persisted. |
| Viewports | 1440×900, 390×640, 320×568; 390×360 focused input. No horizontal overflow was observed in the operated narrow workout. |

### Evidence and scope

Primary visual evidence, inspected as actual image pixels: `atlas-02-overview-ready-1440.png`, `atlas-04-workout-ready-1440.png`, `atlas-06-overview-390.png`, `atlas-07-workout-390.png`, `atlas-08-workout-320.png`, `atlas-09-short-focused-input.png`, `atlas-11-overview-320-stable.png`, `atlas-12-night-320.png`, `atlas-13-night-1440.png`, `atlas-14-custom-range-open.png`, `atlas-16-source-night-1440.png`, `atlas-17-custom-return-390.png`, `atlas-18-overview-edit-390.png`, `atlas-19-select-metrics-390.png`, `atlas-20-layout-controls-390.png`, `atlas-21-customized-reload-390.png`, and `atlas-22-customized-reload-1440.png`.

Build observed at http://127.0.0.1:3015: main JS `/assets/index-D9n6V3BK.js`, main CSS `/assets/index-BZbRL8tg.css`; the exact additional loaded stylesheet URLs are retained in `atlas-assets.json`. Outcomes are retained in `atlas-outcomes.json`.

The fixture was created for this reviewer only. No real-user records were changed. One isolated browser context was used for this account and resized for the responsive checks. The short focused-input view is a reduced desktop Chromium viewport with an active field, not a native phone keyboard. This affects claims about physical-keyboard behavior, not the visible row fitting in the reduced height.

### Failed probes retained

- The first worker launch used an absolute cwd rejected by the task harness. The relative launch reached fixture creation but failed to resolve Playwright from the Atlas repository. The same new fixture was reused after resolving the installed package from productive-ui; no replacement account was created.
- A wait using exact workout text matched three elements; a more specific heading resolved it. A link locator built from textContent omitted accessible-name spaces; a label-based regex resolved it. Neither was an observed UI failure.
- `atlas-01-overview-1440.png`, `atlas-03-workout-1440.png`, and `atlas-10-overview-320.png` captured route/loading transition states. They are retained but excluded from visual judgments; stable replacement images are named above.
- Playwright's immediate `uncheck()` assertion reported no state change, but the next observation showed VO₂max unchecked. The change was asynchronous and persisted after save/reload. No visual score is inferred from that automation assertion.

## Kanso

Pending independent operation. No Kanso interface, source, report, or rubric has been opened at this freeze.

## Kanso — frozen after actual use, before the rubric

Frozen 2026-12-04. This section is appended to the earlier Atlas freeze without changing that text. The Kanso fixture recipe was the only Kanso setup/implementation material read. No prior review, target score, product source patch, or design-quality rubric had been read.

**Daily willingness: yes.** I would use this for long research notes. Its strongest quality is continuity: chapter search finds a deep section, an edit saves without a separate save chore, opening related material and returning preserves the reading position, and reload keeps both the edit and that position. The same core reading interface remains legible at 390 and 320 px.

**World-class UI/UX across the operated scope: not yet.** The core note experience is unusually coherent for a product with this much navigation. Two visible defects interrupt that level of finish in the research/canvas workflow: the expanded related-evidence excerpt prints raw `[object Object]` text, and the drawing-properties panel is partly clipped behind the canvas's left boundary when the application sidebar is open. Both are recorded before any repair in `kanso-observations-frozen.md`.

### What earns repeated use

- The exploration page has an editorial hierarchy: one readable featured note, then a compact list. Notebook/type filters and organization controls share one row. The phone version keeps the search, creation action, featured note, and list without a stack of explanatory banners.
- The note's body has comfortable type size and line spacing. Desktop uses a controlled reading width; the narrow layout makes the note itself the dominant surface. Title, tags, properties, and formatting collapse reasonably at 320 px.
- **章節** is an explicit top-bar action, not an icon puzzle. Its search found **觀測 35：校正季節偏差** immediately. The phone outline becomes a full-width panel and closes after the chosen section opens.
- I added **覆核紀錄：已將風速與降雨作為季節偏差的對照條件。** beneath section 35. The edit survived reload. The chapter heading's desktop top coordinate was 110.65625 px before opening related material, after returning, after reload, and after following a linked source and returning. The visual screenshots confirm the same reading context.
- Global search found **海岸資料的取樣策略**; the notebook **系統設計** and tag **研究筆記** also produced understandable compact lists. These are useful alternate routes to the same material.
- **插入筆記** is the obvious starting action on an empty canvas. Inserting two notes automatically placed readable source-linked cards next to one another. Moving a card and drawing an arrow worked through the ordinary canvas controls. The two cards and arrow survived source navigation and reload.
- At 320 px, a fitted canvas is an overview with small text. Selecting a card reveals the larger **原筆記** action. Opening it gives the readable source note, and the top back action explicitly returns to **潮汐研究地圖**. That source/return sequence worked on the narrow layout.

### Concrete deductions

1. **Related-evidence text has an implementation leak.** In **潮汐觀測：把訊號放回脈絡** → **更多操作** → **雙向連結** → **可能相關** → **閱讀清單** → **查看依據**, the user-facing excerpt contains two literal `[object Object]` strings. This weakens an otherwise useful explanation of why material is related. Evidence: `kanso-13-related-evidence.png`, 1440×900.
2. **The drawing controls are not fully composed inside the app shell.** On **潮汐研究地圖**, after inserting the two notes, selecting **海岸資料的取樣策略**, and opening **繪圖**, the properties panel's left portion is cut off at the application/canvas boundary. Colors, style controls, and labels lose content. Evidence: `kanso-32-drawing-tools.png`, 1440×900, navigation sidebar open.
3. **The advanced note menu is long.** Finding **雙向連結** requires opening a dense menu that also contains cover, child page, workspace modes, templates, offline, focus, outline, history, labels, move, graph, export, and trash. The main reading flow is clear; this particular research route takes a deliberate scan. This is a discovery cost, not an observed navigation failure.
4. **Mobile fitted canvas text becomes very small.** At 390 and 320 px, both cards fit with the relationship visible, but their paragraphs are not comfortable to read at that scale. The successful source-opening action gives a good way to read the content; detailed board editing still has a higher interaction cost on that viewport.

### Actual operations and outcomes

| Operation | Result |
| --- | --- |
| Fresh isolated workspace | Synthetic fixture started from frozen `/tmp/kanso-v08/dist-iteration10` in this reviewer's private data directory. |
| Read long note | 45 observation sections plus introductory material opened through the home featured-note action. |
| Jump to section 35 | Searchable outline found the uniquely named section and opened it on desktop and phone. |
| Edit deep section | Added the exact review sentence above through normal caret/keyboard input; saved state and reload confirmed it. |
| Find related note | Global search for 海岸 opened 海岸資料的取樣策略. App back and reload restored section 35 at the same desktop y-coordinate. |
| Follow an existing source | The outgoing 引用 relationship opened 學習之後，留下可以提問的筆記. App back restored section 35. |
| Notebook and tag navigation | 系統設計 notebook opened its three-note list; 研究筆記 tag opened six notes. |
| Build a research canvas | Inserted 潮汐觀測：把訊號放回脈絡 and 海岸資料的取樣策略; moved the latter right; drew an arrow between them. |
| Resume saved board | Desktop source→back→reload kept both cards and arrow. At 320 px, source→named return→reload kept the fitted board. |
| Viewports and short editing | 1440×900, 390×640, 320×568, plus a 390×360 active editor. No horizontal document overflow observed. |

### Evidence, exact build, and interpretation

Main loaded assets: `/assets/index-B2parZ2d.js` and `/assets/index-ClYs8_He.css`, listed in `kanso-assets.json`. The fixture was served at `http://127.0.0.1:4386` with its child server inside the single review worker. Product files and real-user data were untouched.

Principal screenshots inspected as pixels: `kanso-01-home-1440.png`, `kanso-02-note-1440.png`, `kanso-03-chapters-1440.png`, `kanso-04-section35-1440.png`, `kanso-06-section35-edit-confirmed.png`, `kanso-08-related-search.png`, `kanso-10-return-section35.png`, `kanso-11-note-menu.png`, `kanso-12-links-panel.png`, `kanso-13-related-evidence.png`, `kanso-16-note-390.png`, `kanso-17-chapters-390.png`, `kanso-18-section35-320.png`, `kanso-19-short-focused-editor.png`, `kanso-20-note-top-390.png`, `kanso-21-note-top-320.png`, `kanso-22-home-320.png`, `kanso-23-home-390.png`, `kanso-24-navigation-390.png`, `kanso-25-notebook-390.png`, `kanso-26-tags-nav-390.png`, `kanso-27-tag-results-390.png`, `kanso-28-canvas-empty-1440.png`, `kanso-29-insert-note-dialog.png`, `kanso-31-two-canvas-cards.png`, `kanso-32-drawing-tools.png`, `kanso-33-connected-cards-1440.png`, `kanso-34-canvas-reloaded-1440.png`, `kanso-36-canvas-390-fit.png`, `kanso-37-canvas-320-fit.png`, `kanso-38-canvas-source-control-320.png`, `kanso-39-source-note-320.png`, and `kanso-41-canvas-resumed-320.png`.

`kanso-outcomes.json` records the retained action results. The 45-section document is synthetic and deliberately repetitive; I judge the navigation, editing, reading geometry, and continuity here, not its research quality. Source-following used internal note references and canvas source-note links. The short editor is a reduced desktop Chromium viewport with active editing, not a native mobile keyboard. The same fresh Kanso browser context was resized; it was separate from the Atlas context.

### Failed probes retained

- A chapter-search probe requested a textbox role, while the actual control is a search input. Using its visible label worked.
- A generic label query for the command search matched both its dialog and combobox. Targeting the combobox worked.
- Some exact link/button locators used raw textContent without accessible-name spacing and timed out. Prefix title matches selected the same visible controls successfully.
- The first deep-edit pointer probe used an empty element-end range and left focus on the page body; no edit occurred. `kanso-05-section35-edited.png` is that failed probe, despite its early filename. The successful text-node caret placement and real keyboard edit are shown in `kanso-06-section35-edit-confirmed.png`.
- A canvas tool probe aimed at the radio input was blocked by its own visible SVG label. Clicking the visible label worked and completed the move/arrow operation. This is not counted as a human interaction failure.

No automated pass/fail result has been used as a visual score. The rubric will be read only after this appended freeze.
