# SVG-Edit v13 獨立驗收

**FAIL。刪除一整份色盤後，按工具列 Undo 會撤銷上一個文件操作，色盤仍然消失。** 三種尺寸均可重現。以 REVIEW-v13.md 的「移除、Undo」為嚴格驗收條件。TASK.md 直接描述的多物件套色、單步復原和重做均通過。

對象為 2026-12-13T23:06:01.440832+00:00 凍結的 `../reviewed-v13/site/index.html`。先完成操作、保存 `preliminary.md`，再讀 `../reviewed-v13/source`，最後用同一腳本對照上游。

## 最短重現與原因

所有案例以本目錄的 `jettyB.svg` 開始。每個證據目錄都有逐步 `events.jsonl` 與 `summary.json`，路徑中的 WIDTH 取 1440、390 或 320。

1. **整份色盤刪除**。開 Palettes → New，輸入 Sea Coral 再 Save。Edit → Delete palette → Confirm delete。按工具列 Undo。刪除前後文件歷史深度均為 1，Undo 後深度為 0，文件由 jettyB.svg 變為 untitled.svg，清單只剩 Standard。見 `run-VWgXFL/WIDTH-palDelete/{removed,undo}.png`。另以改名、排序、匯出並重新匯入過的 Harbor Lights 重現於 `run-kESyjB/WIDTH-palette`。來源 `src/editor/panels/PaletteLibrary.js` 第 295–323 行的 remove、commit 直接持久化並刷新 UI，沒有記錄復原命令。
2. **Shift 加觸控**。點左上 barge，按住 Shift，觸碰群組內的 beam。兩個手機尺寸只選到 tug，預期為 barge 及 tug。見 `run-VWgXFL/WIDTH-touchshift/{single,shift}.png`。另以 CDP 在 touchStart 和 touchEnd 設 Shift modifier 重現於 `run-kESyjB/WIDTH-shift`。三尺寸使用 Shift 加滑鼠都通過，手機使用 Multi-select 也都通過。來源 `packages/svgcanvas/core/touch.js` 第 34–37 行將鍵盤修飾鍵固定為 false。
3. **旋轉重做的 SVG 診斷**。選 barge，在 Angle 鍵入 27 後 Enter，工具列 Undo 再 Redo。每個尺寸各兩筆 console error，分別是 rx、ry 收到空字串。見 `run-fTDwz5/WIDTH-angle`。重做後另存 `redo-angle.svg` 仍有正確旋轉，未留下空半徑。來源 `packages/svgcanvas/core/history.js` 第 410–412 行在 removeAttribute 前先寫入空字串。unapply 第 451–452 行則直接移除。
4. **小數步進**。選 barge → Width，輸入 7.7mm，按上鍵、Enter 後為 30.1。按下鍵、Enter 後為 29。直接輸入 30.1px 再按下鍵為 29.1，輸入無單位 30.1 再按下鍵為 29。見 `run-t3oxmW/WIDTH-spin` 與 `run-VWgXFL/WIDTH-step`。以步長 1 反向應回到先前數值判定，保留三筆差異。來源 `src/editor/components/seSpinInput.js` 第 147–158 行只對帶單位草稿自行換算，數字交給原元件處理。

最後三項有上游對照。相同 `check-16.cjs` 在 SVG-Edit 7.5.0 預建版 `run-MJ3Zm2` 和 v13 `run-ZNQOFd` 均重現 Shift 加觸控、旋轉空值及無單位小數下鍵。上游的 7.7mm 上鍵得到 8，v13 得到正確的 30.1。上游旋轉 console 訊息分別為 2、4、4 筆，v13 為 2、2、2 筆。這三項沿用了上游行為，較嚴格的數值與無錯誤檢查仍按原始結果計入。

## 檢查分母

正式矩陣每個尺寸採用每組最後完成的有效驅動，失敗項照計。分母包含實際 viewport、檔案和 console 等檢查。相同案例針對問題重現、探索、驅動修訂前的結果以及上游對照另列，不重複加總為正式結果。

| 檢查 | 通過／總數 | 證據 |
| --- | ---: | --- |
| 連續鍵盤 Undo／Redo、Escape、觸控、橫滑 | 38／38 | run-mVvw7Y |
| 逐字、整段、系統剪貼簿及 99 次下載重開 | 1008／1008 | run-mVvw7Y、run-mlNSiX |
| 新舊文字、IME 與 Ctrl／Meta | 150／150 | run-EfZaY8 |
| 逐字 x/y 清單、絕對 tspan、相對 dy | 225／225 | run-INh1La |
| 空白、A、B、Open、New、Cancel、下載檔名 | 102／102 | run-t3oxmW |
| ID、class、X、Y、旋轉及換物件續編 | 90／93 | run-XW5DLO、run-t3oxmW |
| 數值箭頭、取消、切換、最小最大值 | 21／24 | run-t3oxmW |
| 命名、改名、編輯、移除、復原、匯入匯出 | 30／33 | run-kESyjB |
| Multi-select、Shift 滑鼠、排除、實際上色與重開 | 159／159 | run-dbdYr0、run-2FcrjV、run-fTDwz5 |
| 桌面 Shift 點擊及手機 Shift 加觸控 | 7／9 | run-VWgXFL |
| 矩形、線、群組、圖層 | 36／36 | run-XW5DLO、run-kESyjB |
| **合計** | **1866／1877** | 57 組，0 中斷 |

