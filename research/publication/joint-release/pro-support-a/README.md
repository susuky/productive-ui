# Productive UI：Pro 支援交付

2026-12-15（Asia/Taipei）。沿用任務 `1214cc40ec59459d9398ea927fad13c1`。
本次分工為公開交付檢查及已封存第 5–8 輪診斷。原主代理持續第九輪，控制者、現有程序、首次成品及盲評條件維持原狀。

## 已修正的檢查入口

`scripts/check-local.sh` 原只執行 Python 打包 fixture；該測試的五項真瀏覽器驗證須明確帶 `--browser` 才執行。現在完整本機檢查及呼叫它的 Check workflow 會執行這五項：

- 同一成品跨分頁 storage 通知，另一成品保持原狀。
- 各成品資料重載後獨立保存。
- AudioMass property-style preference 隔離。
- Cache 清理保留其他成品與無關產品。
- IndexedDB 草稿隔離及重載保存。

`scripts/verify-preview-storage-fixture.mjs` 採用既有 `BROWSER_CHANNEL`，未設定時沿用原先 Chrome；完整檢查已設定 Chromium。原 Pages 純 Python 打包檢查保留。

兩處各一行修改，不新增測試機制或依賴。

## 實際驗證

- 修改前 `python3 scripts/test-build-pages.py`：exit 0，13 項通過。
- 修改後 `BROWSER_CHANNEL=chromium python3 scripts/test-build-pages.py --browser`：exit 0，18 項通過，1.208 秒。
- Bash 及 JavaScript 語法檢查：exit 0。
- `python3 scripts/check.py`：exit 0；原封存成品的既有連結警示保留在 structure.log。
- 新上下文獨立審查的結果另見 reviewer 目錄及最終任務卡。
- 未重跑完整長時間 check:local，亦未發送新的 GitHub workflow；這輪驗證針對兩行修改及其實際觸發的既有流程。

原始輸出：pages-before.json、pages-after-chromium.json、structure.log。過程中的 scratch 瀏覽器未安裝錯誤由 ll1 既有 Chromium 的實際驗證解除，未安裝新瀏覽器。

## 研究診斷：對照對手先保持一致

公開原始結果（候選勝數；各分母 9）：

| 輪次 | 視覺對 Oil UI | 視覺對正式版 | 易用對正式版 | 續用對正式版 |
| --- | ---: | ---: | ---: | ---: |
| 5 | 7 | 6 | 5 | 4 |
| 6 | 9 | 7 | 5 | 4 |
| 7 | 8 | 6 | 2 | 3 |
| 8 | 7 | 2 | 6 | 4 |

來源：`arena/transfer-{fifth,sixth,seventh,eighth}/README.md`。
第八輪「視覺 7/9，續用 4/9」的兩個數字比較不同對手。對正式版同看是 2/9、6/9、4/9；下一步應解釋這批候選相對正式版保留及失去的能力。

## 診斷一：同時看懂對象、變更、接下來的工作

已封存原判顯示，較少按鍵的產品有時失去續用偏好，具體差距在使用者重新核對工作的成本。

1. 第八輪工具借還第二組：Y23 鍵盤 46 次、Y02 53 次；Y02 的 Undo T-002/T-003、已還/待還資產牌、兩張 Jamie Park 借單同時可辨，讓續用排序在 Y23 前。
   來源：`arena/transfer-eighth/reviews/tool-loans/group-2/review.md`。
2. 第八輪 SQL 第三組：Y33 保留完整標題、行號、兩行筆記，但 320×480 只見一筆完整結果；Y03 在同屏可核對待確認筆記、SQL 註解、workshop_id=12 與三筆付款，續用第一。
   來源：`arena/transfer-eighth/reviews/sql-workspaces/group-3/review.md`。
3. 篩選狀態的反例：第七輪收款 W27 保留兩側 Atlas Co 搜尋，下一筆 North Mill 需要先清兩欄；W02 保留選取而展示全帳，接續較順。相同輪錄音 W32 保留 Bell/R03，下一步仍處理 Bell，反而有益。
   來源：`arena/transfer-seventh/reviews/payment-match/group-1/review.md`、`arena/transfer-seventh/reviews/sound-regions/group-2/review.md`。

### 最小後續實驗

等第九輪原判封存後，在既有產品隔離副本取兩個任務分支：下一筆在原篩選內及篩選外。只改既有 Undo 入口的對象名稱，或只調整選取/篩選的接續呈現；保留其他版面、資料與功能。從接收工作檔開始，記錄首次輸入前能否辨認目標、復原範圍及下一筆，以及額外開啟、回看、清除、捲動。優先工具借還及 SQL，既有核心資料流程已成立，改動有辨別力。

## 診斷二：成功操作之後的普通下一步

原判中具體的退步常發生在成功操作之後：

- 第五輪 SVG：Undo/Redo 成功，選另一物件後方向鍵仍留在歷史按鈕，接續微移失效。原判對正式及候選均有觀察。
  來源：`arena/transfer-fifth/adoption-review/review.md`。
- 第六輪貼紙：從清單選下層物件，拖曳卻移動上層；另一組手機長拖被 pointercancel 截斷。核心單次檢查的操作順序或只檢查位移未捕捉差距。
  來源：`arena/transfer-sixth/reviews/label-sheet/group-2/review.md`、`group-3/review.md`。
- 第七輪錄音：快速由鉛筆進欄位觸發雙擊，選取範圍涵蓋表單，退格後原數值仍在；另一條順序操作可通過。
  來源：`arena/transfer-seventh/reviews/sound-regions/group-3/review.md`。

### 最小後續實驗

沿原始失敗各取一條連續操作：原生操作→新功能→回原生操作；清單選取→完整觸控拖曳→放開→Undo；正常速度進欄→全選→替換。觀察實際對象、焦點、終點與數值，不先自動補焦/捲動/重試。這是後續開發用局部驗證，保留固定研究原分數與原樣成品。

## 對下一個 Skill 候選的含義

正式 Skill 及 v5–v8 已要求短屏共同可見、保存/Undo 後的有用上下文、重複相鄰動作。上述診斷支持檢查生成過程在哪一步漏做，並用單一局部變因驗證。先不增加同義通用守則。第九輪指南保持凍結，新的後續假說另行預先固定。

研究部分為原判支持的因果假說；局部介入尚未執行。以上四份第七/八輪核心報告已由主支援代理重新讀取。公開對照由另一全新上下文先讀原需求及 36 份匿名原判，最後才讀 Skill，未讀第九輪條件。

## 最終獨立複驗與提交

兩檔已保存至 main commit b9498ae5be（2 insertions, 2 deletions）。全新 reviewer 獨立重跑：syntax/diff exit 0、純 Python 13/13、Chromium 18/18（1.143 秒，stderr 空白）。成功證據 reviewer/browser-chromium-shorttmp.json；首次深 TMPDIR 造成的 Socket path too long 保留 reviewer/browser-chromium.json。全部本次命令已完成。正式發布與第九輪整合仍由原主代理負責。
