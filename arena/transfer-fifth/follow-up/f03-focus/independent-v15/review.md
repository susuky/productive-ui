# SVG-Edit v15 獨立驗收

**FAIL**　合法寬度草稿 `0.5px` 按下方向鍵後會寫出 `width="-0.5"`，矩形立即消失，另存 SVG 和新環境重開都保留負值。三種尺寸各自重現。這違反本輪合法單位草稿、數值箭頭及下限的驗收條件。

## 重現與判定依據

1. 從 `reviewed-v15/site/index.html` 的主選單開啟 `Harbor.svg`，選取左上紅色矩形 `brick`。原尺寸為 41×31。
2. 點寬度欄，Ctrl+A，逐字輸入 `0.5px`，直接按 ArrowDown。
3. 觀察紅色矩形消失，屬性寬度變成 -0.5，Chromium 回報負寬度無效。以 Save As 下載，在全新 context 重開該檔，仍為 -0.5。相同草稿的向下按鈕呈停用狀態。
4. 三尺寸原始證據位於 `comparison-v15/{1440,390,320}/compare/`。查看 `cmp-3.png`、`cmp-3.svg`、`XML-cmp-3.png`、`cmp-3-reopened.png`、`run.json`。上游同路徑根為 `comparison-original/`。兩版各自從未修改的供應入口載入。

| 矩形原寬 41，三尺寸一致 | 原上游 | v15 | 判讀 |
| --- | ---: | ---: | --- |
| 逐字 0.5px → ArrowDown | 0 | **−0.5** | 新增負值與瀏覽器錯誤，下載與重開也受影響 |
| 逐字 0.5px → 向下按鈕狀態 → Enter | 停用，0 | 停用，0.5 | 兩版本均未強制點停用按鈕 |
| 逐字 0.5 → ArrowDown | 0 | 41 | v15 仍保留草稿，未送出 |
| 逐字 1.5px → ArrowDown | 1 | 0.5 | v15 保留小數 |
| 逐字 0 → Enter | 0 | 0 | 既有行為，零寬不繪製。上游及 v15 原檔見 upstream 與 revised 的 invalid/width-0.svg |
| 整段貼入 −4 → Enter | −4 | −4 | 既有問題，兩版均輸出無效負值 |
| 逐字 −4 → Enter | 414 | −4 | 原上游輸入減號即彈出錯誤，後續 4 附加在 41。v15 允許送出負寬 |
| 逐字 −0.3cm → Enter | 41 | −11.34 | v15 實際換算約 −11.33858，下載四捨五入後保留負值 |

原上游下載同時有空檔案控制代碼讀取 name 的錯誤。v15 的正常存檔與取消流程未出現此錯誤。角度欄 181、−181 與不透明度 108、−7 在 v15 都會恢復原數值。數值 0.5px 可以合法呈現，負寬度才是本次阻斷點。

**來源說明。** 初判固定後才讀取 678 檔來源中的相關程式。`src/editor/components/seSpinInput.js` 第 53、92–108、159–168 行顯示內層 Elix 預設 min=1。鍵盤處理單位草稿時直接換算並減去 step，提交檢查只看外層元件的 min 與 max。`src/editor/panels/TopPanel.html` 第 100–103 行的寬高欄未指定外層 min。`src/editor/dialogs/se-elix/src/base/NumberSpinBox.js` 第 170–178、208–224 行則會限制按鈕並檢查步進結果。建議所有步進入口共用相同的邊界判斷，對寬高拒絕負結果，保留合法小數及可為負的 X、Y。重驗時應要求鍵盤與按鈕在下限有一致行為、SVG 無負寬高、可 Undo／Redo、可下載重開。

## 已完成的主流程

三種尺寸共 57 組、2,032 個檢查，111 份原生 SVG 及 6 份調色盤 JSON。主流程均通過。另行記錄的上下限、第三位精度與上游對照納入總結判定。各組詳見 `results.json` 的 screens、comparison 及 supplement。

