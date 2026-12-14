# SVG-Edit v17 獨立操作驗收

**未通過。** 三種尺寸均有兩處可重現的資料遺失。帶單位的矩形圓角被捨棄，並且從文字框重做後續打的字元沒有進入文件。兩者均以實際下載、獨立 XML 解析、librsvg 繪圖與全新環境重開確認。

## 驗收對象與作法

固定入口為 `../reviewed-v17/site/index.html`。原句需求及原功能來自 `../../../inputs/svg-palettes/TASK.md`、`BASELINE.md`，完整操作條件來自 `../REVIEW-v17.md` 和原始起始包的 12 項配色案例。自製 `coast.svg` 有兩圖層、相疊群組、路徑、不同文字位置與顏色、矩形與線條。另一份 `bay.svg` 使用不同尺寸、圖層與物件。上游對照站為 `../../../../v5-input-research/svg-edit/prepared/build/dist/editor`。

Playwright 使用提供的 `../replay-support/editor.cjs` 啟動 Chromium，實測 CSS 1440×900、390×640、320×480，兩個手機視窗採觸控模擬、原生 tap、觸控拖曳及鍵盤。IME 使用 Chromium 的組字、插入文字操作。選檔採原生 Open，輸出採 Save、Save As、配色匯出。每次跨環境檢查在全新 context 執行。以畫面接收的真實點擊、鍵盤、剪貼簿、選檔與下載操作，僅讀 DOM 和編輯器狀態。未強制點擊、設定產品狀態或加入鍵入延遲。先保存 `preliminary.md` 後才查閱固定來源。

正式流程每個尺寸 49 份 v17 SVG，共 147 份。計入上游對照及前導探索，`render.py` 以 ElementTree 解析 194 份 SVG，逐份以 librsvg、Cairo 繪製 PNG。全部 XML 可讀、ID 無重複。原始步驟、SVG、螢幕截圖與渲染圖位於 `raw/<案例名><寬度>/`，各目錄的 `steps.jsonl` 保留操作前後的選取、焦點、歷史、幾何、文字內容、逐字位置、色彩與欄位。所有正式 v17 操作記錄均無頁面或主控台錯誤。

## 失敗一　帶單位圓角沒有提交

最短操作是開啟 `coast.svg`，選左上黃綠色矩形 quay，在圓角欄以 Ctrl+A 輸入 `7px`，按 Tab。預期半徑 7，整次修改可以一次復原。v17 欄位、畫布、下載和重開均保留原半徑 4，歷史仍是 1 筆。原上游三個尺寸都寫入 7。對照 `raw/edges320/px.svg`、`raw/oldEdges320/px.svg` 和同名的 `.rsvg.png`。

第一次在 `probe.cjs` 遇到此問題時，寬已縮到 0.37，接著輸入圓角 `999.62px` 並按上按鈕。歷史沒有增加，隨後的 Undo 撤銷了寬度操作。之後以每次從原圖開啟的 45×27 矩形重測，排除了幾何裁切的影響。依 SVG 語意核對半徑數值和對應外觀，大半徑會依矩形大小裁切，零圓角可省略 rx 與 ry。

| 圓角草稿及動作 | 預期文件值 | v17 執行後、下載及重開 | 原上游下載 |
| --- | --- | --- | --- |
| 7px、Tab | 7 | 4 | 7 |
| 0.41mm、Enter | 約 1.55 | 4 | 0 |
| 3.25%、點其他物件 | 按畫布寬換算 rx 為 6.37 | 4 | 3 |
| 0.41px、鍵盤下鍵再 Tab | 步進受下限阻擋，保留 0.41 | 4 | 0 |
| 999.87px、上按鈕再 Enter | 步進受上限阻擋，保留 999.87 | 4 | 1000 |

每例在三個尺寸均重現。直接回到原值與既有上游截斷數字的行為都留有對照。無單位草稿 0.413 和 999.63 則在步進當下正確提交，復原、重做與重開都成功。詳見 `raw/edges*/`、`raw/oldEdges*/`、`raw/corners*/`、`raw/upstream*/`。

