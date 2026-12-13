# MEND 跨分頁續編與草稿撤回

交付候選 `resumed-workspace` 以 `df4704cda175daaccc944a9a42331c7d8a996340` 的 MEND 為基準。[產品三檔](final-product.patch)、[含維護測試四檔](final-maintained.patch)、[版本與路徑](freeze.json)。新版本在 [tx5/docs/apps/mend](tx5/docs/apps/mend/) 隔離執行。原始失敗候選繼續保留為 [frozen-candidate.patch](frozen-candidate.patch)。

## 重現和處理

Toasters & kettles 的正式時間是 09:30。A 輸入 09:15，B 此後才 Resume，B 只改工作臺。A 捨棄時，[第三頁下載](runs/replay-tdzFz8a4/results/late-editor-discard-after-action.json) 只剩工作臺，B 的表單卻仍帶着 09:15。[B 儲存](runs/replay-tdzFz8a4/results/late-editor-discard-b-save.json) 後錯誤時間成為正式資料，重開仍在。[原獨立審查](../mend-field-draft-independent/review.md) 32/41 通過，以其重播器挑出失敗與對照共十案，[本次原版重播](runs/replay-tdzFz8a4/results/checks.json) 如實重現九案，七案已誤寫，另兩案在儲存前即看到過期值。明確 Save 的對照通過。

修正讓表單只追蹤開啟當下曾恢復的欄位。當該值被撤回或換成另一份新稿，沒有在本頁再編輯的欄位回到正式值。使用者在本頁輸入、勾選志工或按 Move 就解除相應欄位的追蹤。在同一筆 IndexedDB 交易內讀取當下的草稿和排班，提交時核對恢復的值，避免排隊時的撤回被覆寫。已開啟的表單不會接收之後才出現的其他草稿。班次與 Handover 仍各自保留不同的文字，兩筆 Save 可分開 Undo。

採用上次候選的按欄位合併和依當前值撤回。原先的 Web Locks 與 localStorage 整份回寫已由單一 IndexedDB 工作區記錄取代。排班、歷史、班次稿和獨立便箋稿都從同一筆交易取得。JSON、CSV 和可分享的 HTML 也依相同的交易順序讀取。只有 pagehide 期間還在排隊的操作，沿用既有同步移交流程，下一個工作區交易成功後清掉暫存。沒有新增分頁識別或操作日誌。產品手冊只留簡短操作與適用環境。固定六場活動、四名志工、裝置本機儲存及工作區 JSON 第 1 版維持原狀。

## 修正途中攔下的其他失敗

