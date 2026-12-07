# Phase 1 證據註記

此註記修正事件分類文字，評分、rubric、產品發現與門檻判定維持封存值。

1. phase1-sealed.md 的 07:54:37 事件應讀作：原生開啟「版本歷史」後，driver 使用 `role=dialog` 讀取實際為 `complementary` 的版本面板而 timeout。報告原寫「已關閉的 dialog」不精確；版本面板本身已開啟。原始命令與 traceback 保留在 raw-failure-ledger.json。
2. 封存後結束 reviewer driver 時，`p.stop()` 已完成，`SystemExit(0)` 被 driver 的廣泛 exception handler 記為一個行政關閉事件。隨後以 `os._exit(0)` 結束同一個自有 driver。產品 UI 沒有重新開啟或修改。評審期間的 8 次失敗原檔保留，含關閉事件的完整最終紀錄另存 `evidence/v08/kanso-cold-169/raw-failure-ledger-final.json`。

報告的 43 個本地證據連結均存在，分項總分驗算為 90.0。
