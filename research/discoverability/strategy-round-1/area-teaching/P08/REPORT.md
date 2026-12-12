# Area Studio 教材入口評估｜2026-12-12

**建議上線時把老師直接帶到 [Lessons](https://susuky.github.io/productive-ui/apps/area-studio/#lessons)。** 先依學生是否會算長方形面積選課，再把單題操作網址和空白學習單發給全班。平行四邊形引入垂直高，三角形解釋高減半，梯形推導兩底平均。每題建議用 2 分鐘預測、8 分鐘拼圖、5 分鐘說明。驗收時請學生指出每片去了哪裡、為何沒有重疊或空隙。

## 為何改入口

兩條英文非品牌查詢都帶出 [Interactive Lessons](https://class.interactivelessons.nl/play/cut-and-rearrange)，搜尋連線回傳順序為第 8、9 筆。原頁列出能力目標與適用年段。[教育雲葉昱彤教案](https://market.cloud.edu.tw/resources/web/1809032) 是繁中查詢第 2 筆，列 S-5-2 和長方形面積先備知識。[美國六年級幾何 6.G.A.1](https://www.thecorestandards.org/Math/Content/6/G/) 也包含拼成矩形的做法。因此依年級、先備與推理目標引導選題。15 分鐘是教案建議。

英文教材查詢第 3 筆 [Tobin Science](https://www.tobinscience.com/m6-geometry.html) 實按 Cut and slide 後出現 Put it back。第 2 筆 [Mathness](https://mathness.app/grade-6/areas-of-composite-figures/) 的[三頁 PDF](https://mathness.app/pdf/grade-6-areas-of-composite-figures.pdf) 第 2 頁含答案。Area Studio 原本就能自選切線、列印三種題型。優先讓老師把學生送進指定操作，並把答案分檔，發題時可只傳空白卷。沒有另開三個重複的搜尋頁。

## 同一路徑前後實測

| 教師任務 | 原版 | 本機交付版 |
|---|---|---|
| 選課 | 首頁有圖形選單，沒有教學順序 | 首頁原始 HTML 就有年段、每題提問、三步教學和可展開解法 |
| 進指定題 | 靠選單切換 | Lessons → Try it，3 個形狀網址都開對題，保留各自筆記 |
| 分發題解 | 啟用腳本時頁面無直接 PDF 連結，停用時有 2 個 | 兩種模式都有 6 個，保留原始平行四邊形檔，另由原生列印輸出 4 份 |
| 學生操作 | 三題均能列印 | 桌機滑鼠及手機觸控共 6 次拼合，7 × 5、8 × 3、6 × 4 得 35、24、24。每次輸入少 1 都收到 Too small，答對收到 Correct |
| 版面 | 1440、390、320 px 格線底部在 833、464、412 px | 全部位置相同。11 種寬度無橫向溢出 |

在 site/ 啟動靜態 HTTP 預覽，依 CONTEXT 的子路徑操作。Chrome 152 的 1440 × 900、390 × 844、停用腳本 320 × 568 各下載 6 份。用 pdfinfo 和 pdftotext 讀取，共 18 份單頁 A4，問題留空，解答含各題等式。攔截列印對話框後核對列印內容，並以 Chromium 產生 A4。離線重開兩種互動視窗、重取六份 PDF、範例復原、鍵盤移動、匯出後跨環境匯入與重設還原都成功。

## 發布與觀測

[公開頁](https://susuky.github.io/productive-ui/apps/area-studio/) 和原題解回傳 404。[站圖](https://susuky.github.io/productive-ui/sitemap.xml) 的 35 個網址未列此入口。聯合發布時帶入整個應用程式目錄、目錄導覽和無參數 canonical，再驗公開頁與檔案。預覽稽核的跨來源 canonical 與同標題來自三個選題參數共用正式入口。

原始檢索保留於 observations/search.json，兩條英文與一條繁中查詢各回傳 24、30、24 筆，均未出現目標網址。Google 英文美國桌機回傳流量驗證。未觀測公開排名改善、索引或 AI 引用。發布後依原查詢複測。原始 HTTP、畫面文字、下載內容與操作順序在 observations/。

重跑時在本目錄分別執行以下兩行，第一行常駐於預覽終端。

```sh
python3 -m http.server 44808 --bind 127.0.0.1 -d site
NODE_PATH=/home/nvidia/ping/productive-ui/node_modules node observations/replay.cjs
```
