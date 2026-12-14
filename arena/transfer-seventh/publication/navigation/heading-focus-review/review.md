# Arena 公開流程獨立驗收

**PASS。** 從公開首頁直接使用預設條件、從歷史結果準備相同比較、改選未發表組合，三種尺寸都能完成。每個尺寸均從瀏覽器實際開啟 45 個目的地，合計 135 次 HTTP 200。共讀回 42 次剪貼簿，8 種不同的準備命令全部實際執行成功。

初判保存在 [preliminary.json](preliminary.json)。在此之前只用本輪 REVIEW.md、公開頁面及其公開下載作判斷。其後才檢查專案中的評測、批次和執行程式。完整結果見 [results.json](results.json)。

## 首次使用與返回

從以 docs 為根目錄的 /arena/index.html 進入 Skills，首頁顯示 20 個 Skill。桌面按 10 次 Tab 到 Run，Enter 後焦點位於 Task。手機在首屏直接點 Run。沿用 Queue repair 和 No skill 開啟 Results，三次都得到 queue-no-skill-1，原紀錄為 10/11、Needs repair。重整及另外啟動 Chromium 貼入同一網址均保持相同結果。

`/arena/index.html?view=results&arm=no-skill&task=queue&run=queue-no-skill-1`

從首頁直接開 Results，或直接造訪 `?view=results`，均保留完整歷史。選單與三份實際下載逐筆對應，順序一致。每份 productive-ui-arena-results.json 為 14,983,317 bytes，564 筆對應 docs/arena/runs 的原始評測，另 3 次 Stitch 服務無法使用的紀錄對應 docs/arena/v08/results.json。第一份下載可由 [桌面原檔](q1-public-1440-productive-ui-arena-results.json) 檢視。

## 視覺與操作

Chromium 159.0.8154.6，語系 en-US，deviceScaleFactor 1。手機使用 isMobile 與 hasTouch，實際 maxTouchPoints 為 1。數值為初次進 Run 後各控制頂邊距視窗頂端的 CSS px。所有數值於手動捲動前記錄。

|實測視窗|標題|兩個說明連結|Task|Skill|Copy|初次畫面|
|---|---:|---:|---:|---:|---:|---|
|1440 × 900|64.0|71.0|156.8|159.8|225.8|[桌面](q1-default-1440-02-first-run.png)|
|390 × 640|64.3|78.2|182.1|273.8|349.1|[手機](q1-default-390-02-first-run.png)|
|320 × 480|63.9|77.9|181.8|273.5|367.4|[短手機](q1-default-320-02-first-run.png)|

- 桌面由 Task 按 Shift+Tab 到 Full protocol，再按一次到 Task brief。Tab 經 Full protocol 回 Task，再到 Skill，Shift+Tab 回 Task。每步都能看到焦點框且命中控制。兩個連結各以 Enter 實際開啟。見 [首次焦點](x1-first-1440-04-verify-Task-brief.png)、[返回後焦點](q1-fifth-f03-1440-35-open-return-brief.png)。
- 手機透過觸控點擊頁面，以觸控滑動前往下方資源。短手機兩個說明連結在首屏換行，實際點按座標約為 (210, 98)、(275, 98)。原生選單以觸控開啟，方向鍵與 Enter 選定。各次開啟狀態、鍵數、截圖和選項值均有紀錄。
- 477 個 Arena 畫面紀錄的頁面寬度均在對應視窗內。標題、兩說明、Task、Skill 及 Copy 初次和返回後都可讀並可操作。原生 Markdown 與 JSON 檢視器在手機採 980 CSS px 縮放顯示，圖片依原始像素縮放。
- 320 寬時，結果選單尾端會截字，同一屏下方卡片仍完整列出版本、任務和 ID。尋找原始評測的主要成本是捲動距離，fifth-f03 的 Raw observations 頂邊在首屏下方 y=3114.3。實際捲至連結後可開啟，返回後頂部 Run 仍能直接點擊。見 [原始紀錄入口](q1-fifth-f03-320-14-open-report.png)、[回 Run](q1-fifth-f03-320-26-from-result.png)。

## 歷史評測、版本與實際檔案

三條 `?view=results&run=…` 深連結的標題皆為 Productive UI · candidate。每一條在三種尺寸均開啟原版成品、原始 JSON、研究頁及六張圖片。開啟目的地後用瀏覽器返回，並測試 Checks and failures 的收合與展開。返回 Run、Copy、重整、再開 Results，原 ID 均保留。