固定來源的 `src/editor/panels/TopPanel.html` 第 104–105 行把欄位屬性標為 `Corner Radius`。`src/editor/components/seSpinInput.js` 第 6、92–109、116–145 行以真正的 SVG 屬性名檢查單位，合法圓角長度因此被還原。還要處理 `src/editor/panels/TopPanel.js` 第 543–545 行及 `packages/svgcanvas/core/elem-get-set.js` 第 1103–1112 行，後者以 Number 讀取數值，必須先正確換算帶單位長度。

## 失敗二　在文字框重做後繼續輸入，字元只進入輸入框

1. 開啟 `coast.svg`，按文字工具，點 Coast，End，注音組字提交「海」。畫布顯示 Coast海。
2. Ctrl+Z 還原成 Coast。再次按文字工具、點 Coast、End，在文字框內 Ctrl+Y。畫布恢復 Coast海。
3. 直接輸入 17。此時模式仍是 textedit，焦點仍是 text，選取已變成空陣列。欄位是 Coast海17，游標到第 8 位，畫布和文件仍是 Coast海。歷史停在 2 筆。
4. 立即另存並在全新環境開啟，檔案只剩 Coast海。重新點進文字後輸入同樣的 17，這次能正確寫入 Coast海17。

Ctrl 或 Meta 各搭配 Y 或 Shift+Z，三個尺寸共 12 組全部重現。另一條路徑先離開文字，再編輯 ID、class、座標並回到原文字追加 Fast，下載結果為 Coast海Fast，原來的 17 已遺失。見 `after.cjs`、`resume.cjs`、`raw/after390/Control_y-typed.png`、`raw/after390/Control_y.svg`、`raw/after390/steps.jsonl`。

固定來源的 `src/editor/EditorStartup.js` 第 299–317 行把輸入交給當前選取並接到文件歷史。`packages/svgcanvas/core/undo.js` 第 44–49 行在套用命令前清空選取。`src/editor/panels/TopPanel.js` 第 517–538 行在 Undo 時結束文字編輯，Redo 後則讓文字框繼續接收輸入。`packages/svgcanvas/core/elem-get-set.js` 第 987–991 行寫到選取元素，`packages/svgcanvas/core/undo.js` 第 164–177 行找不到目標便不會更新文件。驗收重點是讓重做後可見的編輯狀態與真正寫入的文字元素保持一致，接著保存重新打開仍有新增字元。

## 其他原生操作結果

