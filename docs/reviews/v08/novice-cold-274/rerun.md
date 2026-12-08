# Review 274：中立重跑方式

Sealed UTC: 2026-12-08T10:47:36.328841+00:00

這份文件只指定來源、操作與觀察資料，不提供預期分數。評分者先自訂 rubric 並記錄時間；完成產品操作及產品判斷封存後，才閱讀候選 Skill 與比較來源。

## 隔離範圍

專案根目錄：/home/nvidia/ping/productive-ui。

產品唯一入口是 docs/reviews/v08/novice-cold-270/reviewer-setup.md。依其連結使用 frozen-source 與 reviewer-inputs/native-work.json、records.json、兩張 original PNG。不得讀同目錄其他 review 判斷。

本次寫入範圍：

- docs/reviews/v08/novice-cold-274
- evidence/v08/novice-cold-274
- .artifacts/novice-cold-274

重跑者另取自己的目錄與專用 ports。不要使用、關閉或重啟既有 shared/browser/server。只停止自己建立的程序。產品 source、原始資料、dependencies、dist、config 都不修改。不要執行 Git 或建立檔案雜湊機制。

## 啟動產品與瀏覽器

本環境可直接用 Node 啟動原本 server.cjs；PORT 指定自己的私有埠。產品伺服器本身不需 build：

~~~sh
PORT=25640 /home/nvidia/.nvm/versions/node/v24.15.0/bin/node docs/reviews/v08/novice-cold-270/frozen-source/server.cjs
~~~

本次可完成原生下載的 Chrome 方式是直接建立獨立進程，再以 CDP 連接。下例的 profile、log、downloads 必須屬於重跑者：

~~~js
const child = spawn('/usr/bin/google-chrome', [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  '--disable-dev-shm-usage', '--no-first-run',
  '--no-default-browser-check',
  '--remote-debugging-port=25641',
  '--user-data-dir=/absolute/private/profile',
  'about:blank'
], {stdio:['ignore', logFd, logFd]});

// Wait for this private endpoint to respond.
const version = await (await fetch('http://127.0.0.1:25641/json/version')).json();
const browser = await chromium.connectOverCDP(version.webSocketDebuggerUrl);
const context = browser.contexts()[0];
const page = context.pages()[0];
const cdp = await browser.newBrowserCDPSession();
await cdp.send('Browser.setDownloadBehavior', {
  behavior:'allow', downloadPath:'/absolute/private/downloads', eventsEnabled:true
});
~~~

使用 Browser.downloadWillBegin 與 Browser.downloadProgress 保存原始事件。只有 state=completed 且取得 filePath 後，讀取該實際下載檔。不要使用 Playwright Download.saveAs。每次匯出及時複製完成檔到獨立證據名稱；同名下載可能覆寫較早版本，原始 native-work.json 應作不可變比較來源。

本次先用 Playwright launchPersistentContext 做兩次完整 JSON 下載時，Chrome 在 completed 前中止；第一次 log 有 SIGSEGV。兩次失敗、partial bytes 與事件都保留。上面的手動 spawn/CDP 方式在未修改產品的情況下完成下載。重跑時將初期操作結果與產品缺陷分別記錄。

## 原始工作與基本操作

1. 在乾淨 profile 以 1440×1000 開啟產品。記錄第一眼與空狀態，再以產品可見的原生匯入入口選 native-work.json，操作其確認。
2. 原始輸入有兩筆紀錄、兩份 pending drafts，nextNumber=3。Lin 原本已保存 12/12 取件時間；Zhou 原本是 collected 且仍有 pending repair。這是供測資料的原始狀態。
3. 讀兩份完整長文字，確認原生編輯欄位的 value。不可把 notes、repair、phone、pickup 或媒體替換成短 fixture。
4. 開啟兩張產品原圖。檢查 decoded natural dimensions、原生 viewer 的實際圖片來源與產品提供的下載。
5. 用 CDP completed.filePath 讀取圖片檔。直接比較 Buffer 與兩張原始 PNG 的 bytes；也可讀取原生已開啟圖片來源的 bytes，分別記錄。不得以縮圖或重新編碼圖片代替原始檔。
6. 在 390×844 與 320×720 操作清單/工單、搜尋、pending 編輯、取消/關閉、儲存；保留第一幀和到達完整內容底端的畫面。
7. 實際用 touch 事件操作主要入口；鍵盤用 Tab/Shift+Tab/Enter/Escape 操作。記錄 focus，包含原生日期/時間控制中的分段焦點，及關閉後的返回位置。

## 實際文字 200%

固定 320px viewport；不要用 viewport 縮小或 page scale 當成放大文字。

先開啟要測的編輯表單，收集每個現有元素的 computed font-size 與 numeric line-height，再逐一設為原值兩倍；保持 native control appearance。記錄原值、實值、viewport 與新出現/斷開的元素。操作長文字的最後一行與儲存控制，保存畫面。

本次第一次放大先於動態表單建立，測到新增 input 仍是 14.4px。保留這次不完整測試，再以表單已開啟的狀態重新執行，得到 28.8px / 44.8px。重跑者同樣用測量確認實際放大，而非推論。測完恢復原樣或 reload；不要改產品程式。

## 完整冷重開與首次導覽前離線

