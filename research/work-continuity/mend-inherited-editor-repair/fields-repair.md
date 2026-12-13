# MEND 跨分頁續編與草稿撤回

交付候選 `draft-fields-v2` 以 `df4704cda175daaccc944a9a42331c7d8a996340` 的 MEND 為基準。[產品三檔](final-product.patch)、[含維護測試四檔](final-maintained.patch)、[版本與路徑](freeze.json)。新版本在 [fields/docs/apps/mend](fields/docs/apps/mend/) 隔離執行。原始失敗候選繼續保留為 [frozen-candidate.patch](frozen-candidate.patch)。

## 重現和處理

Toasters & kettles 的正式時間是 09:30。A 輸入 09:15，B 此後才 Resume，B 只改工作臺。A 捨棄時，[第三頁下載](runs/replay-tdzFz8a4/results/late-editor-discard-after-action.json) 只剩工作臺，B 的表單卻仍帶着 09:15。[B 儲存](runs/replay-tdzFz8a4/results/late-editor-discard-b-save.json) 後錯誤時間成為正式資料，重開仍在。[原獨立審查](../mend-field-draft-independent/review.md) 32/41 通過，以其重播器挑出失敗與對照共十案，[本次原版重播](runs/replay-tdzFz8a4/results/checks.json) 如實重現九案，七案已誤寫，另兩案在儲存前即看到過期值。明確 Save 的對照通過。

修正讓表單只追蹤開啟當下曾恢復的欄位。當該值被撤回或換成另一份新稿，沒有在本頁再編輯的欄位回到正式值。使用者在本頁輸入、勾選志工或按 Move 就解除相應欄位的追蹤。提交前重讀當下的草稿，在取得原有 Web Lock 後再核對恢復的值，避免排隊時的撤回被覆寫。已開啟的表單不會接收之後才出現的其他草稿。班次與 Handover 仍各自保留不同的文字，兩筆 Save 可分開 Undo。

採用上次候選的按欄位合併、依當前值撤回、JSON 與 CSV 讀取沿用同一把鎖。保留 native Web Locks 與 pagehide 的待完成操作移交。沒有新增分頁識別或操作日誌。產品手冊只留簡短操作與適用環境。固定六場活動、四名志工、裝置本機儲存及工作區 JSON 第 1 版維持原狀。

## 修正途中攔下的其他失敗

1. **失焦又寫回舊文字。** 第一版 [candidate](candidate/docs/apps/mend/) 在原 41 案都通過。新案例中 B 已把 A 的 HOLD 改成含首尾空白和換行的文字。[A 點 Discard 前](probe/mend/1440-resumed-edit-again-edited.json) 仍有新文字，[失焦 change](probe.log) 卻把舊 HOLD 重寫回去，接著整欄消失。[首次失敗](focused/mend/1440-resumed-edit-again-withdrawn.json)。改由 input 記錄真正的變更，Move 明確同時處理兩個時間，去掉重複的 change 寫入。
2. **兩頁共同恢復後，A 接收了 B 更新的稿。** 第二版 [fixed](fixed/docs/apps/mend/) 已保住 B 的明確輸入，但 [延伸 11 案](extended-first/checks.json) 還有四案失敗。A 會把 B 的新字視作自己可撤回或提交的內容。[撤回前](extended-first/other-resumed-session-discard-newer.json) 與 [撤回後](extended-first/other-resumed-session-discard-a-done.json) 可比對。改為僅沿用恢復時的原值，原值被更換時回到正式值。這版留在 [final](final/docs/apps/mend/)，[11 案](extended-final/checks.json) 全部通過。
3. **Chrome 152 中相鄰的兩個輸入覆蓋不同欄位。** 上一版的完整維護測試 [首次失敗](complete/run.log) 在 A 改回時間與原文後，[真下載](complete/mend/1440-resumed-revert-withdrawn.json) 漏掉 B 的工作臺。以同版本 Chrome 重播 [12 次有 3 次](inspect1.log) 遺失。[第 1 次輸入與儲存事件](inspect1/mend/1-trace.json) 顯示 B 真正輸入 Bench B，觀察頁先收到時間、文字、工作臺三欄。接下來 A 還原時間，該次事件的舊值仍有三欄，新值卻只剩文字。A 還原文字後整份草稿為空。B 的表單仍顯示 Bench B。
4. **捨棄計時器方案。** 將鎖內讀取排到下一個事件迴圈，UI [12 次](inspect2.log) 碰巧全過。[同源三頁寫同一項的試驗](cycle/events.jsonl) 每頁遞增 240 次，Google Chrome 152.0.7977.82 原生鎖內同步讀寫合計保留 635/720，延後一輪只保留 440/720。先前 [Chromium 159.0.8154.6](../mend-transaction-repair/probe/events.jsonl) 的同類鎖內試驗保留 1,500/1,500，兩次使用的迴圈次數不同。這是原生儲存的獨立探針，產品結果另以介面和下載判定。

## 本次交付

同一個 localStorage 項目整份回寫會覆蓋尚未傳達的鄰欄資料。新版本把每個待續欄位及每場獨立便箋各自存放，只有變動的值需要寫入。正式班表與歷史沿用原有儲存方式。開啟時讀取原有 localStorage 與舊版 sessionStorage 草稿，成功保存後才刪除舊項目。換版時各使用中的頁面需重載以使用同一格式。

- [Chrome 152 重播](inspect3.log) 12/12 通過。可比較 [失敗](inspect1/mend/1440-resumed-revert-1-withdrawn.json) 與 [修正後](inspect3/mend/1440-resumed-revert-1-withdrawn.json)。重播器逐輪記載 PASS、FAIL 及程序結束碼。末行的 1440 passed 來自擷取測試原有的完成輸出，首次三個 FAIL 原樣保留。
- [舊版移轉](fields-upgrade/events.jsonl) 在同源舊版介面實際填入時間 12:38、班次 TEMP、便箋 HOLD 和繁中換行，關頁後用新版開啟。[換版前](fields-upgrade/legacy.json)、[換版後](fields-upgrade/migrated.json)、[再次重開](fields-upgrade/reopened.json) 的完整檔案都一致。Discard 班次後另存便箋，Undo 後回到原始六場與歷史，共六份下載。
- [受影響的 27 案](fields-affected/checks.json) 全部通過，共 213 項比對和 131 份下載。包括後開編輯器、兩頁共同恢復、替換未完成文字、撤回後再輸入、志工、Move、工作區移轉和重開。[桌面](fields-affected/late-editor-discard-stale-time.png) 可見 09:30 與桌 7, Oak 同時存在，[390](fields-affected/discard-open-save-before-save.png) 可見完整起迄時間和 Move，[320](fields-affected/transfer-compact.png) 可直接編輯工作臺並儲存。
- 修改本機儲存方式**之前**，相同續編邏輯的 [41 案](final-41/checks.json) 全部通過，共 287 項比對、208 份 JSON 和 8 份 CSV。[核心八組](final-core/) 共 929 項比對與 488 份下載，涵蓋同、異場次相鄰儲存、關頁、重載、指派、匯入、Undo、三頁同步與觸控。這兩筆為中途版本的開發者重播，和本次交付版分開計。
