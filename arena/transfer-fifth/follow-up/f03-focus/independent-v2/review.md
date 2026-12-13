# SVG-Edit v2 獨立驗收

**須修正新增文字時的自動全選。** 在桌面與兩款手機尺寸，新文字從取得焦點到約 300 ms 時會突然全選已輸入的字。下一鍵會覆蓋前文，實際下載只剩 `me` 或 `Q`。原版同樣重現。這次要求修正的歷史操作、既有文字續編都通過，整體發布判定受新增文字遺失影響。

## 逐項結果

| 操作 | 1440 × 900 | 390 × 640 | 320 × 480 | 核對方式 |
| --- | --- | --- | --- | --- |
| 建立、命名、改名、改色、排序、增加與刪除色票、保存 | 通過 | 通過 | 通過 | 關閉分頁，開同一瀏覽器的新分頁，名稱與三色順序保留。 |
| 匯出、跨環境匯入、再匯出 | 通過 | 通過 | 通過 | 320 → 1440、1440 → 390、390 → 320。六份原生 JSON 的名稱及色序皆相符。 |
| 多選填色、原生 Undo 與 Redo 各一步 | 通過 | 通過 | 通過 | `tag` 和 `seal` 的兩個原色一起回復、一起重做。`ribbon` 和 `pin` 未改動。 |
| 筆畫、寬度、填色透明度、筆畫透明度及整體透明度，Save As 後全新環境 Open | 通過 | 通過 | 通過 | 相異透明度的兩圖形只改填色。三份下載獨立渲染均為零像素差異。 |
| 滑鼠或觸控操作 Undo／Redo，選另一物件再按向右方向鍵 | 通過 | 通過 | 通過 | 兩條路徑都只移動新選取的 ribbon，左緣 16 → 17，移動後 Redo 清空。 |
| 自然 Tab 到 Undo／Redo，以 Enter／Space 啟用，回畫布換物件再按向右方向鍵 | 通過 | 通過 | 通過 | 每尺寸四條鍵盤路徑都保留工具列焦點，重新選圖時交回畫布。 |
| 關閉調色盤，重播舊版焦點故障路徑 | 通過 | 通過 | 通過 | 按 Tab 9／11／12 次至 Undo，再 1 次至 Redo。點 seal、按向右方向鍵，六份實存 SVG 的 cx 皆為 151。 |
| 文字工具點既有文字、移動游標、輸入繁中及英文、保存重開再編 | 通過 | 通過 | 通過 | 始終只一個 caption，x=25、y=80，最終 `Harb繁Q中o港B灣r`。 |
| 以滑鼠雙擊續編同一文字，保存並重開再雙擊 | 通過 | — | — | 桌面兩輪皆為原 caption。手機按指定路徑使用文字工具。 |
| 新增後立刻輸入，英文或繁中組字跨過自動全選時間 | **失敗** | **失敗** | **失敗** | `Lime` → `me`，`繁中Q` → `Q`。原版三個尺寸結果相同。 |
| 新增後 900 ms 開始輸入，移動游標、混合中英文、保存再開再編 | 通過 | 通過 | 通過 | 新文字為 `svg_1`，原 caption 仍為 Harbor。最終 `Li繁Q中m港B灣e`。 |
| 重新開啟六份截短檔，以文字工具、Home 及補字修復 | 通過 | 通過 | 通過 | 六份新下載都保留 svg_1 與原錨點，文字完整。 |
| 原生矩形工具、筆畫寬度及不透明度欄位、保存重開 | 通過 | 通過 | 通過 | 34 × 23、筆畫 7、opacity 0.55。手機以觸控拖曳及橫滑工具列操作。 |

## 新增文字的第一個失敗與穩定重現

1. 開啟 `native-text.svg`，使用文字工具在 Harbor 下方新增文字。首輪在 390 和 320 兩種尺寸鍵入 `Lime` 得到 `ime`。在剩餘字中插入繁中及 Q 後，第一次下載為 `i繁Q中me`。第二次開啟仍少了 L。桌面首輪恰好完整。
2. 改用穩定重現節奏。新增後等 80 ms，再以 130 ms 鍵距逐鍵輸入 `Lime`。在另一個新環境輸入 `繁中`，透過 Chromium 的組字及上屏事件送出，330 ms 後鍵入 Q。每次均可從原生 SVG 讀出截短結果。下表採用瀏覽器事件記錄的實際時間，以 `#text` 收到 focusin 為零點。
3. 重新開啟這些檔，文字工具點原字，按 Home 補回 `Li` 或 `繁中`，再用 Save 下載。六份修復檔內容、ID 和座標皆正確。另一個對照是在原 caption 末尾立即輸入 Lime，三尺寸均得到 `HarborLime`。

| 視窗寬度 | 輸入 L、Li | 自動選取 Li | m、me | 繁中上屏、全選、Q |
| --- | --- | --- | --- | --- |
| 1440 | 123、264 ms | 307 ms | 402、540 ms | 137、303、472 ms |
| 390 | 108、244 ms | 306 ms | 380、517 ms | 119、304、454 ms |
| 320 | 107、245 ms | 304 ms | 381、518 ms | 147、304、485 ms |

`#text` 在覆蓋前持續持有焦點。游標選取範圍從 [2, 2] 自動改為 [0, 2]。這段期間沒有按選取快捷鍵。初判保存後讀取程式，`app/packages/svgcanvas/core/event.js` 的新增元素流程會在 0.2 秒動畫後執行 changed。`app/src/editor/panels/TopPanel.js` 第 405 至 412 行在 addedNew 時再排程 100 ms 後對輸入框 focus 及 select。兩段時間與實測相符。修正時應移除會選取已輸入內容的延遲操作。重測以三種尺寸的 `Lime`、`繁中Q` 完整保留為準。

