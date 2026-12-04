# Kanso observed defects — frozen before repair

Build: `/tmp/kanso-v08/dist-iteration10`, served in this reviewer's fresh fixture at `http://127.0.0.1:4386`. Loaded main assets: `/assets/index-B2parZ2d.js` and `/assets/index-ClYs8_He.css`. Frozen 2026-12-04, before the scoring rubric, other reviews, or source implementation notes were read.

## Expanded related evidence exposes raw object text

Viewport: 1440×900. Source note: **潮汐觀測：把訊號放回脈絡**, `?note=v10-attention`. Related suggestion: **閱讀清單**. Normal action path: open source note → top-right **更多操作** → **雙向連結** → under **可能相關**, expand **查看依據** for 閱讀清單.

The visible evidence excerpt for 閱讀清單 contains two literal `[object Object]` strings, after the names of the two referenced notes. It appears in a user-facing explanation of why the notes are related. This is visible in the actual pixels of `kanso-13-related-evidence.png`. The collapsed panel immediately before is retained in `kanso-12-links-panel.png`.

The note also had a real pre-seeded outgoing **引用** relationship to **學習之後，留下可以提問的筆記** (`?note=v10-retrieval`); that source-opening and return flow was successful. The object-text observation is about the 閱讀清單 suggestion evidence, not that manual reference row.

## Expanded drawing properties are clipped at the canvas's left edge

Viewport: 1440×900, app navigation sidebar open. Canvas: **潮汐研究地圖**, `?note=v10-canvas`. Normal action path: open the empty canvas → **插入筆記**, search and insert **潮汐觀測：把訊號放回脈絡** → repeat for **海岸資料的取樣策略** → leave the second inserted card selected → **繪圖** / **展開繪圖工具**.

The tool strip opens above the canvas. The properties panel at the left is partly hidden behind the app's sidebar/container boundary; labels and the left portion of color and style controls are cut off. The screenshot is `kanso-32-drawing-tools.png`, inspected as pixels. The canvas immediately before the drawing tools is retained in `kanso-31-two-canvas-cards.png`.

Ordinary label clicks and pointer dragging successfully moved the second card and drew an arrow between the two note cards afterward (`kanso-33-connected-cards-1440.png`). A Playwright probe aimed at the radio input itself timed out because the radio's SVG label intercepted the pointer; clicking the visible tool label worked. That probe is retained as an automation-targeting issue and is separate from the visible clipping defect.
