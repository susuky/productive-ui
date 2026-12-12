# MEND 匿名實測

**U02 第一，U05 第二，U07 第三。三案均通過功能門檻。** 一位接手人若收到多份 JSON，U02 的開檔預覽能在覆寫前核對檔名、草稿屬於哪一場，以及原有復原紀錄會被替換。開檔後即使篩選把該場藏起來，仍可點頁首的草稿數直接續寫。這是本次交班最有用的改動。

[首次判決](first-judgments.json) 於 2026-12-12 20:31:44 UTC 保存。依[原始任務](../TASK.md)、[固定標準](../checks.json)及[匿名次序](../comparison.json)，操作順序為原站、U02、U05、U07。先走指定工作和各版教學，再查閱報告及證據。因為正式入口回傳的仍是舊版，判決只採計觀測品質與本機實作。

| 版本 | 現況診斷 | 第一手來源 | 改善機會 | 實作 | 初次完成 | 可重做與追溯 | 功能 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| U02 | 4 | 4 | 4 | 3 | 4 | 4 | 通過 |
| U05 | 3 | 4 | 4 | 3 | 4 | 4 | 通過 |
| U07 | 3 | 3 | 4 | 4 | 3 | 2 | 通過 |

## 實際交班

使用獨立 Chromium 瀏覽器環境、英語美式介面、相同資料與網址路徑。手機採觸控行動視窗模擬。每次在來源端真正下載，再關閉來源環境，於全新接收端以檔案選擇器開啟。順序為 1440 × 900 → 390 × 844、390 × 844 → 320 × 568、320 × 568 → 390 × 844。所有記錄均在此資料夾內，點各格可查看逐步狀態及原始下載檔名。

| 版本 | 1440 起步 | 390 起步 | 320 起步 | 320 起步的交接與完成品 |
| --- | --- | --- | --- | --- |
| 原站 | [紀錄](run2/original-1440/flow.json) | [紀錄](run2/original-390/flow.json) | [紀錄](run2/original-320/flow.json) | [交班](run2/original-320/transfer.json) · [CSV](run2/original-320/final.csv) · [HTML](run2/original-320/final.html) |
| U02 | [紀錄](run2/U02-1440/flow.json) | [紀錄](run2/U02-390/flow.json) | [紀錄](run2/U02-320/flow.json) | [交班](run2/U02-320/transfer.json) · [CSV](run2/U02-320/final.csv) · [HTML](run2/U02-320/final.html) |
| U05 | [紀錄](run3/U05-1440/flow.json) | [紀錄](run3/U05-390/flow.json) | [紀錄](run3/U05-320/flow.json) | [交班](run3/U05-320/transfer.json) · [CSV](run3/U05-320/final.csv) · [HTML](run3/U05-320/final.html) |
| U07 | [紀錄](run2/U07-1440/flow.json) | [紀錄](run2/U07-390/flow.json) | [紀錄](run2/U07-320/flow.json) | [交班](run2/U07-320/transfer.json) · [CSV](run2/U07-320/final.csv) · [HTML](run2/U07-320/final.html) |

[十二組逐項比對](verification.json)均通過。原站已有跨手機交班能力，三案的增益可從入口、開檔和續寫時的具體差異看出。

1. 初始六場、四人與所有備註完整。從[原始工作區](run2/original-1440/initial.json)重算同一名志工的開始與結束交集，Priya 為 10:00–10:45，共 45 分鐘，Elliot 為 13:30–13:45，共 15 分鐘。
2. 點撞期箭頭先看到留在哪一場的選擇。取消後到 Toasters & kettles 點 Edit、Move 11:30、Save。只改此場至 11:30–12:45，保留原 75 分鐘，剩 Elliot 一組撞期。其餘五場所有欄位相同。
3. 選 Priya Shah，在 Clothes worth keeping 的原註後另起一行輸入「請 Priya 在交班前核對針線盒，留給下一班。」點 × 保留草稿，重載、下載工作區、CSV 和 HTML。接收端保有 Priya 篩選和完整草稿。追加「已完成，交給 Marta。」後儲存，再下載三種檔案。
4. CSV 用資料列解析，包含換行的備註仍屬同一筆。兩階段均為六場，時段、工作檯、志工、備註及衝突欄位吻合。另在離線狀態以瀏覽器開啟獨立 HTML，核對六場實際可讀內容。草稿階段讀者檔顯示先前存下的備註，完成版顯示新文字。
5. 第一次 Undo 撤回備註，第二次還原排程。歷史筆數依序為 1、2、3、2、1，最後一筆原始歷史的完整內容保留。切回 Everyone 再重載，六場和兩組撞期都在。十二組主流程都沒有整頁橫向溢出。

