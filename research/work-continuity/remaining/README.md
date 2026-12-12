# 其餘九個 Work 產品：保存、移轉與匯出

主代理以真實瀏覽器操作九個既有產品，在 1440 × 900、390 × 844、320 × 568 完成 **27 條主要流程**。手機開啟觸控環境。每次建立新的瀏覽器工作階段，從使用者入口輸入、下載檔案，再把同一檔案匯入乾淨環境。[完整結果](summary.json)

## 實際產出

| 產品 | 走完的工作 | 原始結果 |
|---|---|---|
| 回甘 Coffee Notes | 新增 20 g 咖啡、300 g 水與品飲筆記；粉水比 1:15；保留原有六杯，七杯筆記完整轉移 | [手機](coffee-notes-390-journey.json) |
| 留白 Frame Studio | 新增 20 × 30 cm 裱框案件；保留六件原始案件，七件資料逐欄移轉 | [手機](frame-studio-390-journey.json) |
| Cue Desk | 建立場次與上台前工作，完成、撤回、重新完成；交班單、負責人及工作紀錄轉移 | [手機](cue-desk-390-journey.json) |
| 履修所 Shoe Bench | 報價 850、已收 200、收尾款 650；撤回與重做收款；完修、通知、取件、重開後撤回取件；完整維修單移轉 | [手機](shoe-bench-390-journey.json) |
| Morrow Press | 修改案件為 240 份，報價 84 美元；重開及轉移後保留全部案件與稿件 | [手機](morrow-press-390-journey.json) |
| 慢日 MANRI | 家庭方案、四人與完整聯絡需求；保存、複製詢問文字、JSON 移轉、重開 | [手機](manri-390-journey.json) |
| 頁邊 | 預留兩本各 360 元的書，共 720 元；書目、預留、聯絡資訊、狀態及草稿完整轉移 | [手機](page-edge-390-journey.json) |
| 借物所 | 雷射水平儀借給 Ada，地點 Room 3；八件原始工具、預約及草稿移轉 | [手機](borrowed-390-journey.json) |
| MEND | 移動場次解決一組重疊；草稿、篩選及復原歷史移轉；在另一裝置完成草稿，再復原筆記與排程；CSV 及獨立 HTML 交班 | [三種尺寸](mend-transfer/results.json)、[CSV 獨立核算](mend-transfer/csv-reconciliation.json) |

每份 `source.json` 是瀏覽器實際下載的檔案；`transferred.json` 是另一個瀏覽器重新下載的結果。測試比較完整業務資料。頁邊的每次匯出時間與借物所的移轉版本計數各自保留，紀錄、草稿與使用者設定逐項比對。

## 由操作產生的改善

MEND 新增 **Files → Workspace (.json) / Open workspace…**。檔案包含六場排程、完整復原歷史、未完成的場次與交班草稿、志工篩選及已展開的筆記。原本的 HTML、CSV 與列印流程保留在同一選單。[修改前程式](mend-before/) · [目前產品](../../../docs/apps/mend/)

跨裝置案例將第一場移至 11:30–12:45，保留另一場未完成的繁中交班筆記。新瀏覽器接續寫完筆記後，復原兩次，六場原始資料及先前復原歷史皆與原下載相同。

[Frame Studio 報價檔的追加實測](../frame-quote/README.md)發現手機作品名稱遮住原圖下載鍵；修正圖片容器高度後，桌面、390 px、320 px 均能從實際匯出 HTML 取得原 SVG。原始失敗及修正結果另行保留。

## 重播

從 Repository 根目錄執行：

```bash
node research/work-continuity/remaining/journeys-four.mjs
node research/work-continuity/remaining/journeys-other.mjs
node scripts/work-products/mend-test.mjs
```

前兩支程式把輸出寫到 `.artifacts/joint-iteration/remaining-work/`；MEND 回歸檢查使用 `WORK_PRODUCTS_OUTPUT_DIR` 或 `.artifacts/work-products/mend/`。所有預覽伺服器及瀏覽器隨檢查結束關閉。

## 首次適配紀錄

原始觀察及腳本保留在此資料夾：桌機與手機有不同的返回入口；桌機已展開的筆記可直接編輯；完成工作會離開「未完成」篩選；資料庫寫入完成後才重開頁面。重播程式依實際介面等待完成狀態，並保留第一次的選取與等待紀錄。MEND 新功能的獨立產品審查另列於共同研究，這份資料記錄主代理的探索式操作。