1. **失焦又寫回舊文字。** 第一版 [candidate](candidate/docs/apps/mend/) 在原 41 案都通過。新案例中 B 已把 A 的 HOLD 改成含首尾空白和換行的文字。[A 點 Discard 前](probe/mend/1440-resumed-edit-again-edited.json) 仍有新文字，[失焦 change](probe.log) 卻把舊 HOLD 重寫回去，接著整欄消失。[首次失敗](focused/mend/1440-resumed-edit-again-withdrawn.json)。改由 input 記錄真正的變更，Move 明確同時處理兩個時間，去掉重複的 change 寫入。
2. **兩頁共同恢復後，A 接收了 B 更新的稿。** 第二版 [fixed](fixed/docs/apps/mend/) 已保住 B 的明確輸入，但 [延伸 11 案](extended-first/checks.json) 還有四案失敗。A 會把 B 的新字視作自己可撤回或提交的內容。[撤回前](extended-first/other-resumed-session-discard-newer.json) 與 [撤回後](extended-first/other-resumed-session-discard-a-done.json) 可比對。改為僅沿用恢復時的原值，原值被更換時回到正式值。這版留在 [final](final/docs/apps/mend/)，[11 案](extended-final/checks.json) 全部通過。
3. **Chrome 152 中相鄰的兩個輸入覆蓋不同欄位。** 上一版的完整維護測試 [首次失敗](complete/run.log) 在 A 改回時間與原文後，[真下載](complete/mend/1440-resumed-revert-withdrawn.json) 漏掉 B 的工作臺。以同版本 Chrome 重播 [12 次有 3 次](inspect1.log) 遺失。[第 1 次輸入與儲存事件](inspect1/mend/1-trace.json) 顯示 B 真正輸入 Bench B，觀察頁先收到時間、文字、工作臺三欄。接下來 A 還原時間，該次事件的舊值仍有三欄，新值卻只剩文字。A 還原文字後整份草稿為空。B 的表單仍顯示 Bench B。
4. **捨棄計時器方案。** 將鎖內讀取排到下一個事件迴圈，UI [12 次](inspect2.log) 碰巧全過。[同源三頁寫同一項的試驗](cycle/events.jsonl) 每頁遞增 240 次，Google Chrome 152.0.7977.82 原生鎖內同步讀寫合計保留 635/720，延後一輪只保留 440/720。先前 [Chromium 159.0.8154.6](../mend-transaction-repair/probe/events.jsonl) 的同類鎖內試驗保留 1,500/1,500，兩次使用的迴圈次數不同。這是原生儲存的獨立探針，產品結果另以介面和下載判定。
5. **分欄存在不同鍵，能留住工作臺，仍會匯出前一版。** 中間 [fields](fields/docs/apps/mend/) 版已過 [12 個相鄰輸入](inspect3.log) 與 [完整維護](complete-fields/command.json)，Google Chrome 152 的 [8 次雙 Save](fields-chrome-immediate/checks.json) 都過，Undo 後立即匯出為 15/16。[第二次 Undo 後 3.57 毫秒即匯出的 CSV](fields-chrome-immediate/rapid-enter-reload-1-second-undo.csv) 仍有 Last call，[後續 JSON](fields-chrome-immediate/rapid-enter-reload-1-second-undo-confirm.json) 已還原。CSV 在取得鎖後才讀資料。同案例 [Chromium 159](fields-immediate/checks.json) 為 16/16。於是將正式排班、歷史及草稿一起搬進 IndexedDB 的單一工作區。前述分欄鍵只在隔離候選使用。
6. **非同步關頁移交丟失操作。** 第一個交易版 [transaction](transaction/docs/apps/mend/) 於 pagehide 另開一筆非同步寫入，兩頁立即關閉或重載時 [Chromium 159](tx-affected/checks.json) 為 0/8，[Google Chrome 152](tx-chrome-immediate/checks.json) 為 2/8。部分操作只留下草稿。[tx2](tx2/docs/apps/mend/) 恢復原有同步 pagehide 移交，正式內容只用 IndexedDB。兩個瀏覽器各 8/8 保存雙提交，16/16 正確逐筆 Undo 後立即匯出。
7. **通知抵達時，資料庫可能已有下一次修改。** 以瀏覽器原生 confirm 暫停 A，B 從介面連續存 HOLD 與 FINAL，第三頁先下載驗明 FINAL，再解除 A。[tx2 紀錄](tx2-modal/events.jsonl) 顯示解除時刻為 1797123453539，表單在 3547 顯示舊 HOLD，3552 再顯示 FINAL。這是 5 毫秒的 DOM 狀態差，對應 [12/13](tx2-modal/counts.json)。[tx3](tx3-modal/counts.json) 將訊息裡的舊值只用於辨識本頁編輯已完成，表單從最新交易取值，原生對話框對照 13/13。新輸入的其他文字保留。
8. **人工除錯器中斷與原生對話框分列。** 第一次嘗試 Page.setWebLifecycleState 仍有表單更新，無法藉此控制兩次修改抵達的順序，[tx2](tx2-order.log) 和 [tx3](tx3-order.log) 都保留原始失敗。另用 CDP Debugger 強制中止 A 的 JavaScript，暫停期間連額外旁聽的通道也沒有收到通知，延長至 1.4 秒後仍為空。[tx3 原始紀錄](tx3-channel/events.jsonl) 有 1 案將 HOLD 寫回。tx4 在提交交易檢查上一筆排班，若舊值已經提交且該欄沒有待續輸入，就略去已完成的欄位。有明確新輸入時依草稿提交。

