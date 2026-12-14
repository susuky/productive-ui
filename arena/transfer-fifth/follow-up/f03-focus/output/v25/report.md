# SVG-Edit v25 文字選取、替換及復原

固定成品為 f03-focus/app/dist/editor，最後建置在 build-4。修補前六檔放在 before/，精確統一差異為 code.patch，從 app 根目錄按 -p1 套用。results.json 收錄各次實測的索引、觸控事件、重入 ID 時第一個字元前的原生選取、程式變更檔與讀回數。這是作者驗證。

## 判定

| 操作 | 1440×900 滑鼠 | 390×640 觸控 | 320×480 觸控 |
| --- | --- | --- | --- |
| 原上游匯出 Rose Quiet / Moss Glow / Tree Fox，進文字模式再雙擊首個 s | [16,20] 選中 Moss，改成 Fern Glow | 雙觸產生 [18,18] 插入點 | 雙觸產生 [18,18] 插入點 |
| 同內容緊湊檔及候選原生檔 | [10,14] 選中 Moss，改成 Fern Glow | 雙觸為 [12,12] | 雙觸為 [12,12] |
| 新樣本三種來源各 8 個字形左右側、行首尾、反向跨列、行內拖曳、全選、鍵盤及歷史 | 3/3 | 3/3 | 3/3 |
| 新樣本第二行 Lime Cove，選中 Lime 再輸入 Mint，重做後立即加 ! | 雙擊或拖曳，Mint! Cove | 拖曳，Mint! Cove | 拖曳，Mint! Cove |
| 逆向選區組字取消、海與灣連續提交、色票交錯、撤銷後分支 | 通過 | 通過 | 通過 |
| 連續 ID 重新點入，Ctrl+A / Meta+A 逐字替換 | 7/7、3/3 | 7/7、3/3 | 7/7、3/3 |
| 新 Chromium 重開、接續輸入與另存 | 10/10 | 10/10 | 10/10 |
| 原生 XML 與外部 96 dpi 渲染，最終下載檔 | 22/22 | 22/22 | 22/22 |

Playwright 使用本機 Chromium、isMobile/hasTouch、deviceScaleFactor 1。手機以真實瀏覽器 touch 事件與 CDP 多點移動操作，鍵盤與輸入法由 Chromium 發送，觸控尺寸為模擬視窗。上游及候選的手機畫布雙觸均無 click、dblclick。此手勢會把 Fern 插在 Moss 中間形成 MoFernss Glow，對照下載保留。手機選詞使用拖曳，單點放置游標。桌面雙擊選詞、三擊全選。全選替換保留編輯器整段改成單一文字的操作，Undo 還原全部 tspan。局部替換保留子節點、各自填色、明確 x/y 與相對 dy。跨行拖曳把新文字放到選區起點，保留終點行未選的內容。最終驗收範圍內沒有未處理的確定阻擋。

## 變更與原因

- packages/svgcanvas/core/text-actions.js 以 HTML 欄位的 UTF-16 索引作為編輯座標。SVG 原始內容另有 CR/LF 和縮排，渲染時普通空白可折疊。每個可見字形保存欄位起迄和基線所在列。游標、拖曳、反白與選字沿用同一對應。原雙擊把欄位索引套進有換行的 textContent，緊湊輸出又把上下行串成單詞。現在先以實際命中的字形界定同列，再交原生 Intl.Segmenter 分詞。三擊使用瀏覽器 detail，移除重入後阻擋真實雙擊的 300ms 計時。
- 同檔 replaceText 以實際選區對應原始文字節點。在原本的子樹副本上只換選中的文字，原節點留給既有歷史與色票命令。行尾右半與下一行左半可以對應同一欄位索引，選取會保存點擊的那一側。局部修改、回復及繼續輸入都依此定位。
- packages/svgcanvas/core/elem-get-set.js、packages/svgcanvas/core/undo.js 傳遞瀏覽器編輯前選取，沿用既有 ChangeElementCommand 與文件歷史。
- src/editor/EditorStartup.js 以原始選區和節點預覽每次組字，提交一次入歷史，取消恢復原選區和排版。歷史帶回選取方向及行尾位置。另存後焦點停在 Save 或 Save As，Ctrl/Meta+Z、Y、Shift+Z 同樣交給文件歷史。
- src/editor/components/seInput.js 將 Ctrl/Meta+A 明確交給聚焦中的底層原生 input.select()。320 寬度重入同一位置觸發欄位 dblclick，先前有時在下個字元到達時原生選取仍為 [0,0]。
- tests/unit/text-actions.test.js 補齊既有 jsdom 測試替身缺少的 SVG 字元數和外框，加入縮排及緊湊兩例的選字、換字、原節點和三擊斷言。

## 首次結果與再驗

