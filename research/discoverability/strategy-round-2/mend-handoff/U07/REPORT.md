# MEND 修理咖啡館志工排班與交班

**優先曝光「六場都有人，為什麼還有兩人撞期？」。** 主辦方可從 [英文指南](site/productive-ui/apps/mend/volunteer-rota/index.html) 直接進入衝突清單，照著完成兩筆指派、交接一份草稿，再取用志工版班表。用 site/ 作 HTTP 根目錄，入口為 `/productive-ui/apps/mend/`。保留原始 sample.json、四位志工、六場、固定場地與日期。換活動可另用 CSV。

## 選擇依據

2026-12-12 查詢 repair café、volunteer rota、double booking、handover 與 MEND。這組公開搜尋回傳 10 個連結，含排班服務與辦活動手冊，未列 MEND。查詢與樣本見 [search.json](evidence/search.json)。這是當次取樣。原版手機只有匯出圖示、日期是主標，列表靠腳本繪製，原始頁連不到範例或操作指南。

| 一手觀察 | 對應決策 |
|---|---|
| [Salisbury Repair Café](https://sites.google.com/salisburyrepaircafe.org/src-manual/03-operations/Pre-Cafe-Admin) 先用志工可用時段決定預約量。[Kingston](https://www.ttkingston.org/ttk-repair-cafe-project/rck-tasks/) 會追補專長缺口、用群組分享時間表。 | 聚焦報名完成後的排班決策。提供可轉傳的結果頁與下一位主辦人的可編輯檔。|
| [VolunteerSignup](https://www.volunteersignup.org/) 首頁直接展示名額與額滿範例。[Proximatic](https://www.proximatic.app/solutions/volunteer-rota-software) 按整段時間及工作條件補位，[預覽](https://www.proximatic.app/try-event) 有活動範例。 | 直接展示 45 分鐘相交的時段，附原始檔、交班檔和完成品。MEND 依時間列候選，技能由主辦人判斷。 |
| [Timecounts](https://help.timecounts.app/en/articles/15628755-managing-scheduling-conflicts) 可阻止自助報名衝突，管理員手動指派有警示。[Volgistics](https://sample.volgistics.com/help/schedule/prevent-overlapping-schedules/) 說明新規則不追溯舊安排。 | 既有雙重指派才是此案例的起點。保留改時間、改人、暫留缺額，並讓結束畫面同時報覆蓋率和撞期。 |
| [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) 說明頁面互連和具體連結文字的用途。 | 單一可索引英文教學，和排程、README、範例互連。工具頁標題、應用程式資訊和分享圖均對應實物。匯出的 HTML 會帶回 MEND。 |

## 實作與重播

- 手機 A（390×844，英式）從工具開指南，再進 `?overlaps=1`。四列共兩組衝突，Priya 留在電器，Marta 顧衣物，Elliot 留在木工，Priya 顧燈具。兩次儲存後 **6/6 有人、0 撞期**，原時間全保留。
- 椅子場存下 13:15 交班備註，最後一場留草稿，篩選 Elliot 後下載 JSON。獨立手機 B（360×780，美式）從 Files 開檔，預覽確認檔名、六場、一筆草稿和覆蓋率。重載後保有篩選和兩則展開的備註，Resume 接續完成。存檔後撤銷三次，依序回到 B 編輯前、A 儲存備註前、Elliot 仍撞期。A 保持零撞期。兩端使用 Playwright Chromium 獨立環境，檔案透過實際下載和選檔交接。
- 分支亦實測改時至 10:45–12:15、選 Tom 補班，以及漏排時顯示 5/6、引導 Assign。窄幅列印測試發現備註被擠到零寬，修正後六場六則均顯示。320 至 1440 像素七種寬度均無整頁橫向溢位。關閉腳本仍可循入口讀完指南與班表。十條本機路徑回應 200。
- [交班 JSON](site/productive-ui/apps/mend/volunteer-rota/handover.json)、[完成 HTML](site/productive-ui/apps/mend/volunteer-rota/rota.html)、[CSV](site/productive-ui/apps/mend/volunteer-rota/rota.csv) 都是實際匯出物。[測試紀錄](evidence/replay.json) 與 [手機接手畫面](evidence/phone-b-resume.png) 可查。重播指令為 `NODE_PATH=/home/nvidia/ping/productive-ui/node_modules node replay.cjs`，會重新產生範例與截圖。

## 發布邊界

[線上證據](evidence/live.txt) 顯示既有 MEND 回應 200、選單只列 HTML、CSV、列印，sample.json 和新指南當時為 404。工作區匯入匯出原已存在於本次快照。此次改動和重播留在指定目錄，等整合發布。發布後優先觀察指南與工具的非品牌查詢曝光、到站查詢詞，以及新路徑公開抓取結果。
