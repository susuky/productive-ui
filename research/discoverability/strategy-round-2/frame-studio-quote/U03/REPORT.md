# 留白 Frame Studio｜讓訪客用自己的作品試價，再帶走可改的案件

**主入口保留工作台，直接提供可改尺寸的試算副本。** 原首頁標題是「未取件作品」，375 px 手機首屏看不到試價，備份還會帶走全部六件示範及工作室設定。現在英文入口可直接試算 30 × 40 cm 版畫，繁中入口共用原資料。價格頁提供三種可開啟的尺寸、十二個含稅金額、客戶報價和可匯入原檔。

## 搜尋與取捨

2026-12-12 以「custom picture framing price calculator cm instant quote」「picture framer software printable quote export job」和「裱框 線上 試算 價格」查詢，直接檢視公開頁面。

- [Modern Memory](https://www.modernmemorydesign.com/pages/custom-framing-price-calculator) 先讓人輸入作品尺寸、框料和玻璃，並列出計費範圍。留白用公分與新臺幣，先給可核對的價格，再讓訪客改尺寸。
- [Mitre](https://pstan.fr/apps/mitre/) 分開提供客戶報價和工坊裁切單。留白的工坊交接採既有 JSON 格式，接手者能改價、保留原圖、延續進度。
- [image-Q](https://image-q.com.tw/framing-quote/) 把公分與含稅價格放在聯絡資料之前。留白的試算副本預填示範客戶，展開客戶列即可換成正式資料。

選擇先改善從搜尋進入到交接的路徑。固定費率只計單件框材、玻璃、工資，另列印刷、卡紙等需另估項目。沿用原計價、IndexedDB、六件示範、原圖、整批匯入匯出和授權，新增單件匯出不帶其他客人、草稿或店名設定。

## 實測

在此目錄執行 node replay.cjs 可用臨時 localhost 和無頭 Chromium 重播。evidence/ 內保留前後畫面、下載物與各輪紀錄。

- 30 × 40 木框一般玻璃為 588 + 96 + 450 = NT$1,134。站內 examples/print.json 另機匯入改為 30 × 50，得 NT$1,242。
- 自選 45.5 × 60 cm 鋁框低反光、換圖、客人和備註後得到 NT$1,646。開啟獨立 HTML，實際下載原圖、產出 PDF。全新手機環境匯入 editable.json，保留接收方店名，改高 70 cm 後另出 NT$1,791 報價，進入製作並離線重開成功。
- 初次 390 px 報價檔的標題覆蓋下載原圖連結，首輪逾時留在 replay-01.log。只限制圖片高度後，後三輪通過。末輪 replay-04.log 涵蓋繁中、320 px、草稿及整批備份。
- 公開原入口 HTTP 200，新增 /quote/ HTTP 404，交付為本機版本，待統一發布。可觀察成效是試算、取得報價與跨環境續作，尚無發布後流量數據。
