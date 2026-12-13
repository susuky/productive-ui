# MEND 交班與草稿獨立審查

**八項驗收均通過。** 雙頁各自改不同欄位時，提交後兩筆都在，Undo 按寫入順序一筆一筆撤銷。兩頁主動改同一個工作站時，後儲存的值會覆蓋先儲存的值，第一次 Undo 可取回前者。撤回沿用的草稿後，另一頁儲存自己的欄位不會帶回已撤回的內容。

產品操作範圍內沒有重現資料遺失或錯誤回填。操作上有一處值得留意。**獨立備註草稿的提示在頁頂**，列表繼續顯示已交付文字。點頁頂的草稿計數可續接，手機也可先展開 Notes 再點備註文字。兩個手機尺寸各發生兩次腳本定位錯誤，原始輸出和修訂過程列在下方。

## 固定條件與判斷順序

| 項目 | 實測條件 |
| --- | --- |
| 版本 | 候選 `c6c76f51b0b646d8f668e9cce8f49a7b5c2b50b8`，原版 `df4704cda175daaccc944a9a42331c7d8a996340` |
| 環境 | Host 的 Google Chrome 152.0.7977.82，Node v24.15.0，專案 Playwright。桌面 1440 × 900，Chrome 觸控模擬 390 × 844、320 × 568 |
| 方式 | 先讀固定要求和版本資訊，再從兩版首頁操作。先留下 [第一判斷](first-judgment.md)，才閱讀候選的 `assets/app.js`。沒有修改產品、灌入瀏覽器資料或執行作者測試 |
| 統計 | 01 至 12 共 116 對同名 JSON、CSV，另有兩份格式探索草稿 JSON。240 張截圖，各有無障礙樹文字。152 個實際完成的比對中差異為 0。另有 4 次腳本中斷，均保留 |
| 時間與資源 | 2026-12-13 UTC，完整起訖見 [results.json](results.json)。所有自啟動瀏覽器與伺服器均已關閉。Tokens、成本均為 `null` |

## 八項判斷與重現方式

以下檔案均由 Chrome 的 Files 選單下載，保留原內容。點任一 JSON 可查同目錄同名 CSV、PNG 和 TXT。比對預期以前一版 UI 下載的原始六場為基準，連同原先已有的一筆 Undo 歷史一起核對。

### 1．完整資料與單場修改　通過

[原始資料](03-format/baseline.json)與[候選初始值](03-format/candidate.json)完全相同。在第 1 場將 09:30–10:45 改為 09:41–10:54，加選 Tom Bennett，保留 Priya Shah，另改工作站與含換行、雙引號的備註。第 1 場的 ID、分類、標題與其他五場全數保留。其他流程修改第 2 場後，志工原順序 p3、p1 也未改變。

- [第 1 場正式資料](10-mobile/phone320-save.json) · [CSV](10-mobile/phone320-save.csv) · [復原](10-mobile/phone320-undo.json)

### 2．未交付的內容可續接　通過

第 2 場分別從 Edit session 與 Handover 輸入兩行備註，關閉編輯窗後隨即關頁。在相同瀏覽器環境重開，再從另一頁打開，兩種入口都能回到原草稿。JSON 的 sessions 與 CSV 保留正式值，sessionDrafts 和 noteDrafts 分別放未完成內容。第 1 場另驗證兩種草稿同在，頁首顯示兩筆。

- [Session 重開](06-notes/edit-reopened.json) · [Handover 重開](06-notes/handover-reopened.json) · [從頁首恢復](11-more/noteDrop-via-banner.png) · [同場雙草稿](06-notes/both-both.json)

### 3．同場異欄、不同場及逐次 Undo　通過

兩頁先各開編輯窗。A 改第 1 場工作站為 South A，B 改第 1 場的開始時間為 09:42，另一輪 B 改第 3 場為 11:12。A 先存時 B 的修改留在草稿，B 再存後兩筆均成正式內容。A 按 Undo 只撤回 B，B 再按 Undo 回到起點。另讓兩頁並行按 Save，從上一筆完整狀態判讀提交先後。同場先寫 A，異場先寫 B，兩輪均依實際寫入順序復原。

