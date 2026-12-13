# 第四輪公開說明與巡點入口修訂

依[首次正式網站獨立審查](../publication-live/review.md)修正公開行為的說明。

- 36 份 run metadata 明列每個試玩的儲存隔離與 Pages 建置來源。
- 結果入口改為 Open isolated preview，研究頁說明已有工作可匯檔接續。
- 原圖說明指向 Original preview sources 的 PNG、狀態與尺寸索引；點圖仍提供無損 WebP。
- 八組 replay.sh 與報到第二組 replay.cjs、assess.py 的路徑各自列明。
- r12 首次成品的後續問題可見，另有[已獨立重驗的修正版](../follow-up/r12-correction/README.md)入口，首次分母與判斷維持原樣。

## 發布前檢查

Pages 既有十項檢查通過。Arena 改名後的第一輪測試仍定位 Open candidate，首次失敗保存在 focused-first.log；同步既有測試的連結名稱後，Arena 10/10 通過，見 arena-fixed.log。沒有改評分或降低預期行為。scripts/check.py exit 0；歷史封存上游的非使用入口警告照原規則保留。

實際建置 818631047 bytes，低於平台 1 GB 上限。[建置結果](build-summary.json)與[執行條件](build-run.json)保留。正式部署與新的獨立操作審查接續記錄於本目錄。

## 實際正式部署

修訂已由 7572d72432dc1cda9e05fbb95a4cfc380d35953e 發布，GitHub Actions 49114084032 的 build、deploy 均成功。五個實際 HTTP 核對確認新研究說明、入口、r12 metadata 與修正版 HTML／JavaScript，見 [正式部署](deployment.json)。新的獨立操作複驗接續保存。

## 協調者正式站操作重跑

協調者另將已獨立審查的巡點操作直接指向正式修正版 URL，以全新 Chromium 情境完成 1440、390、320 三尺寸 66/66，以及 320×480、390×640 的六次原失敗順序。原生編輯、下載、重開與新情境交接通過，短屏下載僅目標 water.note 更動。見 [root 正式站操作](root-live-map/summary.json)與其原生下載、腳本。這筆重跑與原 Reviewer 的本機獨立審查分開保留。
