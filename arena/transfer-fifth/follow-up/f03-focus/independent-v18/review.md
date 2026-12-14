# SVG-Edit v18 獨立驗收

**FAIL。** 變更基礎單位後，帶單位的數值草稿會先按顯示精度捨入，讓負寬高進入 SVG、圓角越過上限，並讓步進後的實際尺寸偏移。另有一項上游沿用的畫布尺寸捨入。三個問題均在三種視窗重現。

固定入口為 `../reviewed-v18/site/index.html`。先讀 `../REVIEW-v18.md`，自製 Atoll、Dawn 與 Quay 圖檔進行瀏覽器操作，寫下 `preliminary.md` 與第一輪 `preliminary.json`，再讀固定來源。後續增加上游對照、負尺寸及越界資料重開，以 `results.json` 收錄完整結果。所有動作都在原生 Chromium 頁面進行，僅透過工具選單、滑鼠、鍵盤、觸控及原生檔案選擇器操作產品。讀取 SVG DOM、逐字座標、選取與歷史作為觀察依據。

## 1. 負尺寸與圓角越界可進入原生 SVG

開啟 `Dawn.svg`，選取黃色矩形 `bay`，在 Editor Preferences 將 Units 設為 Inches。各案例獨立於原始寬 71、高 34、圓角 5 px 的矩形測試。提交後另存，再按 Undo，最後以全新 context 開回下載檔。

| 欄位與動作 | 預期 | 畫布的原始屬性 | 原生另存與重開 |
| --- | --- | --- | --- |
| 高度輸入 `-0.21px` 後 Tab | 34 | -0.21 | -0.21 |
| 寬度輸入 `-0.001in` 後 Enter | 71 | -0.096 | -0.1 |
| 圓角輸入 `1000.002in` 後 Tab | 5 | 96000.192 | 96000.19 |
| 圓角輸入 `-0.003in` 後 Enter | 5 | 5 | 物件未變更 |

前三案都多出一筆歷史，Undo 可恢復。瀏覽器在每個尺寸各報一次負寬與負高錯誤。XML 可解析，圖形本身含 SVG 禁止的負尺寸。原始記錄為 `tiny/`，完整重開記錄為 `boundary/{1440,390,320}-tiny.json`，相對應的原檔以 `-invalid2.svg`、`-invalid3.svg`、`-invalid4.svg` 結尾。

固定來源 `src/editor/components/seSpinInput.js` 第 92–109 行在比較 min、max 及非負限制前先呼叫 convertUnit。以 -0.21 px 為例，等於 -0.0021875 in，捨入至兩位成為負零，通過負值判斷。第 116–127 行提交原字串，實際轉回像素後又出現負值。圓角另有 `packages/svgcanvas/core/elem-get-set.js` 第 1109–1112 行防止負值，超上限值仍可寫入。

## 2. 步進會改動原草稿的小數

同樣在 Inches 設定下直接逐字輸入後步進。判定基準為原始合法長度加減一個目前顯示單位，1 in 對應 96 px。

| 欄位及操作 | 預期 px | 即時及重開 px | 原始 SVG |
| --- | ---: | ---: | --- |
| 圓角 `1.135in` 按 ↓ | 12.96 | 13.44 | `strict/1440-native-p4.svg` |
| 圓角 `.185in` 按 ↑ | 113.76 | 113.28 | `extra/1440-precision-corner4.svg` |
| 圓角 `12.72px` 按上按鈕或 ↑ | 108.72 | 108.48 | `extra/1440-precision-corner5.svg`、`-corner6.svg` |
| 寬度 `24.15px` 按 ↑ | 120.15 | 120 | `strict/1440-native-p7.svg` |
| 高度 `26.38px` 按 ↑ | 122.38 | 121.92 | `strict/1440-native-p8.svg` |
| X 輸入 `15.43px` 按 ↑ | 111.43 | 111.36 | `strict/1440-native-p9.svg` |