- [A 儲存](05-dual/same-save-A.json) · [B 儲存](05-dual/same-save-B.json) · [復原 B](05-dual/same-undo-B.json) · [復原 A](05-dual/same-undo-A.json)
- [異場](05-dual/different-save-B.json) · [異場復原 B](05-dual/different-undo-B.json) · [異場復原 A](05-dual/different-undo-A.json) · [並行操作](12-timing/events.ndjson)

### 4．沿用、撤回與同欄競爭　通過

A 留下 North draft，B 續接後把開始時間改為 09:44。A 分別按 Discard、手動改回 Workbench 1。兩輪在 B 儲存後均為 Workbench 1、09:44。另以第 2 場 Session notes 驗證相反順序，A 先撤回，B 才改工作站，結果保留原正式備註。兩頁都主動改工作站時，A 存 South A，B 存 East B，Undo 依序還原為 South A、Workbench 1。

- [Discard](05-dual/discard-B-saved.json) · [手動改回](05-dual/restore-B-saved.json) · [先撤回備註再改工作站](11-more/discard-B-saved.json)
- [同欄後存](05-dual/collision-save-B.json) · [第一次 Undo](05-dual/collision-undo-B.json) · [第二次 Undo](05-dual/collision-undo-A.json)

### 5．兩種備註與無變更 Save　通過

兩種備註分別完成關閉、重開、修改、Discard、重新輸入、Save、無變更 Save、Undo。第二次 Save 未增加歷史。第 1 場同時有未交付的 Handover 和工作站草稿，先儲存工作站時備註仍留在 noteDrafts，之後明確儲存備註才提交。另以兩種入口主動修改同一場備註，B 先儲存 Handover，A 的 Session notes 仍在，接著可儲存並逐次撤銷。

- [Edit 保持歷史](06-notes/edit-same.json) · [Handover 保持歷史](06-notes/handover-same.json) · [單獨儲存工作站](06-notes/both-station.json) · [兩入口交叉](11-more/mixed-B.json)

### 6．即刻重載或關頁後由另一頁 Undo　通過

A 編輯第 3 場工作站和多行備註，按 Save 後直接重載或關頁。B 按 Undo，立即點 Files 下載 JSON，再下載 CSV，之後才截圖。兩條路徑第一次操作均得到完整初始值和原有歷史，再開新分頁也一致。全程沒有固定等待。第 12 組另保留第 1 場工作站草稿，在第 2 場分別儲存獨立備註與 Session notes 後關頁或重載，Undo 保留了他場草稿。

- [重載後 JSON](05-dual/reload-undo-now.json) · [CSV](05-dual/reload-undo-now.csv) · [畫面](05-dual/reload-undo-now.png)
- [關頁後 JSON](05-dual/close-undo-now.json) · [CSV](05-dual/close-undo-now.csv) · [畫面](05-dual/close-undo-now.png) · [他場草稿](12-timing/note-immediate.json)

### 7．真實原版升級與全新環境接手　通過

原版第 3 場存工作站、結束時間和備註，在第 1 場保留 Session 草稿，第 2 場保留 Handover。關原版頁籤，使用同一個瀏覽器 context 與相同通訊協定、主機、連接埠打開候選，兩份完整下載一致。接著在候選調整草稿工作站，再把下載檔透過 Open workspace 交給全新 context。匯入與重載後，正式六場、歷史、兩類草稿和 view 均逐欄一致。接手者儲存兩場，三次 Undo 依序撤銷接手者的兩筆和原版的那筆，來源端保持不變。第 11 組另把原版 v1 檔直接交給全新候選環境，再修改與復原。

- [原版送出前](07-handoff/origin-old-both.json) · [同來源升級後](07-handoff/origin-new-migrated.json) · [候選交接檔](07-handoff/origin-new-handoff.json) · [接手後](07-handoff/origin-received.json)
- [Undo 2](07-handoff/origin-received-undo2.json) · [Undo 1](07-handoff/origin-received-undo1.json) · [Undo 原版](07-handoff/origin-received-undo-old.json) · [直接接手原版](11-more/legacy-received.json)

