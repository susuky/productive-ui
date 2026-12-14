# Recall 獨立產品探索

## 結論

目前成品完成本次指定的兩張 French CSV 學習、衝突選擇、內容修訂、排程與 queue 保留、評分 Undo、重新載入、離線完整重開及 JSON 轉移。此次普通使用路徑與相鄰狀態探索，未留下成立的產品缺陷。

首次「立即關閉後遺失評分」觀察已撤回：測試在 Playwright 分頁尚未完成關閉時終止整個 browser context。改為等待實際 close 事件後，兩次對照都保留評分、queue 與 Undo。原始失敗 21 及對照 22、23、24 完整保留。

## 來源與環境

- 原始要求：AGENTS.md、WORKING_PLAN.md 的 Recall 條目與產品操作驗收要求。
- 從 docs/work/catalog.json 取得 Recall；實際由 /work/ 的 Recall Open app 進入 /apps/recall/。
- 載入 Ping Stack、verification、runtime。先自行操作；未讀作者成功報告、既有驗收腳本或任何候選映射。
- 使用既有 Playwright 1.65.2 與 Chromium，兩個獨立 persistent profiles。
- 本機入口：http://127.0.0.1:8879/apps/recall/，server 僅提供 docs。
- 視窗：1440×900、320×568、390×500、390×600、320×400。實際看過桌面、手機衝突、離線重開與短手機衝突截圖。
- 瀏覽器時區 Asia/Taipei；證據中學習日為 2026-12-15、下次複習為 2026-12-16。原始 runtime 讀取為 2026-12-14T19:07:16.840Z。
- 本輪只在 .artifacts/support-b/recall/ 寫入操作資料與證據，未修改交付原始碼，未執行 Git 操作。

## 自選使用路徑

1. 在空白 Recall 選 Import CSV，牌組命名 French field notes，選官方 docs/apps/recall/french.csv，勾選 header，Preview 後 Import。
2. le sentier 顯示答案後選 Again；la clairière 顯示答案後選 Got it，留下進行中的 queue=[0]，最後評分 Undo 指向 card 1。
3. 從 Backup 匯出學習後的原始 JSON。
4. 在 320×568 開啟牌組設定、Import CSV；修訂檔刻意交換列順序並改兩張答案。
5. 在衝突畫面只為 la clairière 選 Use CSV 林中空地，le sentier 保持 Keep current 小徑，按 Apply。
6. 匯出 JSON；關閉 Chromium，以同一 profile 離線重新啟動 Recall。
7. 在全新 profile 由 Import backup 選匯出檔、確認 Import，重新載入。
8. 在原裝置與轉移裝置分別執行 Undo，再重新載入轉移裝置。
9. 把兩張都選 Got it，確認 Done for today、queue=[]。
10. 在 320×400 再匯入同一修訂 CSV，對 le sentier 選 Use CSV 步道；確認空 queue 與兩張排程保留，再 reload、Undo。
11. 依保存觀察追加立即 reload 與完成分頁關閉後重開，保留第一次測試生命週期失敗及後續對照。

修訂 CSV 內容：

```csv
question,answer
la clairière,林中空地
le sentier,步道
```

## 觀察結果

| 情境 | 實際結果 | 原始證據 |
| --- | --- | --- |
| 初次匯入 | 一副牌組、兩張卡；queue=[0,1] | 02-import-preview、03-imported |
| 兩張評分後仍有一張要重複 | card 1 level=1、reviewed=2026-12-15、due=2026-12-16；queue=[0]；Undo index=1 | 05-study-saved.json、05-backup-before.json |
| 交換 CSV 列順序、分別選衝突 | 0 added、1 updated；card 0 仍是小徑，card 1 改為林中空地；兩張原排程、queue、revealed、Undo 保持 | 06-mobile-conflicts、07-reimported-mobile、08-transfer.json |
| 完整關閉後離線重開 | localStorage 與 08-transfer.json 完全相同 | 09-offline-reopened |
| 全新 profile 轉移並 reload | 一副牌組、兩張卡；localStorage 與 08-transfer.json 完全相同 | 10-transfer-import-prompt、11-transferred、12-transfer-reloaded |
| 原裝置及轉移裝置 Undo | 兩邊都回 queue=[1,0]、revealed=true、undo=null；只撤銷最後評分，林中空地保留；兩邊資料完全相同 | 13-original-undo、14-transfer-undo、15-transfer-undo-reloaded |
| 兩張都已完成再重匯 | 兩張都 level=1、due=2026-12-16；queue=[]；重匯後仍是兩張、queue=[]；le sentier 改為步道；Undo index=0 保留 | 16-both-scheduled、17-empty-queue-conflict-short-phone、18-empty-queue-reimported |
| 空 queue 重匯後 reload、Undo | reload 保留全部資料；Undo 只讓 card 0 回 level=0/due 空，queue=[0]；步道與另一張的排程保留 | 19-empty-queue-reloaded、20-empty-queue-undo |
| 評分後立即 reload | 點擊前後畫面與 reload 後均為 2 of 2、queue=[]、Undo index0 | 22-before-reload-text.txt、22-rating-then-immediate-reload |
| 評分後立即關頁，等 close 事件，再關 browser 重開 | 兩次均保留 2 of 2、queue=[]、兩張排程與 Undo index0；第二次移除點擊後讀取，結果相同 | 23-before-close-text.txt、23-rating-then-complete-tab-close、24-rating-then-complete-close-no-read |

表中不帶副檔名的項目，均有原始 .json 狀態與 .png 截圖。各狀態的 pageerror 記錄為空。

## 保留的首次失敗與裁定

### 21：關閉生命週期的測試錯誤，撤回產品缺陷判定

第一次指令為 Got it → page.close({runBeforeUnload:true}) → 立即 context.close() → 重新啟動。重開時最後一次評分遺失，實際為 1 of 2、queue=[0]、card 0 level=0、Undo=null。

後續對照：

- 22：一般立即 reload 保留全部評分。
- 23：等分頁 close 事件，再關 browser，保留全部評分。
- 24：移除 Got it 後額外的畫面讀取，只等待真正的 close 完成，同樣保留全部評分。

原始 21-rating-then-immediate-close.json/.png 不覆寫。這項不列為成品缺陷。

### 其他操作觀察

- 04-two-reviewed 讀到的是點擊後的瞬間保存狀態；已完成保存的學習基線使用 05-study-saved 與 05-backup-before。保留兩份原始觀察。
- 匯入 backup 時，最初的測試等待條件錯把確認區域假設為 #confirm。實際 Import 確認按鈕位於 Backup 對話內；10 記錄真實畫面，隨後正常匯入。原始等待逾時保留於 session-output.txt。
- 遠端連線逾時皆沿原 request_id 或原 process 讀取，沒有另開 task、重播匯入效果或重建伺服器。

## 只讀根因線索

在關閉觀察出現後才讀 docs/apps/recall/app.js：

- save() 透過 navigator.locks.request 排入 write；update() 立即更新畫面。
- write() 寫入 localStorage 並清除 pending 與 sessionStorage 暫存。
- pagehide 將尚未提交的 state 暫存到 sessionStorage，重新載入時讀回。
- 完整 reload 與完成關閉事件後的實際行為已由 22、23、24 對照確認。

未要求成品修改。session-output.txt 保留本次 REPL 原始命令、輸出、第一次失敗及對照。

## 程序識別

- HTTP server process：ba0f37659b274eb380667178683815b4，port 8879。
- Node REPL process：346679d8bd7a4833a6db8e9eae79764a。