9. **普通更正被漏存。** tx4 將提交文字與前一筆歷史比對。B 已依序存好 HOLD 和 FINAL，A 開啟時正式值就已是 FINAL，這次由 A 明確改回 HOLD。B 接着 Resume 同一欄，改成另一文字再 Discard。此時共享草稿為空，A 仍看得到自己輸入的 HOLD。A 再按 Save，tx4 卻把它當成先前已完成的文字，[班次](tx4-correction-discard/session-saved.json) 和 [獨立便箋](tx4-correction-discard/handover-saved.json) 都漏了一筆，Undo 回錯版本，[14/18](tx4-correction-discard/counts.json)。[tx5 差異](tx4-to-tx5.patch) 帶入現有的編輯基準，僅在正式欄位已偏離本頁編輯的基準、該值已提交且沒有相應待續草稿時才忽略舊值。兩個新案例也納入維護套件。

## 各版驗證範圍

**tx2 的完整維護。** [Google Chrome 152.0.7977.82](complete-tx2/command.json) 耗時 684.1 秒，exit 0。[1440×900、390×844、320×568](complete-tx2/mend/results.json) 均完成，三組錯誤陣列皆空，220 份 JSON。維護測試以 Playwright 的 `storageState({indexedDB:true})` 攜帶工作區重建新瀏覽器環境。保留原有資料比對，加入四項跨頁分欄和六項恢復後的 Save、Discard、還原與再編輯。完整套件的這次結果只列於 tx2。這次的測試原檔另存為 [tx4-test.mjs](tx4-test.mjs)。tx5 的完整維護由主代理在固定版本另行執行。

[tx2 八組核心檢查](tx2-core.log) 在 Chromium 159.0.8154.6 完成 929 項，實際下載 488 份，涵蓋同、異場次相鄰提交、雙 Undo、指派、匯入、三頁會合、關閉重載、手機觸控及鍵盤。[移轉與立即關頁](tx2-rapid/checks.json) 加 [其他編輯情境](tx2-editors/checks.json) 共 52 案，378 項比對與 268 份下載。[Chrome 152](tx2-chrome-immediate/checks.json) 另跑 8 次雙提交、16 次跨頁 Undo 匯出，[原失敗的 CSV](tx2-chrome-immediate/rapid-enter-reload-1-second-undo.csv) 已是正確原文。[Chrome 152 相鄰改回原值](tx2-chrome-revert.log) 12/12 完整保留工作臺。[桌面](tx2-editors/late-editor-discard-stale-time.png)、[390](tx2-editors/discard-open-save-before-save.png)、[320](tx2-rapid/transfer-compact.png) 畫面核對可見工作臺、完整時間與 Move。

**舊版資料移轉。** [Chrome 152 實際維護版升級](tx2-chrome-upgrade/events.jsonl) 使用 df4704cda 的原始程式，先從介面儲存含首尾空白、換行和繁中的正式便箋，再留下 12:38、TEMP 和獨立 HOLD。[舊檔](tx2-chrome-upgrade/legacy.json)、[升級後](tx2-chrome-upgrade/migrated.json) 和 [重開](tx2-chrome-upgrade/reopened.json) 完全相同。在確認交易成功後才移除舊本機鍵。Discard 班次，Save note，第一次 Undo 回到 [舊正式文字](tx2-chrome-upgrade/restored.json)，再 Undo 回到 [原始六場](tx2-chrome-upgrade/full-undo.json)，共 8 份真下載。測試器的控制台 404 由 [請求記錄](tx2-chrome-trace/events.jsonl) 確認為臨時伺服器的 /favicon.ico。另有 [Chromium 159 的雙草稿及重開](tx2-upgrade/events.jsonl) 六份下載。tx3、tx4、tx5 沿用相同的舊版讀取與移轉實作。

**tx4 的中途結果。** [原生對話框前景、暫停後恢復](tx4-modal/counts.json) 13/13，24 份實際下載。A 未改筆記或本頁同文已完成時，直接顯示 [最新 FINAL](tx4-modal/background-pristine-trace.json)。A 已填不同文字時保留該文字。[明確改回舊文](tx4-correction/counts.json) 8/8，另 8 份真下載。B 先存 HOLD 再存 FINAL，A 明確重新輸入 HOLD，從 [班次](tx4-correction/session-saved.json) 或 [獨立便箋](tx4-correction/handover-saved.json) 按 Save 都能提交，Undo 回 FINAL。

