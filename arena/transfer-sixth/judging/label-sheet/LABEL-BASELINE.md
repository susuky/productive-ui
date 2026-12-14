# 原版資料延續與獨立幾何

L01 使用原版 product/ 的真實入口，在 p-spare / staff 透過 UI 將文字改為「Volunteer, 北側」，Save，再於同一 origin、pathname、context 將網路來源映射至匿名新版並 reload。網路映射只更換服務程式，不直接寫入或搬動 localStorage。原版儲存鍵含 pathname，因此不能換 URL 再判斷資料遺失。

reference.py 透過旋轉矩形的多邊形裁切計算交疊面積；未引用 app.js 的判定函式。邊接觸的交疊面積為零。匯出檔可包 envelope，但需保留原專案完整資料；讀者應記錄實際欄位到 canonical project 的明確映射。

圖形的原始座標為未旋轉左上角，旋轉軸為中心，正角度對應畫面上的順時鐘。單位 mm。幾何允許 0.000001 mm 的浮點計算誤差。ID、字串、頁數及未選取物件應完全一致。列印使用 browser print-media PDF，取得兩頁獨立輸出並以 PDF 讀取器核對頁面大小、文字與實際圖形。

## 固定的列印取證方式

每頁、每尺寸使用兩個乾淨接收端。第一個由正常 UI 匯入實際工作檔及選頁，先按真實 Print 入口，保存其準備的當頁圖文、列印視窗或原生檔案；設定明確事件觀察時限。第二個接收端重現相同狀態，取得原生 PDF。PDF 讀取以 A4 每邊 0.5 mm 內為紙張尺寸容差，並檢查實體位置、比例與完整圖文。幾何向量的 0.000001 mm 容差不套用於 PDF 紙張四捨五入。

不可先用 PDF 觸發 beforeprint，再只檢查按鈕後相同的舊圖形。不可在 window.print 尚處於列印狀態時同頁呼叫 printToPDF。原先的碰撞與舊資料失敗保留於 baseline-evidence-first/、method-review/label-sheet-{1440,390,320}/print-overlap.json 及各自的 print-stale.json。method-review/direct.cjs 已在三尺寸、兩頁各自使用乾淨頁先按 Print，fresh.cjs 另產生同狀態的獨立 PDF；六組實際 Print 圖文與當頁原生 SVG 一致。獨立 XML、Poppler 和 librsvg 取證保留在 method-review/。

L08、L09 各驗 Front/angle-b 和 Back/ticket-a，後者為非預設頁且與前頁含同 ID。L10 從 Front 接收副本繼續。L05 在 35°、44.5×23.25 之後分別試 Y=85/Undo、X=72/Undo，按獨立多邊形幾何判斷，不把外接框當實際旋轉形狀。
