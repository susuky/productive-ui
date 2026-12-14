# SVG-Edit v22 獨立驗收

**判定為未通過，阻擋項目只有一項。** 不透明度輸入小數時，欄位保留小數，畫布立即截成整數百分比。原生下載與全新瀏覽器重開延續截斷結果。在 1440×900、390×640、320×480 都能重現。調色盤、原生歷史、文字選區與組字取消、文件切換及重開續編均通過這輪對應檢查。原有多行文字攤平行為仍在，這輪已能復原。

## 阻擋項目與重播

以 tidal.svg 開啟 224×216 畫布，選左上矩形 barge。點不透明度欄，Ctrl+A，逐字輸入下表數字後立即步進。上下限分別為 0 與 100，步長 5。按鍵或按鈕當下就讀取畫布，再以原生工具列 Undo、Redo，重新選取，Save As，關閉 Chromium，另起全新程序後原生 Open 並重選。各尺寸結果一致。

| 草稿與操作 | 欄位當下 | 正確 SVG 比例 | DOM、重做、下載及重開 | 重選欄位 |
|---|---:|---:|---:|---:|
| 0.85，鍵盤向下 | 0.85 | 0.0085 | 0 | 0 |
| 98.9，上按鈕 | 98.9 | 0.989 | 0.98 | 98 |
| 2.55，下按鈕 | 2.55 | 0.0255 | 0.02 | 2 |
| 47.5，鍵盤向上 | 52.5 | 0.525 | 0.52 | 52 |

第一列使有顏色及描邊的矩形完全消失。原始檔為 alpha-各寬度/opacity0.svg 至 opacity3.svg。相鄰 steps.jsonl 中 0-commit、0-undo、0-redo、0-choose、0-fresh 可逐步核對，附畫面。edge 的 n00、n01、n03 另有不同草稿。問題直接違反 REVIEW-v22 的「邊界與草稿提交」及「帶小數與合法單位的數值箭頭增減保留小數部分」。

**成因與上游區別。** reviewed-v22/source/src/editor/panels/BottomPanel.js 第 158 行在 handleOpacity 中以 Number.parseInt 讀取數值後除以 100，造成提交當下的損失。原上游相同的 2.55 配下按鈕、Enter 都落在 0.02，97.3 配 Tab 也落在 0.97。97.3 配 ArrowUp 上游會落在 0.09，v22 改善至 0.97，欄位仍為 97.3。整數截斷屬於既有缺陷，這輪直接要求的數值一致性仍未達成。另需注意 packages/svgcanvas/core/svg-exec.js 第 280 行以 shortFloat 匯出純數值，units.js 第 123 行起依文件小數位數四捨五入，原生檔實際幾何為兩位小數。保留小數百分比時須同時保留其對應的比例精度，才能重開續用。

## 其他驗收結果

| 範圍 | 實測結果與證據 |
|---|---|
| 調色盤與交錯歷史 | palette 在三尺寸新增 Estuary，填色、右移、改名 Delta 19、改色、排序、移除、重名匯入及刪除。九次 Undo、九次 Redo 逐步比對名稱、色序、選項、圖形、位置、檔名與歷史。未改儲存不增加歷史。重名為 Delta 19 (2)。同設定檔重開仍在。新 Chromium 匯入原生 Delta19.json，色序為 #664EB2、#5B864C。 |
| 文字上色與選取 | Multi-select 和 Shift 在群組子圖形、路徑、tspan 上加入與排除。最終 Shift 選取 barge、crane、wave，排除 stern。改色後明確填色、繼承填色、兩行三段文字顏色一致，描邊與字形位置不變。Undo 還原差異，Redo、下載及重開保留結果。96 dpi 對 shift.svg 兩行內部取樣，各尺寸分別有 42 及 91 個完全符合 #5B864C 的像素。 |
| 文字輸入與歷史 | edit、repeat、cursor 實測 mamma77、ABAAB／MVWWQK、bebe／east、TIDE 的快速連打、中段插入、反向與正向替換、Backspace、Delete、剪貼及重複字元。Undo 保留選區與方向，Redo 回提交後游標，分支輸入會捨棄舊 Redo。Ctrl／Meta+Z、Y、Shift+Z、工具列、撤回後重進文字再 Redo 可續編。跨物件或色票 Undo／Redo 時選區仍在。 |
| 組字、游標與跨行選區 | cursor 有跨行正向 [3,8]、反向 [2,6]。組字 ㄈ、ㄈㄥ 後取消，原文字、方向、排版、每字反白與歷史還原。立即輸入 j 正確取代原選取。再取消、提交銀及風、前後復原均有記錄。以 getExtentOfChar 的位置核對畫布游標與反白路徑。 |
| 幾何與欄位 | measure、edge、display、units 逐字鍵入、整段插入、Ctrl+V，含 px、mm、cm、in、pt、pc、%、Enter、Tab、移至其他物件、Escape、按鍵及按鈕。以每英吋 96 px、每英寸 72 pt 或 6 pc、畫布寬 224 計算。圓角 2.35 mm 與 0.235 cm 均為 8.88188976 px，原生檔同為 8.88。0.137 mm 向下保留約 0.518 px，負尺寸拒絕，零尺寸與負座標可用。角度、描邊及圓角邊界均有獨立一步歷史和新程序重開。 |
| 屬性、焦點與文字位置 | files 包含重複 ID 被拒、Fluke47 及 amber delta 復原重做與下載、跨物件方向鍵和續打。Tab 進入工具列後 Enter／Space 保留焦點，Escape、滑鼠及觸控完成後返回畫布，橫滑不改歷史。TIDE 逐字 x/y 經右移、拖曳、X=23.5、下載重開後 x 為 23.5 46.5 71.5 96.5，變換位移為 (27,-7)，再下移為 (27,-6)。多行及相對 dy 的純導覽無排版或歷史變化。 |
| 檔案和繪圖 | transition 桌面、docs 手機驗證空白→A、A→B、復原重做，對照尺寸、圖層、檔名、原生 Save／Save As 和取消選檔，重開後再移動。drawing 從空白繪出矩形、線和新文字，連續組字、旋轉 26.75°、寬高 73.5×46.25、群組及解組。layers 新增 Cloud9 並復原、重做、另存、新程序重開。 |