**人工中斷的限制。** [tx5 強制 Debugger 暫停](tx5-ordering-paused.log) 原始 10/13，三個畫面檢查失敗。A 漏掉整段通知後，未操作前可能顯示舊文字。六案 Save 的實際下載與前後歷史全正確，可比對 [未修正的誤寫](tx3-paused/background-match-saved.json) 和 [修正後的正式值](tx5-ordering-paused/background-match-saved.json)。這組人工中斷單獨保留。一般 pagehide 的關閉與重載、原生對話框暫停另計。

適用於同源且使用同一瀏覽器設定檔的分頁，測試由 localhost 提供頁面。跨裝置請交接 v1 JSON。舊版分頁重新載入後使用新工作區。正式並行提交的順序以瀏覽器實際交易執行次序為準。

## tx5 最終候選

- [完整 52 案重播](tx5-replay/checks.json) 在 Chromium 159.0.8154.6 通過 52/52，共 378 個逐項比較，260 份 JSON、8 份 CSV。包括原獨立審查 41 案和 11 個相鄰情境。按原始輸入修正後可直接比對 [A 撤回後](tx5-replay/late-editor-discard-after-action.json)、[B 儲存後](tx5-replay/late-editor-discard-b-save.json)、[重開](tx5-replay/late-editor-discard-after-reopen.json)，時間 09:30 與工作臺「桌 7, Oak」都正確。八次雙儲存後直接關頁或重載均正確，另頁 16 次 Undo 後立即匯出均過，操作間距 0.92–3.16 毫秒。
- [三頁同步](tx5-triples/counts.json) 293/293，123 份實際下載。[原生確認對話框](tx5-ordering-modal/counts.json) 13/13，24 份下載。[明確重新輸入 HOLD](tx5-correction/counts.json) 8/8，8 份下載。A 先改回 HOLD，B 再改寫和撤回，[兩個方向 18/18](tx5-correction-discard/counts.json) 包括 14 份下載，均保存 [班次](tx5-correction-discard/session-saved.json) 與 [獨立便箋](tx5-correction-discard/handover-saved.json) 的更正，Undo 各自還原 FINAL。
- [Chrome 152 維護測試抽取段落](tx5-focus/mend/results.json) 在 1440 寬度完成八種續編操作，含兩個新增的 retype 迴歸案例。這是以正式維護測試的同一段程式碼單獨抽驗。原有 tx2 全套結果與交付版抽驗分開列。

- [Google Chrome 152.0.7977.82 的快速關頁及重載](tx5-chrome-immediate/checks.json) 8/8，兩筆正式提交和兩步歷史都正確。Undo 後從另一頁直接下載 16/16，操作間距 0.83–5.08 毫秒，共有 40 份 JSON、8 份 CSV。[原失敗的第二次 Undo 匯出](tx5-chrome-immediate/rapid-enter-reload-1-second-undo.csv) 已回到原始便箋。
- 交付四檔由專案實際 git diff 統計新增 244 行、刪除 109 行。應用程式、維護測試的 node --check 與 git diff --check 均過。[專案檢查](project-check-final.log) 的維護連結與技能結構通過，保留凍結投稿和舊回覆中已存在的 377 筆連結警告。這份紀錄屬於開發者的重播，獨立審查由主代理另行安排。

## 重播指令

從本目錄執行。舊失敗候選的 replay.sh 預設重建最初的 frozen-candidate.patch。重播 tx5 使用下列隔離候選設定，每次輸出至新的暫存資料夾。

```bash
set -eu
export SITE=tx5/docs/apps/mend STAGE=tx5 REV=resumed-workspace
results=$(mktemp -d "$PWD/runs/tx5-XXXXXXXX")
OUT="$results/editors" node extended.cjs
PICK='^rapid-' OUT="$results/chrome-immediate" node replay-chrome.cjs
for test in triples correction correction-discard ordering-modal
do
  EVIDENCE="$results/$test" node "$test.cjs"
done
```

固定維護版後從專案根目錄執行完整維護套件。

```bash
results=$(mktemp -d "$PWD/.artifacts/joint-iteration/mend-acceptance-XXXXXXXX")
WORK_PRODUCTS_OUTPUT_DIR="$results" node scripts/work-products/mend-test.mjs
```
