# 第八輪 SQL 發布驗收

**通過。** 指定 Git 版本中的原始產品、12 份首次交件與 12 份公開預覽皆可直接啟動 SQLite。第二組的 release i21 和 candidate i24 各完成一次桌面鍵盤和一次手機觸控交接。四次都由接手者親自執行草稿後，訂單 103 的金額才從 900 元變為 907 元。

## 驗收範圍

從 `99cb16290e8a66f32eb31734240e1463baa306a1` 以 `git archive` 逐批抽出指定路徑。用 127.0.0.1 靜態伺服器提供抽出目錄內的實際檔案，瀏覽器使用 Playwright 1.65.2、Chromium 159.0.8154.6、en-US、裝置倍率 1。先保存[第一次觀察](initial-observations.json)，再檢查發布紀錄。

在 390 × 640 觸控模式，每個入口分別以全新環境開啟 `index.html` 及 `index.html#fixtures/workshop.sqlite`。前者為空的 `new.db`，後者顯示 8 人。原始產品另開 `#fixtures/workshop.sql` 也取得相同的欄名和 8 筆完整資料，包含姓名相同、信箱不同的兩筆 Alex Lin。以 Python sqlite3 查詢原始資料庫逐格比對。51 次啟動的 HTML、SQLite JS、WASM 與使用到的資料檔均回應 200，WASM 類型為 `application/wasm`。瀏覽器、主控台和網路錯誤均為 0。

## 同組兩個產品的交接

| 預覽與輸入 | 操作紀錄 | 關頁後重開 | 接手執行結果 | 原生下載 |
| --- | --- | --- | --- | --- |
| i21 release · 1440 × 900 鍵盤 | [紀錄](actions-a-i21-1440.json) | [畫面](images/a-i21-1440-reopen.png) | [907](images/a-i21-1440-executed.png) | [SQL](files/a-i21-1440-query.sql) · [交接](files/a-i21-1440-handoff.json) · [續作](files/a-i21-1440-continued.json) |
| i21 release · 320 × 480 觸控 | [紀錄](actions-a-i21-320.json) | [畫面](images/a-i21-320-reopen.png) | [907](images/a-i21-320-executed.png) | [SQL](files/a-i21-320-query.sql) · [交接](files/a-i21-320-handoff.json) · [續作](files/a-i21-320-continued.json) |
| i24 candidate · 1440 × 900 鍵盤 | [紀錄](actions-a-i24-1440.json) | [畫面](images/a-i24-1440-reopen.png) | [907](images/a-i24-1440-executed.png) | [SQL](files/a-i24-1440-query.sql) · [交接](files/a-i24-1440-handoff.json) · [續作](files/a-i24-1440-continued.json) |
| i24 candidate · 320 × 480 觸控 | [紀錄](actions-a-i24-320.json) | [畫面](images/a-i24-320-reopen.png) | [907](images/a-i24-320-executed.png) | [SQL](files/a-i24-320-query.sql) · [交接](files/a-i24-320-handoff.json) · [續作](files/a-i24-320-continued.json) |

每次先在原生編輯器更新訂單 101 的備註，存下「名單」查詢，再以現有 SQL 另存第二稿。改寫第二稿成訂單 103 加 7 元的更新指令，改名「試算」、加入兩行備註、來回切換、移除再復原。關閉分頁後由普通入口重開，確認仍選中第二稿且結果區空白。分別下載選中稿的 SQL 與完整 JSON。

接手者在全新瀏覽器環境從空白資料庫開啟該 JSON，透過「名單」先查得 900 元，再執行「試算」，最後回到「名單」查得 907 元並重新匯出。桌面用 Tab、Shift+Tab、Escape、Enter 與 Ctrl+Enter 操作。手機用手指點按控制項，文字欄位以選取全部和鍵盤輸入取代原文。檔案由原生選檔事件打開。全程未寫入 DOM 或儲存狀態。

[Python sqlite3 核對結果](sqlite-results.json)涵蓋 4 份 UTF-8 SQL、8 份 JSON 內嵌的 SQLite。逐一比對查詢順序、名稱、兩行備註、SQL 原文、作用中查詢、資料庫名稱、結構及所有資料列。8 人、5 場工作坊、17 筆訂單、11 筆確認名單皆吻合。將每份下載的 SQL 在交接資料庫的記憶體副本執行一次，都得到 103、907，與瀏覽器相同。

## 新建候選輸入

在版本內的 [Arena Run 畫面](images/copy.png)切換到 candidate 並按 Copy，讀取剪貼簿原文，於未建立過輸出目錄的最小環境執行[複製的命令](prepare-command.json)。第一次執行即以 0 結束。[產出的 run.json](files/prepared-run.json) 記錄 `public-practice`、`prepared`、`candidate-pui-v8` 與 `product/index.html`。實際模型、模型設定、時間、三個 token 欄位與費用都是 null。

[目錄清單](prepared-inventory.json)涵蓋凍結指南全部 68 個檔案及輸入全部 60 個檔案。已閱讀主指南全文，並以 sqlite3 分別開啟兩處 SQL 和 SQLite，四份資料的表與檢視表筆數一致。從產出的產品執行第 11 場名單查詢，重開相同 SQLite 入口後原文與 3 筆結果仍在。接著加上 `DESC LIMIT 1`，得到 Alex Lin、900 元。[接續操作](prepared-continuation.json) · [原查詢](images/prepared-saved.png) · [續查結果](images/prepared-continued.png)

## 六筆擷取時間

以 i03、i10 各三個尺寸的首次及正式 `observed.json` 共 12 份原始紀錄，比對 `visual-attempts.json`、兩份公開 run 與 `data.js`，詳見[逐筆結果](capture-timing.json)。

| 產品 | 首次 | 正式 | 原始欄位 |
| --- | --- | --- | --- |
| i03 · Y15 | 3550 | 3550 | 整次擷取的 settleMs |
| i10 · Y19 | [4700, null, null, null] | [4700, 4700, 4700, 4700] | 步驟順序的 settledMs |

三種尺寸一致。i10 首次第 2 步受阻，第 3、4 步未觀察，故三處保留 null。兩份公開 run 對照上一版本，差異限於這些時間欄位。i03、i10 仍各為 12/12，分數、判斷、初始與操作中預覽、圖片均未變更。未重跑全體核心檢查或指定尺寸觀察。

## 操作附記

工作目錄預先含派工檔，第一次建目錄的條件檢查結束碼為 1。保留原檔後直接建立測試子目錄，後續準備與瀏覽器流程皆一次成功。截圖另記錄兩個既有顯示細節，原始產品在 390 px 的右側信箱欄超出首屏，i21 單筆結果顯示「1 rows」。兩者的實際資料值都吻合。

派工要求為 gpt-6.3-astra、max。Host 實際模型、推理設定、token 與費用保留 null。