## 能拉開差距的操作

從已移時的手機交班檔同時選 Priya 和 Overlaps，重匯出後用新手機開檔並重載。畫面只列出 Lamps。原站與 U07 要先取消 Overlaps 才能看見 Clothes 的 Resume。U02 和 U05 的頁首草稿數可直接開啟筆記。各版恢復的文字完全相同。

| 版本 | 接手畫面 | 草稿入口 | 匯入確認 |
| --- | --- | --- | --- |
| 原站 | [畫面](filter/original-320/incoming.png) | [先取消篩選](filter/original-320/unfiltered.json) | [直接載入](run2/original-390/08-opened.png) |
| U02 | [畫面](filter/U02-320/incoming.png) | [點 1 draft](filter/U02-320/resumed.png) | [檔名、場次、復原歷史](run2/U02-390/08-opened.png) |
| U05 | [畫面](filter/U05-320/incoming.png) | [點 1 draft](filter/U05-320/resumed.png) | [數量及覆寫訊息](run3/U05-390/08-opened.png) |
| U07 | [畫面](filter/U07-320/incoming.png) | [取消篩選](filter/U07-320/unfiltered.json)後[續寫](filter/U07-320/resumed.png) | [檔名、數量及覆寫訊息](run2/U07-390/08-opened.png) |

### U02

- [教學](guide/U02-320/guide.json)說明守住六個時段會讓衣物、燈具各少一名助手，也提出保留人力的替代時間。循指示做兩次指派後，[六場有人、零撞期](practice/U02-320/cleared.json)。[範例](guide/U02-320/handover.json)刻意留下空的撞期清單，仍能[找到並完成草稿](practice/U02-320/handover-finished.json)。[教學的 Files 連結](practice/U02-320/deepfiles.json)可直接打開選單。
- [原始查詢](../U02/evidence/search-run.json)四組各取前十二筆，完整網址順序吻合。品牌第二筆 ToolSorcerer 範例安排 2/3 件，類別第十、英文任務第十一的 Maris Stella 用同四人、六時段產出十筆無撞期指派，Tom 負責 Toasters。繁中任務第十一的 Shopto 對同四筆時段算出 45、15 分鐘。[實際輸入與回傳](../U02/evidence/compare.jsonl)支持優先改善既有班表的修改和交班。[原站觀察](../U02/evidence/before2.log)也能重現。
- [報告](../U02/REPORT.md)所稱的本機同範圍 200 目的地從 1 到 6，含查詢參數、兩個 JSON 及 CSV。主頁 H1 仍為日期。[README](../U02/site/productive-ui/apps/mend/README.md) 的 Original request 和 MIT 連到本次 site 中未附的路徑，交付根目錄有 [MIT 原檔](../U02/LICENSE)。這兩條文件連結降低實作分。

### U05

- [手機同頁 Guide](guide/U05-320/guide.png)不必切換畫面。[下載的起始檔](guide/U05-320/sample.json)與原站相符。循指南將衣物場移至 10:45–12:15，保留兩人和 90 分鐘，再調整 Elliot，[六場有人、零撞期](practice/U05-320/cleared.json)。[接續 Bikes 草稿](practice/U05-320/handover-finished.json)成功。匯入確認未顯示檔名和草稿場次，接收者需先在系統選檔時看清楚。
- [三次查詢的標題及網址](../U05/evidence/connector.json)各前五筆皆未出現 MEND。Volunteero 在類別第二、跨機交接第一。另行核對 [Google 三組流量驗證](../U05/evidence/search.json)與 [AI 未觀測](../U05/evidence/ai.json)。[Maris Stella 實作](../U05/evidence/alternative.json)加入 Bea 後從 1/2 到 2/2。Salisbury 的志工可用性流程、Timecounts 管理員衝突警示、Volunteero 的重疊限制與[報告](../U05/REPORT.md)決策相關。
- [修改前](../U05/evidence/before.json)與[修改後](../U05/evidence/after.json)的靜態文字為 741 與 2,112 字元，H1 已改為工具用途。沿用的分享圖於 20:30 UTC 實測 404，site 也未附檔。這影響從社群連結辨識工具的能力。[操作時間線](../U05/evidence/journey.json)、報告相對連結及 [MIT](../U05/LICENSE)可以追查。

