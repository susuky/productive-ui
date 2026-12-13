# Markdown 編輯器命名版本實測

**四組最終測試均通過。** 兩份同名版本可分開取用，還原後按一次 Ctrl+Z 即恢復先前草稿。跨瀏覽器環境匯入後重新匯出的草稿、版本順序、文字和 ID 逐欄相符。重新載入會開啟接收端原先的 Browser Save 草稿，並保留匯入的版本清單。

## 操作

從 `site/index.html` 進入，按 **Open** 可開啟 Markdown。按 **Versions**，輸入名稱後按 **Save version**。清單從最新版本開始排列，#1 是最早儲存的版本。選取任一版本會顯示從該版到目前草稿的逐行變化。紅色減號表示刪除，綠色加號表示新增，小圓點標出行尾空格。按 **Restore version** 回到編輯器。使用 **Export JSON** 匯出目前草稿與依建立時間排列的全部版本，在另一個瀏覽器按 **Import JSON** 或 **Open**，核對取代範圍後按 **Replace**。

## 最終測試與證據

| 情境 | 操作及結果 | 原始資料 |
| --- | --- | --- |
| 同名版本 | 從提供的公告建立兩份 Approved，編輯第二份後選取第一份。三個重複的 Notes 標題都保留為未修改，行尾兩個空格改為一個和末尾換行各有標示。比較後的下載檔與比較前逐欄相符。 | [比對畫面](flow-final/06-compare.png) · [末尾換行](flow-final/07-final-newline.png) · [比對後檔案](flow-final/08-compare-only-markdown-versions.json) |
| 還原及復原 | 標題與預覽跟著還原，Ctrl+Z 一次回到原稿。從閱讀模式還原後亦可正常復原及重做。觸控模式使用畫面上的 Undo。 | [還原畫面](flow-final/09-restored.png) · [鍵盤復原](flow-final/10-undo-markdown-versions.json) · [觸控復原](flow-final/25-touch-undo-markdown-versions.json) |
| 轉移與重載 | 由桌機下載 UTF-8 檔，在獨立的 320 × 380 瀏覽器環境開啟，取代原有清單。兩份同名版本 ID、順序、中文、表情、空行和尾端空白與原始下載一致。重載後使用當地 Browser Save 的另一份草稿。 | [原始轉移檔](flow-final/12-transfer-markdown-versions.json) · [再次匯出](flow-final/22-reexport-markdown-versions.json) · [重載後](flow-final/26-reload-markdown-versions.json) |
| 取消與異常檔案 | 分別使用 Cancel 及 Escape，並測試 JSON 語法、空值、欄位格式、重複 ID、空白名稱等 12 個異常檔案。每次操作後均重新下載，原有草稿及清單相符。 | [確認畫面](flow-final/17-confirm.png) · [錯誤畫面](flow-final/20-invalid.png) · [逐次下載與測試結果](flow-final/) |
| 空稿、外部 ID 與小螢幕 | 外部 ID 包含 v4、v5 和符號，新增版本時保留原 ID 並避開重複。測試空清單、空草稿、長行、縮排和空白行。檢查 320 至 1440 共 25 種寬度的工具列、版本表單和頁尾控制位置。 | [320 × 300 清單](edges-final/03-short-list.png) · [長行](edges-final/04-long-line.png) · [原始資料](edges-final/) |
| 原有功能 | 實際下載 Markdown 和 HTML，開啟分享連結，切換夜間、閱讀與拼字檢查，測試 Browser Save 覆寫及取消。公式、表情、任務清單、程式碼、註腳可離線預覽。 | [桌機](flow-final/02-editor.png) · [手機夜間比對](flow-final/28-dark-diff.png) · [離線預覽](extended-final/01-offline.png) |

## 測試環境與重現方式

在本工作目錄下使用既有 Node、Playwright 與無頭 Chromium 1255，關閉 GPU。每次測試短暫啟動本機 HTTP 服務，掛載於多層路徑 `/local/notes/index.html`，封鎖外站請求。全部最終測試的外站請求、HTTP 錯誤與頁面例外均為零。四組測試均結束並關閉服務。跨環境測試使用各自獨立儲存空間的 Chromium 瀏覽器上下文。

下列腳本依序以檔案選擇器、點擊、鍵盤、瀏覽器下載和可見介面檢查結果，輸出放入新的子目錄。

```sh
node output/inspect.cjs inspect-replay
node output/flow.cjs flow-replay
node output/edges.cjs edges-replay
node output/extended.cjs extended-replay
```

- 保留上游 CodeMirror、Markdown、相關套件和 ISC 授權。拼字字典改為隨附的 US English Hunspell 字典。公式改由本機 KaTeX 0.16.22 產生原生 MathML。來源與授權分別位於 `site/lib/spelling/` 和 `site/lib/katex/`。
- 比較依行計算最長共同子序列。在前後共同區段之外，計算時間會隨兩邊待比較行數的乘積增加。版本使用瀏覽器 localStorage，達容量限制時會顯示儲存失敗並保留原清單。

## 開發期間發現與修正

- [flow-01](flow-01.log) 從 Open 確認匯入時先關閉視窗，頁面標題到下一個事件才改變。改在提交表單時同步套用。
- [flow-02](flow-02.log) 分享測試先開了空文件，再導向同一頁的片段網址，瀏覽器沿用現有頁面。後續改為在新環境直接開啟分享連結，驗證收件者的實際流程。
- [edges-01](edges-01.log) 還原空稿後先下載，再按 Ctrl+Z 時焦點留在下載按鈕。下載後將焦點送回編輯器，重測通過。
- 首次指定 Runner 絕對工作路徑遭拒，改用同一工作目錄的相對路徑成功。起始時間取自首次成功執行的 Runner UTC 時鐘。未觀察到排隊或外部介入，未提供權杖與費用計量。
