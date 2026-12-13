# Markdown Editor 具名版本

入口為 site/index.html。以 HTTP 提供整個 site 目錄後，從工具列 Versions 或 Alt+V 開啟。桌面並列版本清單與差異，窄螢幕點選版本後顯示差異，返回箭頭可切換另一份。

## 操作與資料

- Save version 會固定當下的 Markdown。重名也會增加一份快照，清單依建立序號標示 v1、v2，最新在上。JSON 保留實際 ID，以最早建立的版本排在前面。
- 逐行比較由選定版本指向目前草稿。左、右行號分別對應原稿與草稿。刪除顯示 −，新增顯示 +。空白行、末尾空白及缺少最後換行有專門標記。內容相同顯示 Matches current draft。
- Restore version 一次變更 CodeMirror 內容，連動預覽與分頁標題。Ctrl+Z 或還原提示中的 Undo 可回到剛才的草稿。
- 同源瀏覽器中的分頁共用 markdown-editor.versions。原有 Browser Save 使用 content，決定一般重載的草稿。匯入、儲存版本和還原期間保留該欄位。
- Versions 的 Export JSON 或 Download 可下載草稿及全部版本。Import JSON 和一般開檔都接受 JSON。讀取完成後列出替換範圍及新舊版本數量，預設焦點在取消。採用後更新清單與編輯區。
- 保留原始 CodeMirror、Markdown-it、分享與模式切換等相依項及授權。拼字檢查沿用上游套件，改在站內載入 Runner 提供的 hunspell-en-us 字典，授權隨附於 site/lib/dictionary/LICENSE。數字及純非拉丁字串略過英文檢查。

## 實測結果

在共用 Chromium 以無頭模式及全新瀏覽器環境進行。臨時 HTTP 使用任意子目錄，測試期間封鎖外部請求。測試程式結束即關閉瀏覽器及伺服器。測試環境與使用者既有資料分離。

| 證據 | 結果 |
| --- | --- |
| output/check.cjs、check-03.log | 讀入提供的 announcement.md，驗證腳註、程式區塊、重複標題及頁面標題。鍵盤與滑鼠選取兩份 Approved，各還原再復原。重載、分享、夜間及閱讀模式通過。 |
| output/native.md、native.html、native.json、round-trip.json、phone.json | 由 Chromium 原生下載取得。將實際 JSON 檔帶到另一個瀏覽器環境，確認新舊 ID、文字、尾端換行、空白及順序。取消、Esc、13 組無效資料均保持工作內容。 |
| output/edge.cjs、edge-04.log | 模擬 Pixel 5 的觸控輸入、版本操作、觸控 Undo、Browser Save 覆寫與取消。以 26 份版本、長名稱與長行檢查 320×260 到 1440×810 共 16 組尺寸。 |
| output/workflow.cjs、workflow.log | 本機拼字辨識及切換、Ctrl+B 與即時預覽、兩分頁共用清單而保有各自草稿、下載選單匯出均通過。 |
| output/diff-test.cjs、diff-test.log | 27,556 組前後文字配對的原文重建及最小增刪行數通過。 |
| output/desktop-editor.png、desktop-diff.png、qa-desktop.png、qa-final.png | 桌機編輯及差異、夜間模式、手機清單與比對、匯入確認、短螢幕按鈕。 |

## 首次失敗與修正

1. check-01.log 記錄 Browser Save 關閉後 Alt+V 無反應。原有 SweetAlert 關閉後仍會保留 visible 類別，改依實際顯示狀態判斷。check-02.log 和 check-03.log 通過。
2. edge-01.log 記錄測試定位器與舊版 CodeMirror 不符，改用編輯區實際觸點。同次檢查發現長名稱會壓縮返回和關閉按鈕，固定操作區寬度後，16 組尺寸全數通過。
3. edge-02.log 記錄 Android 模擬環境下舊版 contenteditable 輸入吞掉換行。沿用 CodeMirror 的 textarea 模式，edge-03.log、edge-04.log 通過多行輸入及完整復原。手機測試以 Chromium 裝置模擬執行。

## 作業時間

Runner UTC 2026-12-13T13:06:24Z 至 2026-12-13T13:21:08Z，實際工作 884 秒。觀察到的排隊為 0 秒，沒有中斷或外部介入。未提供權杖與費用計量。
