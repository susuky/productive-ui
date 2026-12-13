# GraphvizOnline 工具列搜尋獨立驗收

**通過 reviewed-v1/site。** 原版搜尋會把部分字元寫進 DOT。修正版在三種畫面、不同輸入速度與選取狀態下保留原稿，編輯、檢視與跨裝置交接也通過。

## 可重現的差異

以 1440×900 鍵鼠、390×640 和 320×480 觸控模擬開啟本機 HTTP 網站，使用現有 Playwright 與 Chromium，裝置像素比 1。先做黑箱操作並固定 [初判](preliminary.md)，再讀 source.patch、作者結果與原始碼。原稿取自 arena/transfer-sixth/firsts/g12/site，驗收對象固定為相鄰的 reviewed-v1/site。

| 畫面 | 第一次搜尋 | 原版每鍵 62 ms，搜尋框實收 | 修正版 | 原版 DOT |
|---|---|---|---|---|
| 1440×900 | intake | i | intake | 改寫 |
| 390×640 | publish | p | publish | 改寫 |
| 320×480 | records | r | records | 改寫 |

兩種輸入速度各測三種尺寸。每組由工具列開啟三次，編輯器處於初始、首行選取、靠近末行的狀態，另用 Ctrl+F 一次。24 次輸入均維持搜尋焦點，Escape 關閉並回到 DOT，原生 Save review 的源文、引擎、選取與註記一致。再對三份自訂圖搜尋新字，三次零結果搜尋均顯示 0 of 0，合計 30 次。原版快速輸入時也有完整輸入的情況，保留首輪各次結果。

比對 review.js，改動僅在第 538 行拿掉搜尋命令前的 editor.focus()。原 Ace 的 focus 會在計時器回呼再次聚焦文字編輯區，符合原版輸入過程中焦點回到 DOT 的現象。修正版交由原生 find 控制焦點。node --check 通過。

## 主要工作流程

- 新建 Orbit、Lantern、Harbor，復原與重做後用原生下載逐字比對。切換 Show Invisibles 後還原，Escape 關閉設定。從 Pier 分別進入同名 Gate east、Gate west，沿出入邊移動，為兩者各寫不同的中英混合註記。
- 切換 neato，操作放大、縮小、符合畫面與拖曳。桌面節點隨拖曳移動 43×15 px，手機以 Chromium 觸控事件各移動 40×16 px。原始範例與 Dependencies 可來回切換。
- 三組 SVG 與 JSON 由 Python ElementTree、json 獨立解析，均有五個節點、五條正確方向的邊及兩個 Gate。Pillow 解碼三張 247×228 PNG，深色像素分別為 2,258、2,310、2,311。另實際下載 plain、xdot、ps，讀取格式與內容。SVG 原始輸出可開關，JSON 直接顯示原始資料。
- 每種尺寸各用全新 context 從檔案、Review link、Graph only 開啟。前兩者保留 DOT、neato、west 及兩則註記，Graph only 僅帶圖和引擎。再以三行註記分別從 1440 交給 320、320 交給 390、390 交給 1440，接收端能補寫第四行並重新下載。
- 與 arena/transfer-sixth/inputs/graph-notes/product 直接比對，本次保留原有 396 個檔案，含 380 個 Ace 檔案、專案 LICENSE 與七份第三方授權。原 index.html 保留在 upstream-index.html。UPSTREAM.md、dependencies.dot 與供應資料相符。

## 證據與重現

[搜尋](candidate.json) · [原版慢速](original-62.json) · [修正版慢速](candidate-62.json) · [同名節點](handoff-320-neato.png) · [跨尺寸接續](cross-1440-on-320.png) · [原生下載及交接](handoff.json) · [獨立解碼](decoded.json) · [跨尺寸與其餘格式](cross.json)

在專案根目錄使用全新的同層輸出目錄放入本目錄的測試程式。依序執行 node search.cjs、node search.cjs old、node typing.cjs old original-62、node typing.cjs fixed candidate-62、node handoff.cjs、python3 parse.py、node cross.cjs，各檔名需帶新目錄相對路徑。local.cjs 僅提供臨時本機網頁與瀏覽器。原生下載使用 Playwright download 事件，重新開檔用實際檔案選擇器。

[first-open.txt](first-open.txt) 留下最初誤以為按 Open 即開啟檔案選擇器的逾時，後續由對話框點選檔案輸入欄。[first-raw.txt](first-raw.txt) 保留最初嘗試在 JSON 畫面勾選已停用原始輸出選項的逾時。首次探索的即時截圖可能在搜尋計數更新前擷取，以後續穩定畫面及下載內容判定。
