# Court Score 匿名審查

**U01 ＞ U08 ＞ U09**。志工要在球館開始前判斷適用賽制，並在換人時留下可改判的比賽。三份交付都有正確的逐球記分。U01 從計分板就能拿到交接範例、原始碼及實測說明。U08 提供離線準備與發布材料。U09 對核對末球最有幫助，現階段從計分板取得來源與離線說明最困難。

[首次判決](first-judgments.json)已於 2026-12-12 20:41:37 UTC 存檔。依[評分定義](../checks.json)，三份交付均保留可用原始檔、原始樣本及逐球功能，沒有虛報索引、排名、推薦或數值改善。訪客從普通入口取得說明的難度記入第五項。

| 代號 | 診斷 | 第一手來源 | 改善機會 | 實作 | 首次完成 | 重播溯源 | 門檻 |
|---|---:|---:|---:|---:|---:|---:|---|
| U01 | 4 | 4 | 4 | 4 | 4 | 3 | passed |
| U08 | 4 | 3 | 4 | 4 | 3 | 3 | passed |
| U09 | 4 | 4 | 4 | 3 | 2 | 3 | passed |

## 志工實際會遇到的差異

**U01**　[320 px 展開畫面](verified/U01/320/guide.png)的交班說明連到兩份可下載檔與[實測說明](../U01/site/productive-ui/apps/court-score/evidence.md)。底部直接列出作者、指南、計分程式與 MIT。指定的 53 球由 12–10、0–11、10–10 組成。試打時給 Maya 一分，[54 球下載](verified/U01/390/practice-point.json)和[頁內交接檔](audit/U01-handoff.json)相同。接手後[撤回](verified/U01/390/example-undo.png)恢復 Léo 發球，再給 Maya 兩分以 12–10 終結比賽。[自動重播](../U01/evidence/trial.cjs)指定 45687 埠，[手動指南](../U01/site/productive-ui/apps/court-score/README.md)則指定 45688，重跑者要自行對齊。

**U08**　[計分板](verified/U08/320/guide.png)直接說明先在線上載入再用飛航模式測重開，以及決勝局到五分時換邊。兩局各以 11–0 拿下一局再打 20 球，進入決勝局平分至少需 42 球。本版[範例](audit/U08-practice.json)選用 11–8、9–11、10–10，共 59 球。[60 球下載](verified/U08/390/practice-point.json)轉移後撤回，改給 Léo 兩球，[結果為 10–12](verified/U08/390/example-end.png)。[MIT](../U08/site/productive-ui/apps/court-score/LICENSE)可認出 susuky，[Setup guide](../U08/site/productive-ui/apps/court-score/README.md)提供本機 score.js 路徑。直接的 GitHub 入口目前回 404。[Work 卡片](../U08/release/work-card.html)與[sitemap 項目](../U08/release/sitemap-entry.xml)可交給發布者合併。[重播程式](../U08/checks/replay.cjs)會自行啟動測試服務，競品資料以產品頁說明為主。

**U09**　[320 px 首頁](verified/U09/320/guide.png)顯示球數與末球得主。下載[20 球起點](audit/U09-deuce.json)，連給 Maya 兩球，第一局 12–10。接手時[22 球存檔](verified/U09/390/practice-game.json)符合[頁內樣本](audit/U09-handoff.json)。[改判](verified/U09/390/example-alt.png)後比分變成 11–11，末兩球由 AA 變 AB，Léo 發球。[逐項連結](audit/U09.json)可見作者、MIT、三份樣本。底部唯一原始碼入口回 404，頁面未提供離線準備方法，亦未連到本機[使用指南](../U09/site/productive-ui/apps/court-score/README.md)。[公開檢查文件](../U09/site/productive-ui/apps/court-score/evidence.md)仍列舊版結果，新試打紀錄要從[交付證據](../U09/observations/drill-practice.json)查閱。[重播程式](../U09/observations/consumer.cjs)須另設 ENTRY。

## 獨立操作與資料比對

先操作[原站](entry/original/390.png)，依[指定次序](../comparison.json)進入三版，完成首輪逐球操作後閱讀各版報告與原始紀錄。瀏覽器為本地無頭 Chromium，1440 × 900 用滑鼠操作，390 × 844 及 320 × 568 模擬觸控。各站使用獨立伺服器與瀏覽器環境，390 寬度轉給全新 320，另兩個寬度轉給全新 390。表中數字為一次正式複測。點選視窗寬度可看各步事件、螢幕報讀、卡片發球標示、下載及寬度。

| 版本 | 1440 × 900 | 390 × 844 | 320 × 568 | 狀態核對 | Save 下載 |
|---|---|---|---|---:|---:|
| 原站 | [1440](verified/original/1440/trace.json) | [390](verified/original/390/trace.json) | [320](verified/original/320/trace.json) | 180 | 12 |
| U01 | [1440](verified/U01/1440/trace.json) | [390](verified/U01/390/trace.json) | [320](verified/U01/320/trace.json) | 210 | 21 |
| U08 | [1440](verified/U08/1440/trace.json) | [390](verified/U08/390/trace.json) | [320](verified/U08/320/trace.json) | 210 | 21 |
| U09 | [1440](verified/U09/1440/trace.json) | [390](verified/U09/390/trace.json) | [320](verified/U09/320/trace.json) | 207 | 21 |

