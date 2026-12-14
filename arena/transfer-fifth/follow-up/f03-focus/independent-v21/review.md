# SVG-Edit v21 獨立驗收

**FAIL，唯一阻擋項目為 N3。** 貼上合法尺寸 `0.85cm` 後，畫面上的 ▼ 錯誤停用。滑鼠與鍵盤各操作一次，相差 1 px。差異會存入 SVG，並在另一個 Chromium 重開後保留。

受測入口為 `../reviewed-v21/site/index.html`，固定時間 2026-12-14T02:42:37.710447Z。初判已先保存於 [preliminary.md](preliminary.md)。當時以合法草稿成功提交、可一步復原作為通過依據，漏算向下步進的 1 px。重新核對每筆 SVG 的 96 dpi 期望值時發現此差異。首次操作與整體重播皆有同一結果，另以原產品、全新瀏覽器及獨立檔案確認。

## N3 的重現與裁決

1. 在 1440 × 900 開啟 [Kiosk.svg](Kiosk.svg)，點選左上青綠色矩形 `jade`，高度為 49。
2. 從另一頁以 Ctrl+C 複製 `0.85cm`，在高度欄按 Ctrl+A、Ctrl+V。保留焦點，直接點該欄位的 ▼。儲存後按工具列 Undo、Redo。
3. 在另一全新 Chromium 的同一檔案重做前兩步，最後改按鍵盤 ArrowDown。兩組均先記錄畫布和欄位，再下載原生 SVG。
4. 用獨立 XML 解析及 Rsvg/Cairo 以 96 dpi 渲染，另逐檔在新 Chromium 用 Open 載入。

換算值為 0.85 × 96 ÷ 2.54 = 32.125984 px。向下 1 px 後為 31.125984 px，仍高於下限 1。這個步進應可執行。

| 入口 | 畫布高度 | 下載高度 | 重開高度 | 復原後 | 重做後 |
|---|---:|---:|---:|---:|---:|
| v21 點 ▼ | 32.125984 | 32.13 | 32.13 | 49 | 32.125984 |
| v21 鍵盤 ↓ | 31.125984 | 31.13 | 31.13 | 49 | 31.125984 |
| 上游點 ▼ | 32.125984 | 32.13 | — | — | — |

首次 [N3.svg](records/N3.svg) 與 `records/events.ndjson` 的 `draft-0.85cm`、`N3-set`、`N3-u`、`N3-r` 保留實際歷史。隔離比較的證據如下。

| 動作 | 原生狀態 | 畫面 | 原生檔 | Rsvg 96 dpi |
|---|---|---|---|---|
| 點 ▼ | [按鈕狀態與歷史](records/n3-button.json) | [貼上時](records/n3-button-draft.png) · [操作後](records/n3-button-step.png) | [SVG](records/n3-button.svg) | [PNG](records/render96/n3-button.png) |
| 按 ↓ | [欄位與歷史](records/n3-key.json) | [操作後](records/n3-key-step.png) | [SVG](records/n3-key.svg) | [PNG](records/render96/n3-key.png) |
| 上游點 ▼ | [按鈕狀態](records/baseline-n3.json) | [操作後](records/baseline-n3-step.png) | [SVG](records/baseline-n3.svg) | [PNG](records/render96/baseline-n3.png) |

**來源判讀。** 上游 `arena/transfer-fifth/inputs/svg-palettes/app/dist/editor` 同樣在這個草稿停用按鈕。v21 延續既有問題，本輪對合法單位下的按鈕與鍵盤有明確步進要求。固定來源 `src/editor/dialogs/se-elix/src/base/NumberSpinBox.js` 的 stateEffects 使用 `parseInt(value, precision)` 評估 canGoDown，把 0.85cm 讀成 0。元件 `src/editor/components/seSpinInput.js` 定義的 parseValue 有單位換算，鍵盤步進使用這個換算，按鈕的停用判定未用到。驗收修正時應看到按鈕可用，且鍵盤與滑鼠都只新增一步、下載為 31.13、復原為 49。

## 其他實測結果

