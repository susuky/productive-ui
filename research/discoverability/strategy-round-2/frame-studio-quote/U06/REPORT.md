# 留白 Frame Studio｜從裱框估價到單案交接

在此目錄執行 `python3 -m http.server 36104 --bind 127.0.0.1 --directory site`，開啟 [工作台](http://127.0.0.1:36104/productive-ui/studies/frame-studio/) → [30 × 40 cm 試算](http://127.0.0.1:36104/productive-ui/studies/frame-studio/quote/) → Try Pine Ridge。讀者可 [直接看標準玻璃報價](site/productive-ui/studies/frame-studio/quote/pine-ridge.html) 或 [取得可編輯案件](site/productive-ui/studies/frame-studio/quote/pine-ridge.json)。英文預設，繁中入口共用原工作區。

## 為何先做交接

2026-12-12 19:27:49 UTC，OpenAI Search service system2，品牌、英語分類、中英任務各 12 筆，官方頁面出現 0/4。地區裝置未揭示。[原查詢與順序](evidence/sources.md)及[完整擷取](evidence/search.json)。英語任務首筆 [CustomPictureFrames](https://www.custompictureframes.com/blog/how-to-compare-framing-quotes) 建議按材料規格分項比較。實測英語分類第六筆 [Austin Gallery](https://www.austingallery.org/blog/custom-framing-cost-calculator)，近似同尺寸 11.811 × 15.748 吋換博物館玻璃，區間由 $70–160 變為 $185–275。繁中第二筆 [image-Q](https://image-q.com.tw/framing-quote/) 同尺寸無框畫一件 NT$905，附列印及訂購入口。各站產品與計價基礎不同。[編輯前選擇紀錄](evidence/decision.md)。

留白原有四價並列與附圖報價，但原始 HTML 只見工作台操作，交接下載夾帶另五案和店名。以小型裱框店為優先假設，公開明細與可改的單件，保留整店備份。固定價涵蓋框、玻璃與工資，卡紙、印刷、運費另估。

## 實測

- Chromium 1280 × 800 及 360 × 640。木框 1.4 m × 420，加玻璃 0.12 m² × 800、工資 450 ＝ NT$1,134。換低反光 NT$1,230，鋁框一般及低反光分別 NT$1,050、1,146。Download quote 的 [客戶檔](evidence/client.html) 實際開啟並檢查列印樣式、分項、交期、原圖下載。
- Job JSON [單案](evidence/job.json) 只有一件，無店舖設定。另一瀏覽器以 Import a job → Import job file → Import and merge 開啟，切換 50 × 40 cm 鋁框一般玻璃，重開並 [再報價](evidence/revised.html) 為 648 + 160 + 450 ＝ NT$1,258。保留接手店名及另六件。原有草稿衝突時另開副本。
- 從空白案件上傳 city.svg，42 × 59.4 cm 木框低反光，851.76 + 399.168 + 450 取整 NT$1,701。備註草稿匯入繁中工作台後存檔、重開。停用 JS 仍能讀算例及下載，離線可重開工作台。見 [結果](evidence/verified.json) 及 after.cjs，於上述伺服器運作時執行 `node after.cjs`，需 Playwright 與 Chromium。

## 發布

[公開版](https://susuky.github.io/productive-ui/studies/frame-studio/) 200，舊標題，origin robots 與子目錄 sitemap 404。本機同範圍稽核由 1 到 5 個 200，四頁 canonical 指向預定正式網址。初建範例 HTML 前為 404，手機原圖連結曾被標題擋住，修正容器高度後重跑通過。由上層將 site/productive-ui/studies/frame-studio/ 合併至 docs/studies/frame-studio/ 發布，核對正式五個網址、sitemap 及原四查詢。尚未發布，索引、Google 名次、AI 推薦及引用均未量測。
