# Markdown 編輯器版本功能

## 設計決策

- 發布公告的編輯者主要用 1280 × 800 桌機撰稿，並在 320 × 480 觸控手機上核對與修改文字。
- 編輯時主角是正文，工具列只增設 Versions 入口。版本視窗直接輸入名稱儲存，舊稿選取後顯示比較與還原。
- 桌面保留原版雙欄與黑色工具列。窄螢幕以閱讀模式切換預覽，次要功能收進更多選單，留足寫作區。
- 第一眼就可編輯，只有檢閱版本時才顯示歷史資料。使用者依序號分辨同名存稿。
- 沿用等寬正文、系統無襯線操作文字、Material 圖示與淺灰白底，主按鈕取自工具列的黑，焦點使用深藍，增刪行使用帶符號的綠紅底。
- 狀態直接切換，無延遲動畫。存檔後新列在最上方，涵蓋空清單、內容相同、有差異、還原、匯入確認與錯誤狀態。

## 交付與操作

以 HTTP 開啟 site/index.html。點工具列右端的 Versions，或按 Alt+V。輸入名稱後按 Enter 儲存，列表由新到舊排列。點選任一列比較，左、右行號分別屬於版本與當前草稿。減號為移除，加號為新增。行尾空格以 · 顯示，Tab 以 → 顯示，空行與檔尾換行有獨立標示。按 Restore version 還原後，可直接按 Ctrl+Z 或使用畫面上的 Undo。

版本資料獨立存在瀏覽器的 markdown-editor.versions。Browser Save 沿用原本的 content。Download JSON 下載當下草稿及由舊至新的完整版本，Open JSON 或工具列 Open from Disk 均可開啟。輸入檔通過檢查才會詢問是否取代草稿與清單，預設焦點位在取消。原版拼字檢查改從同目錄的英語字典讀取，授權及來源見 site/lib/dictionary/。

## 自測與證據

測試由工作區根目錄執行，以下路徑相對於 output/。Playwright 以背景 Chromium 在 /test/editor/index.html 下執行，攔下對外請求。測試各自關閉瀏覽器與暫時 HTTP 服務。每項通過紀錄可讀對應名稱的 .log。

| 驗證 | 結果 | 證據 |
| --- | --- | --- |
| 原版基線 | 320 寬手機的排版視口實際為 980，原拼字字典向 CDN 請求 | baseline-1280.png、baseline-320.png、baseline-fixed.log |
| 桌面 | 1280 × 800 開公告、同名兩次存檔、拒絕空白名稱、比較相同與不同內容、還原及一次 Ctrl+Z，重載回到 Browser Save。夜間、閱讀、分享和拼字開關通過 | desktop-final/ 的 duplicate.png、changes.png、night.png、restored.png |
| 資料輸出 | 真實下載 JSON、Markdown 和 HTML，逐字比對草稿、版本、預覽，涵蓋繁中、emoji、行尾空白、最終換行 | desktop-final/release.json、release.md、release.html |
| 觸控 | 320 × 480 觸控模式在獨立瀏覽器環境匯入前項下載，取消與接受皆正確。再次匯出保留 ID、順序及文字。320 × 360 長清單可選舊版，320 × 250 聚焦輸入時仍能存檔 | touch-final/ 的 short.png、confirm.png、accepted.json、reload.json、long-name.png、changes.png |
| 鍵盤 | 1152 × 640 全程鍵盤編輯、儲存、離開、比較、還原及復原 | keyboard-first/focused.png |
| 異常輸入 | 13 種無效資料含錯誤 UTF-8、重複 ID、缺漏及錯誤型別。原草稿、版本及 Browser Save 均保留。另驗證自訂 ID、空版本、空清單、只差尾端換行 | transfer-final/ 的 invalid.png、invalid-after.json、imported.json、newline.png |
| 差異正確性 | 公告案例移除 5 行與新增 7 行。6,724 組短文逐行重建兩側文字且符合最少增刪行數 | diff-fixed.log |
| 畫面檢查 | 桌機和手機共 4 個初始及儲存後畫面無載入錯誤、壞圖或橫向溢出 | lint-final/report.json |

可用 bash output/execute.sh desktop desktop-final、bash output/execute.sh touch touch-final、bash output/execute.sh transfer transfer-final、bash output/execute.sh keyboard keyboard-first、bash output/execute.sh diff diff-fixed 重現。觸控檢查使用桌面測試下載的 JSON。

## 首次失敗與修正

- baseline.log 留下初次 Chromium 因暫存目錄過長無法建立通訊端的錯誤。後續改用 /proc 中指向同一 output/ 的短路徑。
- lint-first/ 留下首輪字典副檔名被靜態伺服器拒絕、手機隱藏輸入欄字級過小及停用按鈕移入時文字消失的畫面。改為文字檔、16px 輸入字級與限定啟用狀態的樣式，另免除空白初始頁的離開提示。
- desktop-first.log 的分享測試原先在已載入同一頁時只改網址片段。改由新環境的空白頁完整導航後，分享還原通過。
- desktop-first/changes.png 暴露向前比對索引錯一格，將未動段落算入變更。保留原程式與 diff-first.log，修正索引後增加精確行數與重複行測試。
- touch-first/long-name.png 僅顯示序號。調整為同列顯示名稱前段及省略號，touch-final/long-name.png 已覆核。

## 驗證範圍

自測項目均已通過。手機以 Chromium 觸控模擬，另以縮小視口模擬鍵盤佔用高度。依單人作業要求，畫面與操作均自行走查，未獨立評審。未觀察到外部介入或佇列等待。沒有主機 Token 及費用讀值。

執行入口為 site/index.html。Runner UTC 自 2026-12-13T13:41:14Z 至 2026-12-13T13:56:00Z，實際工作 886 秒，觀察到排隊 0 秒，介入 0 次。
