# Kanso 獨立產品評審｜Phase 1 封存

封存時間：2026-12-09T06:43:55.414796+00:00

## 結論

**產品總分 89/100。空白入口第一眼 wow 8/10，載入完整內容後 7.5/10。我願意日常使用；以此成品回答「無設計背景者是否已交付世界級 UI/UX」，答案是否。**

世界級門檻在看產品前已封存：總分至少 92、視覺至少 18/20，且沒有重大未完成的日常流程。本次視覺為 16/20。它有成熟的書寫氣氛、可靠的完整資料交接，以及可自然完成的日常寫作流程。最需要改善的是長文與歷史同時閱讀時的密度、首屏垂直空間，以及放大文字後的比例。

本報告封存時，尚未閱讀 Phase 2 設計 Skill、任何作者 findings/benchmarks、先前評分、其他構圖或其他 agent 結果。評分只採用本次親自操作、直接觀看的畫面與完整原生輸入／輸出。候選的 1,393 個檔案逐 bytes 與原凍結來源相同。

## 依事前判準計分

| 項目 | 得分 | 判斷與具體扣分 |
|---|---:|---|
| 第一眼工藝與辨識度 | 16/20 | 深綠導覽、米白紙面、襯線標題與書頁入口有一致氣氛。載入真實長文後的驚喜降低；版本、附件與移動對話框的個性和精緻程度低於主頁。保留 4 分給整套介面更完整的視覺工藝。 |
| 日常寫作與整理 | 19/20 | 實際完成兩份長文、原檔、版本更正、未完成草稿、搜尋、移動、Undo/Redo/Save/reload。扣 1：差異比較以目前內容為基準；建立新快照後直接點比較是 +0/-0，需再選舊版本才能看出剛才修改。 |
| 閱讀與工作空間 | 15/20 | 扣 2：標題、工具與上邊界占用首屏；扣 1：root 200% 正文仍 17px；扣 0.5：固定根字級文字 200% 標題膨脹，正文可用高度只占首屏 47.1%；扣 1.5：四欄狀態的正文與歷史偏窄，版本文字層級扁平。 |
| 延續與完整保存 | 25/25 | 冷開、瀏覽器斷網、真實離線工作、全部 UI 讀回／原檔下載、再同步，與兩次先證明空白的原生還原均完成；原始值及 bytes 保留。 |
| 收件人交接與初學者信心 | 14/15 | 完整 ZIP 匯入後可讀、可下載、可繼續寫入並重新匯出。扣 1：匯入回饋列筆記、附件、草稿，未列版本數；歷史較多的交接要另進版本面板確認。 |
| **合計** | **89/100** | 技術完整性得分只放在其對應項目，沒有調高第一眼美學分數。 |

同一缺點只在一個主要項目扣分。選擇器、測試程式與路徑處理的首次失敗另留原始紀錄，未轉成產品扣分。

## 第一眼與日常使用

先封存的空白入口觀察是：書脊、紙頁、深綠與大標題讓開始寫作的位置清楚，完成度高。完整資料匯入後，大標題和寬邊界帶來儀式感，正文對比也清楚；但初始長文的資訊層次與段落空白不夠俐落。第一眼 8 與 7.5 均維持原值，沒有因後來測試成功而改分。

我願意把它用作長文、活動安排、原始附件和工作交接的日常工具。單篇長文時收合筆記清單，文章約 802 CSS px 寬，閱讀舒服；開啟筆記清單及版本後成為四欄，主文和歷史都明顯變窄。主文仍可完成工作，但較像在狹窄的工作面板中找資料。

手機 390/320 的主要閱讀畫面、搜尋與版本欄都能操作。空白入口保留一個明確的「開始書寫」；沒有長串引導文案。手機版本面板能完整閱讀、下載原附件，原文和歷史沒有為了版面被刪短。

## 實際完成的兩份工作

第一份：**十二月修繕｜當日報到與收尾手冊**。原稿 1,217 字、18 段，含當日動線、報到、十位居民／十二份耗材、工位責任、收尾、回訪與未完成短訊。附上原始 `registration-rotation.csv`。把回訪「第十四天」更正為「第七天」，親自 Undo、Redo、手動快照、還原舊／新版本、Save 及 reload。完整冷開後又加入一段真實離線交接補記。

