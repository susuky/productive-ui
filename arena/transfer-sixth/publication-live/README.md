# 第六輪公開版本實際驗證

來源版本 `82e3489927674d9b84949c6a75b0a836480e5029` 已由 [Pages workflow 49202917726](https://github.com/susuky/productive-ui/actions/runs/49202917726) 完成部署。建置的實際發布檔案為 805,444,685 bytes，壓縮上傳 426,590,367 bytes，13 項發布封存與 runtime 檢查通過。

主持者於 2026-12-14T03:21:04Z 核對四個公開研究頁面的 HTTP、canonical、og:url 與本次 HTML；03:25:23Z 至 03:26:14Z 在真實公開網址完成四頁 × 三尺寸，以及 36 個首次成品入口。48 筆瀏覽器觀察皆通過，沒有頁面錯誤或失敗請求。手機實際 CSS viewport、縮放與橫向溢位均在紀錄中。這批入口驗證由主持者執行；原來九組匿名判斷與獨立採用決定保持原樣。

- [部署狀態](ci-status.json)、[完整 CI 輸出](ci-build.log.gz)。
- [公開 HTML 核對](live-check.json)與[重跑腳本](live-check.py)。
- [真實瀏覽器觀察](live-browser.json)、[36 個入口](entries.json)與[重跑腳本](live-browser.cjs)。
- 48 張未裁切原生截圖與觀察存放於本目錄。重跑時先複製腳本與 entries.json 到新的輸出目錄，保留這次原始輸出。

研究結論維持拒絕第六輪候選。候選視覺偏好對 Oil UI 為 9／9，對正式版續用偏好為 4／9；額外原生搜尋重播另發現新增工作遺失，詳見 [研究](../README.md)及[獨立採用審查](../adoption-review/review.md)。