另兩個尺寸使用相同檔名並將 1440 換為 390 或 320。第一案的圓角小於矩形短邊一半，差異會改變可見弧線。英吋欄位直接提交 `.185in` 與 `12.72px` 可得到正確像素值。未寫單位 `.135` 的上鍵與上按鈕都正確成為 108.96 px。下鍵受阻時，`0.003in` 保留 0.288 px，欄位顯示為 0，實際原檔保有非零值。基礎 cm 下 `1.82mm` 上按鈕的 44.60 px 也少於應得的 44.674 px，見 `bounds/390-bases-v8.svg`。

`src/editor/components/seSpinInput.js` 第 76–84 行對帶單位草稿呼叫 convertUnit，`packages/svgcanvas/core/units.js` 第 123–146 行使用 shortFloat 的 toFixed。預設兩位來自 `packages/svgcanvas/svgcanvas.js` 第 129 行。NumberSpinBox.js 第 215、238 行接著加減步長，再由 TopPanel.js 第 543–548 行將純數值乘回基礎單位比例。1.135 先成為 1.14，再減 1 就得到 0.14 in。應共用未捨入的換算結果做範圍檢查與步進，呈現時再套用顯示精度。

## 3. 上游原有的畫布另存精度

對原始 `/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor/index.html` 與固定版各使用三個乾淨環境。開啟 Dawn，僅切換至英吋，直接另存並在另一個乾淨環境重開。兩版都把 228 × 161 px 寫成 2.38 × 1.68 in，重開 228.48 × 161.28 px。原始檔見 `upstream/*-canvas-inches.svg` 和 `upstream/*-canvas-v18-inches.svg`。固定版 `packages/svgcanvas/core/svg-exec.js` 第 169–176 行對根元素尺寸使用同一個 convertUnit。

對照同一個圓角 `1.135in` 下鍵操作，上游欄位為 0.135in，實值及重開為 0，發生讀取 x 的 pageerror。v18 為 13.44 px。上游另有 clickSave 讀取 name 的主控台錯誤，完整紀錄留在 `upstream.txt` 與對照 JSON。上述對照獨立列入 results.json 的 upstream_comparison。

## 實際通過的操作

桌面 1440 × 900 與觸控 390 × 640、320 × 480 均以視窗內的實際 CSS 寬高核對。手機使用 Chromium 的行動 viewport 與原生觸控事件，組字使用 Chromium Input.imeSetComposition 及 Input.insertText，剪貼簿透過 Ctrl+C、Ctrl+V。沒有注入產品狀態、強制點擊或放慢鍵入。完整操作及原始快照分區如下。

| 記錄目錄 | 已核對的行為 |
| --- | --- |
| words、extra | 新舊文字快速鍵入與中間游標、連續注音提交與取消。文字欄、畫布與按鈕 Undo／Redo，Ctrl 及 Meta 搭配 Z、Y、Shift+Z，重進文字框重做後直接續打，另存與新 context 繼續。 |
| glyphs、oldtext | 父層 x/y 清單依序方向鍵、拖曳、屬性修改、逐步復原及重做，下載重開後再次移動續打。以 getStartPositionOfChar、getScreenCTM 及畫布逆矩陣量測每個字。明確 x/y 多行及相對 dy 文字在新舊兩種輸出重開後，純導覽保留歷史和座標。文字提交會整段改為單一字串，Undo 可恢復 tspan 結構、座標及字色。 |
| controls、tools | 重複 ID 被拒，合法 ID 與 class、座標 Tab／Enter 後改選物件、移動、重入文字。矩形旋轉 37.5°、新增圖層 Lantern、繪製矩形及線、復原重做及重開。Tab 到 Undo 後 Enter、Tab 到 Redo 後 Space，焦點留在工具列；Esc 或指標操作回畫布。手機滑動確有位移且歷史未變。 |
| controls | 空白→Dawn→Quay、Undo／Redo、取消選檔、Save／Save As，文件尺寸、圖層、內容、顯示檔名與瀏覽器檔名一致，重開後可編輯。 |
| paint、pal、extra | 單選、Multi-select 與 Shift 加入再排除群組、子物件、路徑和 tspan。套色前後檢查子節點可見填色、描邊、座標、文字及排除對象。建立 Blue Harbor、套色、改名 Sail Light、改色、移動物件、排序、移除、重名匯入自動命名 Sail Light (2)，倒序復原再正序重做。無修改另存未新增歷史，刪除整組可復原。匯出 JSON 在新環境匯入，套色、原生另存 SVG 後再重開編輯。 |
| geometry、unitcheck、strict | 逐字、整段與剪貼簿提交 px、mm、cm、in、pt、pc、百分比、目前單位。負座標、零及小於 1 px 尺寸、Escape、焦點切換、上下按鈕及鍵盤。合法草稿步進被擋時可提交與復原，零圓角按 SVG 預設值判讀。已知精度與負尺寸問題另列於前。 |

