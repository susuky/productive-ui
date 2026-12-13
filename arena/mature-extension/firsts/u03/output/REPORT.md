# Markdown Editor 具名版本實測

入口為 `site/index.html`。原版 CodeMirror、Markdown 預覽、快捷鍵、原始授權及資料都保留於站內。Versions 開啟版本清單及匯入匯出，Download 也可下載完整的 JSON。手機的其他工具收在右側選單。

## 操作結果

以背景 Chromium 在本機 HTTP 子路徑執行，封鎖跨站網路。測試均經由應用程式畫面、鍵盤、觸控、檔案選擇器與實際下載操作。

- 開啟原公告，使用 Browser Save。將週五與週六兩份公告都存為 Approved，再修改標題、時間、行尾空白與最後段落。清單以序號及第 3 行的 Friday、Saturday 區分兩版。逐行比對以舊行號、新行號、加減號與字內標色呈現差異，預覽草稿內容保持完整。
- 還原兩份版本，標題和預覽同步。一次 Ctrl+Z 恢復包含中文、表情符號、空行、尾端空格和最後換行的草稿。觸控 Undo、Redo 的 Markdown 下載也逐字相符。重載後回到原 Browser Save。
- 三個不同 Chromium 瀏覽器內容環境依序下載、匯入、再存新版本、再匯出與匯入。核對全部欄位、原 ID 與順序。取消、Escape、八種格式錯誤與實際超額寫入均保留原資料。超額後重新選擇有效檔案成功。
- 同名同文連存兩次、外來 ID 撞號、空白版本還原、額外換行、分頁依序寫入、取消覆寫、儲存空草稿、HTML 註腳、分享網址、閱讀與夜間模式、離線拼字及鍵盤焦點皆通過。
- 320×360 於按鈕左右內緣儲存，捲到最舊版本、還原並 Undo。另在 320×448、390×555、1300×760 操作。工具列、空清單、匯入確認、版本清單與比對、下載等 18 組介面檢查均為零個 audit findings 及零個 axe violations。320px 另以根字級放大和固定兩種方式檢查 200% 文字。觀察到放大後工具名稱斷行，調整後在 mobile-final 重測通過。

## 修正與證據

原版手機縮成桌面頁寬，且離線字典連線失敗。加入行動版視窗設定、調整工具列與文字空間，原拼字套件改從站內載入同一來源字典。最初雙欄與逐行構圖見 side.png、unified.png。首次同名清單預覽都顯示相同標題，改為優先摘錄兩版不同的首行。

first.log、second.log 與 edges1.log 保留最初測試失敗。測試先後誤選文字的父節點、CodeMirror 隱藏的量測節點，以及尚未就緒的 SweetAlert 按鈕。改用可見內容和對話框就緒狀態後重播。最初絕對路徑請求在程序啟動前遭拒，改用工作區相對路徑。

- run.mjs 與 baseline.mjs 提供本機臨時服務、原版操作及下載。
- workflow.mjs、final.log、final/ 保存主要操作及原始檔案。transfer.json、phone-transfer.json 和 third.json 是跨環境移交的實際下載。
- edges.mjs、edges2.log、edges2/ 保存邊界與失敗復原操作。
- audit.mjs、audit-final/、mobile-replay.mjs、mobile-final/ 保存受測範圍、無障礙工具原始結果及截圖。

手機操作採 Chromium 觸控模擬。移交使用隔離的瀏覽器內容環境。版本容量依瀏覽器可用的本機儲存空間決定。
