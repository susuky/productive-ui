# 歷史軌跡保留與重播

1,419 份大型事件軌跡由已公開版本 d984d76 保留，釋出目前維護檔 208,803,815 bytes。既有準備器在全新目錄還原 v16 的 633 張歷史畫面及 80 份軌跡，80 份資料均成功讀取；原生檔案、腳本與判斷保持原狀。

再以原版 minimal.cjs 重播桌面八條流程，八份真實 SVG 均由 XML 讀回。合法 1.22px 草稿經按鈕後仍為25.375、另存及重新開啟為25.38；直接 Tab、方向鍵及上游為1.22。原先失敗保留，八條流程沒有測具中止。上游原有 Save 錯誤另在原始紀錄中。

使用方法：從倉庫根目錄執行 prepare-replay.py --version v16 --output <新目錄>，再於新目錄的 review/ 以 W=1440 RUN=<新的輸出目錄> node minimal.cjs 重播。ROOT 與 NODE_PATH 依原 README 指向倉庫與已安裝依賴。

[準備結果](v16-restore-readback.json)、[真實下載讀回](v16-replay-readback.json)、[原始操作與 SVG](replay/)。此驗證確認歷史重播路徑，沒有重新計算或覆寫原來評分。
