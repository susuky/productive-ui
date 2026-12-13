# 先行實測判斷

本紀錄依原始操作說明、自製圖稿、實際輸出與受審匯出程式差異寫成，落筆時尚未閱讀作者測試。詳細數值在 checks.json。

1. 應先修正同名樣式檔被覆蓋的回歸。設計者在交付目錄已有自己的 styles.css，再用它當 --css 匯入。第一次把 475 字元原稿改寫為 3057 字元。第二次從 1000 改成 1280，檔案變成 5639 字元。先後出現 1280、1000 兩條 main 最大寬度，Chromium 實測正文只有 1000 px。參見 inputs/brand.css、first-export/styles.css、deliveries/repeat/styles.css、screens/repeat-1280.png。變更前的內嵌樣式不會改動這份 CSS。
2. 既有的寬圖截斷影響 PNG 成品。1180 px 寬的時序圖在 1000 px 匯出時，左右各 36 px 內距使可視寬度只剩 928 px。「館際調閱中心」整欄及箭頭終點消失。HTML 可向右捲動剩餘 252 px，PNG 固定裁切。對照 deliveries/rendered/figure.png、screens/rendered-1000-right.png、screens/rendered-original.png、screens/plain-1280.png。
3. 其餘正常用法通過。兩種 SVG 來源都保留 CRLF 及末尾換行。桌面可展開、收合，320 px 先讀三位參與者與 9 筆事件，保留巢狀分支、完整方向及換行，文末可直接開原圖。品牌色與手機媒體規則、無品牌預設樣式、清單與實際檔案逐項吻合。