[第一次失敗的畫面](primary/text-candidate/390-candidate-new/step-1-typed-en.png) · [第一次實存](primary/text-candidate/390-candidate-new/step-1-saved.svg) · [逐鍵時間](input-events.json) · [桌面英文原始記錄](evidence/loss-candidate/1440-candidate-new/journal.json) · [320 繁中原始下載](evidence/loss-candidate/320-candidate-chinese/observed.svg) · [重開修復後](evidence/loss-candidate/320-candidate-chinese/restored.svg) · [原版同一操作](evidence/loss-original/320-original-chinese/observed.svg)

## 配色、焦點與輸出

- 每個尺寸先建 `Lakeside 寬度`，再改名 `墨水 寬度`，色序為 `#2368CD`、`#F2A527`、`#D33377`。匯入前的全新情境顯示 Standard。未選取時色票停用，畫布和歷史均未改變。多選兩物件後，既有原色 `#E87439`、`#44BBA4` 同步改成 `#2368CD`，歷史只增加一筆。
- 半透明測試的 tag 保留填色透明度 0.53、筆畫透明度 0.68、整體透明度 0.85，seal 分別保留 0.75、0.40、0.72。原筆畫色與 6、4 的寬度也保留。另用未指定 fill-opacity 的原始測試圖走完焦點路徑。
- 自訂三色第一格套色後，以五次 Tab 到 Undo，下一次到 Redo。Enter 或 Space 啟用保留可見焦點，重新點畫布後焦點位於 BODY，新選取只有 ribbon。方向鍵前後 bbox 為 [16,104,170,36]、[17,104,170,36]，其他圖形未動。覆核關閉調色盤的獨立路徑時，先讓 tag 右移，再用鍵盤復原或重做，最後只移動 seal。六個輸出檔中 tag 的 x 分別保持 16 或 17。
- 原版文字工具點 Harbor 會新增 svg_1，文字留在另一物件。候選版直接編輯 caption，桌面雙擊結果相同。舊審查提出的鍵盤轉畫布與文字工具續編問題，本次都已通過。作者 localValidation 的兩組結果與這部分獨立觀察一致。

[調色盤原始檔](primary/palette/1440-candidate-create/swatches.json) · [匯入後再匯出](followup/transfer/390-candidate-import/transferred.json) · [半透明結果](followup/transfer/320-candidate-import/painted.svg) · [可見的 Tab 焦點](confirmed/focus/390-candidate-tab-redo/tab-undo.png) · [回畫布後的紀錄](confirmed/focus/390-candidate-tab-redo/journal.json) · [直接移動 seal](confirmed/direct/320-candidate-redo/seal.svg) · [文字續編下載](primary/text-candidate/390-candidate-tool/step-2-saved.svg) · [觸控繪製及欄位編輯](confirmed/swipe-candidate/320-candidate-rect/drawing.svg)

## 證據與重播

使用 Chromium 159.0.8154.6、Playwright、桌面滑鼠及鍵盤，兩手機尺寸啟用 isMobile 與 hasTouch。使用實際檔案選擇器、下載、分頁及新的瀏覽器情境。輸入由鍵盤及 Chromium 的 IME 事件送出。腳本讀取畫面、選取、已套用樣式、歷史與輸入事件，沒有改寫編輯器或儲存狀態，沒有強制點擊或替產品調整焦點。候選版 87 份操作紀錄中瀏覽器錯誤為零。

[初判](preliminary.md) 先於舊審查及作者輸出讀取。每個案例的 `journal.json` 含逐步狀態、下載建議檔名、錯誤及判定。目錄 `primary` 保留第一輪，`controls` 為原版，`followup` 為復測，`evidence`、`baseline` 和 `sensitivity` 收錄失敗、恢復與時序對照。`confirmed` 收錄重播的焦點、直接移動與手機滑動測試。

[獨立 XML 與渲染結果](xml-render.json) 由 [verify.py](verify.py) 讀取所有 130 份原生下載，候選 103 份、原版 27 份。六份 JSON 以 Python 解碼，124 份 SVG 以 ElementTree 解析、librsvg 和 Cairo 渲染至 `rendered/`。所有檔案解析成功。36 份套色與移動後的 SVG、6 份直接移動的 SVG、3 份半透明 SVG 都與獨立預期影像零像素差異。36 份包含相同 18 路徑的首輪與複測。文字判定另比較 XML 的字串、物件數、ID、錨點與座標。原版有另存時的控制台錯誤，已保留實際下載與原訊息。

重播時在本目錄執行 `bash replay.sh replay-01`，指定未使用的輸出目錄。快速重現可執行 `node loss.cjs repeat candidate`。完整重播會保留各輪，包括下列測試過程中的修正。

- 首輪直接操作未選取時的色票，Playwright 等候停用按鈕而逾時。復測確認停用狀態後依介面先選圖再套色。
- 首輪對新文字比較左界，置中文字變長時左界會改變。重測依 x、y 及 text-anchor 比對。第二輪將插入點設於 x=120，讓字串完整落在畫布中。
- 首輪方向鍵程式算預期值時共用了前一筆 bbox 陣列，導致輸出紀錄的前值被覆寫。`verified.cjs` 改用獨立副本，重新執行全部 18 條，另比對按鍵前物件尚未移動。兩輪下載檔的實際幾何一致。
- 390 手機首次橫滑後透明度欄仍在視窗外，`swipe2.cjs` 接著再滑，確認欄位完整出現在畫面內再點按。兩款手機都通過。

