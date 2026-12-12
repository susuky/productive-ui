# Fairshare 手機定位頁的離線重新整理

操作範例帳單後，手機的 Totals 導覽把網址改成 `#totals`。原版在 390 × 844、320 × 568 斷網重新整理時，Chrome 152 回報 `ERR_INTERNET_DISCONNECTED`。資料仍在瀏覽器中，但該入口無法重新開啟。

離線快取匹配導覽網址時，移除查詢參數與頁內定位，並把 Service Worker 快取升到 v2。修正後兩種尺寸皆能從 `#totals` 離線重新整理，三人金額保持 **13.87、12.88、13.75**，合計 40.50。

- [修改前原始結果](first/fair-hash.json)與[快取程式](fairshare-sw-before.js)
- [修改後相同操作](repaired/fair-hash.json)
- [重播程式](replay.mjs)

在 Repository 根目錄執行 `node research/work-continuity/offline-navigation/replay.mjs`。新的輸出會寫進 `.artifacts/work-products/`；目前產品的 `npm run test:work` 也包含這條使用流程。此處為主代理的重現與修正紀錄，匿名策略研究保留各版首次失敗。