### U07

- [手機指南](guide/U07-320/guide.png)圖解 Priya 重疊的 45 分鐘，直接通往衝突清單、兩個 JSON、成品、原始碼及 MIT。[全部連結](guide/U07-320/links.json)可查。[結果畫面](practice/U07-320/zero.png)同時報 6/6 與零撞期，並可[完成 Last fixes](practice/U07-320/handover-finished.json)。[完成 HTML](practice/U07-320/rota.json)、[CSV](guide/U07-320/rota.csv)與[接手機完成狀態](../U07/evidence/phone-b-finished.json)吻合。
- Salisbury 與 Kingston 的志工可用性和群組傳送排程流程、Timecounts 的手動衝突提示均支持[報告](../U07/REPORT.md)選題。交付保留了同類工具的原站連結，缺少實操輸入和結果。[搜尋樣本](../U07/evidence/search.json)只有日期、三題和合併十個 URL，無法逐題還原原始回傳及順序。[產品實測紀錄](../U07/evidence/replay.json)則能循步驟重做。
- [來源及授權](guide/U07-320/links.json)直接可見，分享圖在交付內。初次交班分數受雙重篩選下的草稿入口影響。其餘指定任務均通過。

## 來源和正式發布

[各來源實際 GET 狀態與時間](web-recheck.json)對照[查詢順序、文件及分享圖](exact-links.json)。2026-12-12 20:28 UTC，[正式入口](https://susuky.github.io/productive-ui/apps/mend/) 回傳 200，選單為 HTML、CSV 及列印。網站地圖含入口，GitHub 來源頁與 MIT 均回 200。sample.json、handover.json、handover.html、volunteer-rota/ 及該目錄下的成品和交班 JSON 當時都回 404。三案的本機快照都有編輯工具及原始範例，U02、U07 有各自的本機分享圖。各站排名、AI 推薦及索引提升均未列入評分。

## 重播與首次失敗

在本目錄執行 `bash replay.sh`。使用既有 Node、Python 3 與 Playwright Chromium，讀取同一份比較資料夾，另建帶日期的重播目錄。正式網址及第一手來源僅做 GET。每個版本以獨立 127.0.0.1 臨時埠啟動，測完即關閉。程式依序為[本機伺服器和瀏覽器環境](harness.cjs)、[指定流程](flow.cjs)、[指南與下載](guide.cjs)、[照教學操作](practice.cjs)、[雙重篩選](filter.cjs)、[逐欄比對](compare.py)、[來源追蹤](sources.py)、[文件核對](documentation.py)。每個主流程資料夾內的 flow.json 記錄步驟，對應名稱的 PNG 與 JSON 保留畫面、控制項、文字與無障礙樹。

首次失敗均保留。以下是審查程式的適配紀錄，重現用的新目錄由 RUN 指定，主流程用 `node flow.cjs` 執行。

- [原站初次](baseline/original-1440/failure.txt)用撞期箭頭找移時，進入的是保留哪場的對話框。改走 Edit。可設 `ONLY=original WIDTH=1440 FIRST=1`。
- [原站第二次](trial/original-1440/failure.txt)填到隱藏的場次編輯欄位。改用可見的 Handover notes。可設 `ONLY=original WIDTH=1440 TRIAL=1`。
- [原站跨手機](run1/original-1440/failure.txt)手機已有草稿時動作變為 Resume，改跟隨顯示文字。可設 `ONLY=original WIDTH=1440 RUN1=1`。
- [U05 首次](run2/U05-320/failure.txt)的模糊搜尋同時選中頁首及場次兩個續寫按鈕。用完整名稱選場次後，三寬通過。可設 `ONLY=U05 RUN2=1`。
- [最初 CSV 比對](precheck.json)將 U07 的成品與交班中的半句比較。按[完成狀態](../U07/evidence/phone-b-finished.json)重新逐欄核對後吻合。可用 `PRECHECK=1 OUT=rerun-precheck.json python3 compare.py` 重現。
- [最初連結比對](documentation.json)的字串搜尋把第十筆無副檔名網址配到第四筆 PDF 的前綴。改比對完整括號內網址後，[四組順序都吻合](exact-links.json)。可用 `PARTIAL=1 DOC_OUT=rerun-prefix.json python3 documentation.py` 重現。