桌面 622／625。兩個手機尺寸各 622／626。三尺寸共 6 筆 console 錯誤，0 筆未捕獲 pageerror，0 筆資源遺失。初判前全部腳本嘗試合計 2496／2600，9 次測試驅動中斷，18 筆 console 訊息，189 份原生 SVG 和 6 份色盤 JSON。每次執行都保留各自的新目錄，`results.json` 包含組別、每份檔案的相對路徑、錯誤與實際期望值。

**額外重開測試**將正式矩陣全部 147 份原生 SVG 逐份用全新瀏覽器環境開啟，畫一條線，確認線段數和歷史深度各增加 1。結果 147／147，0 錯誤，見 `all-reopen-T2Cn6T/events.jsonl`。另外 3 份調色盤 JSON 都能在新環境匯入並套用。另測同一儲存環境的新分頁可讀回名稱與顏色，`run-5yRE6H` 9／9，重播用 `node check-17.cjs`。上述額外對照及重開數不併入前述 1877 項。

## 實際操作

- Chromium 原生 1440×900、390×640、320×480。手機開啟 isMobile、hasTouch，CSS 尺寸取自 innerWidth、innerHeight。桌面滑鼠、手機 tap、CDP 觸控拖曳、鍵盤 Tab 和 Enter／Space。Shift 滑鼠另在手機 CSS 尺寸驗證。用清除選取後重新點物件再按方向鍵，檢查工具列退回畫布。原生 Tab 序列、每次焦點與文件歷史深度都在紀錄中。橫滑手勢由 Undo 區域開始，核對工具列捲動量增加、歷史不變。
- 自製 Waterfront 畫面 238×153，另一份 sunrise.svg 為 184×131 及 Light、Ferry 雙圖層。測試用瀏覽器檔案選擇器 Open 和 Save／Save As 下載事件。取消用原生 filechooser 的空檔案清單。檔名用 suggestedFilename 比對畫面。每份 SVG 用 Python ElementTree 讀取節點和 ID，以 librsvg 獨立產生同名 .svg.png。原始下載和渲染均保存。
- 文字用實際工具點選，直接快速鍵入，無為此增加的等待。CDP 原生 Input.imeSetComposition 與 Input.insertText 模擬注音組字、取消、連續提交。以 Ctrl 或 Meta 的 Z、Y、Shift+Z 驗證文字輸入與畫布歷史，復原後按需重新進入文字欄。位置量測採 getStartPositionOfChar 經螢幕矩陣轉回文件座標，再比對每一字。另存及新環境重開後 Home、End、方向鍵不增歷史，實際插字可復原。
- 每個尺寸逐字鍵入、整段 insertText、另頁原生 textarea Ctrl+C 及回到產品 Ctrl+V，各測 11 組。mm、cm、in、pt、pc 以 96 CSS px／in 換算，百分比按 238 或 153 計算。核對編輯前、草稿、Enter／Tab／點離、一步復原、重做、原生檔案和新環境座標。數值容差 0.035 px，字形定位 0.12 px。
- 多選對同一群組的 beam、bell 以及文字 green、blue 分別命中，驗證以父層加入及排除。路徑也加入再排除。上色後依 computed fill 比對已排除的物件和保留的選取。另測真正保留群組、文字和單一路徑一起上色、一步復原與重做。

## 可重播程序

在本目錄執行 `bash replay.sh`，需沿用有 Playwright 的專案及原路徑的 Chromium，Python 使用 /usr/bin/python3 的 gi 與 Rsvg。每支腳本使用獨立 run-* 輸出目錄，發現不符時回傳 2。最短重現可個別執行 `node check-12.cjs palDelete`、`node check-15.cjs angle`。兩版對照用 `node check-16.cjs` 及 `UPSTREAM=1 node check-16.cjs`。原始全批重開用 `node all-reopen.cjs`。只讀彙整用 `python3 collect.py`。`finish.py` 以原始目錄生成正式 JSON，只在目標檔不存在時建立。

`discover-01/log` 保留互動探索錯誤。首次試跑 `run-xg4U8C` 的桌面點擊被 Open 選單攔截，及 Undo 後未重新選物件。後續改用可點擊的實際目標並重新選取。`run-sT7gAv` 原來讀取失焦欄位，修正為讀取實際 SVG 字串。`run-EfZaY8` 桌面取消後已顯示選單，原驅動再按按鈕使選單關閉。`run-dbdYr0` 初次沒有第二次確認刪除。`run-cGNjdg` 初次讀取局部座標未含 transform。`run-INh1La` 首次 Ctrl+G 無作用，改用畫面群組工具。首次驅動未刪除，09、11 兩次命令收到 INVALID_ARGUMENT而未啟動瀏覽器，拆分到 10、13、14。
