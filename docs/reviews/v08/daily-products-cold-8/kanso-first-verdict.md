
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
