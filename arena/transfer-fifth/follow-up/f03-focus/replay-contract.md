# 修正版本的重播對應

- first：arena/transfer-fifth/firsts/f03/site，原始首次交付，永久保留。
- reviewed-v1/site：第一次獨立審查當時的完整建置站；同目錄保留三個來源檔、source.patch 和 version.json。
- reviewed-v2/site：context-switch-v2，保留工具與畫布焦點交還、文字工具點既有文字的續編修正，以及當時仍存在的新建文字延遲全選。
- app/dist/editor：目前 text-timing-v3，移除 TopPanel 新建文字後延遲全選，沿用原生文字游標。

independent/ 是 v1 的不可變原始審查與第一次失敗。其 lib.cjs 的 test 路徑原指向當時 app/dist/editor。製作新的 v1 replay 時，應在準備出的腳本副本將 test 入口指向 reviewed-v1/site；不可覆寫原始審查腳本、結果或畫面。

independent-v2/ 是第二次不可變審查。其 harness.cjs 原本以當時 app/dist/editor 為 candidate；製作 v2 replay 時，在準備出的副本改為 reviewed-v2/site。

independent-v3/ 留給新的 Reviewer。發布後的 replay 準備器須把原始腳本複製到新目的地，將 helper／fixture／test 入口對到對應版本與已公開資料，再於新輸出目錄重放。公開前需要實際跑一次新的目的地，檢查舊失敗和新結果各自可以重現。