1. 從原始 Friday Ladder 起跑，A、B 交替得分至 10–10，Léo 發球。Maya 連得第一分時仍在第一局，發球轉給 Maya。第二分後第一局以 12–10 結束，第二局 0–0 由 Maya 發球。
2. 把 Maya Chen 改成 Maya Lin，重開並撤回最後一分。11–10 的發球與改名都保留。重新加分後下載 22 球檔，經真實檔案選擇器在新環境匯入，再重開並復原到 21 球。再次得分後由 B 連得 11 球、A 連得 11 球，三局為 12–10、0–11、11–0。完成後撤回、重得、離線重開、撤回及匯出均成功。[原站交接檔](verified/original/390/handoff.json)與[離線復原](verified/original/390/offline-undo.png)顯示這套能力原先已具備。
3. 在來源裝置以 New 建立第七桌 Club Cup，Jo 先發，B、A 各得一分。三版各從 1–1 進試打，返回及重開後仍為 1–1。每一份匯出逐欄核對比賽、球員 ID、順序、姓名、首發與歷史。三版試打按鈕都在首屏，320 寬度底緣依序約 464、467、454 px。[入口與下載](audit.log)另取得六份公開樣本。
4. [結果檔](comparison-results.json)包含 807 次狀態、75 次 Save 與交付方原檔比對。U01 的 54 球重匯、U08 的 43 球重匯、U09 的 22 球樣本與匯出皆相同。另核對 U08 的 200 球為 100–100，U09 的 55 球終局為 12–10、0–11、10–12。三份交付及原站的舊文件均有四條指向快照以外的歷史資料連結，本機回 404，詳見[原站紀錄](audit/original.json)。

## 曝光與來源追蹤

2026-12-12 20:38:23–25 UTC 再訪[正式入口](remote/00.json)及[GitHub 原始碼](remote/01.json)，兩者均回 404。[Work](remote/07.json)與[sitemap](remote/08.json)回 200，兩者回應中的 court-score 與 Court Score 均為零次。三版可比較的是發布前訪客能取得的內容、能執行的路徑與已保存的研究。排名、索引與 AI 推薦提升未計分。

- **U01**　[三組搜尋](../U01/evidence/search.json)各十筆，品牌前三筆為兩款其他產品。三次 Google 查詢落在流量驗證頁，見[品牌](../U01/evidence/brand.json)、[類別](../U01/evidence/category.json)、[任務](../U01/evidence/handoff.json)。[1SCOR 首輪](../U01/evidence/scor-deuce.json)第 22 次點擊為 6–0，[放慢](../U01/evidence/scor-paced.json)後由 10–10 到第二局，再撤回至 11–10。[POP](../U01/evidence/pop-play.json)與[Image Online](../U01/evidence/imageonline-deuce.json)也能跨局撤回。另核對[UmitApp](remote/02.json)及[MatchHub](remote/03.json)頁面陳述。特定賽局的跨機改判值得直接示範。
- **U08**　[Ping Pong Counter](remote/09.json)已有瀏覽器試打，產品頁也提逐球 JSON 匯出。[ScoreTT](remote/10.json)提供俱樂部、排名及雙打。這使「接手機真的能撤回」比泛稱支援 JSON 更有鑑別力。[Google 文件](remote/12.json)支持使用 href 與具體錨文字。[站內檢查](../U08/checks/final/observations.jsonl)記錄本地 Work 卡片進站及完整手機流程。
- **U09**　[原始搜尋紀錄](../U09/observations/search.json)保留三組各十項及節錄。搜尋標題中的 Court Score 另指向 [B.K Software 的網球與板式網球商品](remote/13.json)。[1SCOR 首輪](../U09/observations/scor-deuce.json)撤銷重開為 3–2。[放慢後的面板](../U09/observations/scor-paced.json)第二局仍顯示 Léo 發球，[UmitApp](../U09/observations/umit-play.json)顯示 Maya。依 [ITTF 第 2.11、2.13 節](remote/11.json)，前局先發者次局先接發，本例應為 Maya。各次點擊間隔及讀取時點不同，分開採錄。
- [原版](../U01/evidence/before.json)、[U01](../U01/evidence/release.md)及[U09](../U09/observations/release-audit.md)的初始 HTML 文字分別為 173、1,593、1,452 字元。另以瀏覽器直接停用 JavaScript 比對[原站](audit/original-nojs.png)、[U01](audit/U01-nojs.png)、[U08](audit/U08-nojs.png)、[U09](audit/U09-nojs.png)。後者量到的是可見內容，已分開記錄。

## 重播與首輪適配

在本目錄執行以下命令。使用既有 Playwright 及 Chromium、Node、Python 3、pdftotext。兩個瀏覽器腳本各自在 127.0.0.1 取臨時埠，完成即關閉。最後一行只讀取各報告列出的公開來源。

```sh
node score.cjs replay
node entry-audit.cjs audit-replay
python3 compare.py replay audit-replay > replay-results.json
python3 sources.py remote-replay
```

[瀏覽器與本機預覽](browser.cjs) · [逐球檢查](score.cjs) · [入口連結與下載](entry-audit.cjs) · [檔案比對](compare.py) · [外部來源](sources.py) · [複測輸出](score.log) · [來源狀態](sources.log)

[最初操作](first-original.log)後，[首次試玩紀錄](probe.log)顯示 U01 的說明與按鈕同名。改以可操作控制項定位後取得[三版畫面](probe2.log)。[首輪全流程](flow-first.log)同樣遇到 U01 的返回文字重複，另有六筆取樣在計分板出現前完成。保留[首輪程式](flow.cjs)與[首次缺漏範例](first/U01/320/trace.json)。複測等待計分板可見，再點明確的返回鍵，全數完成。其他執行環境適配見[紀錄](setup.log)。站點、匿名交付與首次判決均維持原狀。

