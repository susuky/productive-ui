# 首判後的拖曳定位

在 visual-first.json 與 first-judgments.json 保存後檢查這四份匿名程式。下列檔案路徑以 label-sheet 為基準。

| 產品 | 程式位置 | 點擊或拖曳行為 |
|---|---|---|
| Q21 | Q21/app.js 第 331–367 行 | pointermove 讀出指標相對紙張的差距，更新 item.x、item.y。 |
| Q25 | Q25/app.js 第 344–370 行 | gesture 只記錄 x、y 和顯示比例。手勢結束記為 move。 |
| Q02 | Q02/app.js 第 165–175、199–238、336–363 行 | 四角正方形由 outline 繪在 pointer-events 為 none 的 guides。選中貼紙後拖動更新 x、y。Fit 和加減號改變紙張顯示倍率。 |
| Q01 | Q01/app.js 第 329–367 行 | 縮放模式拖空白處會平移視窗，拖貼紙改寫 x、y。 |

四個版本的 onClick 列印入口都會呼叫 window.print()，依序可見於各自 app.js 的第 435、462、450、467 行。操作時以鍵盤啟動 Print，再利用瀏覽器列印引擎，使用頁面 CSS 紙張尺寸、倍率 1、含背景、關閉頁首頁尾，Front 與 Spare 分別保留 PDF。

同組的原始操作在 touch/各代號/actions.json。每個動作由 Guest 的 108、106 mm 和 90×40 mm 開始。中心、內角及內側邊緣拖動後均用 Undo 復原，再以輸入欄移動和改尺寸。corners/ 各代號另存兩個視窗的外角測試，起點取紙上 199、147 mm，距離 Guest 右下角各 1 mm，與 Q02 可見方塊中心只差 0.1 mm。

