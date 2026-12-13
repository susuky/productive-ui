# 圖稿匯出修正與獨立驗收

**寬圖 PNG 保留完整圖形，重複匯出保留品牌原稿。** [首次獨立審查](independent/review.md)發現同目錄 styles.css 被覆寫，以及原有 PNG 右側裁切。[修正與相同資料重播](repair/repair.md)保留前後原檔。[新的獨立審查](recheck/review.md)先另製 1240 px 圖，再操作五種匯出與 320 px 手機，通過兩項修正。

Reviewer 也指出 PNG 保留了無法操作的原圖連結與收合提示；最後的截圖專用樣式已隱藏兩者。HTML 的原圖與收合操作維持可用。該最後細修的原生輸出及畫面保存在 final-static/；前述審查原件不更新。

## 實際版本與重播

獨立測試使用 Node 24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6；像素與比較圖使用 Python / ImageMagick。`npm run test:diagram` 執行兩組 Python 來源與瀏覽器測試，及四種 Node 真實匯出。

重新執行 reviewer 的新稿時，請將 `recheck/replay.mjs` 複製到新建的暫存資料夾，從專案根目錄執行 `node <暫存資料夾>/replay.mjs`。它會在該資料夾建立圖稿、品牌、原生輸出與畫面；保留本目錄的原始審查檔案。該腳本使用目前匯出器。修正時的程式與原稿另留在 repair/before、repair/after、repair/inputs。
