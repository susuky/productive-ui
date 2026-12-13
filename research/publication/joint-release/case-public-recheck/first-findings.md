# Productive UI 首輪公開操作

首頁的 All seven studies 連到 /productive-ui/cases/，得到 HTTP 200。指派時誤寫的 /productive-ui/cases/products.html 得到 404，實際首頁未引用該網址，保留 direct-404.txt 和 direct-404.jpg。

於 320 px 行動版實測四組。銀鹽 Silver Room 窄圖 320 × 844，Training Atlas Phone 390 × 640，Kanso 的 Original collection 1440 × 900，Training Atlas Journal 390 × 844。八張原圖均按連結在新分頁打開。Home、End、右箭頭分別到 0、100、1。從單圖切回比較，畫面實際裁切、range 值與 aria-valuetext 均回到一半。觸控左右拖至四分之一及四分之三落在 24、76。四組重開成功。

試跑記為 36 次 range 失敗。差異來自測試要求 Chromium 159 的 CDP valuetext 完整複製 DOM aria-valuetext。另取空白頁的原生 range，給相同 aria-valuetext，CDP 同樣回傳「50」，詳見 ax-baseline.json。完整測試分別核對 DOM 的完整文字、瀏覽器可存取樹的兩個數字值、實際裁切及 input 值。試跑其他項目均通過。
Sun Dec 13 04:33:24 AM UTC 2026
