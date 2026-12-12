# 留白 Frame Studio 匿名評審

**U06 第一，U04 第二，U03 第三。** 三版均能保留六件原案和原圖，將一件新作開成 NT$906 的報價，在新瀏覽器匯入七件並續改。拉開差距的是可追溯的選擇依據、訪客試價需要走幾步，以及在已有案件的工作室打開樣本會發生什麼事。

[第一次判決](first-judgments.json) 於 2026-12-12 20:17:21 UTC 存檔。依 [評審定義](../checks.json) 將六項各評為 0 至 4 分。先判定可用性，再整體排序。未把尚未觀測的搜尋排名、流量或模型推薦變化計入。

| 順序 | 方案 | 診斷 | 一手支持 | 具體機會 | 實作前後 | 首次完成 | 可重做 | 功能門檻 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | U06 | 4 | 4 | 4 | 3 | 3 | 4 | 通過 |
| 2 | U04 | 4 | 3 | 4 | 3 | 4 | 3 | 通過 |
| 3 | U03 | 3 | 3 | 4 | 3 | 4 | 2 | 通過 |

## 首次使用與資料交接

原站[桌面](initial-original.png)主標為未取件作品。手機[初始畫面](base/original/320/01-entry.png)提供案件清單與新接入口，開案才看得到尺寸和四價。原站已有附原圖的 HTML 報價，移轉需整批匯出，包含其他案件和工作室設定。原站 [320 像素報價](base/original/320/09-quote.png) 的作品名壓到原圖下載連結，390 像素也如此。[點擊記錄](original-repeat/original/390/result.json)顯示標題攔截連結中央；鍵盤 Enter 可下載。三版在原位置都能直接觸控取回圖檔。

- **U06** 的[首頁](blind/U06/320/01-entry.png)先到[計價說明](examples/U06/320/example-page.png)，再點 [Try Pine Ridge](audit-results/U06-english-try.txt)。訪客可核對四價、排除項目、附圖報價、單件 JSON、匯入入口及專案來源。320 像素的連結箭頭折到下一行。P-3040 樣本與既有六案分開。接手方已有同案草稿時，[再匯入](conflicts/U06/06-conflict-confirm.txt)留下本機寬 35 的草稿並開啟傳來的寬 20 副本，兩筆都顯示 F-0107，辨別時得看其他欄位。[實際資料](conflicts/U06/08-after.json)
- **U04** 的[首頁](blind/U04/320/01-entry.png)直接改作品尺寸、框材、玻璃，不必先編輯示範客戶。[快速試算](trial/U04/320/02-quick.png)的四欄與[新案件](trial/U04/320/03-new.txt)完全一致。額外測試先把 F-0101 的客人改成「接手工作室舊客」、寬改為 39 並儲存，再匯入公開範例。[提示](conflicts/U04/02-sample-confirm.txt)說明會更新一件，未列案名。確認後客人回到「林以安」，寬回到 30。可比對[合併前](conflicts/U04/01-before.json)與[合併後](conflicts/U04/03-sample-restored.json)。另一次同案交接若有未存草稿，先顯示的是本機 35 cm 版本，匯入的 20 cm 留在儲存紀錄。[兩版資料](conflicts/U04/08-after.json)
- **U03** 的[手機首頁](blind/U03/320/01-entry.png)就說明用途、交接方式，並能打開可修改的 30 × 40 副本。三種尺寸的[價目表](examples/U03/320/example-page.txt)連至實際案件，[十二個價格](supplementary/U03.json)均與重算相同。匯入範例後再匯入另一環境建立的單件，兩件都標 F-0107；有草稿再匯入同案時可藉 F-0107-copy 辨認新副本。[合併記錄](conflicts/U03/result.json)

U04 的樣本覆寫需使用者確認，且發生在附加測試。三版從原始六案新增、備份、換裝置還原的指定流程均完整，因此在實作品質反映識別與衝突問題，三版功能門檻均通過。

## 同一件作品的重算與下載

各站分別從自己的 HTTP 根目錄進入，原站先測，再按 U03、U04、U06 操作。每個尺寸使用新的 Chromium 環境，手機採觸控與行動版視窗。三版英文入口皆有繁中切換。以繁中完整建立案件，再以英文入口匯入單件和公開樣本。每次移轉另開乾淨環境。

測試案件為「海風試件」，客人「測試客陳心」，聯絡方式 LINE test-307，交期 2027-01-18，附原始 abstract.svg。原站可選框材和玻璃；卡紙無獨立計價欄，以「米白卡紙四周 3 cm，請保留原稿。」記入客戶備註並逐份核對。原始[計價程式](../original/productive-ui/studies/frame-studio/app.js)按框長、玻璃面積和工資加總，最後四捨五入到元。

