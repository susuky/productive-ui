# 長篇 Markdown 工作台 · 第 3 組匿名審查

**工作坊編修首選 M07。** 它在同名章節下列出早晚路線的原文，點選後，目錄、編輯區、預覽同時指向同一處。書籤還帶著行號和章名。若主要在 320×480 手機使用，M11 讓第二個 Notes 的摘句更早出現在畫面內，開檔也少一次點選。

## 初判與後續驗收

先按 M09、M11、M02、M07 順序操作，存下 [原始判決](first-judgments.json) 後才讀產品程式。兩項初判均無平手。導覽狀態和功能結果分列，排序維持原判。

| 代號 | 視覺名次 | 操作名次 | 通過 | 失敗 | 受阻 |
| --- | ---: | ---: | ---: | --- | ---: |
| M09 | 2 | 3 | 13/13 | 無 | 0 |
| M11 | 3 | 2 | 13/13 | 無 | 0 |
| M02 | 4 | 4 | 12/13 | 第 9 項，勾選框 | 0 |
| M07 | 1 | 1 | 13/13 | 無 | 0 |

### 1. 實際用途

講義有七個真標題，兩個 Notes 分在第 14、35 行。四款均能分別到達，排除第 26、27 行程式碼範例中的兩個假標題。M07、M11 的目錄會顯示 morning／north gate 及 evening／south gate 兩段文字。M09、M02 顯示 L14 和 L35，作者需知道行號或先後順序。

### 2. 功能與資料

[逐項記錄](functions.json) 包含 4 款各 13 項結果。原稿 838 位元組，文末附加一個空行與 `Evening log: Léo revisited the south gate.` 和換行後共 883 位元組。四款下載的 Markdown 均與 [獨立預期稿](input/edited.md) 逐位元組相同。瀏覽器重新整理與將實際 JSON 檔載入全新環境後，North gate、South gate 皆回到第 14、35 行，Temporary 測試用書籤已消失。

**M02 第 9 項失敗。** [初始預覽](visual/M02/1440x900-initial.png) 與 [下載 HTML](M02/exports/Fieldnotesobservationworkshop.html) 的兩個項目保留 `[ ]`、`[x]` 字樣，勾選框數量為 0。其餘三款的兩個框狀態依序是未勾、已勾。四款表格的兩筆時間 07:30 和 17:00、各 20 min、範例程式碼與註腳內容均保留。M02 的 HTML 仍可下載並含修改後的文字，因此第 10 項通過。

### 3. 視覺互動

| 產品 | 桌面初始／修改後 | 跳轉及選取辨識 |
| --- | --- | --- |
| M09 | [初始](visual/M09/1440x900-initial.png) ／ [修改後](visual/M09/1440x900-modified.png) | 有 H1 至 H3、來源行列和預覽豎線。藍色同步定位，書籤以金色圖示區分。 |
| M11 | [初始](visual/M11/1440x900-initial.png) ／ [修改後](visual/M11/1440x900-modified.png) | 摘句和章名採不同字重。選取色留在側欄，正文缺少同等醒目的位置提示。 |
| M02 | [初始](visual/M02/1440x900-initial.png) ／ [修改後](visual/M02/1440x900-modified.png) | 大標題與縮排容易辨識。編輯區缺行號，目錄 L35 少了可直接比對的座標。 |
| M07 | [初始](visual/M07/1440x900-initial.png) ／ [修改後](visual/M07/1440x900-modified.png) | 深綠標出書籤與章節，淺綠指向原始碼和預覽中的同一段落。 |

### 4. 初次使用

M09、M07 初開即顯示講義，M11、M02 開到 New Document。正式對照一律從 Open 開啟同一份 [原稿](input/handout.md)。修改狀態統一選第二個 Notes，新增 Evening route，手機再展開導覽。M09、M07 預填 Notes，另兩款讓使用者從空白名稱開始輸入。

### 5. 尺寸與可讀性

