# 第八輪公開網站獨立驗收

**抽測的公開流程均可完成。** 在同一個瀏覽器來源交替開啟兩份 Sqlime，各自取回不同的預約標記、未執行草稿與雙行筆記。交給兩個乾淨的接收端，能從工作區檔繼續執行查詢。操作上最容易遺漏的是「Reveal runs」。選完兩票後按下它，看到「Vote saved in this browser」才完成保存。

[研究頁](https://susuky.github.io/productive-ui/arena/transfer-eighth-study.html) · [讀取紀錄](results.json) · [原始步驟與計時](measurements.json) · [預先記錄的範圍](PLAN.md)

## 實際操作

2026-12-14 15:16:51 至 15:29:17 UTC。Playwright 1.65.2 指定 Chromium 159.0.8154.6，執行路徑、版本、停用 GPU 參數及每個環境配置見原始紀錄。語系 en-US，倍率 1。桌面以 Tab、Shift+Tab、Enter 和方向鍵導航，編輯器另用滑鼠與鍵盤。兩個手機尺寸均開啟 isMobile 與 hasTouch，使用觸控事件，原生下拉選單以 tap 進入後用 Playwright selectOption 選取。瀏覽器已授予這個來源剪貼簿讀寫權。預期發布版本為 14d7da68dfd489e9eccc379dd8e37a5b93cb491e，頁面上傳回的公開原圖 URL 含此版本。CI 與發布內容核對由主工作記錄。

三種尺寸都從研究頁開過 Cue Desk、Tool Loans、SQL Workspaces 三份原始需求。共 9 次開啟，畫面穩定後文件寬度皆等於視窗。三種尺寸都能切換試次、開成果並返回；i05 的空歷程不顯示 Review history。下表的時間是瀏覽器 Back 到 DOMContentLoaded 的耗時，焦點另以實際 activeElement 及其位置確認。

| 畫面與操作 | 返回哪一份成果 | Back | 返回後焦點上緣 | 展開有內容的歷程 | 重整後匯出的匿名選票 |
|---|---|---:|---:|---|---|
| [1440×900 鍵盤](desktop-back.jpg) | i21 release | 530 ms | 304 px | [i21](desktop-history.jpg)、i07、i24 | [SQL，i09 / i06](desktop-saved-productive-ui-arena-votes.json) |
| [390×640 觸控](phone-back.jpg) | i05 candidate | 512 ms | 291 px | [i02](phone-history-86.jpg) | [Tool，i20 / i14](phone-saved-productive-ui-arena-votes.json) |
| [320×480 觸控](short-back.jpg) | i07 candidate | 522 ms | 211 px | [i07](short-history-91.jpg) | [Cue，i19 / i13](short-saved-productive-ui-arena-votes.json) |

[桌面 SQL](desktop-run.jpg)、[手機 Tool](phone-run.jpg) 和 [短手機 Cue](short-run.jpg) 各從 Run 依序選 No skill、Productive UI release、Productive UI candidate 與 Oil UI。12 次複製後逐次讀取系統剪貼簿，均與畫面上完整準備命令相同。實際命令見 results.json。匿名選票是本機操作樣本，未送出或計入研究。初次僅選兩個 Tie 就重整，匯出 [空陣列](desktop-votes-productive-ui-arena-votes.json)。重新選擇並按 Reveal runs 後，每個獨立環境均在重整後匯出一筆，含題目、狀態、尺寸、配對與兩項選擇。

## 同一來源的兩份 Sqlime

以公開 i21 fixtures 中的 [workshop.sql](workshop.sql) 與 [workshop.sqlite](workshop.sqlite) 為輸入，經各自工具列的 open file 載入。鍵盤分行選取 UPDATE 與 SELECT，兩次 Ctrl+Enter 分別寫入及讀取 booking_id 101。新增命名草稿，輸入中文註解、café 與兩行筆記，在兩個查詢間切換。新草稿保存時仍顯示等待執行。用產品控制下載 SQL 與 JSON，關頁後從各自 index.html 回來。寫入和重開順序是 i24 → i21 → i24 → i21。

| 成品 | 原生輸入 | 下載 SQL | 完整工作區 | 同源重開及獨立接收端執行後的結果 |
|---|---|---|---|---|
| [i24](https://susuky.github.io/productive-ui/arena/candidates/eighth-i24/index.html) | workshop.sql | [132 bytes](<i24-text-Draft 24.sql>) | [55,354 bytes](i24-workspace-workshop.sql.json) | [重開](i24-reopen-run.jpg) 與 [接收端](i24-recipient-run.jpg) 均為 public-24、木刻版畫、pending-24 |
| [i21](https://susuky.github.io/productive-ui/arena/candidates/eighth-i21/index.html) | workshop.sqlite | [132 bytes](<i21-text-Draft 21.sql>) | [28,131 bytes](i21-workspace-workshop.sqlite.json) | [重開](i21-reopen-run.jpg) 與 [接收端](i21-recipient-run.jpg) 均為 public-21、木刻版畫、pending-21 |

兩個 SQL 原檔均逐字等於當時編輯器中的草稿。兩份 JSON 各保留 Committed 和 Draft 兩筆查詢，選中第 2 筆。接收端各自從空白 new.db 啟動，經 Workspace 的 Open workspace 選擇相對應的真實下載。執行前核對草稿和雙行筆記，按 run 後從 confirmed_roster 檢視表得到上表結果。原生 tables 均顯示 people、workshops、bookings 三張表。

## 手機成品的保存

- 390×640 在 i05 歸還 L-008 的 T-016，T-020 保持借出。從 Files [匯出 JSON](phone-tool-northbank.json)，關頁重開後[仍顯示歸還 1/2](phone-tool-reopened.jpg)。
- 320×480 在 i07 從 [LX 1](short-cue-loaded.jpg) 按一次 GO，關頁重開後仍顯示 [SND 1、02 / 24](short-go-reopened.jpg)，Undo 可用。

## 首次失敗與載入過程

原始紀錄的 steps 從第 1 筆起算。以下四次操作失敗均保留在 measurements.json，結果檔另列實際等待時間。

| 步驟 | 等待 | 首次操作與後續觀察 |
|---|---:|---|
| 103 | 8,501 ms | Run 選單從 i06 快速鍵入 eighth-i24 再 Tab，停在 [i07](desktop-typeahead.jpg)，等待 i24 逾時。從 i07 連按 17 次方向鍵向下再 Tab，選項、網址與成品連結均為 i24。 |
| 146 | 5,501 ms | i24 點 New query 後直接點編輯器，命名對話框仍開著。先輸入 Draft 24 並按 Enter，才可編輯。 |
| 198 | 5,500 ms | i21 第一份命名後，原 Save query 按鈕改為 + New query。使用現有按鈕成功新增第二筆。 |
| 313 | 12 ms | Garden fork 對應兩筆工具，寬鬆比對同時選到兩個按鈕。完整名稱包含 T-016 和 L-008，依此觸控歸還。 |

- 初次驗收的網址限制擋下 8 筆公開原圖請求。開放同專案的 raw.githubusercontent.com 路徑後，實際取得桌面 1440×900、手機 390×640、短手機 320×480 的圖。兩次過早返回中止了 i21 的 wasm 與圖示及 i07 的 show.json，後續正式操作等載入完成。原始紀錄共 49 筆導覽回應，均為 HTTP 200。
- 三題剛進到 DOMContentLoaded 時曾量到 3,827、3,984、5,346 px 的版面寬度。接下來截圖各耗時 69–150 ms，截圖時與之後讀取標題時皆已回到該視窗寬度。i07 第一次開啟只見[載入中](short-cue.jpg)，另一次停留至內容出現多等了 363 ms。
- 手機匿名評選第一次取樣時兩張圖仍為零寬，選票按鈕在載入期間停用。第一次選擇的觸控操作分別耗時 886 ms 及 879 ms。另開新配對等候實圖載入，390×640 等了 435 ms、320×480 等了 616 ms。保留 [手機 A](phone-pair-A.jpg)、[手機 B](phone-pair-B.jpg)、[短手機 A](short-pair-A.jpg)、[短手機 B](short-pair-B.jpg)，這次只看圖。
- T-016 送出歸還當下立即讀取得到舊列，下一畫面已更新為 1/2，匯出和重開後狀態一致。控制端曾中斷一次，續讀同一瀏覽器程序，沒有重送已完成的草稿操作。

## 觀測邊界

這次抽測涵蓋公開網頁、桌面 SQL 原生交接與兩個行動尺寸的原生保存。未逐份重跑 36 件成品的 432 個核心項目、改動設定、重算研究排名、在手機重演完整 SQL 交接、關閉整個瀏覽器程序後重開，或測試實體手機及其他瀏覽器引擎。未登入或外送任何評選或資料。模型、推理、token 和成本欄位均為 null。所有自開分頁及瀏覽器均已關閉，全程使用公開 HTTPS，未啟動本地伺服器。
