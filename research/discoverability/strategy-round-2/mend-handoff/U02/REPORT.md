# MEND 交班實測

先以 site/ 為網站根目錄，在 /productive-ui/apps/mend/ 點 Quick guide，或直接開 /productive-ui/apps/mend/handover.html#phone。已在本地完成，公開版尚待聯合發布。

**決策**　保留原約定的六個時段，修正兩次撞期，讓下位主辦人直接續寫。兩項條件都要看，0 次撞期和 6/6 場有人。範例允許每場至少一人，衣物及燈具各少一位助手。需要原班人數時，衣物可整班移至 10:45–12:15。活動日期、地點和四名志工沿用既有設定。

## 為何優先修交班

2026-12-12 UTC 的 system2_search_query 公開搜尋，英文品牌、類別、任務及繁中任務各取前十二筆，官方入口均未出現。查詢與原始順序在 evidence/search-run.json，語系與裝置環境未揭露。英文任務前段以活動手冊為主。以下皆由無頭 Chromium 操作官方產品，原始輸入、結果和時間見 evidence/compare.jsonl，決策在 evidence/decision.md。

- 品牌第 2 筆 [ToolSorcerer](https://toolsorcerer.com/repair_cafe_intake_planner) 載入範例排進 2/3 件維修品，下載專案 JSON。入口應明寫志工排班以分辨收件。
- 類別第 10 筆及英文任務第 11 筆 [Maris Stella](https://marisstella.app/volunteer-shift-scheduler/) 接受相同四人、六段及各段原人數，用週六可用與 3/2/2/3 班上限產生十筆 CSV 指派，Tom 接 Toasters。需要從頭排滿十席時值得選。MEND 著重保留既有承諾，讓主辦人選誰留在哪一場。
- 繁中任務第 11 筆 [Shopto](https://shopto.tw/tools/appointment-check/) 輸入原四筆重疊指派，同樣算出 Priya 45 分、Elliot 15 分。辨識重疊已有替代。優先把處理後仍可修改的交班檔及實際下一步放到入口。

## 操作與結果

原版快照已有 JSON。實測先清掉兩個撞期，再留下草稿、打開 Overlaps、匯出及匯入，手機顯示一份草稿卻沒有可見的 Resume，需另按 Show all sessions。見 evidence/before2.log。首次桌機測試尋找隱藏的 Notes 逾時，改點可見筆記，保留 evidence/before.log。CSV 測試首次同名模組衝突見 csv-first.log，改名後成功。

新版手機直接顯示 Files、涵蓋率、Quick guide。匯入前可確認檔名、缺人和撞期、草稿場次與替換範圍。匯入保留視圖，點草稿數即可接續。公開 HTML 與指南有實際下載檔、完整示範及回到排班和開檔的入口。分享圖改用實測畫面。

1. 在全新瀏覽器選 Overlaps，Priya 留在 Toasters，Elliot 留在 Chairs，分別存檔。撞期 2→1→0，時間不變。另測將 Elliot 留給 Lamps 又不補人，降為 5/6，Undo 後由 Tom 代班回到 6/6。
2. 儲存 Chairs 備註，留下 Last fixes 草稿，打開 Overlaps，Files → Save workspace (.json)。用另一瀏覽器的 Files → Open workspace… 載入。也可直接從指南下載 handover.json。按 1 draft，補寫後儲存、重載、Undo。完整六列及四筆歷史快照、草稿、篩選、展開狀態往返一致。另測更改工作區名稱草稿，過濾後在平板接手。
3. 360×568 與 1366×800 各傳至獨立 320×568 Chromium 環境。實開獨立 HTML、兩份 CSV（各六列八欄）並比對。關閉腳本可讀步驟。見 evidence/{after-first,direct,csv}.log。以 python3 -m http.server 8000 --directory site 啟動即可手動重演，無需指南工具。自動化程式保留在 evidence/。

## 發布

[線上入口](https://susuky.github.io/productive-ui/apps/mend/) 及專案首頁連入、原 sitemap 項目為 200，線上 Export 提供 HTML、CSV 和列印。指南、兩份 JSON 及原社群圖為 404，來源見 evidence/public-links.json。共同發布須同步 docs/apps/mend 整個目錄，在上游索引規則及 sitemap 加入 handover.html。本地 audit 同範圍由 1 到 6 個 HTTP 200 目的地，正式 canonical 保留，篩選網址與主頁同標題同 canonical。發布後先重測檔案、分享圖和實際匯入，再依原四查詢重測。Google 排名、收錄、AI 推薦與引用未觀測。
