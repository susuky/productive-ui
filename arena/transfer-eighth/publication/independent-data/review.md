# 第八輪公開資料獨立審查

**公開轉換需要修正。保留原判、分母與維持正式版的決定。** 本次檢查的是尚未推送的網站來源。各 run 的 `publication.publishedAt` 記錄轉換時間 2026-12-14 13:44:27 UTC。核對依據為九組封存原判、36 份首次交付、固定方案、身分揭露、彙整與獨立採用審查。沒有重跑全部原評測或另行打分。

[首輪問題](FIRST_FAILURES) 列出程式與原始資料的位置。[查核結果](results.json) 保留逐組缺失、重播輸出、圖片對照、原生操作與清理紀錄。以下研究資料路徑以 `arena/transfer-eighth/` 為準，網站與專案文件以儲存庫根目錄為準。

## 發布前修正

1. **把首次問題和修正放回正確層級。** 36 份 `docs/arena/runs/eighth-iNN.json` 和 `docs/arena/data.js` 一致，全部 `observations.firstFailures` 和 `recovery` 均為空陣列。原判 18 個核心項另有操作中斷、更正與恢復欄位，另有組級和產品級紀錄。具體來源見 `reviewCorrectionSources`。建構者原始失敗、未完成項與評審更正分列，現有 `runNotes` 和原判連結保留。i07 有真正的執行中斷，i33 有協調者更正指南路徑，後者未變更計時。`publish.py` 第 146 行把 `interventions` 當成 `interruptions`。兩個欄位應依原值呈現，執行者身分依原紀錄。
2. **保留原始排名時間。** 16 份 `visualVotes[0].reviewedAt` 漏值。Cue 2 使用 `at`，工具 1、SQL 1 使用 `recordedAt`，工具 2 使用 `timestamp`。時間、路徑與編號見 `transfer.rankingTimeGaps`。
3. **指明派送請求與原始來源。** `docs/arena/arena.js` 第 111、113、120 行需對第八輪標明模型和推理設定為請求值，Original source 應讀取現有 `publication.preservedOriginal`。12 份 SQL 的 `upstreamSource` 都等於各自的完成品連結，應指向 `inputs/sql-workspaces/product/` 或固定的上游版本。
4. **把較早畫面連回固定盲審圖。** 以下 24 張預覽的 `note` 均空白。保留既有盲審圖，標明較早一趟、操作修正或等待調整，附當次觀察及原圖。首趟未到達的第 4 步保持 unobserved。逐張對照見 `visualAttemptMapping`。

| 成品 | 三個尺寸的首趟 | 固定盲審批次 |
| --- | --- | --- |
| i10 Y19 | 選檔後漏按 Open show，第 2 步 blocked，第 3、4 步 unobserved | 完成匯入確認後在新環境重做 |
| i03 Y15 | New blank query 等待命名，第 3 步 blocked，第 4 步 unobserved | 完成對話框後在新環境重做 |
| i11 Y04、i08 Y32 | 四步均 observed，每步等 5.1 秒 | 依序等 14.5、5.1、6.5、14.5 秒，保留未消退訊息 |

已開啟兩個 320 × 480 的首趟受阻原圖，分別可見 Open show? 與 New blank query。原始六份 `first-blocked.png` 在評審目錄。另讀回 SQL 第一組 `attempts.json` 及實際 core 紀錄，Y15 有 6 fail、4 blocked，Y06 有 11 blocked，21 筆與獨立審查一致。這些是初次腳本標記，固定核心採用原評審操作修正後的終判。

## 符合封存資料的項目

- 36 個 ID、匿名別名、任務、條件、指南版本、重複次數、九組評審排名、36 份起訖與工作秒數均相符。12 份記錄非零排隊時間。i03 為 906 工作秒，超過軟目標 6 秒，仍列入分母。22 份建構和 8 份評審原始請求缺少 fork_turns 欄位。
- 432 個公開項目的名稱、狀態、觀察、證據和來源逐項對上封存資料。每個條件 108/108，指定尺寸各 180/180，合計 720/720。沿用封存計數。36 項首交與原站檔案清單對應，網站各加一份專案 MIT 授權。12 件 SQL 保留原生授權、SQLite 通知、WASM、兩種資料與設定頁。
- 三份 README、研究頁與三份任務頁的原題、條件、分母、12 組耗時中位數、36 個實驗入口、判定及安裝分支一致。244 個本地、Pages 或 main 連結按來源路徑核對。外部網址依固定版本及文件比對。安裝指向 `#skill`。候選對 Oil UI 視覺 7/9，對正式版易用 6/9、整體 4/9，逐題 2/3、1/3、1/3。工具第 1 組 Y04 與 Y30 並列整體，保留平局。
- 所有 216 對原 PNG 和公開 WebP 均實際解碼，逐一對應指定第 1、4 步、別名、尺寸及路徑。三尺寸各 72 張。SQL 第 3 組的 12 份觀察未另列 alias，按目錄和首步開啟動作核對。Cue 第 1 組 48 個單副檔名均對應原有的雙副檔名，24 個出現在公開預覽，原名保留。
- 人工開啟原圖與 WebP 的四對樣本為 i01 LX 1、i10 SND 3.5、i17 T-003 returned 及 i30 Unpaid seats。Y16 TL04 原送出前圖已覆寫，原操作和下載在 original，補圖在 recovery。Y03 SW08 首趟未用搜尋，三尺寸補做在 filter-replay。這兩處補拍都未進入指定盲審圖。

## 實際重播

在全新目錄執行 `prepare-replay.py cue-desk --group 1` 和 `prepare-replay.py sql-workspaces --group 3`，兩次退出碼均為 0。依 comparison.json 讀回八個入口、原生來源、任務、評審指南、判定檔、96 張 recorded-visual 及 Cue 的 48 筆路徑修正。三條件的建構指南與授權在原研究的 guides 目錄。

- Cue 的 `original/show.json` 是 The Paper Window，共 24 筆。Chromium 實際操作 Y26 的 GO 從 C-001 到 C-002，Undo 返回 C-001。
- SQL 七份工作坊 SQLite、一份 SQL 建庫及 Y03 移交 JSON 內嵌資料均讀回 8 位人員、5 個工作坊、17 筆預約與 11 列 confirmed_roster。以 Y03 原生編輯器執行查詢，Ctrl+Enter 得到 104、105、109、112、115、117，與 390 × 640 第 4 步圖片一致。
- 瀏覽器和本機伺服器已關閉，重播副本與臨時圖已刪除。圖片沿用原始路徑。本站所列 `gpt-6.3-astra/max` 為請求值。本次審查與原交付的實際模型、推理、token 和費用無回執，保持 null，20% 效率門檻未達。
