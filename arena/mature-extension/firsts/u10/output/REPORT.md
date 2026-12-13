# Markdown Editor 具名版本

從原版入口 `site/index.html` 開始，在工具列選 **Versions**。輸入名稱後按 **Save version** 或 Enter，再寫下一稿。兩份同名核准稿會保留各自的流水號和差異行預覽，例如「Friday, 18:00」和「Friday, 19:00」。最新一份列在最上方。

## 使用流程

- **Compare** 以選取的版本為舊稿、現在的編輯內容為新稿。左右行號配合減號和加號，顯示刪行、增行、空白行、行尾空白及末行換行差異。相同時顯示 Matches current draft。開啟對照會定位到第一處變動。
- **Restore** 以一次 CodeMirror 操作還原，焦點回到編輯器。Ctrl+Z 或畫面上的 Undo 可回到剛才的精確草稿。預覽和分頁標題跟隨編輯內容更新。
- **Browser Save** 延用原來的 content 儲存項。版本清單另存在同一瀏覽器來源，不隨開啟 Markdown 檔切換。一般重新載入會讀回 Browser Save。要讓另一台電腦重開時也看到匯入的草稿，匯入後再按一次 Browser Save。
- 在 Versions 選 **Download JSON**，或在原本的 Download 選 **Draft & versions (JSON)**。輸出以 UTF-8 儲存現在的草稿及由舊至新的版本。在另一個瀏覽器選 **Open JSON** 或 **Open from Disk**。確認畫面列出影響範圍及兩邊的版本數，預設焦點在 Cancel。
- 桌面可從 CodeMirror 按 Esc、Enter 開啟，Tab 到版本後用上、下、Home、End 選取。短手機用單欄編輯，閱讀模式顯示預覽，更多選單保留分享、夜間和拼字工具。比較畫面的返回箭頭或 Esc 回到同一項。

## 實測

在 Linux Runner 上用 Chromium 和 Playwright 操作。每個流程啟動暫時的本機 HTTP 伺服器，網址使用子目錄 /nested/editor/，瀏覽器拒絕站外請求，結束時關閉瀏覽器與伺服器。測試資料限於獨立瀏覽環境及 output。沒有預填產品資料。以下檔名均相對於 output。

| 檢查 | 觀察到的結果 | 證據 |
|---|---|---|
| 原版基準 | 開啟 announcement.md 與 Browser Save 的文字吻合。320px 模擬手機的原版頁面寬度為 980px | baseline.cjs、original-320.png、original-1344.png |
| 桌面鍵盤 | 同名版本能分別選取，相符狀態與逐行差異正確。還原後焦點在 TEXTAREA，第一個 Ctrl+Z 回到完整原稿，接著重做、復原也一致 | desktop-history.png、journey-final.txt |
| 原功能 | 實際的 .md、.html 下載分別與目前文字、渲染預覽一致。檔案選取、瀏覽器儲存與重載、分享網址在新環境開啟、閱讀、夜間、拼字切換、粗體快捷鍵均通過 | draft.md、preview.html、night-history.png、journey.cjs |
| 檔案移轉 | 兩個獨立瀏覽環境逐欄比對原生下載後的內容，兩個 ID、順序、同名、中文、emoji、空白行、行尾空格與最末換行均保留。兩邊重載各自原有的 Browser Save | transfer.json、transferred.json、reload.json、phone-confirm.png |
| 失敗與重試 | 空白名稱遭拒。取消、16 組不合法檔案及超過儲存額度的匯入均保留原草稿與原本的儲存值。改用正確檔案後成功。空清單與空稿也能存取 | journey-final.txt、empty.json |
| 行差異 | 7 組輸入重建兩邊逐行文字，含相鄰重複行、行尾空白、僅差末行換行、空白、Tab、文末才變更。各組第一處差異可見，還原再一次 Undo 回到原稿。空白 Browser Save 可由 Ctrl+S 寫入再重載 | precision.cjs、precision-final.txt、edge-1.png、edge-6.png |
| 觸控與尺寸 | 320、390、479、480、740、741、1024、1025、1366px 共九組通過。320×320 寫作區高 272px。連續滑動後第 23 版返回時捲動量保持 245px，原座標第一下命中，沒有補滾或重開。按鈕兩側皆可存版本。跨寬度時保留選取和未提交名稱 | measured.txt、measured-list-320.png、measured-detail.png、responsive.cjs |
| 可讀性 | 320×430 與 1344×768 各測工具列、空清單、表單錯誤、名單、對照、匯入確認。rendered audit 與 axe 最終各 12 個狀態均為零 findings 或 violations。200% 文字採根字級一併放大和固定兩種，分別記錄實際字級、操作及畫面 | audit.cjs、fixed-rendered.txt、fixed-*.json、fixed-*.png |

320×216 是鍵盤佔用高度的模擬，實際文字輸入焦點及儲存觸點都有檢查。axe 留下對話框背景疊合色彩和關閉符號名稱的人工檢查項目，已檢視文字、色彩與關閉按鈕名稱。測試範圍為 Chromium 的鍵盤、滑鼠與模擬觸控，未執行實機鍵盤或螢幕閱讀器測試。

## 首次失敗與修正

1. 原版手機畫面按 980px 佈局縮小。加入 viewport、單欄寫作及窄螢幕工具列。空版本對話框曾出現多餘高度，改為隨內容調整。首版手機行號為 11.7px，標記為 11.96px，已上調至至少 12px。200% 手機標題曾分成兩行，調整返回、關閉觸點寬度後重測為單行。差異符號加上對應的可存取角色。前後對照保留在 first-rendered.txt、first-*.png 及 fixed-*。
2. journey-first.txt 與 first-audit.txt 記錄測試腳本使用單頁模式無法再建分頁，改用明確的 browser context。journey-second.txt 記錄只切換網址片段時原版不會再次啟動，分享測試改從新環境直接進入分享網址。journey-third.txt 與 journey-final.txt 全程通過。
3. widths.txt 的 741px 測試環境最初未開觸控，改為支援觸控後再縮至 320px，measured.txt 通過。precision.txt 初版定位到變更數量標籤，改用比較區內的第一個實際差異行，precision-final.txt 全部通過。

## 檔案與環境

沿用原版 CodeMirror、Markdown 渲染器、插件、圖示、資料及 LICENSE。原拼字插件依賴遠端字典，現使用隨站提供的系統 hunspell-en-us 詞典，附上 lib/en_US-LICENSE.txt。版本功能的程式集中在 versions.js 和 versions.css。測試共用 runner.cjs，可在本次目錄用 node output/journey.cjs 產生交接檔，再以 node output/audit.cjs、node output/responsive.cjs、node output/precision.cjs 分別重放。CHROME 可指定現有 Chromium 執行檔。

Runner UTC 2026-12-13T13:25:23Z 至 2026-12-13T13:40:19Z，實際工作 896 秒，觀察到的排隊時間 0 秒。無中斷、外部介入或可用的權杖和成本計量。
