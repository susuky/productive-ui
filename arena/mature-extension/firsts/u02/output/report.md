# Markdown Editor 版本擴充實測

**完整流程已通過。** 以原版應用為基底，保留 CodeMirror、即時預覽、原依賴及授權。以 HTTP 從任意子目錄提供 `site/`，入口為 `site/index.html`。在 Versions 輸入名稱後按 Save version，點選 V1、V2 即可查看變化。Restore version 將內容寫回原編輯器，Ctrl+Z 可一次復原。Export JSON 下載目前草稿和全部版本，Import JSON 或 Open 可開啟檔案。

## 操作與結果

| 實測 | 觀察 | 證據，均在 output/final/ |
| --- | --- | --- |
| 開啟原始公告 | 下載 Markdown 與輸入完全一致，HTML 含標題、註腳 | 03-opened.md、03-rendered.html、03-announcement.png |
| 同名版本 | 兩次 Approved 各自保留內容、ID 及建立順序。空白名稱遭拒 | 05-blank-name.png、08-duplicate.png、09-transfer.json |
| 草稿比較 | 第一版到現稿刪去 4 行、新增 8 行，含兩個空行。只差最後換行會精確顯示多一行 | 10-diff.png、10-lines.json、10-compared.json、39-newline.png |
| 還原與復原 | 兩個同名版本可分別還原。標題及預覽跟隨，一次 Ctrl+Z 取回原稿的中文、emoji、空行、行尾空格與最後換行 | 11-restored.png、12-undo.md、13-second.md |
| Browser Save | 儲存版本、還原、匯入後各自保留原 Browser Save。空白 Browser Save 重載後維持空白 | 14-after-reload.json、20-import-reload.json、35-blank-browser-save.md |
| 跨瀏覽環境 | 同一 Chromium 使用隔離的第二個使用者環境。先取消保留原稿，再接受同一匯出檔。重新匯出的所有欄位與原檔相同 | 15-original.json、16-replace-confirm.png、17-cancelled.json、19-imported.json |
| 格式錯誤 | 語法錯誤、草稿型別、重複 ID、空白名稱、文字型別、空 ID 和非陣列版本共 7 組均拒收，逐次匯出與原資料一致 | 18-invalid.png、18-invalid-*.json、18-result-*.json |
| 其他功能 | 拼字標記、夜間及閱讀切換、產生分享連結後於新環境開啟，全部通過 | 21-reading.png、22-night.png、23-share.png |
| 窄螢幕 | 320 × 480 觸控視口完成完整流程。縮至 320 × 245 模擬鍵盤佔用空間後仍能儲存。320 × 420 可見並可點兩個覆寫選項 | 25-phone-editor.png、27-phone-diff.png、30-phone-confirm.png、32-short-height.png、44-mobile-overwrite.png、45-mobile-success.png |
| 長文字及空內容 | 32 筆版本、Unicode ID、168 字元連續名稱、空草稿、空版本清單皆通過。18 種視窗寬度檢查無工具列或版本面板水平溢出 | 38-accepted-empty.json、40-many-returned.json、41-oldest.md、42-layout.json、43-phone-long.png |

## 呈現方式

- 對象為在 1280 × 760 桌面修改公告、在 320 × 480 手機核稿的作者。
- 編輯器維持首屏主角，Versions 打開後可直接命名，選版本即顯示與草稿的差異，匯入匯出放在面板頂列。
- 沿用原本上黑下白、原稿及預覽並排的版面。窄螢幕保留全寬編輯，透過原閱讀按鈕切換預覽。
- 畫面圍繞文件本身，閱讀版本時用一塊連續的行差異表呈現原文與改寫之間的關係。
- 保留等寬標誌、CodeMirror 與 Material Icons，操作介面使用系統字體，深藍綠標示選取，紅綠與正負號區別刪增。
- 首次進入直接寫作，版本儲存後選中新快照，還原回編輯器以簡短訊息提示 Undo，匯入分預覽、取消、成功及錯誤狀態。

## 實作和重跑

- 版本寫入 `markdown-editor.versions`，Browser Save 沿用 `content`。比較讀取文字並顯示行號及行尾差異。還原由 CodeMirror 自身的單一編輯記錄處理。匯入先檢查檔案再顯示覆寫範圍，取消或驗證失敗均不改寫資料。
- 沿用原版英語拼字字典，將原先 CDN 提供的兩個檔案轉成 UTF-8 後放入 `site/lib/dictionary/`，附來源和授權。原始下載在 `output/dictionary/`。
- 從此工作目錄用 `bash output/run.sh rerun` 重跑。腳本以暫時 HTTP 伺服器的 `/nested/folder/` 提供應用，擋下外部請求，透過真實按鈕、鍵盤、檔案選擇器和下載測試。結果與下載檔對照表在 `output/final/results.json`，逐步時間在 `output/final.log`。最終執行記錄的外部請求、頁面錯誤和主控台錯誤均為零。
- 首次使用絕對路徑設定工作目錄時，執行器拒絕了參數，改用專案相對路徑後開始計時。原始截圖測試的 Chromium 暫存 socket 路徑太長，改以指向同一工作目錄的短路徑執行。保留 `output/before.log`、`output/baseline.log`、`output/chrome.log`。原版畫面在 `output/upstream/`。
- 初次視覺測試的伺服器未支援字典原副檔名，且原版空白文件的離頁提示中斷導覽。保留 `output/initial.log`。已改用 .txt、修正初始稿離頁判斷及行動版輸入字級。短螢幕覆寫對話框原先裁掉確認鈕，修正對照見 `output/extended/44-mobile-overwrite.png` 與 `output/final/44-mobile-overwrite.png`。
- 最終六張桌面與手機的編輯、空清單及儲存狀態均通過，見 `output/final-lint/report.json`。此輪依獨立開發規則由同一開發者檢視畫面，未另派獨立評審。手機使用 Chromium 觸控模擬和縮短視口，未使用實體手機的軟鍵盤。

## 執行紀錄

Runner UTC 自 2026-12-13T12:31:31Z 至 2026-12-13T12:45:57Z，觀測工作 866 秒，觀測排隊 0 秒，無中斷或外部介入。Token 與費用未提供，交付資料均為 null。
