# 校正曲線工作台檢查紀錄

## 構圖與讀值

以 [Desmos](https://help.desmos.com/hc/en-us/articles/4406972958733-Regressions) 的資料表和擬合操作，以及 [GraphPad Prism](https://www.graphpad.com/support/faq/showing-residuals-on-a-xy-graph-with-a-regression-line-or-curve/) 的量測點與回歸線距離為參照。在同一組六個標準品和三個未知樣本上，觀察哪一筆偏差最大、偏大或偏小、如何排除。構圖 A 使用共同濃度軸的擬合圖與正負殘差，B 以表內長條為主。在 360 × 578 的 A 裡直接看到 s5 高於預測、s4 低於預測，並能留在圖下操作。B 的表格可快速定位 ID，但同時比較曲線與正負方向要捲動。實作採 A 並保留 B 的列內反應值操作。構圖見 layouts.png。

## 實際操作

- 在巢狀 HTTP 路徑阻擋站外要求。桌機首輪連按 Tab 到選取列，Space 排除，觀察同一按鈕仍取得焦點，第一次 Enter 重新納入。手機 360 × 584 直接點同一畫面座標兩次完成排除和復原，兩項皆無額外捲動或定位。45 筆資料的第 39 筆修改後，第一次 Enter 重開同一筆。
- 其餘檔案、列、輸入欄位由 Playwright 定位。軟鍵盤以 360 × 310 可用區域模擬。獨立 CSV 與十進位回算見 independent.py 和 flows-final.log。
- 初版 200% 文字下窄螢幕圖軸重疊，已依字體與實際寬度配置刻度及列寬。保留 final-3202x.png 及兩種根字級的量測。匯出按鈕名稱、手機欄頭字級及勾選目標均經修改與重測。axe 部分顏色判定未完成，另以渲染檢查和畫面檢視。未操作實體螢幕閱讀器。
