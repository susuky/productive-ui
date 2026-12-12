# 曝光策略實作回饋至三個產品

匿名研究使用未修改的首次交付。主產品整合發生於判決保存之後：Fairshare 採正式版 s03 的個別折扣公式，Subtitle Studio 採 s04 的 SRT 與提早字幕練習，Area Studio 採 s08 的三個教學目標及逐題操作。另整合新的原生回放入口，修正首次選檔雙軌問題。原候選第一輪對正式版的 0/3 結果保留在 [AI Discoverability 研究](https://github.com/susuky/ai-discoverability/tree/main/examples/strategy-benchmark)。

[整合清單](integration.json)記錄原始版本、採用版本及保留的主產品修正。原始首次成品在 AI Discoverability 的 first/ 下；主產品既有的離線定位頁修正與完成前隱藏答案保留。

## 實際檢查與修正

[第一次完整操作](first-integrated-check.log)先通過 Scope、Recall、Loomlet、Release Queue、Stillwork 的五個工作流程，再發現字幕來源連結的 aria-label 沒有連續包含可見文字。移除不必要的自訂 label，讓實際連結文字成為名稱。

後續測試在新增的字幕手機來源連結、分帳明細公式、教材連結發現 13.6–13.92 px 的小字。原始 [可見文字檢查](rendered-first/)及三份 CSS 保留。將相應字級調到至少 14 px；分帳展開表格的手機字級一併修正。[修正後結果](rendered-repaired/results.json)三個完整腳本皆 exit 0，含桌面、390 px、320 px、文字放大、觸控、保存、重新開啟、轉移及實際匯出。

完整重播在專案根目錄執行 `npm run test:work`。字幕的下游播放器另有 [實際播放證據](../subtitle-player/README.md)，分帳的定位頁斷網重整另有 [前後觀察](../offline-navigation/README.md)。新版本再交由未參與整合的 Reviewer 操作驗收。
