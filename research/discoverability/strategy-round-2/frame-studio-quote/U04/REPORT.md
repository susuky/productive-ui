# 留白 Frame Studio｜從估價到交接

**把入口改為可以直接計算的報價範例，讓訪客先看懂計費方式，再決定是否建立案件。** 同一筆工作可交給客戶列印，或把附原圖的單件 JSON 交給同事修改。首次使用預設英文，繁中可切換。既有案件、六筆範例、四張原圖、授權和三版歷史資料皆保留。

## 搜尋與選擇

2026-12-12 19:17:37 UTC 在 ChatGPT 搜尋連接器分開查詢四組詞，各保留前八筆標題和網址。英文類別、英文接單工作、繁中試算、品牌查詢均未出現目標網址。完整查詢和順序見 [搜尋紀錄](evidence/search.json)。地區與裝置個人化設定未公開，Google 名次及 AI 自發推薦、引用未觀測。

| 實際搜尋入口 | 一手頁面可核對的做法 | 留白採用的決策 |
| --- | --- | --- |
| 英文類別第 1、3 筆 | [Frame Vue](https://seasandart.com/frame-vue/) 由作品預覽導向詢價。[Modern Memory](https://www.modernmemorydesign.com/pages/custom-framing-price-calculator) 由作品、尺寸和玻璃即時計價，說明涵蓋費用。 | 首頁直接改寬高與材料，沿用原生計價函式。列出周長、面積、工資、四捨五入及未含項目。 |
| 繁中類別第 8 筆 | [Renavia](https://renaviaart.com/zh-hant/framing) 指明量作品本身，列出計價依據及範例。 | 保留公分與新台幣。30 × 40 木框以 NT$588 加玻璃 96、工資 450，合計 1,134。換低反光多 96。頁面可下載實際範例與原圖。 |
| 英文接單工作第 1 筆 | [Mitre](https://pstan.fr/apps/mitre/) 把給客戶的 PDF、工作台裁切單和離線接單分開說明。 | 原本的 JSON 會匯出所有客戶、草稿和設定。增設單件匯出，接手者能編輯、重估，且保有自己的工作室設定。 |

以上同類工具的證據來自原廠頁面，實機驗收對象為留白。完整逐案來源見 [來源索引](evidence/sources.json)。

## 首次交付與實測

| 項目 | 原有狀態 | 本機第一次交付 |
| --- | --- | --- |
| 初始 HTML | 163 字元，關閉 JS 留下未啟用的案件入口 | 1,605 字元，含用途、實際金額、操作及兩份可下載樣本。JS 開啟後能直接試算。 |
| 頁面識別 | 標題為「留白 · 裱框工作台」 | 標題、分享資訊與應用程式資料指明裱框試算、來源及語言。保留正式 canonical，範例報價設為 noindex,follow。 |
| 實際報價 | 既有案件可報價 | 桌機 42 × 59.4 cm、鋁框、低反光。730.08 + 399.168 + 450 取整為 NT$1,579。重新載入草稿、儲存、開啟 [HTML](evidence/customer.html)、下載原圖並以 Chromium 輸出 [PDF](evidence/customer.pdf)。 |
| 編輯交接 | 整批備份和匯入 | [單件檔](evidence/single-job.json) 僅帶一件與原圖。新手機瀏覽器匯入，改木框及一般玻璃，儲存重開為 NT$1,501，附[接手後資料](evidence/recipient.json)。整批備份另在新環境還原 7 件及 1 份草稿。 |
| 版面與離線 | 手機原報價容器將原圖下載連結擋住 | 修正圖片區高度，重新下載成功。1366、390、320 寬度檢查通過。繁中介面匯入範例並下載中文報價，離線重開案件與範例成功。 |

[桌機](evidence/desktop.png) · [手機](evidence/mobile.png) · [繁中](evidence/mobile-zh.png) · [首次重播遇到的遮擋](evidence/mobile-overlap.json) · [修正後全程重播](evidence/replay.json) · [前測](evidence/before.md) · [後測](evidence/after.md)

## 發布狀態

[公開入口](https://susuky.github.io/productive-ui/studies/frame-studio/) 仍回傳原版 200，[專案 sitemap](https://susuky.github.io/productive-ui/sitemap.xml) 已列該網址，原分享圖片 200，網域 robots.txt 404。兩個新增範例網址在公開站均為 404，本機均為 200。正式網址與本機來源不同，範例為下載文件，保留後測列出的檢閱訊號。見 [公開回應](evidence/public.json) 與 [瀏覽器觀察](evidence/live-render.json)。聯合發布時應一併帶入 examples/，先驗兩份附件及新版標題，再用相同四組查詢觀察搜尋變化。

在此工作區執行下列命令可重播，重跑會更新 evidence/ 中的測試產物。

```sh
NODE_PATH=/home/nvidia/ping/productive-ui/node_modules python3 preview.py 'node replay.cjs URL'
```
