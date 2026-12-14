# 第八輪公開資料獨立複查

**評分與首交紀錄通過，Git 版本 cb4ce6382f 的 SQL 發布驗收未通過。** 本機保有 SQLite 執行檔，該版本遺漏 25 組共 50 個路徑。乾淨環境開啟成品 i03，資料庫載入直接失敗。首要修正是讓這 50 份現有檔案進入發布版本。

## 影響與重現

[首次失敗](FIRST_FAILURES) 與 [逐路徑及瀏覽器輸出](sql-publication-readback.json) 記錄 Git 版與本機對照。原始 Sqlime、12 份首次交付及 12 份公開成品都由 index.html 引用 js/sqlite/sqlite3.js。各自的上游 .gitignore 也排除了同目錄的 sqlite3.wasm。發布腳本未重建這兩個檔案。

以 git archive 匯出 i03 後，在 390 × 640 的獨立 Chromium 環境以原路徑開啟 workshop.sqlite。Git 版的 sqlite3.js 回應 404，畫面顯示 `ReferenceError: sqlite3InitModule is not defined`。對照組改由同一套本機路由讀取工作目錄，原查詢顯示 8 列。請明確納入逐路徑清單中的現有執行檔，保留原始忽略規則，從修正後的 Git 版本驗收輸入與預覽。這個問題影響重播，不改寫既有盲評。

## 重算與證據

先封存[初判](observations-before-explanations.json)與[比較表](comparisons-before-explanations.json)，再讀前次資料審查、UI 修正及轉換說明。資料基準為 2026-12-14 14:21:09 UTC 的第三次產出，另核對審查期間出現的 Git 版本。直接讀九組原判與 36 份交付，沿用當時觀察，未重跑整套操作。

- 36 個任務、條件、試次、匿名代號、評審順序和指南版本均相符。data.js 共 600 筆，第八輪的 36 筆逐筆符合公開 JSON。原判 432/432 核心、720/720 指定尺寸均通過。各條件分別為 108/108、180/180。576 筆實際尺寸取自原判，144 筆取自 SQL 第 3 組操作紀錄，含 Y03 另做篩選的 15 筆。6,955 次證據引用指向 2,550 個現存檔案。
- 從排序層級重算 162 組成對比較，含 81 組候選比較。唯一平手是 Tool Loans 第 1 組 Y04 與 Y30 整體續用。候選對 Oil UI 視覺 7 勝 2 負，對正式版易用 6 勝 3 負、整體 4 勝 5 負，逐題 2、1、1 勝。整體未達 6 勝且每題 2 勝，維持正式版。採用審查另確認原產品功能保存，與共同七項判斷分列。
- 36 名建構者和 9 名評審的派送請求皆指定 gpt-6.3-astra/max。22 份建構及 8 份評審請求缺 fork_turns。工作秒數直接對應交付，12 份有排隊時間，與 UTC 差值扣除排隊後最多相差 0.001 秒。i03 為 906 秒，保留於分母。實際模型、推理、token 與費用無回執，均為 null。20% 效率目標未達。
- 英文與繁中 README、研究頁、三份原題和研究 README 的結論一致。36 個試次連結、12 組時間中位數、三份原題全文、指南及其 MIT 授權、Sqlime 固定版本與原版授權、SQLite 內含通知及三組字型 OFL 均已核對。本機 838 個首交網站檔案與公開成品的對應內容相同，每份另附專案 MIT 授權。Original source 指向 firsts，SQL upstreamSource 指回輸入。上面的 Git 缺檔是獨立的發布問題。

## 公開轉換差異

初版 records.json 和產生器均保留。分數、排序、觀察、證據、時間長度及預覽路徑未變。36 筆更新發布時間，新增施工及評審歷程。原 observations.firstFailures 與 recovery 的空陣列改為 null。12 筆 SQL 上游連結修正。排名時間依 savedAt、at、recordedAt、timestamp 讀回，補齊 Cue 2、Tool 1、SQL 1、Tool 2 共 16 筆。

24 筆交付有獨立的施工問題、限制或未完成欄位。i06 與 i36 明列 unfinished。i07 的瀏覽器與命令中斷回到 interruptions。i33 的協調者更正指南路徑回到 interventions，計時不變。9 筆缺 interruptions 的交付保留 null，其餘 26 筆明列空陣列。無人為介入次數推算。

空的 generationNotes.fields 仍可經 Generation notes 查看原始 checks。i03 原套件在標頭失敗後停於 demo，i33 重試有 13 項失敗。i06 有 9 項，i36 共用儲存有 10 項、隔離後 4 項。這些是建構者額外測試。SQL 第 2、3 組的 nativeHostLimits 留在原結果檔，說明原生手機入口及記憶體保存限制。

29 個成品含組級或產品級審查紀錄，18 個核心另有題級復原資料。Y16 的 TL04 首張鍵盤圖被覆寫，兩趟均有 49 次按鍵與相符借單，補圖只在 recovery。Y03 的 SW08 首趟未輸入篩選，另以 Attendance 重做，SW08–12 僅計一次。

SQL 第 1 組 attempts.json 共 22 列，回查 60 個操作輸出。Y15 首次 6 次 fail、4 次 blocked。Y06 首次 11 次 blocked，另有一列首次 pass、重試 fail、最後 pass。計入全部重試時，Y06 共 15 次 blocked、1 次 fail、24 次 pass。22 列末次均通過，原固定判定維持。

## 預覽來源

08:23:26 UTC 選定第 1、4 步，早於首份交付 08:33:51。108 份盲評紀錄、432 個場景均已觀察。直接解碼並比對 216 組盲評 PNG 與公開 WebP，尺寸和像素完全一致。Cue 第 1 組的 48 個雙副檔名均對上原檔。SQL 第 3 組另以首步開啟的網址確認 12 份別名。較晚的原生重播未取代預覽。

12 份較早紀錄包含 33 個 observed、6 個 blocked、9 個 unobserved。抽看 8 個原始畫面，包括 Y19 首趟等待 Open show、Y15 等待 New blank query 命名，兩者的第 4 步首趟都是 unobserved。後續盲評分別看到 SND 3.5 與 Unpaid seats 六列。Y32 首、後兩趟都見 T-003 已歸還，Y14 的開檔提示仍可見。

Y04、Y32 初次每步等候 5,100 ms，盲評依序為 14,500、5,100、6,500、14,500 ms，公開敘述正確。另有六筆未展開的等待值，Y15 兩批均記 settleMs 3,550，Y19 首次第 1 步記 settledMs 4,700，盲評四步皆為 4,700。visual-attempts 和公開 previewHistory 的兩個等待欄為 null，原始連結可讀。建議保留實際欄位與記錄層級，首趟未達步驟維持空值。

## SVG 舊重播清理

依清單核對指定歷史版本，十個目錄各 370 個檔案，合計 230,691,420 位元組。三版 snapshot.tar.xz 皆含網站入口和 TopPanel.js。v1 的圖形左座標 117、v2 的 me 與 Q 及復原文字、v3 的重複 ID 均仍在原輸出。

使用原有 prepare-replay.py 於新目錄準備 v3，九份 Node 腳本語法通過。原版、首交、前一版、v3 四個入口均達 SVG-edit 就緒狀態。執行 single-tab.cjs 的 390 與 320 兩種寬度，原生 SVG 皆重現 seal、seal、ribbon、pin，復原後為 tag、seal、ribbon、pin。兩輪瀏覽器均已關閉，使用本機路由，暫存副本均已刪除。

