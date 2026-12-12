# Fairshare 入口研究複核

觀察日為 2026-12-12 UTC。下列分開紀錄匿名交付的搜尋樣本、自行重開的官方頁面、直接 HTTP 與實際輸入。每列是該頁可支持的判斷。搜尋名次未作為品質分數。

## 公開狀態

[獨立 HTTP 紀錄](external.json) 在 18:02:56 UTC 開始執行。[正式入口](https://susuky.github.io/productive-ui/apps/fairshare/) 與 [GitHub 子目錄](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare) 回 404。[專案](https://github.com/susuky/productive-ui)、[MIT](https://github.com/susuky/productive-ui/blob/main/LICENSE) 和 [sitemap](https://susuky.github.io/productive-ui/sitemap.xml) 回 200。站點清單未列出此次產品路徑。四版首屏的 canonical 都是預定正式入口。原版已在 SoftwareApplication 的 author 寫出 susuky，舊頁面沒有在可見文字標明作者。

四個本機站台各自直接 GET README.md、evidence.md、model.js、根目錄 LICENSE、sample.json 和 split.csv 都是 200，逐項紀錄見 access 下各版 1440/access.json 的 docs 欄。Files 的 Guide & source 同指尚未發布的 GitHub 子目錄。P06 與原版 README 的相對字型授權在匿名快照內回 404，P06 對應公開檔案回 200。P02、P04 改指的兩份字型授權也回 200。見 [字型授權紀錄](font-links.json)。

## P02

[原始紀錄](../P02/checks/entries.json) 於 17:42:01 UTC 保存直接存取狀態及兩個頁面的短摘。報告列出兩個英語查詢。兩筆當時回 403 的官方頁面，交付檔只有狀態，當日搜尋快照文字與完整回應排序無從在該檔重播。本次獨立重新開啟四頁，另以 [external.py](external.py) 直接存取，均回 200。時間與請求環境有別，保留兩次結果。

| 親自開啟的來源 | 官方頁面可支持的說法 |
| --- | --- |
| [FairShare](https://fairshareapp.app/) | 下載入口、掃描收據、按份數分帳，以及按比例分配稅費。同名且功能相近，作者名有辨識價值。 |
| [The Living Suite](https://lazydevstd.online/apps/cost-splitter/) | 使用步驟第 4 項將稅、費、小費與折扣歸入全員均分的共同金額。這與本案按小計分配折扣的方式不同。 |
| [SplitMyExpenses](https://www.splitmyexpenses.com/split-bill-calculator) | 入口有按品項模式，優惠券問答以負價品項和指定受益人處理折扣。 |
| [SplitWithUs](https://splitwithus.net/restaurant-bill) | 可輸入印刷總額核對，餐廳附加項有計算順序，按消費比例與按人頭均分都可選。 |

## P04

[搜尋樣本](../P04/checks/search.json) 保存三個查詢與各自 12、12、7 個網址。[同名產品](../P04/checks/brand-rendered.json)、[餐費教學](../P04/checks/guide-rendered.json)、[計算器](../P04/checks/hiyori-rendered.json) 另存瀏覽器讀到的頁面內容。原始查詢與後續開頁各有對應網址。App Store 屬後續追蹤，首頁 HTML 的下載鏈也指向相同識別碼。

| 親自開啟的來源 | 官方頁面可支持的說法 |
| --- | --- |
| [FairShare](https://fairshareapp.co.in/) 與 [美國 App Store](https://apps.apple.com/us/app/fairshare-ai-bill-splitter/id6767465050) | 首頁主打收據掃描並連到 id6767465050。App Store 頁面列 Debayan Samajpati。直接 HTTP 查商店回 429，商店頁面的網頁搜尋快照可讀。 |
| [另一個 FairShare](https://tryfairshare.app/) | 題材為家庭分工與家務，支援同名辨識問題。 |
| [BuddyPay](https://www.buddypay.app/guides/split-restaurant-bill) | 開頭講共享餐點、適用折扣的品項，接著列三人共食的例子。 |
| [編織日和](https://tools.knittinghiyori.com/bill-split-calculator/) | 有全桌共享品項、費率與折價券。另在空白新瀏覽器實際輸入 Jo 20、Ash 10、全桌共享品項 10，服務費率 0%、折扣 8、印刷額 32。每人明細為 20、12。[獨立畫面](competitor/output.png) 與 [輸入](competitor/test.json) 可對照 [交付紀錄](../P04/checks/competitor.json)。 |

此處刻意用 10 元獨立品項。若改用自動服務費率，該競品按消費比例分攤，計算條件會改變。

## P06

[前測](../P06/.work/discoverability/captures.json) 在 17:00:04–05 UTC，[複測](../P06/.work/discoverability/postcaptures.json) 在 17:07:09–10 UTC。兩輪各三個查詢。交付的 raw_response 是依序保留的五筆標題與網址，沒有生成式回答。逐一比對六組共 30 筆網址與 rank 欄，每組都未含 [queries.json](../P06/.work/discoverability/queries.json) 的兩個目標網址。這支持該次固定五筆範圍的 0/3 與 0/3。未採計為搜尋排名變化、收錄或推薦。可重播 [other-checks.py](other-checks.py) 對原始紀錄的比對。

| 親自開啟的來源 | 官方頁面可支持的說法 |
| --- | --- |
| [台灣 App Store](https://apps.apple.com/tw/app/fairshare-bill-splitter/id6757470477?platform=ipad) | 另一款同名分帳工具的開發者為 Manoj Ahirwar。直接 HTTP 查商店回 429，商店頁面的網頁搜尋快照可讀。 |
| [SHADER7](https://www.shader7.com/fairshare/) | 起點為每個人已付金額，可均分或按權重調整。 |
| [TuttoKit](https://tuttokit.com/calculators/bill-splitter) | 說明將稅、服務費與折扣按消費比例分，外送或包裝費均分。 |
| [J 寶箱](https://aiwitheveryone.com/tools/split-bill/index.html) | 品項後的第三步提供服務費及按消費比例的折扣欄。 |
| [SplitMyExpenses 折扣更新](https://www.splitmyexpenses.com/articles/receipt-discounts-launched) | 負數品項可指定共同享受折扣的人。 |

P06 的原始搜尋記錄較完整，官方規則多留在報告的歸納，這次已回到正式說明逐條對照。報告稱折扣輸入處解釋填正數，實際開啟對話框時可見按含費用小計分配及輸入 0 移除。正數指示出現在 README。見 [實際對話框](roundtrip/P06/320/08-discount.png)。

