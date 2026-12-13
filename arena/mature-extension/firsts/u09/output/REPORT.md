# Markdown Editor 具名版本

從任意 HTTP 子路徑開啟 `site/index.html`。右上方 **Versions** 可儲存、比較及轉移整份草稿與版本。原版範例、授權、CodeMirror、Markdown 預覽、字型與表情素材保留在產品內。啟動時沿用原版新文件或 Browser Save 的內容。範例公告只用在隔離的測試設定檔。

## 操作

1. 在 **Open from Disk** 選擇公告，點 **Versions**，輸入 Approved，按 **Save version**。同名內容再次儲存會有獨立序號。清單最新在上，傳輸檔依建立先後由舊至新。
2. 改稿後點清單中的版本。左欄行號來自該版本，右欄屬於目前草稿。紅色負號標出移除的行，綠色加號標出新增的行。行尾點標出變更行的空白，↵ 標出空行。按上下箭頭可移往另一組變動。內容相同會顯示 **Matches the current draft**。
3. **Restore** 將版本帶回編輯器，更新頁面標題和預覽。一次 Ctrl+Z 或 macOS 的 ⌘Z 可復原。編輯器內未選取文字時可按 Esc 聚焦 Versions，再按 Enter 開啟。
4. **Export JSON** 下載 UTF-8 草稿與所有版本。另一個瀏覽器可使用 **Import JSON** 或一般開檔選單，核對檔名、原有與即將讀入的版本數，再選 **Replace**。預設焦點在 **Cancel**。一般重新載入取用 Browser Save 的草稿，版本儲存、還原、匯入都保持此值。

## 實作取捨

- 桌面並排清單與差異，700 CSS px 以下切換至獨立比較畫面。760 px 以下預設保留完整編輯寬度，Reading Mode 切換到預覽。短螢幕縮小 Browser Save 提示，原版的字典改讀隨附本機檔案。
- 清單以瀏覽器同源 localStorage 的 `markdown-editor.versions` 保存，沿用原版草稿鍵 `content`。序號依建立順序顯示，JSON 內保留原始 ID，新增時略過已用 ID。可儲存份數取決於瀏覽器可用空間。
- `site/line-diff.js` 使用 Hirschberg 最長共同子序列比對完整行。比較只讀編輯器內容，還原使用單一 CodeMirror setValue 事件。輸出保留編輯器中的原文字串，包括尾端空白、空行和末尾換行。
- 測試在背景 Chromium 的獨立設定檔與觸控模擬視窗內執行，採用獨立的暫時本機 HTTP 子路徑。跨設定檔測試直接讀入另一份設定檔下載的檔案。所有測試結束時關閉瀏覽器與伺服器。

## 結果與證據

在本目錄的上一層執行 `bash output/run.sh` 可重跑。最後一輪紀錄在 [final.log](final.log)，全部通過。

| 檢查 | 結果及檔案 |
| --- | --- |
| 同名快照、選擇、比對、復原 | 兩個 Approved 保留不同原文。比對前後草稿與歷史紀錄一致。還原更新標題與預覽，一次實按 Ctrl+Z 取回含新輸入的草稿。[桌面差異](desktop-compare.png) · [還原提示](desktop-restored.png) |
| JSON 轉移 | 原生下載、讀入、再次下載相符。13 種無效檔、取消、空草稿、空版本、空清單、重複 ID、匯入後 ID 衝突與 Unicode 均通過。[確認](replace-prompt.png) · [匯出](round-trip.json) · [再次匯出](imported.json) |
| Browser Save 與既有功能 | 一般重載開啟 Browser Save 內容。可重新開啟分享網址、切換閱讀、夜間、拼字，原生下載的 Markdown 及 HTML 與當下內容一致。[夜間](night-mode.png) · [Markdown](release.md) · [HTML](release.html) |
| 手機 | 實際點擊、觸控滑動差異、還原和 Undo、JSON 下載、匯入與取消，以及 11 種視窗檢查。320×245 可取消覆寫。[清單](phone-list.png) · [差異](phone-diff.png) · [確認](phone-confirm.png) · [最短視窗](phone-overwrite.png) |
| 鍵盤 | 從輸入、開啟、儲存、離開、比較、還原到匯出、取消和接受匯入均以鍵盤操作。[焦點](keyboard-focus.png) · [腳本](keyboard.cjs) |
| 逐行比對 | 289 組文字配對的增刪行數達到最小值，逐一從行資料重建兩份原文。包含重複文字、換行和空白。[腳本](line-diff.cjs) |

## 首輪失敗與修正

1. 首輪桌面寬度檢查將 CodeMirror 為捲軸保留的 30 px 納入溢出。改檢查外框、實際文字行與幀內控制項。[原腳本](checks-first.cjs) · [首次紀錄](checks-first.log) · [當時畫面](first-failure.png)
2. 第二輪檢查 body 顯示狀態時，固定定位子元素讓 body 高度為零。補足視窗最小高度。[紀錄](checks-second.log) · [當時畫面](spell-toggle-first.png)
3. 人工看圖發現匯出後再還原，重新讀取清單讓舊物件的索引失效，提示錯標 v0。改在選取當下記住版本序號，並新增還原提示斷言。[修正前](restore-label-first.png) · [修正後](desktop-restored.png)
4. 第一輪觸控腳本在滑動慣性期間立即點還原，點擊先中止了捲動。腳本改在滑動完成後再點，確認還原與鍵盤復原。[紀錄](phone-first.log) · [當時畫面](phone-first-failure.png)
5. 長名稱曾把 v3 拆成兩行並推走其他項目。保留序號寬度，名稱預覽上限兩行，鍵盤焦點可展開。[修正前](long-list-first.png) · [修正後](compact-701.png)

本機拼字字典使用 typo-js 1.0.3 內附的 en_US 原始資料。最初嘗試的上游 README 與舊套件下載路徑回傳 404，改用公開發行套件中的資料、授權說明及 LGPL 文件，放在 `site/lib/en_US/`。最終測試範例全程零外部請求、零載入錯誤及零 JavaScript 例外。

## 時間紀錄

Runner UTC 自 2026-12-13T13:23:16Z 至 2026-12-13T13:37:56Z，實際工作 880 秒。觀察到的排隊時間為 0 秒，無中斷與外部介入。Token 和費用未提供計量。
