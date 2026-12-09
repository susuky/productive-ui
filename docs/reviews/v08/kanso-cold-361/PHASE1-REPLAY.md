# Phase 1 中立重播入口

本檔只提供候選、完整資料、操作來源和執行條件。若要重新做冷評，先自行封存判準與第一眼，再閱讀此目錄中的已封存評分。

## 完整來源

- 原凍結候選：`.artifacts/actual-refinement-356/frozen/kanso356-source-dist-tools-config.tar.gz`
- 本次 owned 候選：`.artifacts/kanso-cold-361/candidate/`，完整 source、dist、tools、config。
- 完整重播包：`.artifacts/kanso-cold-361/phase1-complete-replay.tar.gz`，內有 candidate/、review/、evidence/。
- 完整原生輸入：`evidence/v08/kanso-cold-361/native-input.zip`
- 收件人最終原生輸出：`evidence/v08/kanso-cold-361/native-C-recipient-final.zip`
- 兩份自寫工作的完整輸入：`docs/reviews/v08/kanso-cold-361/authored-work/`

完整輸入保留全部 22 篇筆記、69 個版本、16 份附件、6 個筆記本、3 個關聯、41 個別名與原始草稿及原檔。原生資料透過 UI 匯入，測試沒有把資料寫入 runtime DB、IndexedDB 或產品 API。

## 執行條件

本次 Node 為 24.15.0，Google Chrome，Playwright 由 productive-ui 的既有依賴提供，Xvfb :361。只使用 26980–26999。正式 kanso 和 training-atlas 為唯讀。候選 source/node_modules 是只讀依賴 symlink；重播包沒有複製該依賴目錄。需要依賴時，在自己的 source 安裝 package-lock 所指定的版本，或使用自己的只讀依賴位置。

主要 server：
```bash
DATA_DIR=<owned-runtime> \
KANSO_DIST_DIR=<owned-candidate>/dist \
PORT=<owned-main-port> \
PREVIEW_PORT=<owned-preview-port> \
APP_ORIGIN=http://127.0.0.1:<owned-main-port> \
CODEX_ENABLED=false \
node <owned-candidate>/tools/launch-kanso.mjs source
```

工作目錄是 owned candidate。這輪 A 用 26980/26981，B 用 26983/26984，C 用 26985/26986；manual Chrome CDP 用 26982。每次新 runtime 與 profile 都是新路徑。所有互動程式在 review/steps/；函式定義和完整有序輸入保留在 evidence/worker-input.jsonl，原始回傳在 worker-output.jsonl。

測試程式中保存本機絕對路徑。搬到其他位置時只調整 reviewer harness 的 BASE、DOC、EVI、ART 與 Node/Playwright 路徑；保持 candidate source/dist 原樣。

## 普通工作順序

1. 在完整空 runtime/profile 開啟產品，親自看空白入口，從 UI 匯出原生 ZIP 證明 0，然後 UI 匯入完整 native-input.zip。
2. 完整閱讀所有原筆記、版本，從每篇筆記下載原附件，讀回原草稿及草稿原檔。
3. 撰寫第一份長文、附原始 CSV、修正、Undo/Redo、建立與還原版本、Save/reload；檢視桌面、390、320、root 文字 200%、固定 root 文字 200%、native Chrome 200%、keyboard/touch。
4. 透過產品下載完整工作區供離線使用。關閉所有 owned browser/server/Xvfb，記錄 PID、ports、X socket 消失。
5. 由 about:blank 重啟，第一次導航之前 offline。整段真實離線編輯與全文／版本／原檔讀回保持同一 context；使用同一 context 新分頁的未快取公開網址觀察真正瀏覽器斷網。完成讀回及離線匯出後才啟動 server 同步。
6. 全新 B runtime/profile：先 UI native export 證明 0，再 UI import A 同步後完整 ZIP；逐值／bytes 比對、完整 UI 讀回所有版本與原檔。
7. 在 B 真正新增第二份長文、原始 CSV、版本修正及未完成草稿，移入閱讀筆記本，Save/reload，再匯出。
8. 全新 C runtime/profile：先 UI native export 證明 0，再 UI import B 完整 ZIP；逐值／bytes 比對、完整 UI 讀回及原檔下載。收件人接續新增補記、Save/reload、讀回新增版本，輸出 native-C-recipient-final.zip。
9. 關閉自己的 services/profiles/cache，保留原始來源、原生輸入／輸出與全部首次失敗。

## 可重播讀回與直接比較

- `readback.mjs`：每一篇原文、每一個完整版本、每一個附件 UI 點擊下載；保存全部 rendered text、blocks、scroll screenshots、events 和 summary。
- `native_compare.py`：完整值差異與每個 archive member 的直接 bytes 比較。
- `transport_compare.py`：按穩定 attachment id 明示物理 path 對應；僅對生成 Markdown 的附件 literal path 進行同一對應。其他 bytes 直接比較。
- `metrics.mjs`、`active-*.json`、`vertical-space-corrected.json`：畫面幾何與實際可用正文高度。
- `cold-session.mjs` 及保留的 first-failure 版：持續 browser context 的冷開、真工作、完整讀回、再同步。
- `first-failure-index.json`：原始不成功結果的索引。各 stdout/stderr、worker JSONL 和第一輪畫面保留完整內容。

沒有新增任何雜湊、校驗碼或指紋。逐值／bytes 比較的原始內容和明示路徑 mapping 都完整留下。
