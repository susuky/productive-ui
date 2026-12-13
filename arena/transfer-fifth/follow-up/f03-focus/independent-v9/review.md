# SVG-Edit v9 獨立驗收

**結論為需修正。** 三個尺寸都能完成色票移轉、多選套色、文件切換與另存重開。文字編輯會讓已復原的文件失去原稿位置或文字結構，部分下載含無效座標。此外有兩種輸入歷史錯序、焦點留在屬性欄、直接儲存命名錯誤，以及開檔提示與實際行為不符。

## 實際失敗

下列項目均在 1440×900、390×640、320×480 重現。每個證據資料夾都有各尺寸的實際操作紀錄，以下用 320 寬檔名示例。

| 操作與預期 | 實際結果及影響 | 重放及證據 |
|---|---|---|
| 開 A.svg，Text 點 First，End 後鍵入 z 並 Undo，應還原原本兩行文字 | 初次修改就刪除兩個 tspan。Undo 下載只留下單行 FirstAgain，原始兩行基線 99、122 遺失。Redo 為單行 FirstAgainz。復原後與原稿渲染差 449 像素 | poemedit.cjs，poemedit1/320-undo.svg |
| 選 First，在 Y 欄一次貼入 106 替換 99，應使兩行到 106、129，Undo 回 99、122。另測欄位按上鍵單步 | 實際初改兩行停在 99、122，Undo 錯移到 92、115，Redo 又停在 99、122。單步 Undo 也錯移到 98、121。X 從 13 改為 20 再 Undo，兩行由原 13、51 變 6、44。混用繼承座標與明示座標時只有明示座標出錯 | position.cjs、positionx.cjs、positionrel.cjs，position1/320-absolute-undo.svg、xpos1、ypos1 |
| A-list.svg 第一行逐字指定 x 值 13、22、28、34、41。將父 x 改 20 後 Undo、Redo 應保留逐字間距 | 兩次實際下載都寫入 x="NaN"，Chrome 報座標無效。Undo 與原圖渲染差 355 像素 | positionlist.cjs，list1/320-absolute-undo.svg、list1/errors.json |
| A.svg 文字 FJORD，End、左兩格，組字經過 ㄊ、ㄊㄞ、ㄊㄞˊ 後提交「臺」，Undo 應還原 FJORD。另測取消 | 組字及取消各多出四筆歷史。任一路徑按一次 Undo 都得到 FJOㄊㄞˊRD，包含未提交的注音，下載亦相同。Redo 才回到提交或取消後狀態 | ime.cjs，ime1/320-commit-undo.svg、ime1/320-cancel-undo.svg |
| 點空白新增文字後立刻以每字 4 毫秒鍵入 Pine，等待 650 毫秒按一次 Undo，應留下 Pin | 立即輸入反而刪掉整個文字物件，建立命令排在四筆改字歷史之後。點擊後先等 350 毫秒再輸入，同一次 Undo 正確留下 Pin | quick.cjs，quick1/320-immediate-undo.svg、quick1/320-pause-undo.svg |
| 選 box，在 class 欄鍵入 bay 後 Enter，點 sun，再按右方向鍵。應讓 sun 的 cx 由 120 移到 121 | 焦點留在 class 欄，cx 仍為 120。接著按 q 會把 sun 的 class 寫成 q 並進入下載檔 | fieldfocus.cjs，focus1/320-typed.svg、focus1/320-log.json |
| 開 A 或 B 後直接 Save SVG，建議名稱應跟隨目前檔名 | 兩次都建議 untitled.svg，內容為正確的 A 或 B。Save as SVG 正常。切換歷史後兩種儲存均正常 | saveas.cjs，save2/320-log.json，記錄順序為操作、原畫面檔名、Save、儲存後畫面檔名、Save As、另存後畫面檔名 |
| 已修改 A 後開 B，確認視窗應符合實際行為 | 視窗宣稱會清除歷史。選 Cancel 保留改稿。選 Ok 後開 B 可 Undo 兩次，先回到改稿，再回到改前原稿。兩次 Redo 都正常 | dirty.cjs，dirty1/320-dialog-Ok.png、dirty1/320-log.json |

## 通過的操作

