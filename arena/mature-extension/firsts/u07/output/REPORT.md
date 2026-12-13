# Markdown Editor 具名版本

以 HTTP 提供 site/，從 site/index.html 開啟。這次於 /notes/ 子目錄執行，瀏覽器測試封鎖站外請求。所有測試都用獨立 Chromium 環境，測完關閉瀏覽器和臨時 HTTP 伺服器。

## 使用方式

- 在原工具列選 Versions，輸入名稱後按 Enter 或 Save，焦點直接回到原稿。重複名稱各有版本號及內文節錄。版本依建立順序寫入本機，畫面優先列出新版本。
- 選擇版本即可比對。兩欄行號對應原文與草稿，刪除、新增分別標記減號、加號，空行與行尾空格有符號。長文件定位到第一處變更。全文相同時顯示 Matches current draft。
- Restore 透過原本 CodeMirror 寫入一次，標題和預覽跟著更新。第一下 Ctrl+Z 或觸控 Undo 可取回原稿。Browser Save 的 content 鍵單獨控制一般重載，版本清單使用 markdown-editor.versions。
- Versions 面板內的 Export JSON 下載目前草稿和所有版本。Import JSON 或原檔案開啟鈕可載入。確認前列出替換範圍、舊版數量、新版數量及檔名。按 Cancel 或 Escape 保留原狀。

## 實際驗證

| 檢查 | 結果與證據 |
|---|---|
| 原版基線 | 開啟 announcement.md、Browser Save 均成功。原版 320×480 以 980px 排版，見 before.json 和 before-320.png。 |
| 原有操作 | 開啟、預覽、讀取分享網址、切換閱讀／夜間／拼字，原生下載 Markdown 與 HTML 並逐字讀回內容均通過。見 final-journey.log。 |
| 同名及比對 | 以系統剪貼簿貼入多段改寫，儲存兩個 Approved。分別沿著比對行重組兩份文字，與兩端原文完全一致。兩版分別還原、一次 Undo、Redo、相同提示、一般重載均通過。見 final-journey-compare.png。 |
| JSON 移轉 | 實際下載至 final-journey-draft-and-versions.json，再經 320px 觸控環境匯入、下載、交給第三個獨立環境開啟。版本 ID、建立順序、中文、表情符號、空行、行末空格及末尾換行保留。取消與 10 組格式錯誤均維持原工作。空草稿與空清單也能匯入。 |
| 純鍵盤 | 從編輯器按 Esc、Tab 三次、Enter、填名稱、Enter，直接繼續輸入。再次進入版本清單，Tab 三次到 Restore，Enter 後第一個 Ctrl+Z 還原。無額外捲動、重開或重試。見 extras-after.log。 |
| 觸控 | 320×480 測試手機手勢。320×248 模擬軟鍵盤占用高度，輸入仍有焦點，首次觸控按鈕右內緣即儲存，另測 Restore 左內緣及 Undo。見 final-journey-short-input.png、final-journey-mobile-diff.png。 |
| 長清單與失敗重試 | 22 版本、75 行，選 v3 後縮小至 320px，再返回清單並按 Enter 回到 v3。模擬儲存額度不足保留輸入，重試只新增一筆。另一分頁新增時維持已選版本。見 extras-after.json。 |
| 版面與可及性 | 9 組尺寸、43 個畫面沒有整頁橫向溢出。200% 文字分別放大根元素、固定根元素、僅放大直接文字，欄位實測 16→32px。桌面與手機各 5 個狀態 axe 零違規，部分顏色項目另看截圖。自訂量測保留兩則桌面 CodeMirror 內部輸入代理裁切／尺寸提示，實際編輯區為 683×724。見 final-audit.json、final-audit.log 與同名前綴的截圖及原始結果。 |

## 首次失敗與修正

1. 比對頁手機標題被高度設定壓住。改成分段顯示標題，見 first-compare-320.png 和 final-audit-320-compare.png。
2. 最初 axe 呼叫要求獨立 context，改為先建立 context 再開頁。最初分享測試在既開啟的同頁切換片段，未走原版啟動流程。改從空白頁直接開完整分享網址，結果符合原稿。保留 audit-first.log 和 journey-first.log。
3. axe 找到腳註連結辨識度、空行符號語意和版本按鈕名稱問題。加入連結底線、符號角色及直接可讀名稱。見 audit-before.log 及 final-audit.log。
4. 200% 下工具列曾高 66px 並覆蓋編輯區，改用自動列高，極窄時調整圖示空間。重測單列 44px、編輯區自 44px 起。見 extras-first-large-editor.png 和 extras-after-large-editor.png。

## 執行條件

保留上游授權、CodeMirror、Markdown 渲染器與既有資料。拼字套件原先透過 CDN 載入字典，現改用本機 Hunspell 英文詞典，隨附 lib/en_US-LICENSE.txt。文件自行引用的遠端圖片及既有 equation 功能仍會使用原網址。測試使用無頭 Chromium 的 Android 觸控模擬，軟鍵盤採縮短視口方式。未實測實體手機或螢幕閱讀器。

從本次工作目錄執行 node output/journey.cjs replay、node output/extras.mjs replay-extra、node output/audit.mjs replay-audit 可重跑。原版基線由 output/baseline.cjs 產生。

Runner UTC 從 2026-12-13T13:07:24Z 至 2026-12-13T13:22:19Z，觀察工作 895 秒，排隊 0 秒，無中斷或外部介入。未提供 Token 與金額計量。
