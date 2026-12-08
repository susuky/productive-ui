# First failures and measurement events

E=evidence/v08/novice-product-cold-324。

| 原始紀錄 | 實際來源 | 後續結果 | 產品功能失敗 |
|---|---|---|---|
| failures/05-existing-jobs-draft.json與PNG | 腳本找編輯工作單，實際已有草稿所以是繼續編輯。 | Action06讀到完整草稿。 | 否 |
| failures/08-new-multi-roll-phone-draft.json與PNG | 上傳完成重繪，scrollIntoView節點detached。 | Action09從已存在第一卷與附件繼續，觸控新增第二卷。 | 否 |
| failures/10-save-new-work-and-correct.json與PNG | 卷要求視窗僅編輯要求，腳本找費用欄。 | Action11全工作單編輯費用，Undo/Redo正確。 | 否 |
| failures/13-complete-delivery-and-open-customer-file.json與PNG | 第一卷交付確認視窗攔截底層第二卷點擊。 | Actions14/15逐卷確認並外開客戶HTML。 | 否 |

其他保留的事件：

- Action19的Browser.setWindowBounds探索沒有改變layout width（仍720）；不同尺寸的實際Chrome200%證據為Action20的640實體→320CSS、DPR2。
- Action25在Undo非同步完成前讀到redoEnabled=false；完成的原生匯出redo=1。Action26還原後enabled=true，Action27鍵盤Redo/Undo產生正確內容。
- 原生offline前about:blank的navigator由true→false；首次產品導航後原值為true。未覆寫。Same-page bypassSW、unique no-store請求實際net::ERR_INTERNET_DISCONNECTED，產品server已停止。
- browser-errors.jsonl保留favicon404、離線ERR_FAILED與刻意探測的ERR_INTERNET_DISCONNECTED。
- 環境中斷發生於離線結果讀取。原process d39fcae0066e436e87a6cb9fc4ed9f34已exit0，續接沿用同一task/read request，未重跑。
- 最後撰寫報告的第一次code-mode呼叫因JavaScript文字常值引用錯誤而在執行工具前SyntaxError；沒有任何遠端寫入，修正引用後重新寫報告。此為報告編寫工具錯誤。
- server exit-15、controller exit0是預定清理，has_more=false且已drain。

產品的實際可見扣分另列REPORT，以上腳本假設誤差未計為產品阻斷。