1. baseline/ 留下實作前 app、未改上游、緊湊及本版原生檔的實際事件與畫面。桌面原先 [18,22] 選 ss G，輸入後 MoFernlow，緊湊與本版 [5,14] 選 QuietMoss。未改上游同一份縮排檔有 getStartPositionOfChar 越界。final-events/ 是最後版本同動作，三種原生事件紀錄每種三尺寸。先前 events.cjs 的固定間隔只用來原樣比對獨立審查手勢。
2. matrix-1/ 首次快速 Ctrl+Z 後雙擊 Noon 得 [12,12]。移除雙擊鎖後 matrix-2/ 立即雙擊與三擊都成功，接著觀察到另存後第一個 Ctrl+Z 只改欄位，文件歷史仍是 3。post-save/ 保留 v24 和本版首次事件。修正後同一批快速操作及兩次 Ctrl+Z 都通過。
3. matrix-3/ 的再次開啟選單動作撞上前次選單淡出，原生檔及文件狀態已先驗證。另有游標閃爍時 getBoundingClientRect 回應 0。matrix-4/ 已記錄實際 SVG 座標，當次測具斷言還讀舊回傳值。matrix-5/ 及 final/ 使用游標本身 x1/y1 與父層螢幕矩陣，連續存檔只等上一次選單確實關閉。快速鍵入、組字、復原後雙擊和選區操作均沒有加固定延遲。history.first.cjs 第一次絕對座標點到載入中的空白位置，後用可操作的實體 tspan 節點定位，並先斷言已選取。extras-1/ 首次重複字元案例預期值少算一個游標位置，逐鍵核對後應為 BoXookkeeper；extras-2/ 與 final/ 保留正確結果與剪下貼上。
4. fields/ 的 pre 是 v24，post 為修改 seInput 前的本版。兩邊 320 各 2/3 次在快速重新點入後得到 fir247fir 或 firfir247，首字 f 來臨前選取皆 [0,0]。修改後 fields-4/、fields-meta/ 三尺寸共 30/30，320 的十次都同樣收到欄位 dblclick，首字前已為 [0,3]。沒有改用 Shift+Tab。final-fields/ 另驗證重複 ID 被拒、改名、復原、重做、class 替換、原生另存與 XML。
5. 原測試在 baseline-unit/baseline.log 與 build-1/unit.log 同為 35 例失敗。32 例缺 getNumberOfChars，另三例初始化後缺游標資料。最後 build-4/unit.log 六檔 85/85，node --check 與本機 standard 六檔都通過，npm run build --offline 成功。現有 Vite 設定有 native configLoader 及 inlineDynamicImports 棄用提示，保留 build-4/build.log。
6. 原上游實際另存新樣本產生 upstream.svg，檔名建議 untitled.svg。inspect.first.log 留下首次未完成下載，inspect.second.log 留下成功的上游下載及上游下載後讀取空 handle.name 的錯誤。direct.svg 為本版另存，tide.svg 是緊湊原圖。inspect.log 與 *.geometry.json 記錄額外量測。

## 最終讀回

final-execution.log 對應最後建置的 9 組三來源操作、3 組色票與 IME、3 組額外案例及 30 組新環境。final/ 的 *.jsonl、*.svg、*.png 保存鍵盤與滑鼠／觸控結果。原稿第二行 x=28、dy=1.55em，第三行 y=121。三來源各存修改、復原及重做狀態，加上 IME 共 30 份。以新啟動的 Chromium 及隔離 context 重開後插入 Z、Undo、Redo 並立即輸入 R，另存 30 份。加上 final-events/ 的 3 份雙擊／雙觸對照、final-fields/ 的 3 份屬性下載，共 66 份。另有 3 份原稿對照。

final/readback.json 及 final/renders/ 包含 69 份 XML 解析、librsvg 2.58、Cairo 1.18.0、96 dpi PNG 與三行實際有著色像素的邊界。核對每份文字、尺寸、座標、tspan 填色與重複 ID。final/、final-events/、final-fields/、fields-4/、fields-meta/ 共 87 份瀏覽器錯誤紀錄皆為空。最終成品已停止修改。測試採用 replay-support/editor.cjs 以 Chromium context.route 載入現有建置，關閉各次瀏覽器後不留伺服器。

## 重播

從 output/v25/ 啟動，重播時選一個新的目錄名稱以保留首次檔。bash final-run.sh repeat 會以現有 app/dist/editor 執行三來源、同手勢對照、IME、額外案例及全新瀏覽器。bash run-fields.sh repeat-fields 7 執行快速 ID 觸控。field.meta.cjs 和 field-and-save.cjs 於下一層新資料夾分別用 node ../field.meta.cjs post 1 及 node ../field-and-save.cjs 執行。原始驗收的讀回與彙整由 /usr/bin/python3 render.py final 和 python3 collect.py 產生。精確差異可由 bash patch.sh 讀取。
