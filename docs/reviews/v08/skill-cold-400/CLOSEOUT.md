# 400 執行與交付結案

**工作已完成；候選 source/dist 固定；完整最終 native 保留；自有執行程序正常退出並完成 drain。**

此文件為封存後的操作結案。採用分數、產品分數及判斷維持 `independent-verdict-sealed.json` 的既有內容。

## 封存判斷與報告

| 項目 | 結果 | 詳細文件 |
|---|---|---|
| 原始 395 產品 | 88.75/100，原判斷不變 | `docs/reviews/v08/kanso-cold-395/product-review-sealed.md` |
| 固定 Skill 399 | 89/100；primary YES；sole NO | `docs/reviews/v08/skill-cold-400/skill-adoption-sealed.md` |
| 400 普通 brief 產出 | 91/100；daily YES；novice world-class NO | `docs/reviews/v08/skill-cold-400/product-outcome-sealed.md` |
| 獨立封存時間 | 2026-12-09T16:29:19.034Z | `evidence/v08/skill-cold-400/independent-verdict-sealed.json` |
| 閱讀與實際使用 | 固定 399、七份相關 reference、九官方比較、實際工作參考 | `docs/reviews/v08/skill-cold-400/READING-LEDGER.md` |

封存時尚未看到 fresh reviewer 的回饋。評分與診斷未加入中立入口。

## 實際執行生命週期

Project：`local/productive-ui`  
Task：`dc5afa0ea54048d1980ba9951a51c6b0`  
唯一 managed controller：`22111e112b304b53bc517c99efdb2178`  
Controller PID：798237

- Harness 所記錄的 process started_at：**2026-12-09T15:09:12.572Z**。
- Controller-ready：**2026-12-09T15:09:13.413Z**。
- 原設定時限：**7200 秒**；依 harness started_at 計算的 nominal deadline 為 **17:09:12.572 UTC**。
- 時限沒有延長。
- 最終 controller read 觀測於 **2026-12-09T16:29:52.769Z**。
- 結果：**completed / exit_code 0 / has_more false / final cursor 608939**。
- 最後輸出為 controller-input-ended，已完整 drain。
- 最終 read job：`1aba6d1ec91d419998c9c4bbcb72068b`。

原始 harness receipt：
`evidence/v08/skill-cold-400/controller-final-outcome.json`

## 瀏覽器、伺服器與其他 child 實際結果

下列退出結果均為 **code 0、signal null**。

| 類別 | 名稱或用途 | PID |
|---|---|---:|
| Browser | 初始工作與 whole cold 前 | 812862 |
| Browser | Whole cold 後恢復工作 | 1099630 |
| Browser | Recipient A | 1177634 |
| Browser | Recipient B | 1266076 |
| Server | 修改前候選 | 812611 |
| Server | 修改後候選，whole cold 前 | 947755 |
| Server | Whole cold 後 | 1108396 |
| Server | Recipient A | 1177378 |
| Server | Recipient B | 1265914 |
| Xvfb | 自有 display X400 | 812610 |
| Validation | Typecheck | 929283 |
| Validation | 初次 build | 934780 |
| Validation | 最後 build | 1052047 |

退出與清理的完整資料：
`evidence/v08/skill-cold-400/runtime-closeout.json`、`whole-cold-return.json` 及 `events.jsonl`。

whole cold 的兩次來源 ECONNREFUSED 都在重新導覽 app 前；原瀏覽器與原伺服器有實際退出結果。新的瀏覽器先為 about:blank，之後才導航到 app。來源恢復前實際續寫，恢復伺服器後內容仍在。

## 清理結果

最終 native 與完整資料比較完成後：

- 自有 runtime data、持久 browser profiles 與 Vite cache 已移除。
- `activeOwnedChildProcesses` 為空陣列。
- `.artifacts/skill-cold-400/` 僅保留 `candidate` 和 `new-materials`。
- Root filesystem 使用率 **75%**。
- 原始素材、固定 base、候選、完整輸出與證據均保留。
- 未將檔案移到 /mnt/hdd。
- Managed slot 已交回 parent；其後只使用 file APIs 完成報告，沒有再啟動 process。

## 可續用的完整候選

Repo root：
`/home/nvidia/ping/productive-ui`

固定 source：
`/home/nvidia/ping/productive-ui/.artifacts/skill-cold-400/candidate/source`

固定 dist：
`/home/nvidia/ping/productive-ui/.artifacts/skill-cold-400/candidate/dist`

完整 source overlay 的未變更項目指向仍保留的固定 base：
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-392/frozen/candidate/source`

此 source/dist 在提供中立入口後保持不變。四個自有產品檔案及一個執行設定為：

- `src/App.tsx`
- `src/components/GraphRecommendations.tsx`
- `src/components/NoteConnections.tsx`
- `src/daily-reading.css`
- `vite.config.ts`

## 完整 native 與中立入口

原始完整輸入：
`/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-395/final-native-output.zip` — **846048 B**

最終完整輸出：
`/home/nvidia/ping/productive-ui/evidence/v08/skill-cold-400/natives/final-native-output.zip` — **882020 B**

最終內容：**38 notes / 144 versions / 26 attachments / 73 aliases / 8 links / 1 pending draft**，另有完整 notebooks、workspace 與原草稿附件。原 35 notes、136 versions、25 份媒體和所有原歷史、原草稿完整保留。新增 CSV 原檔保留於：
`.artifacts/skill-cold-400/new-materials/entry-handoff.csv`。

七份本輪輸出全部留在 `evidence/v08/skill-cold-400/natives/`，各自的實際大小、來源及數量列於：

`/home/nvidia/ping/productive-ui/docs/reviews/v08/skill-cold-400/NATIVE-OUTPUTS.md`

中立入口：
`/home/nvidia/ping/productive-ui/docs/reviews/v08/skill-cold-400/REVIEWER-START.md`

## 原始失敗與資料差異的保存

`events.jsonl`、69 張畫面、每次完整 native 及比較 JSON 均保留。以實際資料列 ID 對齊並逐欄比較，媒體與草稿完整讀取直接比對。沒有 owner remap，也沒有對 origin、時間或實體路徑做正規化。

原始到最終的 27 個 raw changed leaves 是 25 個附件實體儲存 path、sourceOrigins[0] 與 exported_at；原始內容欄位與媒體完整 payload 保持一致。B 匯入後到最終輸出唯一既有欄位差異為 exported_at，另保留實際新增的 B 工作。

封存後曾嘗試透過 file API 一次讀取完整 events，超過 128 KiB selected-lines 上限。原 read job `6e9fbec1b42a4b57b13b22b03bc3bdb4` 已透過原 job_get 觀察，結果為 INVALID_ARGUMENT。這是讀取大小限制，沒有變更檔案；之後透過小型固定文件核對報告所需資料。

所有正文結論與路徑已獨立保存，沒有把後續成功結果覆寫到原失敗記錄。