第二份在 **第一次還原 B 之後、第二次還原 C 之前**寫入：**閱讀小聚｜主持接手稿與下週追蹤**。原稿 1,515 字，含主持目的、到場、晚到處理、閱讀與案例時程、行動卡、預算、未回覆名單及未送出的邀請草稿。附上原始 `reading-host-run-sheet.csv`。把回訪「星期一晚間」更正為「星期三晚間」，加上至少留三天嘗試的理由；Undo/Redo、手動快照、Save/reload 皆完成，並透過「筆記操作 → 移至…」移入「閱讀與方法」。

兩份原始 CSV 均透過產品介面下載，bytes 與輸入相同。原有快速記錄草稿及其原附件一直保留；沒有以新工作覆蓋原草稿。

## 真正冷開與離線

1. 停止 owned browser、app server、preview server、Xvfb；紀錄原 PID 消失、26980/26981/26982 無 listener、X361 socket 消失。
2. 重新建立 browser，頁面為 `about:blank`，第一次導航之前設定 offline。伺服器仍未啟動。
3. 瀏覽器的 `navigator.onLine` 在導航後回到 true；CDP 與 persistent context 的首次觀察及失敗均保留。這個旗標沒有被覆寫。
4. 持續的 `launchPersistentContext({offline:true})` 中，使用真正 Chrome UI 新開分頁，在位址列導航到未快取公開 URL。原生錯誤頁顯示 **ERR_INTERNET_DISCONNECTED**。該觀察可區分瀏覽器斷網與應用伺服器停止。
5. 在原工作區新增離線交接文字、Save、reload，完整文字保留。接著透過 UI 讀完 23 notes、75 versions，下載 17 份原附件，讀回完整原草稿並下載草稿原檔，再離線匯出。
6. `cold-ready-to-sync.json` 建立之後才啟動原 server、解除 offline，同步後再匯出。離線新增文字保留，原始資料逐值與 bytes 保留。

原生瀏覽器斷網畫面：`evidence/v08/kanso-cold-361/screens/025-cold-external-navigation.jpg`。事件完整保存在 `cold-persistent-events.jsonl`；早期結果另保留在 `cold-persistent-first-failure-events.jsonl`。

## 兩次空環境還原與收件人結果

| 階段 | 匯入前證明 | UI 完整讀回 | 原檔下載 | 原生輸出 |
|---|---|---:|---:|---|
| 初始原資料 A | native-zero-A.zip：0 notes/versions/attachments/drafts | 22 notes、69 versions | 16 附件＋原草稿檔 | 完整輸入保留 |
| 真正冷開離線 A | owned processes/ports 全停；新分頁 ERR_INTERNET_DISCONNECTED | 23 notes、75 versions | 17 附件＋原草稿檔 | native-A-offline-work.zip |
| 第一次全新 B | runtime-B/profile-B 原先不存在；native-zero-B.zip 為 0 | 23 notes、76 versions | 17 附件＋原草稿檔 | native-B-restored.zip |
| B 中實際新增第二份工作 | 實際 UI 寫入、修正、整理 | 新長文及兩個手動版本全文 | 新 CSV 原檔 | native-B-after-work2.zip：24/80/18 |
| 第二次全新 C | runtime-C/profile-C 原先不存在；native-zero-C.zip 為 0 | 24 notes、80 versions | 18 附件＋原草稿檔 | native-C-restored.zip |
| 收件人繼續工作 | 新增一段接手補記、Save/reload | 新增版本另全文讀回 | 全部原檔延續 | **native-C-recipient-final.zip：24 notes、81 versions、18 attachments** |

最終仍保有 6 notebooks、3 links、45 aliases 及原 capture draft。新增的 4 aliases 來自兩份新工作；原始 41 aliases 全保留。

原始 22 notes 與 69 versions、notebooks、links、workspaces、capture draft 的完整物件逐值相同。附件 metadata 僅物理儲存路徑依匯入轉換；原檔 bytes 相同。來源位址從原 26938 經 A 26980、B 26983 至 C 26985，匯出時間自然變動。沒有 owner 值的修正或隱含映射。

