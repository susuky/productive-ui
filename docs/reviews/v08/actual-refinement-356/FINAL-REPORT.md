# Kanso 356 實作與驗證

## 結果

候選採用 Folio 書冊構圖，並完成一般檔案插入、上傳後 ready 狀態、長版本連續閱讀及 320px 完整日期／時間呈現。原始盲測 353 的 93/100、空白／既有資料第一印象與首次失敗逐份保留；本輪不另給作者驗收分數。

所有 source 修改位於 .artifacts/actual-refinement-356/candidate。正式 /home/nvidia/ping/kanso、training-atlas 與共享服務保持只讀；建置設定、cache、dist、runtime、profile 都在本輪自有目錄。沒有 stage、commit 或 push shipping changes。

## 實際改動

- BlockEditor 的既有寫作工具列增加可見的「插入」入口，使用原有選單承接檔案、圖片、影片、音訊及嵌入網頁。
- EditorActions 的檔案上傳顯示原始檔名與「準備插入」。技術 URL 留在可展開的相關細節；按下真正的 Insert 後才插入筆記。
- VersionContent 以連續內容區域呈現完整版本與差異。文件、Markdown、HTML、資料列、白板元素及差異內容保留完整集合。
- 版本選擇保留原生 select 與鍵盤操作，完整日期與含秒時間在表面換行；手動快照移到既有面板標頭。
- Folio 把空白開始書寫、最近筆記索引與實際長文放進一致的紙頁構圖。內容與操作均來自完整原生資料。
- 相關介面翻譯隨既有 locale catalog 補入。

## 構圖比較

唯一設計 skill 為 352/after 的完整 60 files；實際設計依據記在 BRIEF.md 與 DIRECTION-DECISION.md。直接閱讀的公共產品參考為 Bear 官方頁面的實際筆記產品畫面，保存於 official-bear-reference-desktop.jpg。

A 是不對稱書冊索引；B 是等寬 Editorial 索引。兩者皆用同一份 20 notes／59 versions／14 attachments 完整資料，拍攝 empty、populated、active、output，在 desktop、390、320、兩種文字 200% 與原生 Chrome 200% 的完整矩陣。完整 source/dist/tools/config 均保留。選擇 A 的依據是最近工作物件的優先層級及空白到長文的一致紙頁幾何。

索引的實際可見數量也保留：桌面完整可見筆記由 7 變 10；390px 由 5 變 3；320px 由 3 變 2。手機先呈現完整主筆記標題與兩行摘要，其餘筆記沿同一索引捲讀。原有 20 筆皆在索引中，沒有刪除資料或縮小內文字級。

## 真工作與資料連續性

新增「修繕工作坊｜雨天備案與物資安排」及 rain-materials.csv，完成文字修改、逐字 Undo／Redo、原生快照、差異、320px 鍵盤選版本、實際還原、搜尋與重載。上傳後未插入時沒有附件連結；按 Insert 後出現 1 個附件連結，下載 bytes 與作者輸入檔相同。

兩輪還原之間新增「閱讀小聚｜散場後的聯絡安排」與 reading-followup-plan.csv，並接續雨天備案。原始 20 notes、59 versions、14 attachments、6 notebooks、3 links 及 pending draft/file 保留完整值與 bytes。

第一次完整冷啟之前，整個瀏覽器及自有 app servers 皆停止，指定 port range 沒有 listener。新瀏覽器從 about:blank 開始，在第一個導覽前已離線。停機前與首航後的 21 notes／64 versions／15 attachments 完整 native 值、107 個非附件 native members（含 21 document binaries 與 64 version binaries） 直接相等。離線真編輯、重載、原圖解碼、附件下載與原草稿讀回皆完成。

restore-a 與 restore-b 都先證明 runtime/profile 原本不存在，原生匯出 0 notes／versions／attachments／drafts／links，再匯入。兩輪中間有上述真工作。兩輪完整 native readback 相等；每篇筆記、每個歷史版本與每個附件也從 UI 逐一讀回／下載。

最終收斂另外保留 repair 冷啟、真工作及 restore-final 的全新空環境往返，完整資料成為 22 notes／69 versions／16 attachments，原 notebook/link/draft 繼續保留。最新輸出為 final-native-output-verified.zip。

## 首次失敗與修正

原始 353 封存評分及報告未改寫。瀏覽器指令的首次 locator／runtime 設定失敗、工具參數失敗與原始輸出記在 first-failures.log、browser-requests.jsonl、browser-results.jsonl。

本輪最後實拍發現兩個產品問題，首次畫面保留：

1. 差異內文沿用 12px，改為 16px 後，舊 mobile CSS 的 .version-preview > :not(pre) 把差異固定為 flex:none，內容撐出父層並推走還原按鈕。final-03-diff-opened-at-320.jpg 與 diff-clipping-first-failure-layout.json 保存當時畫面／尺寸。修正以更明確的 direct-child selector 指定連續內容區域的 flex 與 min-block-size。六種尺度均實際捲到末段，還原按鈕中心可點擊；320px 真正按下還原後內容逐字相同。
2. 手機主筆記的兩行摘要曾繪出紙頁邊界，首次圖為 final-matched-populated-320.jpg。最終版補明確的 vertical box orientation 與 overflow clipping，完整正文及原生值不變。

## 驗證與交付

最終 TypeScript 檢查 exit 0；最終 Vite build exit 0。原生比較涵蓋全部業務欄位、附件、documents/*.bin、versions/*.bin、草稿原檔與其餘 native members，沒有使用 hash、checksum 或 fingerprint。

BENCHMARKS.md、MATCHED-COMPARISON.md、RESULTS.json 與原始 evidence 提供可追溯的操作與幾何結果。REVIEWER-START.md 為中立入口，讓新 reviewer 先看實際產品並封存自己的第一印象。

完整 selected source/dist/tools/config、另一套完整構圖、原候選、完整 native input/output、60-file skill、所有原始 evidence 與清理紀錄打包在 kanso356-portable-review.tar.gz。
