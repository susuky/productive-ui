# Markdown Editor 命名版本實測

入口為 `site/index.html`。以本機 HTTP 在子路徑 `/nested/site/` 開啟，操作原有 CodeMirror。工具列的 **Versions** 可儲存、比對、還原和移轉。桌面同時呈現清單與差異，手機點 **Compare** 後可用上方箭頭切換版本。

## 最重要的設計取捨

在 320 像素並排比對時，日期會被擠到下一行。改用上下相鄰的刪除行與新增行，保留前後段落、兩邊的行號與變動字串。清單依新到舊排列，以編號與第一段內文區分相同的名稱。檔案內維持最舊到最新的建立順序。兩種排版見 `idea-side.png`、`idea-inline.png`，交付畫面見 `final/1280-diff.png`、`final/320-diff.png` 和 `final/320-list.png`。

## 實際結果

- 先操作上游程式，確認貼上、編輯、復原、Browser Save、重載與原始 Markdown 下載。原始檔案均保留於網站，原授權文件保留。拼字檢查沿用原引擎，英文詞典和使用條款取自 LibreOffice dictionaries 的 en 目錄，放在 `site/lib/dictionary/`。
- 同名 Approved 連存三次，含內容相同的兩次。三筆各自擁有不同 ID。重寫公告後，舊版仍保留原文。比對前後實際下載的 JSON 相同。相同文字顯示 Matches current draft。
- 還原後，預覽與頁面標題同步。原生 Ctrl+Z、Ctrl+Y 和手機 Undo 可回到指定內容。空白版本、中文、表情符號、行尾雙空白、空行、最後換行、CRLF 和外來 ID 均以原始下載檢查。
- 另一獨立瀏覽器環境先用 Browser Save 存稿，再開啟第一個瀏覽器下載的 JSON。取消和九種錯誤檔案均保留既有工作。接受後再次下載，完整資料與來源一致。一般重載仍開啟第二個瀏覽器先前儲存的草稿，版本清單保留移入的內容。
- 以實際容量上限測試匯入與新增版本兩條失敗路徑。新增失敗保留輸入名稱、舊清單和目前草稿，縮短後重試新增一筆，重載共有三筆。見 `save-error/`。
- 實測原有開檔、Markdown 與 HTML 下載、分享連結在新環境開啟、閱讀、夜間模式、拼字標記與切換。測試封鎖非本機連線。原版以遠端圖片呈現的外部公式內容仍依其來源載入。
- 1280 × 768、390 × 540、320 × 460 檢視初始與實際內容，320 × 360 操作八筆版本、長名稱和邊緣點擊。手機與桌面檢查兩種文字放大 200% 的狀態。工具列、版本介面、確認視窗共 13 份分區檢測，介面稽核與 axe 均為 0 項明確違規。axe 將部分對比與 ARIA 屬性列為人工判讀項，原始資料在 `final/`。

## 失敗與修正

初次分享測試等待隱藏的編輯器顯示而逾時，改為等待節點建立並檢查閱讀頁。下載後與關閉版本面板後立即復原曾因焦點延遲失敗，已同步將焦點交回編輯器。修正版本列讀屏標示和文字放大後的工具列重疊、比較標題裁切。保留 `first/`、`second/`、`boundary/`、`initial/`、失敗畫面和歷次紀錄。原始輸入與第一次錯誤均可查閱。

## 重現

在本次工作目錄以 Node 執行 `output/original.cjs`、`output/journey.cjs`、`output/inspect.cjs`、`output/neighbor.cjs`、`output/stress.cjs`、`output/quota.cjs`。除第一支外可追加新的輸出資料夾名稱。所有流程由 headless Chromium 透過可見控制、原生檔案選擇器、剪貼簿和下載操作。臨時 HTTP 伺服器隨測試結束關閉。最終紀錄為 `journey-final.log`、`inspect-final.log`、`neighbor-final.log`、`stress-repaired.log`、`quota.log`。

Runner UTC 從 2026-12-13T12:50:39Z 到 2026-12-13T13:05:23Z，工作 884 秒。觀察到的排隊為 0 秒，無外部介入。