| 範圍 | 實際操作與結果 | 原始目錄 |
| --- | --- | --- |
| 文件 | 空白→Harbor.svg 222×194、Harbour 圖層→Loft.svg 207×171、Loft 圖層。兩次切換均 Undo／Redo，核對檔名、畫布、圖層、物件與 Save／Save As。取消選檔不變，新 context 將 gate 左移再存檔。 | first 每個尺寸下的 documents |
| 組字與游標 | 既有 MILO 與新文字立即連續鍵入、插字、退格。Chromium Input.imeSetComposition 和 Input.insertText 模擬注音，取消、連續提交「海」「風」及「平」「安」。每次操作前重回文字欄，另測焦點離開後 Ctrl／Meta+Z、Y、Shift+Z 及工具列一次只還原一筆。 | first/fast、revised/ime-Control、ime-Meta、input-Control、input-Meta |
| 排版 | CAPE／WEST 明確換行、LARK／BAY 相對 dy、DUNES 五組逐字 X／Y。另存並新 context 開啟後只移動游標不改內容、字形位置或歷史，實際插字可復原。方向鍵、觸控拖曳、X／Y 屬性、逐步 Undo／Redo、下載與重開續移均核對實際每字位置。 | revised/text-bank、text-moss、text-trail、glyphs |
| 數值 | 以 96 px/in、25.4 mm/in、72 pt/in、6 pc/in 及畫布寬高計算。七種單位逐字、整段與系統剪貼簿 Ctrl+C、Ctrl+V 三種輸入，Enter、Tab、換物件，各次單步復原重做。每個尺寸十個原生檔逐份新環境重開。 | first/units、extended/1440/unitmatrix、serial 手機 unitmatrix |
| 微調與焦點 | 小數及單位草稿按鍵、按鈕與 Escape。重複 ID 保留原值、合法 ID、class、Tab、改選路徑後方向鍵及再輸入，存檔重開可續編。Tab 到工具列後 Enter／Space 連續復原重做，Escape 返回畫布，滑鼠或觸控按下即回畫布。手機橫滑保持文件不變。 | revised/spinner、identity、first/focus |
| 繪圖 | 原生圖層命名提示加入 Coral，矩形及直線拖繪，旋轉 27.5 度、Undo／Redo、群組、解組及重開。未出現無效 transform 或瀏覽器錯誤。 | revised/drawing |
| 調色盤 | 建立 Jade、套色、改名 Echo、移動矩形、改色、排序、再套色、移除色票、刪除整組、匯入、同名再匯入。十一筆依序全部 Undo 與 Redo，另測無修改提交及同環境新分頁。重名產生 (2)。 | first/timeline |
| 文字可見性 | 點中 tspan、群組子物件和單一路徑，以 Multi-select、Shift、觸控加入、排除和上色。已排除者不變。單選和多選的填色、描邊、Undo／Redo、實際 JSON 新環境匯入、再下載及重開續編。另以粗體測例混合直接屬性、繼承及 inline style，重開續打 Z9。 | revised/mixed、extended/visible、extended/pixels.json |

原生 SVG 由獨立 Chromium 頁面載入，另由 Python ElementTree 解析根元素及重複 ID。三段粗體字 BO、AT、99 的新填色 #0A7AA4 與描邊 #D61B74 在三尺寸的渲染中，分別有 151／164、105／120、74／106 個完全符合的像素。復原後三段原色及原描邊也在各自區域可見。實際下載的 `old.svg`、`bright.svg` 及 `typed.svg` 可直接比對。

來源對應如下。

- `packages/svgcanvas/core/elem-get-set.js` 的 setColorMethod 遍歷文字及群組後代並交由同一屬性修改命令處理。`src/editor/panels/PaletteLibrary.js` 的 commit 將調色盤變更加入畫布歷史。
- `src/editor/EditorStartup.js` 的組字起止明確包住一次命令，取消還原原節點。keydown 將文字欄與 body 的歷史捷徑交給同一組命令。
- `packages/svgcanvas/core/undo.js` 逐項調整父層座標清單及帶有座標的子節點。`packages/svgcanvas/core/units.js` 的 convertUnit 使用 shortFloat。單位草稿 19.625px 增一顯示 20.63，2.327pc 增一顯示 38.23，鍵盤與按鈕一致。保留較嚴格的初始精度檢查紀錄，原契約要求保留小數，未指定三位精度。

## 首次結果及重播

`preliminary.md` 在閱讀來源及原上游前固定。各目錄以「批次／尺寸／案例」組織。每個 run.json 保存操作、選取、焦點、歷史、屬性、字形、角度、下載建議名稱、錯誤與實際判定。首次探索腳本及其終端紀錄也保留。

- 第一次以 Orbit.svg 普通群組測試時，觸控選到最外群組。Harbor.svg 以明確圖層測試單一物件。屬性改至 107.25 後，圓形覆蓋矩形中心，續編改點矩形未遮擋區域。
- 工具列分別遇到開檔選單仍在關閉、側欄同 ID 分布在兩層元件，以及群組按鈕名稱猜錯。後續用實際可見控制項，開檔後先選取工具再另存。沒有強制點擊或額外延遲。首次負寬探針試圖操作停用按鈕的錯誤保留在 sides-*/，後續 comparison-* 先記錄停用狀態再按 Enter。
- 初始座標檢查漏掉平移矩陣，以及將整串座標轉為 Number 導致輸入 NaN。後續使用 SVG 實際變換與首項數值。未指定字體時，編輯器與獨立瀏覽頁面使用的預設字體不同，後續在同類環境內分別比較匯出前後。文字 Undo 後回到 body，再次測試時每次明確重新進入文字欄。
- 剪貼簿跨視窗共享，首次並行手機矩陣的 24.75pt 貼成了另一視窗的 18%。兩個尺寸逐一執行後各 116 項全過。上游第一次復原後原矩形 ID 不存在，後續用每項開新文件的同一支對照腳本，保存失敗和完成兩批資料。

`./replay.sh` 重新執行主流程、數值補測、像素判讀及上游對照。`./replay.sh regression` 單獨重播兩版的邊界問題。每次都在本目錄下產生新的 replay-* 資料夾，查看其中的 results.json 及 run.json。使用原有 Playwright Chromium、Python 與 Pillow，手機以原生 tap 和 Input.dispatchTouchEvent 操作。未修改產品狀態、viewport 或固定版本。

已實際執行最終的 `./replay.sh regression`，重播紀錄為 `replay-check.log` 及 `replay-Otd4Fpcd/results.json`。三尺寸兩版的畫布、下載及重開各自再次一致。全套主流程以同一批測試程式分段執行，保留首次結果及修正後批次。