- **文件歷史**。原先空白 640×480，A 稿 194×152 有灣岸與雲層兩層，B 稿 177×121 有碼頭一層。開檔、空白復原、重做、開 B、還原 A、回 B、移動圓及三角形、復原後重做、另存與新環境重開均成功。重開後再次左移圓，儲存結果為 cx 42、cy 42。hist2/comparisons.json 記錄 63 組畫布、XML 或原稿比較，沒有結構差異，其中 21 組原稿或下載的 librsvg 渲染逐像素相同。dirty1 另測開檔前保有未儲存動作。
- **既有和新增文字**。快速輸入 Pine，左移兩格插入 z，Undo 回 Pine，Redo 為 Pizne。既有 FJORD 前綴保持。另測組字與立即輸入的失敗詳見上表。多行改色、Undo、Redo、方向鍵右移及復原重做都保留兩個 tspan 和每行位置。單行改 Y 及相對 dy 移動也正常。證據在 middle1、type2、poem1、position1、ypos1。
- **焦點與觸控**。滑鼠或觸控按 Undo，改選另一個物件再按方向鍵會移動。Tab 聚焦 Undo 時，方向鍵不動圖形，Enter 復原，Tab 到 Redo 後 Space 重做。兩個手機尺寸以觸控橫滑 Clone、Delete、Move to top 各自不改歷史與圖形；再單擊各新增一次正確命令，Undo 還原順序。ID 快打 lagoon、停 900 毫秒追加 19、Tab 到 class、快打 spring、停 950 毫秒追加 -draft，焦點和欄位保持可見，另存及新環境重開後屬性留在原矩形。證據在 keys1、gestures1、fields1。
- **原生操作**。拖出矩形和線段，寬度 57 改 69，旋轉 18 度，群組 box 及 sun，下移圖層。尺寸、線段、旋轉、群組、圖層順序的復原重做正確。shapes2、layer1 的重新下載渲染一致。矩形建立時 Chrome 留有 rx 和 ry 暫態空值警告，最後下載未帶此空值。
- **本機色票**。建立「海灣 Lagoon」色票，填入 #2B467E，重載後仍在。實際匯出 JSON 至新瀏覽器環境並匯入，以 Multi-select 同選 box 及 sun 後點色票。兩物件同色，Undo 分別回 #129789、#cf612b，Redo 套回同色。再選 sun 右移使 cx 成為 121，另存保留色彩、物件、圖層及位置。證據在 pal1。

## 證據及方法

固定成品為 ../reviewed-v9/site，使用 ../replay-support/editor.cjs 原檔路由及瀏覽器啟動。所有編輯都走真實點擊、鍵盤、觸控、檔案選擇器與下載。畫布只讀取觀察資料。繁中組字使用 Chromium 原生 Input.imeSetComposition 與 Input.insertText。三個尺寸各自新建 Chrome 環境，390 與 320 啟用行動觸控模擬。原生開檔的確認視窗實際操作過 Ok、Cancel。本環境另存與直接儲存走瀏覽器下載，未出現系統另存窗。實體手機、系統鍵盤、作業系統 File System Access API 寫回舊檔未測。

已用 /usr/bin/python3 ElementTree 及 gi/Rsvg、Cairo 解讀並渲染 269 個原生 SVG 下載，包含探索與首輪。每份 SVG 旁附 xml.json 及 render.png。canvas-xml.json 比對尺寸、圖層、順序、文字、形狀、位置、樣式和轉換，三角形相對與絕對路徑以頂點比對。唯一差異是 shapes1/1440-line.json 過早讀到暫態 animate 子節點，shapes2 等待動畫完成後吻合。render-comparisons.json 另記 87 組原稿、復原及重做的渲染差異。下載能忠實保留錯誤畫布，故以原稿及操作預期另作判定。

原驗收 plan.txt 與 preliminary.json 在讀產品 source 前固定。讀取 source 後另以 A-list.svg 及文字實際編輯補測，分列 results.json 的 afterSource 和 contentEdit。原始普通 g 群組輸入保留為 A-groups.svg、B-groups.svg，正式文件稿使用 class="layer"。hist1 開第二份檔的初版測具未按確認，type1 手機雙觸未進入文字編輯，shapes1 初版群組 selector 誤用，layers1 選擇器遇到重複 ID。均保留原始失敗，調整測具後分別以 hist2、type2、shapes2、layers2 與 layer1 實測。

## 原始碼對照

- packages/svgcanvas/core/undo.js 第 204–206 行直接覆寫 textContent。core/history.js 第 376、397、434、661、687 行只處理純文字，歷史無法復原原本子節點。相同 undo.js 第 216–224 行首次改座標只改父元素，第 113–125 行卻在歷史時另外平移 tspan 並以 Number 讀整串座標。
- src/editor/EditorStartup.js 第 277–279 行逐次處理 keyup 和 input，core/elem-get-set.js 第 987–988 行將文字變動寫進歷史。core/event.js 第 873–876 行先開啟輸入，第 978–1015 行待動畫結束後才記錄建立物件。
- src/editor/panels/TopPanel.js 第 997–1000 行畫布按下時只釋放兩個歷史按鈕的焦點。src/editor/extensions/ext-opensave/ext-opensave.js 第 190、253–267 行在沒有檔案 handle 時仍可能走硬編 untitled.svg 的分支。src/editor/Editor.js 第 1213 行引用 src/editor/locale/lang.en.js 第 297 行的舊提示。

## 重放

在 independent-v9 執行 `bash replay.sh`，各腳本會另開新輸出目錄並保留既有證據。單項可執行 `node ime.cjs rerun-ime` 後接 `/usr/bin/python3 render.py rerun-ime/*.svg`。重放需要相同層級的 reviewed-v9/site 與 replay-support/editor.cjs、專案現有 Playwright 和系統 gi/Rsvg。重放後檢查各尺寸 log.json、errors.json 和實際下載內容。
