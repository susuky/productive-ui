# Training Atlas 381 — 重跑入口

固定候選：
/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-369/after
本次實際執行副本：
/home/nvidia/ping/productive-ui/.artifacts/atlas-cold-381/candidate

## 一個 controller 啟動完整候選

在 WebCodex ll1 的 local/productive-ui 專案中執行下列命令。啟動器建立全新 runtime、profile、帳號，透過原生 UI 還原本次最終完整備份，停在 Today。所有輸出位於 .artifacts/atlas-cold-381/replays/新時間目錄。使用 27226、27227 與 Xvfb381；先結束前一個自有 replay。

    /home/nvidia/.nvm/versions/node/v24.15.0/bin/node docs/reviews/v08/atlas-cold-381/replay-launch.mjs

stdin 輸入 stop 或送 SIGINT，會先保存完整 Playwright trace，再關閉自有 browser/server/Xvfb，保存 closed.json，正常退出。stdin 為 EOF 時會在 READY 後自動完成同一清理流程。用 WebCodex read_process 讀到 exit_code 及 has_more=false。

初次空白工作區入口：

    /home/nvidia/.nvm/versions/node/v24.15.0/bin/node docs/reviews/v08/atlas-cold-381/replay-launch.mjs --empty

原始完整候選輸入入口：

    /home/nvidia/.nvm/versions/node/v24.15.0/bin/node docs/reviews/v08/atlas-cold-381/replay-launch.mjs --original

三種模式都使用候選已建置 frontend、候選 backend 與自己的 runtime。原始碼不需建置。需要重建時請依候選 PORTABLE.md 使用 --configLoader native，輸出及 cache 放入新 replay 目錄。

## 所有原生備份

位於 evidence/v08/atlas-cold-381/downloads：

| 檔案 | 情境 |
|---|---|
| 00-main-empty.atlas | 第一眼測試前的新帳號空白匯出 |
| 01-warm-full.atlas | 原始完整資料＋新下肢十組與長 Notes |
| 02-whole-cold-offline-full.atlas | 全關閉、離線首次導航後，新上肢十組及 Notes |
| 03-recipient1-empty.atlas | 第一次正式還原前原生證明空白 |
| 04-recipient1-restored-full.atlas | 第一次正式還原後完整匯出 |
| 05-between-restores-full.atlas | 新三週九堂課表＋參考圖＋未提交 Notes 草稿 |
| 06-recipient2-empty.atlas | 第二次正式還原前原生證明空白 |
| 07-recipient2-restored-full.atlas | 第二次正式還原後完整匯出，284 筆／5 附件／9 草稿 |

原始輸入完整檔保留於 candidate/inputs/final-workspace.atlas。沒有裁切資料集。

## 重跑完整值與原始 bytes 比較

    PYTHONDONTWRITEBYTECODE=1 python3 docs/reviews/v08/atlas-cold-381/full-values-compare.py \
      evidence/v08/atlas-cold-381/downloads/02-whole-cold-offline-full.atlas \
      evidence/v08/atlas-cold-381/downloads/04-recipient1-restored-full.atlas \
      restore1-rerun evidence/v08/atlas-cold-381/rechecks

    PYTHONDONTWRITEBYTECODE=1 python3 docs/reviews/v08/atlas-cold-381/full-values-compare.py \
      evidence/v08/atlas-cold-381/downloads/05-between-restores-full.atlas \
      evidence/v08/atlas-cold-381/downloads/07-recipient2-restored-full.atlas \
      restore2-rerun evidence/v08/atlas-cold-381/rechecks

程式保存所有原始 manifest、record、header 的欄位差異。帳號歸屬轉換以 explicitOwnerMapping 另列；轉換前後的全部差異都保留。媒體直接比較完整 bytes。程式只讀原生格式既有 chunk 識別欄位，不計算新的摘要或驗證碼。

完整原始及新增資料的保留表：original-and-new-full-retention.json。233 個原始 record 沒有刪除，原始七份草稿每一個完整值相同；原始 preferences 的 revision／updatedAt 因三次語系保存而改變，完整差異與操作時間均保留。

## 原始 UI 重跑路線

1. 先讀 00-precommitted-rubric.json，使用 --empty 啟動，先封存 1440/390/320 的空白第一印象。
2. 用原生完整備份選擇器帶入原始 final-workspace.atlas，查看 preview 233 records／4 attachments，再原生還原；封存完整資料第一印象。
3. Workouts → Add workout log → Monday — Lower A，建立本次下肢課程；十組的所有輸入在 new-workout-expected-sets.json。長 Notes 在 new-workout-notes.txt，完整新增及 Undo/Redo 原始值在各 notes-native-undo-redo*.json。
4. 使用原生鍵盤輸入、Ctrl+Z、Ctrl+Shift+Z；與同一 Chrome 的空白 textarea 對照。以觸控保存、reload、Finish，再使用 Analysis 的 metric/period/Values、Plans 和 Health 語系。
5. enlargement-suite.js 保存十八個完整文字量測狀態。root200 將 root 與全元素字級／數值行高各放大兩倍；body200 固定 html root，再將 body 與所有後代各放大兩倍。全元素原值、要求值、實值與 appearance 都在對應 JSON。Chrome200 另用 Xvfb 原生 Ctrl+plus，實測 DPR2、CSS zoom1、720 CSS px。
6. 先原生匯出，保存 trace，關閉 browser、server wrapper/Node、Xvfb。核對 whole-cold-all-closed.json 全部 owned PID 消失、27220/27221 關閉；新 Chrome 從 about:blank，在第一次 app 導航前離線，server 繼續關閉。
7. 完整冷啟動後建立上肢十組，實際 Undo/Redo、reload、Finish，原生匯出。依兩個空白帳號還原步驟重做；兩次還原間建立三週九堂課表、附圖、未提交 Notes。
8. 將所有 owned process 正常關閉並 drain 到 exit code。不要刪除初始失敗或原始媒體。

完整逐步程式保存在 docs/reviews/v08/atlas-cold-381/steps；每一步的開始／完成時間、全部輸入及原始錯誤保存在 evidence/v08/atlas-cold-381/actions.jsonl。這些步驟是原始執行紀錄，包含已封存的錯誤及後續更正，不應直接覆寫原證據目錄。

## 核心證據

- 第一眼：screens/03-empty-settled-1440.png、04-empty-first-390.png、05-empty-first-320.png、13-full-first-today-1440.png、14-full-first-today-390.png、15-full-first-today-320.png。
- 真正 cold：whole-cold-before-processes.json、whole-cold-all-closed.json、whole-cold-crashpad-check.json、whole-cold-before-first-navigation.json。
- Native history：notes-native-undo-redo-second.json、native-textarea-control.json、offline-notes-native-history-reload.json。
- 語系：screens/41-health-japanese-settled.png、42-health-japanese-grip.png，及同名完整 aria。
- 全文尺寸：sizing-suite-summary.json、workout-*.json、notes-*.json、dynamic-font-correction-*.json、chrome200-full.json。
- 完整比較：restore1-every-value.json、restore2-every-value.json、original-to-final-all-fields.json、original-and-new-full-retention.json、new-reference-original-bytes-proof.json。
- 原始大 trace：main-online-trace.zip、whole-cold-offline-trace.zip、restore1-and-new-plan-trace.zip、restore2-final-trace.zip。
- 最終 owned 關閉：final-owned-processes-closed.json；controller exit 另見 controller-exit.json。