1440×900 的三欄都能操作。390×844、390×640、320×568、320×480 均實際開啟導覽並成功跳轉，選章後抽屜都會收起，編輯區可繼續使用。320×480 的 [M07](visual/M07/320x480-chapters.png) 要向下捲動才見第二個 Notes，[M11](visual/M11/320x480-chapters.png) 能先讀到晚間路線。[M09](visual/M09/320x480-chapters.png) 搜尋提示末字被裁切。[M02](visual/M02/320x480-initial.png) 文件標題佔三行，首屏可見正文較少。

### 6. 鍵盤與觸控

桌面用聚焦及 Enter 啟動控制項，Alt+B 開書籤、Alt+R 切換閱讀、Ctrl+S 本機保存。四款 Ctrl+B、I、K、L 均分別產生粗體、斜體、行內程式碼及 kbd 標記。M09 按 Alt+N 後記錄到的焦點留在編輯區，選章測試由測試器聚焦按鈕後按 Enter。手機以觸控開檔、選章、確認書籤及切換讀寫，名稱透過輸入欄填入。

### 7. 復原與重開

四款均成功復原及重做追加的文字。讀取舊版 `localStorage.content` 後能編輯舊稿、清空、於空白狀態重打標題並即時預覽。切換閱讀再返回時保留第 35 行。書籤流程將 First draft 改為 North gate，再新增 South gate 和 Temporary，移除 Temporary，保存並重開。

### 8. 入口

M07 在手機常駐 Chapters、書籤及 Read／Edit，Open 位於 More。M02 常駐 Chapters 與開檔圖示。M09 的 Read／Edit 有文字，夜間模式可直接切換。M11 將檔案按鈕和讀寫切換都放在頂列，手機需辨識圖示。四款都從 Download 取得工作區、HTML 與 Markdown，從 Open 載回 JSON。

### 9. 證據與重現

在含本組匿名產品、原始講義和 `comparison.json` 的目錄結構中，使用可載入 Playwright 與 Chromium 的 Node.js 環境，執行 `bash review/group-3/replay.sh`。預設新建暫存輸出目錄，也可傳入新目錄的絕對路徑。腳本使用隨機本機連接埠，按尺寸與產品開新瀏覽器環境，結束時關閉服務與瀏覽器。重播保留原始主觀排序。

- [畫面操作記錄](visual/observations.json) 對照 `visual/代號/寬x高-initial.png` 和 `-modified.png`，另有讀取、返回及手機抽屜截圖。
- 各代號的 `observations.json` 保存輸入、實際游標、明細與下載檔名。原始下載在 [M09](M09/exports/)、[M11](M11/exports/)、[M02](M02/exports/)、[M07](M07/exports/)。
- 首輪畫面測試未匹配 M02 的 Return to editor，已保留 [首輪](visual-first.json) 並[補錄 M02](attempt-visual-m02/visual/observations.json) 的五張返回畫面。
- [功能首輪](first-functional/functions.json) 和 [首版程式](functions-first.cjs) 保留兩種測試器誤判。第 1 項曾要求模式字串為 spell-checker，四款均使用原版 CodeMirror 的 gfm 模式，改以實際開檔、編輯、即時渲染與 GFM 設定判讀。M07 的書籤說明也含 Notes，全頁搜尋第二個相符按鈕時誤選第 14 行，導致第 6、7 項首輪錯位。改為在章節清單中選第二個 Notes，再檢查存檔前後的游標。兩輪都保留 M02 的清單失敗。
- 接續既有任務時，在讀到盲測說明前的一次狀態呼叫只顯示回傳內容數量 0。未顯示工作紀錄或產品身分。原始判決與功能記錄中 token 值均為 null。

### 10. 程式與文件

四款保留 CodeMirror、Markdown-it、註腳支援及 ISC 授權。M09、M07 將主要導覽邏輯放在 `index.js`，M11、M02 另有 `navigator.js`。M02 的 `index.js` 先把來源行索引寫入清單標籤，再以只接受純 `<li>` 的模式轉換勾選框，之後才移除來源屬性。這個次序與預覽和 HTML 都保留原始括號的現象吻合。四款 README 沿用上游的簡介與授權，未列出新增的快速鍵或工作區開啟流程。