## 首次異常及復原

- `first-explore.*` 和 `explore.*` 保留整個外群組吸收點選的例子。Dawn 移除測試資料的最外層，保留 fleet 群組用於多選。兩次 tap 停在選取狀態，使用文字工具再點選第一字成功進入編輯。較長字串中間與其他物件相交，改點同一字串的第一字。
- `early/`、`layout/`、`tools/`、`xdocs/` 保存初次錯誤與畫面。移動以矩陣實現，改測每個字的畫布座標。復原會清除選取，回畫布後重新選取再移動。文字編輯後先切回選取工具再旋轉。選單剛關閉就重點主選單曾未展開，回到畫布點選物件再開選單成功。原腳本的按鍵變數與 y 座標同名，已在 glyphs.cjs 更正。
- `bounds/`、`geometry/`、`unitcheck/` 保留下限附近 disabled 按鈕、非 px 顯示時以 1 px 計算步距，以及重開後等待零高物件可見的原始結果。改以一個顯示單位計算，核對下限阻擋後原值，並從同檔可見路徑辨識開檔完成。沒有強制操作停用按鈕。
- `parse-first.py` 初次用同名檔案及預設 DPI 配對，已改用完整相對路徑及 96 DPI。獨立 XML 解析透過 ElementTree，圖像透過 Rsvg，原始解析結果在 `xml-render.json`。paint/ 另存 Rsvg PNG，兩行字皆有紅色像素，群組與路徑只有多選時變紅。

- `legacy/` 的桌面初測含編輯器暫時附加的 pointer-events 樣式。對照原生檔，唯一差異為 pointer-events: inherit。以 `oldtext.cjs` 排除此項編輯器暫時樣式後，核對所有其他屬性、顏色、文字與逐字座標，三個尺寸均通過。上游 SVG 內建縮排空白保留在原始 XML，對照重開仍以完整原始文字核對。

## 原始結果與重播

主驗收以 23 組操作各跑 3 個尺寸，共 69 組、1,836 項畫面與資料檢查，69 項不符來自同一批精度、上限與負尺寸問題的多次量測。這些數字包含原始值、歷史與重開的檢查。主驗收腳本例外 0，瀏覽器報錯 6 次，全部來自負寬高。主驗收保留 234 份 SVG、3 份原生調色盤 JSON。81 份 SVG 的畫布至少一邊相差超過 0.01 px，6 份有負寬高，兩類有重疊。含探索、上游對照及前次測資的 398 份 SVG 皆已獨立解析與渲染。初判後追加的 `boundary/` 確認了極小負值可繞過範圍檢查，取代初判對一般負尺寸的通過結論。

在本目錄執行 `bash replay.sh precision` 可重播圓角、寬高、座標與上下限。已實跑該入口，9 組、60 份 SVG，三種尺寸同樣重現共 69 項偏差及 6 次瀏覽器錯誤，見 `replay-verification.txt` 與 `replays/20261214T013021Z/results.json`。執行 `bash replay.sh all` 可依序跑完整驗收與上游對照。完整入口各子程序已分組實跑。重播輸出寫往 `replays/` 下的新時間目錄。摘要程序在驗收不符時以狀態 1 結束。

本次未更動產品、固定來源、原始上游或其他審查。
