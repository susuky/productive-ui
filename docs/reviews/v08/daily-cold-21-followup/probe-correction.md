# Atlas 輸入事件歸因更正

更正時間：2026-12-05T12:52:59Z。原第一階段 verdict 凍結於 2026-12-05T12:26:25.522684+00:00，原文、78/100、換用 No 及首次原始證據均保持封存。78 分與 No 是受到本項測試事件誤判影響的歷史結果；本文件不重新評分。

## 更正結論

第一階段將「快速 fill 返回後重量仍為 45」判作產品把 52.5 覆寫成 45，是 reviewer 的判讀錯誤。追蹤同一候選 Atlas 21、同一份自行建立的訓練資料後，重量 fill 啟動時 native dialog 仍然開啟，重量欄沒有收到 focus、beforeinput 或 input 事件。52.5 從未成為該欄位的使用者輸入。

設定視窗確實關閉後，以真實 click、Control+A、逐鍵輸入及 Tab 完成 52.5 和 12，失焦、儲存前畫面及全新 browser context 表單登入讀回均是 52.5×12。這項證據不支持修改同步 owner，本輪保留現有同步邏輯。

## 原操作時序的對照重現

使用未修改的 `/tmp/atlas-v08/dist-iteration21-release`，隔離 fixture 中相同訓練的下一個 planned row 原值為 45×10。時間為同一頁面的 `performance.now()` 毫秒；頁面日期被 fixture 固定，實際 UTC 操作時間由 probe-correction-events-frozen.jsonl 記錄。

| 時點 | 事件 | Dialog 與欄位證據 |
|---|---|---|
| 499328 | 點擊設定儲存 | 設定 dialog 仍 open、可見 |
| 499335 | click 返回，準備 fill 重量 | dialog 仍 open、可見 |
| 499341–499469 | fill 嘗試及 dialog 關閉 | 焦點從 dialog 按鈕離開，再回到設定入口；重量欄沒有 focus / beforeinput / input |
| 499472 | weight fill 返回 | 重量仍 45；沒有 52.5 的輸入事件 |
| 499480 | 次數欄取得焦點 | dialog 已關閉 |
| 499481–499482 | reps beforeinput / input | 真實 input 值為 12 |
| 499489 | reps fill 返回 | 畫面為 45×12 |

原始檔：`evidence/v08/daily-cold-21-followup/atlas-before-fill-control-trace.json`、`atlas-before-fill-control.png`、`probe-correction-events-frozen.jsonl`。此對照僅用於定位舊探針行為，不作成功使用者操作。

## 真實使用者動作對照

相同訓練的坐姿划船第 3 組原值 45×12；重新輸入完整原標題，按設定儲存並等待 dialog 真正 hidden 後，再編輯該組。

| 時點 | 事件 | 實際值 |
|---|---|---|
| 330207 | settings-actually-closed | 設定 dialog 已不存在；只剩關閉的教練 dialog |
| 330233–330235 | 重量 pointerdown / focus / click | 原值 45，事件 `isTrusted=true` |
| 330249、330255、330259、330262 | 逐鍵 input | 5 → 52 → 52. → 52.5 |
| 330273 | 重量 change / blur | 52.5 |
| 330337、330341 | 次數逐鍵 input | 1 → 12 |
| 330352 | 次數 blur | 12 |
| 330356 | before-save | 重量 52.5，次數 12，設定 dialog 已關閉 |
| 2026-12-05T12:42:26.881643Z 前 | 全新 browser context，經帳號密碼表單登入後讀回 | 52.5×12 |

原始檔：`atlas-before-same-real-keys-trace.json`、`atlas-before-real-keys-presave.png`、`atlas-before-fresh-login.png`、`atlas-before-fresh-login.json`。第一次儲存追蹤在網路同步完成前已停止，因此該 trace 的 requests 只包含設定 session 的 push；跨 context 的完整值由 fresh login 直接核對。候選回歸將持續捕捉至 sets push，以將欄位事件與儲存內容連接。

## 可重用的最小輸入確認

`evidence/v08/daily-cold-21-followup/real-input.py` 提供 `real_input(page, control, value)`：先確認前一 modal 動作完成，click 取得前景焦點，Control+A 後逐鍵輸入，驗證真實 input 事件、前景焦點及當下值，再 Tab 並核對失焦後值。新的 reviewer 只需要知道確認使用者動作已完成、輸入位於前景可操作區域，無須接收舊缺陷或分數。