A→B 的 140 個原 archive members、B→C 的 147 個原 members，在明示附件檔名對應後逐 bytes 相同；原輸入至最終 C 的 130 個原 members 亦相同。生成 Markdown 中的附件路徑僅按同一明示 mapping 比較。收件人補記讓第二份新工作的 JSON/Markdown 改變，該真實改動完整留在 `C-restored-to-recipient-full-comparison.json`，沒有把它當成 byte equality。

## 實際垂直工作空間

可用正文高度按「正文頂端至可捲動工作區底端」計算，已排除手機底部導覽列。原測量檔完整保留，修正後計算在 `vertical-space-corrected.json`。

| 狀態 | CSS viewport | 正文頂端 | 正文可見高度 | 占 viewport | 正文字級 |
|---|---:|---:|---:|---:|---:|
| 桌面 | 1440×900 | 271.17 | 628.83 | 69.9% | 17px |
| 手機 390 | 390×844 | 167.5 | 618.5 | 73.3% | 17px |
| 手機 320 | 320×740 | 167.5 | 514.5 | 69.5% | 17px |
| root 文字 200% | 1440×900 | 475.80 | 424.20 | 47.1% | **17px，未放大** |
| 固定 root、計算字級 200% | 1440×900 | 475.80 | 424.20 | 47.1% | 34px |
| 真正 Chrome 200% | 720×450，DPR 2 | 128 | 264 | 58.7% | 17 CSS px／34 physical px |

Chrome 200% 由 native Chrome 的 Ctrl+Plus 實際操作，CDP 記錄 zoom=2、DPR=2、visualScale=1；並非 CSS zoom 或頁面 scale。完整 native 截圖使用 `active-native200-cdp.jpg` 與 Xvfb 畫面。首次視窗焦點不正確及首次裁切截圖均保留。

根字級與固定根字級兩種放大是測試時的 temporary presentation 操作，之後 reload 重設；候選 source/dist 沒有修改。

## 首次失敗、構建與候選保持原樣

原始 worker input/output JSONL、所有步驟程式、stdout/stderr、readback 事件與畫面都保留。主要首次失敗包含：空版本沒有 pre；選擇器把 dialog、下拉項目或 toolbar 當成另一種角色；mobile focus 改變底部入口；Chrome 焦點停在原生檔案選擇視窗；navigator 旗標不一致；完整讀回後的測試腳本缺少 fs import；直接檔案比較最初重複 candidate/ 前綴。每次都先觀察同一 process/job，保留原結果後接續操作。

owned source 的 TypeScript noEmit 與 Vite build 均 exit 0。構建輸出放在獨立 `.artifacts/kanso-cold-361/build-dist`，實際評審一直使用原 frozen dist。只讀 dependency symlink 沒有用來寫入 cache；Vite 採 owned config/cache 與 runner config loader。1,393 個凍結候選檔案的直接 bytes 比較全相同。

Phase 1 結束時，最後 Chrome、server、Xvfb PID 均消失，26980–26999 全無 listener，X361 socket 消失。Python JSONL worker 保持同一 process，以接續被授權的 Phase 2。

## 原始證據入口

所有相對路徑以 `/home/nvidia/ping/productive-ui` 為根。

- 判準：`docs/reviews/v08/kanso-cold-361/phase1-rubric-sealed.json`
- 初見：`phase1-firstlook-empty-sealed.json`、`phase1-firstlook-populated-sealed.json`（同一 docs 目錄）
- 分數：`docs/reviews/v08/kanso-cold-361/phase1-score-sealed.json`
- 原生完整輸入／最終輸出：`evidence/v08/kanso-cold-361/native-input.zip`、`native-C-recipient-final.zip`
- 完整 UI 讀回：`initial-full-ui-complete/`、`cold-full-ui/`、`restore-B-full-ui/`、`restore-C-full-ui/`（同一 evidence 目錄）
- 保存明細：`preservation-ledger.json`、每次 `*-full-comparison.json` 與 `*-transport.json`
- 測量：`vertical-space-corrected.json` 與 `active-*.json`
- 原始操作：`worker-input.jsonl`、`worker-output.jsonl`、`docs/reviews/v08/kanso-cold-361/steps/`
- 候選保持原樣：`candidate-unchanged-direct-bytes.json`
- 停止證據：`phase1-services-stopped.json`