1. 保留完整 pending work。
2. 對自己 Chrome 發 Browser.close，等待原 PID exit，確認該 profile 的子程序已退出。
3. 停止自己產品 server，確認私有埠無 listener/請求拒絕。
4. 重開同一原始 server 到同一 origin；以同一 profile 啟動全新 Chrome，初始頁為 about:blank。
5. 在第一次產品 navigation 前設定 offline，再 goto 原 origin。讀取保存資料與完整 pending field value。
6. Chrome 152 這次 navigator.onLine 仍回 true。以同一 page 的 CDP Network.enable、Network.setBypassServiceWorker(true)，對一個未使用的同 origin URL 作 native fetch；記錄 loadingFailed.errorText。此次觀察為 net::ERR_INTERNET_DISCONNECTED。隨即把 bypass 恢復 false，繼續操作產品。
7. 記錄 Chrome PID、server 停止/重啟、離線設定與 navigation 的先後；不要把 reload 當成冷啟動。

## 原生完整匯出、全新 profile 與真正下一筆保存

1. 使用產品的整體工作匯出，等待真正 completed.filePath。
2. 讀 JSON，對照不可變 native-work.json 的全部 records、兩份 draft data/mode、nextNumber、media。只排除經操作有意變動的 view/時間欄位時，逐項記錄原因；不要默默正規化全文。
3. 用新的 user-data-dir、新的 private Chrome port 建立 fresh profile，先確認沒有紀錄，再匯入上一步實際下載檔。
4. 從產品正常入口繼續 Zhou 的 pending repair，用鍵盤儲存。重新開啟、reload，再讀完整文字，確認下一筆保存真的提交。
5. 以原始 Lin 的完整欄位及 original PNG 新增另一筆工單。保留原 #001；這次新的編號為 #003。reload 確認完整內容及圖片，nextNumber 為 4。
6. 在新增工單操作修好、複製通知、記錄已通知、記錄取件、撤回。複製通知只驗證 clipboard，不發送給任何人。
7. 在可撤回的狀態打開編輯，欄位不變直接保存，再檢查可用的狀態修正途徑與 history。記錄實際行為，不先假定成功或失敗。
8. 重新匯出，確認原始 Lin、其 pending draft、Zhou 已儲存的 pending 內容、新工單與原圖都保留。這次原始 Lin pending 是唯一剩餘 draft。
9. 封存產品分數、日常採用、世界級判斷、第一眼與最具體問題，再開始 Skill 閱讀。

## Skill 重跑

候選固定在 docs/reviews/v08/release-checks/integration-275/candidate-skill。它有 59 個安裝檔；產品則由 272 建成。275 多出的是 frontend-engineering.md 的已使用瀏覽器/HTTP cache 更新測試文字。不要把這段文字當作已在 272 產品執行的證據。

source-read-scope.json 與 official-sources/retrieval-manifest.json 列出本次真正讀取的九個官方 repo 檔案。可直接 HTTP 重取官方內容，保存來源與日期。不要讀本報告後宣稱自己是 blind reviewer。

本次三個標準函式庫 CLI probe 的命令已在 skill-probes/*.json 留存；Apple 需直接 HTTP，catalog 為本地讀取。執行 Python 時使用 PYTHONDONTWRITEBYTECODE=1，避免把 cache 寫入候選。

materialize probe：

- .artifacts/novice-cold-274/skill-material/intent.json 是實際輸入。
- initial-intent.json 保留 reviewer 誤映射 item 欄位的第一份輸入；正式輸入使用原始 shoe。
- title = 完整 customer + shoe。
- meta = 完整 repair + 換行 + notes。
- value = 原始 quote + 分隔符 + 原始 pickup。
- state = 原始 stage。
- 用 field-notes、split、compact、zh 生成到自己的輸出目錄。
- 先記錄 file URL 的實際載入結果，再以私有 HTTP server 提供同一批檔案。
- 1440、390、320 檢查兩筆長內容；選第二筆、編輯完整 meta、套用原始 pending repair、再次讀值；reload 應還原範例，這是工具明寫的記憶體預覽行為。
- 量測每筆 row/main/side 的寬高並看正常大小畫面。不要只看 document overflow。
- material-worker.cjs 及 skill-probes/material-commands.jsonl 保留本次瀏覽器操作。此 worker 的 HTTP server 是透過後續命令建立，重跑請按 commands 的順序或寫自己的相等操作，不要只啟動 worker 就假定所有步驟完成。

## 清理與完整證據

對每個自建 Chrome 發 Browser.close，等 child exit；停止自己建立的 server；向互動 worker 發 EOF，等待 completed/exit code，drain 最後 output 至 has_more=false。檢查全部自己使用的 ports 與 profile processes。

本次產品 worker 與材料 worker 都 exit 0；兩個產品 server 受控 SIGTERM（exit -15）；三個手動 Chrome exit 0。兩個早期 Playwright 配置失敗另外保留。25640、25641、25642、25643、25644 全部無 listener。

完整實驗記錄在 evidence/v08/novice-cold-274/commands.jsonl 與 skill-probes/material-commands.jsonl；初期失敗在 operation-errors.jsonl、test-operation-notes.md、下載事件和 Chrome log。原始媒體 bytes、原生匯出/fresh save、cold reopen、stage/edit/undo 皆有獨立 JSON 結果與截圖。不要刪除第一個失敗來重建完美路徑。