| 尺寸 cm | 木框一般 | 木框低反光 | 鋁框一般 | 鋁框低反光 |
| --- | ---: | ---: | ---: | ---: |
| 20 × 30 | 918 | 966 | 858 | **906** |
| 25 × 30 | 972 | 1,032 | 906 | **966** |
| 30 × 40 | 1,134 | 1,230 | 1,050 | 1,146 |
| 42 × 59.4 | 1,501 | 1,701 | 1,380 | 1,579 |
| 50 × 70 | 1,738 | 2,018 | 1,594 | 1,874 |

新案 1 m 鋁框 × 360，加 0.06 m² 低反光玻璃 × 1,600，加裝裱工資 450，含稅 NT$906。重新開啟後對照姓名、聯絡、日期、尺寸、框材、玻璃、備註及金額。每份單案僅一筆，整批含七件。整批匯入後再次匯出，七筆資料與圖檔逐一相同；修改寬為 25，儲存重開為 NT$966。另由公開 JSON 將 30 × 40 木框一般玻璃改高至 50，三版均由 NT$1,134 改為 NT$1,242。

| 方案 | 1440 × 900 | 390 × 844 | 320 × 568 | 320 的報價與印出結果 | 單件與整批 |
| --- | --- | --- | --- | --- | --- |
| 原站 | [桌機](original-repeat/original/1440/result.json) | [手機](original-repeat/original/390/result.json) | [小手機](original-repeat/original/320/result.json) | [原報價](original-repeat/original/320/08-quote.html) | [整批](original-repeat/original/320/11-export.json) |
| U03 | [桌機](trial/U03/1440/result.json) | [手機](trial/U03/390/result.json) | [小手機](trial/U03/320/result.json) | [HTML](trial/U03/320/08-quote.html) · [PDF](audit-results/U03.pdf) | [單件](trial/U03/320/07-single.json) · [整批](trial/U03/320/11-export.json) · [再匯出](trial/U03/320/15-reexport.json) |
| U04 | [桌機](trial/U04/1440/result.json) | [手機](trial/U04/390/result.json) | [小手機](trial/U04/320/result.json) | [HTML](trial/U04/320/08-quote.html) · [PDF](audit-results/U04.pdf) | [單件](trial/U04/320/07-single.json) · [整批](trial/U04/320/11-export.json) · [再匯出](trial/U04/320/15-reexport.json) |
| U06 | [桌機](trial/U06/1440/result.json) | [手機](trial/U06/390/result.json) | [小手機](trial/U06/320/result.json) | [HTML](trial/U06/320/08-quote.html) · [PDF](audit-results/U06.pdf) | [單件](trial/U06/320/07-single.json) · [整批](trial/U06/320/11-export.json) · [再匯出](trial/U06/320/15-reexport.json) |

獨立 PDF 由下載的 HTML 用 Chromium 列印，再用 pdftotext 讀回。另查[U03 作者文件](audit-results/U03.json)的 45.5 × 60 鋁框低反光為 759.6 + 436.8 + 450，取整 1,646，改高 70 後 1,791。[U04 作者文件](audit-results/U04.json)的 42 × 59.4 鋁框低反光為 730.08 + 399.168 + 450，取整 1,579，改木框一般為 1,501。[U06 作者文件](audit-results/U06.json)的 50 × 40 鋁框一般為 648 + 160 + 450，合計 1,258；42 × 59.4 木框低反光為 851.76 + 399.168 + 450，取整 1,701。作者所列 HTML、PDF 或接手檔資料與各自的重算值一致。

## 一手證據與公開狀態

