# Frame Studio：手機報價原圖下載

同一份作品報價在 390 × 844 及 320 × 568 的「下載原圖」被作品名稱蓋住，桌面正常。實際先從工作台下載 HTML，再在獨立頁開啟並點原圖下載。原始畫面、HTML 與失敗結果保存在 [reproduced](reproduced/frame-quote-results.json)。

原因是手機 CSS 同時把圖片和包含圖片、檔名、下載鍵的整個容器設為最高 300 px，下一個資料區向上壓住下載鍵。修正只限制圖片高度，整個容器依內容伸展。

[修正後結果](repaired/frame-quote-results.json)在桌面、390 px、320 px 均實際下載原 SVG，報價維持 NT$1,134，無頁面橫向捲動。原輸出 HTML 仍可直接開啟，比對 [原畫面](reproduced/frame-quote-390.jpg)及[修正後畫面](repaired/frame-quote-390.jpg)。

第一次操作腳本使用既有 helper，下載事件等待未與點擊 promise 一起收束；按鈕被擋住時造成未處理的等待錯誤。保留於 [first/run.log](first/run.log)和 first/adapter.mjs。後續只修正腳本的等待方式，先在原產品重現兩項真實失敗，再改產品及重播。

從 Repository 根目錄執行：

```bash
WORK_PRODUCTS_OUTPUT_DIR=.artifacts/frame-quote-replay node scripts/work-products/frame-quote-test.mjs
```

這是主代理重現及修正結果；整合版獨立審查另由新 Reviewer 操作。
