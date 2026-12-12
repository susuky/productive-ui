# MEND 志工排程與手機交班

**六場都有志工，仍有兩人撞期。** 本機新版讓主辦人在排程頁就能照著範例修好兩組撞期，讓另一部手機接手未完成的備註。兩個獨立的 Chromium 行動瀏覽器環境已跑通，完成後六場都有人、撞期與草稿皆為零。[交班檔](site/productive-ui/apps/mend/handover.json) · [完成的班表](evidence/schedule.html) · [操作紀錄](evidence/journey.json)

## 為何優先做這三項

1. **讓主辦人認出工具。** [正式入口](https://susuky.github.io/productive-ui/apps/mend/) 回傳 200，[網站地圖](https://susuky.github.io/productive-ui/sitemap.xml) 已收錄，原始 H1 卻只有日期。英文品牌搜尋首筆是 PeCAN 的招募頁。沿用原網址、索引設定、社交預覽圖與 Productive UI 關係，把標題、主標、分享說明及 WebApplication 改為 MEND 修理咖啡館志工排程的明確身分，補上 [susuky 原始碼](https://github.com/susuky/productive-ui/tree/main/docs/apps/mend)。README 可直達撞期檢視。
2. **讓人驗算排程。** [Salisbury Repair Café 的主辦流程](https://sites.google.com/salisburyrepaircafe.org/src-manual/03-operations/Pre-Cafe-Admin) 先核對志工可出席時段，再開預約名額。[Timecounts](https://help.timecounts.app/en/articles/15628755-managing-scheduling-conflicts) 的管理員能在警示後繼續指派，[Volunteero](https://intercom.help/volunteero/en/articles/6039904-creating-and-managing-shifts) 可阻擋重疊認領，後者在類別與交班搜尋分別列第 2、1。另實際操作 [Maris Stella](https://marisstella.app/volunteer-shift-scheduler/)，輸入 09:30–10:45、10:00–11:30，只有 Ada 時第二班缺人，加入 Bea 後兩班補滿。[輸入及結果](evidence/alternative.json)。MEND 則從已有兩筆衝突的完整班表出發，保留人員或保留時間都能修正。在篩選列就地展開 [Guide](evidence/desktop-guide.png)，可下載原檔和修正後的實際匯出檔。
3. **讓下一位找得到草稿。** 指定版本已有 JSON 匯入匯出。實測交班時保留 Priya 與 Overlaps 篩選，Bikes 的時間草稿會消失在列表外，頁首顯示 1 draft、列表零個 Resume。現在點頁首草稿數就會開啟編輯器，實測存下 11:15 並重載成功。[修正前](evidence/filtered-before.png) · [修正後](evidence/filtered-after.png) · [接手畫面](evidence/filtered-resume.png)。手機顯示 Files 文字，匯入先列場次、人力、撞期、草稿及覆寫提示。

## 實際重播

| 步驟 | 觀察 |
| --- | --- |
| 手機 A，390 × 844，英式英文 | 原始匯出與 [sample.json](site/productive-ui/apps/mend/sample.json) 各欄一致。Overlaps 篩出四場。Clothes 移至 10:45–12:15，保留兩人與 90 分鐘，撞期 2 → 1。Elliot 留在 Chairs，Priya 顧 Lamps，撞期 1 → 0。另測替班與復原。 |
| 交班 | 在 Bikes 留下取打氣筒的草稿，下載 JSON，保留六場、三筆復原紀錄、展開的備註及一筆草稿。 |
| 手機 B，360 × 800，美式英文 | 獨立儲存空間選入 A 的下載檔，重載、Resume、存檔再重載。輸出 [JSON](evidence/finished.json)、[HTML](evidence/schedule.html)、[CSV](evidence/schedule.csv)，六場與備註一致。連按兩次 Undo 回到 A 的一組撞期。 |
| 公開入口預覽 | 同一路徑的靜態 HTML 可讀文字由 741 增至 2,112 字元。停用 JS 可讀指南及下載兩份 JSON，桌機能開啟交班範例。320 至 1440 共十種寬度無橫向溢出。 |

從本次目錄執行 `bash preview.sh node replay.cjs` 重播。兩個裝置以隔離瀏覽器模擬，檔案由下載目錄交給第二個檔案選擇器。工具、樣本與授權沿用指定快照。

## 曝光與發布

2026-12-12 UTC，三條英文固定查詢依序涵蓋品牌、志工撞期工具、跨手機交班。[搜尋連接器前五名](evidence/connector.json) 各組均未出現 MEND，合計 0/3。[Google 英國桌機](evidence/search.json) 三次均出現流量驗證，排名有效樣本 0。獨立 AI 問題已固定，本次未開外部回答工作階段，推薦與引用有效樣本 0。[原始題目](evidence/suite.json) · [分組結果](evidence/results.json)

[正式站複查](evidence/public-check.json) 19:14 UTC 仍為 Export 版，兩個 JSON 路徑皆 404。[本機修改前](evidence/before.json) 與 [修改後](evidence/after.json) 使用相同預覽網址，保留正式 canonical，入口與兩個檔案現皆 200。聯合發布時一併帶入整個 mend 目錄，優先從正式入口下載兩檔並在第二個瀏覽器接手，再重跑同組查詢。