| 方案 | 搜尋記錄 | 後續抽查 | 判斷 |
| --- | --- | --- | --- |
| U06 | 2026-12-12 19:27:49 UTC，[四組原始回答](../U06/evidence/captures.json)與[搜尋記錄](../U06/evidence/search.json)的 raw_response 相同，各首 12 筆均保留。 | 任務第 1 筆 [CustomPictureFrames](sources/custom.json)建議逐項比規格。類別第 6 筆 [Austin Gallery](supplementary/austin.json)以 11.811 × 15.748 吋切換玻璃，線上價格區間由 US$70–160 變成 US$185–275。[image-Q](supplementary/imageq.json)繁中第 2 筆，30 × 40 cm 無框畫一件 NT$905，含列印入口。 | 兩項交互操作由本次重做，與[原 Austin 紀錄](../U06/evidence/try-austin.json)及[原 image-Q 紀錄](../U06/evidence/try-imageq.json)相符。保留規格和幣別差別，歸納到分項試價及文件交接。 |
| U04 | 2026-12-12 19:17:37 UTC，[四組標題及網址](../U04/evidence/search.json)，每組八筆。 | 類別第 1、3 筆 [Frame Vue](sources/framevue.json)、[Modern Memory](sources/modern.json)可先看作品與材料。繁中第 8 筆 [Renavia](sources/renavia.json)要求量作品本身，附費率與算例。任務首筆 [Mitre](sources/mitre.json)區分給客戶的報價和工作台裁切單。 | 提供的次序可核。來源支持尺寸先行與依接收者拆分文件；採 JSON 是留白既有產品格式的延伸。 |
| U03 | [報告](../U03/REPORT.md)記載日期、三個查詢與三個公開來源。 | [Modern Memory](sources/modern.json)可先填尺寸和玻璃，[Mitre](sources/mitre.json)分開客戶及工坊文件，[image-Q](sources/imageq.json)在聯絡資料前列尺寸與含稅估價。 | 三頁可支持入口及單件交接的想法。原始搜尋序列未留存，當時的出現頻率與順序無法從交付重算。 |

[逐筆核對表](url-order.json)列出 U04 的 32 筆與 U06 的 48 筆完整網址在原回答的位置。八個查詢的順序吻合，這些已記錄的結果沒有出現目標網址。U04 和 U06 的查詢不同，兩個筆數僅說明各自的擷取範圍。原回答、後續頁面文字與獨立操作分別保存。

2026-12-12 20:07 UTC，[公開首頁](sources/public.json)為 200、標題仍為「留白 · 裱框工作台」，[原始碼](sources/repository.json)為 200。20:11 UTC，[專案 sitemap](sources/sitemap.json)列該頁，[網域 robots](sources/robots.json)及[產品子路徑 sitemap](sources/live-sitemap.xml.json)為 404。[共用報價頁](sources/live-quote-.json)、[U03 範例](sources/live-examples-print.html.json)、[U04 範例](sources/live-examples-mountain-quote.html.json)、[U06 範例](sources/live-quote-pine-ridge.html.json)當時均為 404。依本機停用 JavaScript 後的 [U03](supplementary/U03.json)、[U04](supplementary/U04.json)、[U06](supplementary/U06.json) 觀察，三版的計價或樣本頁可讀，HTML 和 JSON 樣本連結都回 200。U04 的[前測](../U04/evidence/before.md) 163 字與[後測](../U04/evidence/after.md) 1,605 字是伺服器 HTML 稽核欄位；本次行動版 innerText 為 40 與 1,304 字，僅計可見內容。U06 的[稽核](../U06/evidence/after-audit.md)列五個本機網址，其中含 JSON。

三份交付均附 MIT 授權及 2026 susuky 標示，見 [U03](../U03/LICENSE)、[U04](../U04/LICENSE)、[U06](../U06/LICENSE)。頁面結構化資料指向同一個[授權網址](sources/license.json)，20:15 UTC 回 200。三份報告的相對連結均可解析；U03 證據以目錄和檔名引導，另兩份有逐檔連結。

## 重播

在本案例資料夾執行以下命令。使用該機既有的 Python Playwright、Chromium headless shell 1255 和 pdftotext，停用 GPU。臨時 HTTP 服務綁定本機，由程式選擇連接埠。每次輸出到 review/ 下新建的 replay 目錄。

```sh
bash review/replay.sh
```

[重播入口](replay.sh)依序啟動[原站流程](flow.py)、[三版流程](adapt.py)、[樣本及單件](sampletest.py)、[衝突操作](collision.py)、[公開頁](public.py)、[來源頁](sources.py)、[停用 JS 與實際操作](supplement.py)、[計價及文件](audit.py)和[完整網址核對](order.py)。[獨立重跑紀錄](replayed.log)保留整輪輸出。主流程每次都有截圖、無障礙樹、原始下載與 result.json；檔名以執行步驟排序，實際下載建議檔名另記在 files。原站與各版本初始化時間、瀏覽器生成的案識別及當日相對交件日依執行時間而變。

[首次錯誤與適配記錄](adaptation.txt)分開保留原站手機遮擋、英文按鈕選擇、U04 範例第一個下載連結指向 JSON、桌面第一個狀態是離線提示、停用 JavaScript 時的觸控設定，以及網址前綴的誤判。[原站首輪](base.log)、[匿名首輪](blind.log)、[樣本首輪](examples.log)、[停用 JS 首輪](second-check.log)均可查閱。重播時使用明確的原圖連結及價格區狀態。原始證據、三個交付與首次判決均保留。

