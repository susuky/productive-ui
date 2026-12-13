# 圖稿匯出器獨立審查

## 要求
使用者可以由既有圖稿 JSON 匯出 HTML、原始 SVG、PNG 與交付清單，搭配自己的正常品牌 CSS。桌面保留原圖與完整文字流程，320 px 手機保留可讀的順序、參與者及換行。輸出應可由本機開啟，原始 SVG 保持原樣。

## 待審修改
- skills/productive-ui/scripts/export-diagram.mjs
- skills/productive-ui/references/diagram-import.md
- scripts/export-diagram.test.mjs
- package.json 的 test:diagram

自訂 CSS 現在寫入 styles.css，由 HTML 引用。請先根據上述原始用途自行製作普通、有效的 native_svg 與 rendered_svg 輸入，加入自己的有效品牌 CSS、繁體中文與多行訊息，在桌面和 320 px 操作輸出。保留原始輸入、實際輸出、畫面及重播指令，完成自己的判斷後再讀現有測試。檢查輸出清單、文檔及實際檔案一致，並以原始文字比較 SVG 內容。可另測沒有 CSS 的普通使用方式。

請審查改動來源及回歸風險，使用有效的設計輸入完成驗證；不要建立或執行任何攻擊負載，不進行漏洞重現、任意路徑探測或外部目標測試。不要新增防禦框架、雜湊、依賴或常駐服務。不要修改第四輪 frozen study 或任何產品。輸出限定本目錄的 independent/，不得修改受審檔案或 commit。

交付繁體中文 review.md、checks.json、可重播腳本、原始下載／輸出與畫面。記錄實際缺點，不沿用作者結論。關閉自己啟動的暫時服務與瀏覽器。