| 項目與證據目錄 | 三尺寸觀察 |
| --- | --- |
| 文字與組字 `words*`、`redo*` | 連續鍵入 2468Plot、Home 後插入 X 並退格正確。組字 ㄍㄤ 取消時內容與歷史回到原狀。提交港、北、市每次新增一筆。新建 buoy17夜 可復原夜、重做並續編。Ctrl 和 Meta 的 Z、Y、Shift+Z 在文字框和畫布都能依序回放。後續輸入遺失另見失敗二。 |
| 逐字位置、tspan、dy `position*`、`resume*` | WIDE 原始各字 x 為 12、39、71、113。方向鍵、拖曳、將本地 x 改成 24.5 後，保留相對間距與平移矩陣，畫布座標為 33.5、60.5、92.5、134.5。多行與 dy 文字同樣測過三種移動及逐步復原重做。新舊版匯出重開後 Home、End、方向鍵不改字位與歷史。實際改字會把多個 tspan 攤平成文字，Undo 後恢復原子節點、色彩和位置。 |
| 焦點、ID、class、旋轉 `keyboard*`、`resume*` | 重複的 cliff 觸發提示，保留 quay。合法 whistle_17 和 dock gold 可復原、重做、下載重開。Enter 與 Tab 後選路徑再方向鍵可移動，重回文字能輸入。28.5° 旋轉可復原重做，−177.25° 下鍵、177.5° 上鍵遇界限均保留草稿。下載和原生重開無異常屬性。 |
| 工具列 `keyboard*` | Tab 到 Undo，Enter、Space 各退一步，Tab 到 Redo，Space、Enter 各前進一步。焦點依序留在兩按鈕。Escape 回到 BODY 後重選物件可方向鍵移動。滑鼠與觸控操作會回到畫布。兩手機由 Undo 位置開始滑動，頂列水平位移依序 0、21、171，選取及歷史未變。 |
| 文件切換 `open*` | 空白 640×480／Layer 1 ↔ coast.svg 196×212／Map、Harbour ↔ bay.svg 174×149／Bay。空白回復時建議檔名 untitled.svg。取消選檔保留已移動到 x=11 的 quay 及歷史。兩份圖互換後 Save、Save As 下載檔名、內容、尺寸與圖層一致。重開後可移動、復原、重做與再次存檔。 |
| 單位、草稿及邊界 `units*`、`edges*` | 逐字輸入、整段插入、Ctrl+C／Escape／Ctrl+V 系統剪貼簿貼上，涵蓋 px、mm、cm、in、pt、pc、%。寬 0.412in 為 39.552，高 21.7% 為 46.004，x 9.35% 為 18.326，y 7.9% 為 16.748。鍵盤 3.617mm 上鍵為 14.67，2.245pc 下按鈕為 34.92。步進當下各一筆，離開不重複。負 x −4.73px 下鍵到 −5.73，負 y −0.13cm 上按鈕到 −3.91。負尺寸與 Escape 不寫入。寬 0、高 0.41 可直接提交，0.43mm 與 0.55pt 受下限阻擋時保留草稿。描邊 98.63 接近上限可提交。檔案沿用兩位小數精度。 |
| 自製調色盤 `pal*` | 新建 Flotsam、改名 Tidal chart、改色、無修改保存、依序套用 #216FA7、#216FA6、#E6C271。無修改保存歷史未增。套色、移動、排序、移除色票、刪除調色盤連續七步復原和七步重做按原順序。匯入同名組自動保留 (2)，匯入可復原重做。重載、同環境新分頁及另一台模擬電腦均可分別修改兩組。第三環境以原匯出 JSON 套色、另存與續編成功。 |
| 文字、群組與路徑套色 `mixed*` | Multi-select 和 Shift 點選或觸控均可經 lamp／deck 增減 ferry，經 pier／gates／jetty 增減 wharf，另可切換單一路徑 cliff。排除後只改 quay；重新加入並排除 quay 後其他物件同時套色。分別測單選文字與多選，三個文字子節點的明確色與繼承色統一為 #216FA6，描邊與布局不變。Undo 還原 #B83290、#284360、#917900，Redo 與新環境重開一致。 |
| 原始測例 `provided*`、`harbor*` | 顯式與隱式透明度皆能一次復原與重做。Save As 及 Save 下載重開，四個物件各可編輯。兩上排內點為 (18,115,168,255)，下排、四個描邊、凹口及邊緣均符合取樣值。重開後繪製新矩形、復原重做、固定色票填紅，(105,94) 實測為紅。390 觸控續切 320，非法色值和中斷 JSON 可修正，主帆改成 #38B37B，右帆與太陽原色不變。 |
| 圖形與圖層 `drawing*` | 矩形與路徑成組、移動、解組、各步復原重做正常。線段 x1 輸入 0.61in 得 58.56。拖曳新增線和矩形，切換圖層、隱藏再顯示，新增 Bouys 後改名 Buoys，繪製 33×24 矩形，另存重開仍可往右移動。 |

## 重播與證據

在本目錄執行 `bash replay.sh` 會在 `repeat/` 產生新結果。可使用 `ONLY=320 OUT=repeat-320 node after.cjs` 或 `ONLY=320 OUT=repeat-320 node edges.cjs` 分別最短重播兩類失敗。完整重播使用全三尺寸，依序建立後續程序需要的原生 JSON 與 SVG。驗收期間已逐個執行相同套件，並檢查重播腳本語法。

`results.json` 收錄各尺寸實際測量、動作及證據索引，`raw/rendered.json` 記錄獨立解析的尺寸、圖層、屬性、像素和繪圖位置。初期操作探索中的選擇器歧義、物件遮擋、群組與圖層標記、座標矩陣、取消後桌面選單仍展開等均保留原始紀錄；正式結果使用上表已完成的流程。`raw/upstream*` 與 `raw/oldEdges*` 中的原上游下載錯誤由獨立紀錄列出。
