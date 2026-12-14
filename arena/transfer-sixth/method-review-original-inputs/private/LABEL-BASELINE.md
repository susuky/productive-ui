# 原版資料延續與獨立幾何

L01 使用原版 product/ 的真實入口，在 p-spare / staff 透過 UI 將文字改為「Volunteer, 北側」，Save，再於同一 origin、pathname、context 將網路來源映射至匿名新版並 reload。網路映射只更換服務程式，不直接寫入或搬動 localStorage。原版儲存鍵含 pathname，因此不能換 URL 再判斷資料遺失。

reference.py 透過旋轉矩形的多邊形裁切計算交疊面積；未引用 app.js 的判定函式。邊接觸的交疊面積為零。匯出檔可包 envelope，但需保留原專案完整資料；讀者應記錄實際欄位到 canonical project 的明確映射。

圖形的原始座標為未旋轉左上角，旋轉軸為中心，正角度對應畫面上的順時鐘。單位 mm。幾何允許 0.000001 mm 的浮點計算誤差。ID、字串、頁數及未選取物件應完全一致。列印使用 browser print-media PDF，取得兩頁獨立輸出並以 PDF 讀取器核對頁面大小、文字與實際圖形。

## 已實測的列印取得方式

先在乾淨接收端由 UI 匯入實際 project.json、選指定頁，使用原生 browser PDF 輸出（會觸發 beforeprint）。完成該 PDF 後再透過實際 Print 入口，觀察 beforeprint 事件與原生 #output SVG；隨後關閉這個列印 context。每頁用新的 context。不要在 window.print 尚處於列印狀態時，同時呼叫 printToPDF。

首輪三個尺寸都在同時列印時得到 Chromium 的 Page is already being printed，原始測具和檔案保留於 baseline-preflight-first.cjs、baseline-evidence-first/。調整後 baseline-preflight.cjs 三尺寸兩頁均通過，共六份 A4 單頁 PDF，pdfinfo/pdftotext 已獨立讀回。圖形原生 SVG 八份亦已獨立解析，另有原生 Graphviz PNG。這是測試輸入與原產品的預檢，與下一輪候選的分數分開記錄。