|Run|任務與說明頁|原版成品和研究頁，路徑起自 /arena/|短手機實際證據|
|---|---|---|---|
|seventh-h32|Recording regions，task-seventh-sound-regions.html，頁名 Field Notes|candidates/seventh-h32/index.html、transfer-seventh-study.html|[成品](q1-seventh-h32-320-04-destination-preview.png) · [紀錄](q1-seventh-h32-320.ndjson)|
|seventh-h03|miniPaint comparison，task-seventh-image-compare.html，頁名 Image Compare|candidates/seventh-h03/index.html、transfer-seventh-study.html|[成品](q1-seventh-h03-320-04-destination-preview.png) · [紀錄](q1-seventh-h03-320.ndjson)|
|fifth-f03|SVG Palettes，task-svg-palettes.html|candidates/fifth-f03/index.html、transfer-fifth-study.html|[原版](q1-fifth-f03-320-04-destination-preview.png) · [修正版](q1-fifth-f03-320-06-destination-corrected.png) · [紀錄](q1-fifth-f03-320.ndjson)|

- 每份評測開啟 runs/ 下對應 ID 的 JSON。畫面取自 images/transfer-seventh/ 的 h32、h03 和 images/transfer-fifth/ 的 f03，分別開啟 1440×900、390×640、320×480 的 initial、active WebP，核對實際圖片尺寸和原紀錄位置。
- 三份原始評測均列 12/12。h32 仍清楚標記 Short phone · step 5 blocked，原觀察有保留。fifth-f03 的原始分數維持原值，獨立的 v32 連結確實抵達 candidates/fifth-f03-corrected/index.html，顯示 SVG-Edit 儲存選項。兩個 GitHub 後續證據連結核對到專案內對應文件。此次範圍為公開入口和目的地，產品內部測試沿用歷史評測。
- 另從歷史選單操作 seventh-h02、fifth-f09 的 release、queue-productive-ui-v07-1、seventh-h09 的無 Skill 與 queue-baseline 起始 fixture。Run 準備相應 Skill 類別，歷史版本由網址中的 run 保留。原始 fixture 返回 Run 對應 Queue repair / No skill，回 Results 仍是 Original fixture，原評測 4/11。一般無 Skill 預設結果固定為 queue-no-skill-1。

## 修改、復原與複製

miniPaint comparison 搭 Interface Design，以及 SVG Palettes 搭 Interface Design 都顯示含任務及 Skill 的 No published run。重整後按 Prepare a comparison 會回填相同條件。將 Skill 改成 Productive UI、No skill，最後將 Task 改回 Queue repair，依序得到 fifth-f03、fifth-f06、queue-no-skill-1。[手機空結果](q1-change-390-06-empty-a.png)與[短手機操作](q1-change-320.ndjson)可回查。

每次 Copy 均按畫面上的按鈕，從實際剪貼簿讀回文字。每個尺寸 14 次，文字均與畫面相同。將讀回的 8 種命令分別在本目錄的全新暫存工作區執行原版 scripts/arena-run.mjs prepare。8 次退出碼均為 0，產出任務文字、候選入口和 run.json，task、arm、id、cohort 一致。輸出與命令見 [prepare-checks.json](prepare-checks.json)。測試後清除臨時工作區，未執行生成或發佈。

## 證據與測具紀錄

[results.json](results.json) 按實際尺寸索引 42 條流程，列出動作記錄、位置、回應、實際檔案與截圖。每條 ndjson 逐行記錄鍵盤、觸控、焦點、網址、瀏覽器返回和剪貼簿。共 822 項檢查通過、48 次重整、135 次資源返回，無中斷或頁面例外。六個主要測試程序各自關閉瀏覽器與臨時 HTTP 服務，初探程序同樣於結束時關閉。Host 未提供本輪實際 Token 與費用，欄位保留 null。

初探時，320×480 在原生選單內用第二次座標觸控未切換選項。保留 [原生彈層](native-picker.png)、[tap](picker-tap.json)、[直接觸控事件](picker-cdp.json)、[合成觸控手勢](picker-synth.json)。正式操作的 33 次選單開啟皆記錄為展開，改用方向鍵及 Enter 選取。統計初稿讀取缺少 file 或 kind 欄位的事件曾兩次中斷，改按事件類別和現有欄位取值後完成。畫面檔名 checks-after 為收合，checks-closed 為第二次切換後恢復展開，實際狀態可見截圖及頁面高度。