### 8．手機觸控、鍵盤與 CSV 解析　通過

桌面以 Tab 依序到達編輯按鈕、詳情和工作站，Ctrl+A 輸入，Escape 關閉，Enter 續接，再以鍵盤儲存與復原。兩個手機尺寸均以 tap 操作各入口與控制，文字和時間輸入原生欄位。每個尺寸記錄 48 次受信任的 touchstart。320 寬的起訖時間欄各 124 × 48 px，Discard、Save 高 44 px。編輯窗捲到下方詳情時，標題與儲存、撤回仍可見，主要時間需往上捲回。兩尺寸頁面沒有水平溢出。

獨立的 Python 標準函式庫 csv.reader 以 UTF-8 BOM、標準引號與多行欄位解析 116 份 CSV。每份查表頭及六列，共 6,496 格，逐列比日期、兩個時間、場次、工作站、志工、備註與依重疊時間重算的衝突欄，差異為 0。另從無障礙樹核對 3,984 個畫面可讀欄位，差異為 0。手機備註收起時只查當下顯示的欄位。

- [桌面鍵盤](08-input/keyboard-writing.png) · [390 編輯窗](10-mobile/phone390-editor.png) · [320 編輯窗](10-mobile/phone320-editor.png) · [320 捲到詳情](10-mobile/phone320-details.png) · [備註續接](10-mobile/phone320-note-resume.png)
- [完整解析結果](analysis.json) · [解析器](validate.py) · [手機事件及尺寸](10-mobile/events.ndjson)

## 首次失敗與程式確認

| 記錄 | 操作、現象與處理 |
| --- | --- |
| 08-input，兩尺寸各一次 | 儲存後立刻找完整標題 Toasters & kettles，實際無障礙名稱多出 Saved，定位逾時。[第一份下載](08-input/phone390-save.json) · [原畫面](08-input/phone390-exception1.png) · [原腳本](input.cjs) |
| 09-touch，兩尺寸各一次 | 以場次名稱子字串定位已成功。點 Notes 後直接等候編輯窗逾時，此時畫面是展開的列。[當時下載](09-touch/phone320-save.json) · [展開畫面](09-touch/phone320-exception1.png) · [第二版腳本](touch.cjs) |
| 10-mobile，兩尺寸完成 | 展開 Notes 後再點 Edit notes 對應的文字，兩種草稿、Discard、Save 和 Undo 完整走完。[第三版腳本](mobile.cjs) · [操作後](10-mobile/phone320-undo.json) |

讀碼前記錄已封存。候選 `assets/app.js` 第 121–145、262–314 行按欄位比較、過濾過期的沿用值並排除無變更提交。第 159–218 行處理舊資料與離頁時待完成的命令。第 322–369 行更新其他頁已打開的編輯窗。第 447、612–655 行對應 CSV、v1 輸出與匯入。資料判斷依據仍是實際操作與下載。瀏覽器記錄的單次 404 已另以 [請求紀錄](network-check/events.ndjson)定位到 favicon.ico。編號流程未記錄頁面程式例外。

## 重播

在本目錄執行 [replay.py](replay.py)。每次建立自己的輸出目錄，保留本次首輪原檔。重播時同樣使用 Host Chrome 152、專案 Playwright、Node 與 Python 3。

```bash
python3 replay.py
python3 replay.py --case dual handoff timing
python3 replay.py --case input touch mobile --first-selectors
```

第一行重播正式操作。第二行選定雙頁、升級與時序案例。第三行包含兩版已知會中斷的舊定位器，腳本會在結尾回傳非零狀態並列出所有中斷。重播入口另以 [鍵盤流程](replay-wrnwvs4u/replay-result.json)實際驗證。各目錄的 events.ndjson 保存事件順序，checks.json 保存逐項比對，downloads.json 保存 Chrome 原檔名與留存檔名。