| 範圍 | 觀察與證據 |
|---|---|
| 色票與文件歷史 | Night bazaar 新增 → 套色 → 改為 Morning stall、改色、換序、刪除色塊 → 矩形右移 → 匯入同名成 Morning stall (2) → 刪除。同一歷史六步逐項復原、重做。無修改儲存未新增一步，重載仍有 Morning stall。詳見 results.json 的 paletteTimeline。 |
| 跨環境套色 | [桌面 JSON](records/bazaar.json)、[390 JSON](records/p390-colors.json)、[320 JSON](records/p320-colors.json) 都由產品匯出。兩個手機尺寸交叉匯入，在原始 harbor.svg 選取 sun、mainsail、hull，套色、復原、重做、另存、以全新 Chromium 開啟並將 sun 從 x=155 移至 156。見 [320 結果](records/p320-harbor-continue.svg)、[390 結果](records/p390-harbor-continue.svg)。 |
| 文字與群組 | Shift 與 Multi-select 可經不同子物件選取與排除上層 pot、menu 和 roof。單選文字、複選套色、復原可保留兩行內容、描邊及各自原色。[套色](records/m-fill.svg) · [復原](records/m-u.svg) · [320 觸控 Shift](records/s2-shift-roof.png)。320 寬色票展開時，測試圖上緣三角形的中心被尺規擋住。首次點擊未命中，點可見下半部正常。 |
| 原生文字 | 19 次 Chromium 組字，涵蓋正反向選取、取消後續打、連續提交、實際剪貼、相同字元中段插刪、復原後改分支、重進文字後重做，以及在文字與畫布使用 Ctrl 或 Meta 搭配 Z、Y、Shift+Z。復原其他物件或色票時保留選區。[反向取消](records/reverse-cancel.png) · [跨行反白](records/two-both.png) · [第二行](records/two-second.png) · [相對 dy](records/s2-range-cancel.png) · [重開續編](records/desk-resume.svg)。 |
| 多行排版 | 純游標導覽保留 tspan、相對 dy、歷史及位置。實際改字合為單行，上游 [baseline-lines.svg](records/baseline-lines.svg) 有相同行為，上游工具列 Undo 回到 [空白文件](records/baseline-lines-u.svg)。v21 可恢復原子節點、字色、座標與選區，符合可復原要求。[移動後](records/two-pos.svg) · [續編並復原](records/two-pos-back.svg)。逐字 x/y 經方向鍵、拖曳、改座標、復原重做、另存重開，間距保持一致。 |
| 屬性與繪圖 | 三尺寸新建矩形、線與文字。ID 重複時保留原 ID，合法 ID 與 class 可復原重做，Tab 或 Enter 後切換物件可用方向鍵。旋轉與圖層移動可復原。工具列 Tab 到 Undo 按 Enter，再 Tab 到 Redo 按 Space，焦點各自保留，Escape 回畫布。手機橫滑未改動物件或歷史。 |
| 數值 | 34 組逐字輸入、整段插入、系統剪貼簿、上下鍵與按鈕，包含 px、mm、cm、in、pt、pc、百分比、圓角、毫米顯示、負座標、零和小於 1 px 的尺寸、上下限與 Escape。33 組符合期望，N3 失敗。上游與 v21 都將 89.375 存成 89.38。6.75px 圓角按 ↑，上游 7，v21 為 7.75。 |
| 文件切換 | 三尺寸空白 640 × 480、Kiosk.svg 240 × 288、雙圖層 Glazed.svg 194 × 218 開啟，Undo、Redo 後尺寸、圖層、檔名與實際 Save、Save As 下載對應。取消選檔後文件不變，v21 無 pageerror 或 console error。 |

## 證據與重播

[results.json](results.json) 保留每案換算、前後歷史、實際下載名稱、原生尺寸及重開比對。共 98 份 v21 下載，其中 96 份為初輪，2 份為 N3 隔離比較。逐份檢查 XML、Rsvg/Cairo 96 dpi，逐份另外啟動 Chromium 159.0.8154.6 開啟。98 份都能讀回，沒有重複 ID、負尺寸或無效值。N3 的錯誤高度也確實跟著重開。另保存 5 份上游對照 SVG。

- `records/events.ndjson` 保存首次嘗試、實際鍵盤、滑鼠、觸控、組字與剪貼事件、選區方向、字形座標、物件與整份畫布。首次測試環境的調整見初判。
- `records/new-chromium-readback.ndjson` 逐份保存全新程序的讀回內容、圖形邊界與瀏覽器錯誤。早期擷取器對 SVGRect 呼叫了不存在的 toJSON，原錯誤保留於 `records/new-chromium.ndjson`。
- `records/independent-xml.json` 和 `records/render96/` 可查所有 SVG 的獨立解析及渲染結果。
- 在此目錄執行 `./replay.sh` 可重播全套並輸出到新目錄。單獨重現阻擋可執行 `node unit-button.cjs repeat/step`。完整操作腳本已在背景跑完一次，輸出見 `replay-run.log` 與 `repeat/`。初次互動輸入另保存在 `commands.ndjson`，整理後的重播採 `replay.ndjson`。環境使用專案 Playwright、Chromium、/usr/bin/python3、PyGObject、Rsvg、Cairo 與 Pillow。
