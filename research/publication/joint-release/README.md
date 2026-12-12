# 本輪產品與研究發布驗證

## 完整產品檢查

`check-local-second.json` 及原始 log 記錄 `npm run check:local` 全部通過，涵蓋既有產品、五個指定延續工作案例、三個新產品、Court Score、Work 導覽與公開入口。第一次檢查發現競品目錄測試仍將 Oil UI 計為未評測；本輪已完成其九份真實首次交付，因此修正過時斷言後完整重跑。第一次失敗 log 保留。

完整檢查開始時的版本、結束時間，以及期間 sitemap／共同計畫文字修改均記於 JSON。MEND 後續跨分頁草稿問題與修正另見 [原獨立審查](../../work-continuity/three-repairs-independent/review.md) 及 [修正重播](../../work-continuity/mend-multitab-repair/README.md)，不將後來改動算入這次完整檢查。

## 實際 Pages 產物

`site-build.json` 記錄版本與實際位元組，`site-build-full.json` 保存建置原始結果。歷史大型影像以固定 Git 版本連結，產品執行所需資產仍在網站。`pages-fixture.json` 保留建置器的 14 項測試；`cohort-pages-probe.json` 逐一開啟首輪 36 份匿名產品入口，記錄 HTTP、腳本與載入失敗。

`fourth-study-indexing-repair.json` 記錄一項真實發布缺陷：第四輪研究頁未列 sitemap，建置後被加上 noindex。`fourth-study-before.html` 保存原始產物；加入 sitemap 後重建驗證可索引。候選產品的原始測試頁維持 noindex。

這些檔案記錄各固定版本的實際驗證，正式部署及部署後操作另存，以免混用本地產物與公開結果。
