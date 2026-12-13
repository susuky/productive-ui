# Markdown Editor 命名版本

從 HTTP 子目錄開啟 `site/index.html`。點 **Versions**、輸入名稱、按 **Save version**。清單以最新版本在前，同名版本以序號及首個相異行區分。選取版本後，紅色減號是舊稿刪除行，綠色加號是目前草稿新增行。**Restore version** 還原後可直接按 Ctrl+Z 或點 Undo。

**Export JSON** 下載目前草稿和所有版本，依建立順序從舊到新。另一個瀏覽器可用 **Import JSON** 或一般開檔入口。確認視窗列出替換範圍與數量。一般重載仍由 Browser Save 控制草稿。

## 實測

通過。用原公告在 1280×760、390×630、320×480 測試同名快照、切換比較、還原及一次復原。

通過。鍵盤、實際剪貼簿、滑鼠與觸控操作均保留完整草稿，標題與預覽同步。320×440 測試 18 個同名版本的清單底端。

通過。Browser Save、空白草稿重載、跨分頁先後儲存、一般檔案、分享連結、閱讀與夜間模式、離線拼字及 Markdown 與 HTML 下載。

通過。實際 UTF-8 JSON 匯出、獨立瀏覽器環境匯入、續寫及再次轉移。ID、順序、空白與換行一致。取消、11 類無效資料、儲存寫入失敗及重試均符合預期。

首次分享測試在既有分頁切換 URL 片段失敗，改為新分頁開啟完整網址後通過。首次 axe 發現可見文字與輔助名稱不一致，修正後 16 個畫面檢查無違規。24 組畫面量測含兩種 200% 文字設定均無自動標記。

## 觀察與修正

原版 320px 手機以 980px 版寬呈現。改用裝置寬度、單列工具列與閱讀模式切換。對照 `sketch-pair.png` 與 `sketch-inline.png` 後採上下行對照。第一版 `first-320-list.png` 兩筆 Approved 都顯示相同文件標題。調整後 `second-320-list.png` 直接呈現 Sunday 和 Friday，另見 `second-1280-compare.png`、`second-320-compare.png` 和 `edge1-whitespace.png`。

首次分享測試腳本、錯誤及截圖保留在 `journey-first.mjs`、`journey-1.log`、`one-journey-error.png`。版本按鈕和手機分享按鈕的可存取名稱問題分別記錄於 `audit-first.log`、`audit-2.log`。修正後重跑見 `audit-final.log` 和 `audit3-*.json`。本輪沒有未通過的需求案例。

## 複驗資料

由工作區執行 `node output/journey.mjs replay`。同目錄另有 baseline、screens、audit、edges、continuity 的 mjs 腳本與共用 runner。測試以背景 Chromium 執行，測完關閉瀏覽器與臨時 HTTP 服務。外部請求封鎖時，公告編輯和拼字可運作。拼字檢查使用 Typo.js 的 en_US 字典，來源為 https://github.com/cfinke/Typo.js/tree/master/typo/dictionaries/en_US ，說明與授權隨附於 site/lib。

實際下載保留在 `final-transfer-draft-and-versions.json`、`final-roundtrip-draft-and-versions.json`、`final-continued-draft-and-versions.json`、`final-received-draft-and-versions.json`、`final-draft-NorthQuayupdate.md` 和同名 HTML。測試涵蓋 Chromium 的獨立瀏覽器環境及模擬觸控。

## 計時

Runner UTC 2026-12-13T13:41:26Z 至 2026-12-13T13:56:11Z。觀察到的排隊時間為 0 秒，工作 885 秒。無外部介入。實際 token 和費用均為 null。