### 多行文字的實際限制

雙擊第二行或用手機文字工具點第二行，Home、右移七次、Shift 加右移兩次，將 WW 改成 T。改後 #wave 只剩單行 ABAABMVTQK，原三個 tspan、第二行位置與不同字色消失。相對 dy=23 的 #pier 修改時也會攤平。這項情形在原版完全相同。原上游隨即 Undo 會將整份剛開的文件撤回。v22 的 Undo 會正確復原原始子節點、樣式、排版、選區與方向，Redo 再呈現單行編輯。直接保存已攤平的版本，重開後也只有單行。

REVIEW-v22 逐項要求「原始排版可復原」、「純導覽保持原排版及歷史」和「實際編輯可復原」，上述三項實測通過。來源 packages/svgcanvas/core/undo.js 第 196 行將編輯值指定給 elem.textContent。history.js 第 399、439 行分別恢復變更後、變更前的子節點。這是原上游既有的內容編輯限制，納入使用紀錄，不另列為本輪退步。

## 方法、首次失敗和資料範圍

固定入口為 ../reviewed-v22/site/index.html，檢視來源在 preliminary.md 固定之後。未讀舊作者結論。以 Google Chrome for Testing 159.0.8154.6、Playwright 1.65.2、Node v24.15.0 操作。每次 boot 先關閉瀏覽器程序，再啟動新 Chromium。一般重開同機設定使用同一 context 的新頁面。手機為 isMobile、hasTouch，真實 CSS 寬高及視覺縮放 1。桌面滑鼠、鍵盤，手機 tap、CDP touch、外接鍵盤。建立、選取、編輯、歷史全部由 UI 完成，唯讀 DOM 與歷史觀測。選檔取消使用 Playwright filechooser.setFiles([])。

實體剪貼簿由同瀏覽器受權本機頁面寫入，編輯器按 Ctrl+V，每種尺寸 measure 都錄得 5 次 isTrusted=true 之 paste。使用 CDP Input.imeSetComposition 和 Input.insertText。每尺寸 cursor 實錄 16 次 compositionstart、36 次更新、16 次結束，Chrome 將開始、更新、beforeinput、input 標記為 trusted，結束事件標記為 false。事件資料及取消前後選取完整保存在 steps.jsonl。

保留首輪錯誤於 preliminary.md 和 results.json 的 testAttempts。最初本機安全網址未引發 filechooser，改用指定 helper 的 editor.test 靜態檔方式。手機雙點只選到物件，改以文字工具觸碰。微小矩形連續縮至 0.42×0.372 後中心點觸碰無法重選，edge 每例從原始圖形另開。測試腳本繪圖座標 y 與快捷鍵函式同名，drawing 已更正；首次新增圖層的 prompt 無名稱，layers 送入 Cloud9。桌面極快連按選單偶發操作未開啟，原版也會重現；transition 只在檔案選單操作前留 170 ms，逐次保留可見證據。文字鍵入及歷史操作沒有加入等待。上游下載有 8 個讀取 null.name 錯誤，v22 的瀏覽器錯誤紀錄為零。

原生輸出合計 264 份 SVG，含 v22 的 256 份與上游的 8 份，另有 3 份調色盤 JSON。含首次嘗試保留的檔案。每份 SVG 都以 XML ElementTree 解析，Rsvg/Cairo 按 96 dpi 獨立渲染；9 份刻意回到空白，其餘皆有可見像素。無重複 ID、非有限數值、負尺寸或解析失敗。逐件屬性與圖片索引在 native-readback/readback.json。results.json 另含各尺寸操作比對、首輪失敗、檔名與上游結果。

## 直接重播

在專案根目錄執行。rerun.sh 建立獨立的 rerun.* 目錄，不覆蓋原觀察。

```bash
cd .artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/independent-v22
bash rerun.sh alpha 1440 390 320
bash rerun.sh upstream 1440
```

要逐項重播可依需要指定入口。

```bash
for group in palette cursor edit repeat files drawing layers edge measure
do
  bash rerun.sh "$group" 1440 390 320
done
bash rerun.sh display 1440
bash rerun.sh units 390 320
bash rerun.sh transition 1440
bash rerun.sh docs 390 320
```

編輯器固定靜態站和臨時剪貼簿伺服器由 host.cjs 隨每個執行程序啟閉。render.py 以 /usr/bin/python3 執行，results.py 可重新彙整已保存的原始紀錄。
