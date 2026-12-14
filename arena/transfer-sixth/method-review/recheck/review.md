# 第六輪方法差異重驗

**accepted。四組 blocking 均已解除，可凍結本次方法。** 以 method-corrections.json 記載的 18:48:15 UTC 修訂為準，核對原題、現行輸入、stage-run.py、protocol-draft、驗收與評審檔。沒有啟動建構或改動試題。此處驗收的是方法。

| 前次問題 | 這次的檢查與結論 |
| --- | --- |
| 普通需求與條件對應 | 三份 TASK 已交代可攜泳賽副本、原位舊存檔、圖形多行註記與完整來源。共同工作單列明三尺寸、鍵盤觸控、DPR、語系、單一來源與外站阻擋。H08 不限定自動回到哪一事件，H09 接受真實可解析格式，H11 的 CSV 各自評分。G07 可依原工作入口重開含參數的網址或檔案。通過。 |
| 旋轉、選取與主本 | L05 新增 Y85、Undo、X72、Undo，與獨立面積及原產品操作完全對應。L08/L09 各分 Front/angle-b、Back/ticket-a，L10 指定接續 Front 分支。泳賽主本資料與編排全部重算相符。通過。 |
| 原生輸出 | L12 明確分為乾淨先按 Print 的當頁圖文及另一個同狀態乾淨接收端的 PDF，容許專屬入口，紙張尺寸誤差與向量資料精度分開。G11 封鎖 AllOrigins/is.gd，實際走原生 compressed URL。通過。 |
| 視覺順序 | 三張操作單依序涵蓋泳賽 4 個、貼紙 5 個、圖形 5 個狀態。目標、代號、值、退賽與交換、兩則精確註記、三尺寸、交付入口及第一次接收都有操作依據。新 visual-inputs 的兩個檔案內容與測試輸入相符，泳賽使用原附 meet.json 及 entries.csv。逐行查閱沒有預期泳道、幾何解答、關係答案、分數或勝負門檻。REVIEW.md 要求先封存視覺排序，卡點原樣保留，之後才讀 judging。通過。 |

## 重驗紀錄

- calc-check.py 重跑前次自寫演算，將所有輸出限定在本目錄。初次、獨立主動重排與主本各 20 筆位置均正確。主本另逐欄核對 20 筆 current entries。S007 修正為 3186 仍於 H1/L5，S001 在 E50 的 3240 退賽保留 H2/L5，E100 的 S001 為 7231 留 H2/L2。S003、S011 分別移至 H1/L4、H1/L3。
- 獨立垂直剖面積分的三階段交疊面積依序為 66.582928729、0、5.760941572 mm²。三次各 9 件的角點、重疊集合與安全區均吻合，最大頂點距離誤差 7.11 × 10⁻¹⁵ mm。修訂後 reference.py 的輸出與 expected.json 相同。見 results.txt。
- entry.cjs 由更新後的 browser.cjs 以帶有 engine 查詢與 DOT 片段的工作入口開啟桌面版，透過真正 Share 按鈕觸發遭攔截的 AllOrigins 請求，全新 320×480 手機環境用原 compressed 連結接收。DOT 逐字一致，保留 neato、七節點與九條有向邊。DPR 1，原版實際 CSS 寬度 980，縮放 0.32653，無頁面例外。見 entry.json。
- 三題各 12 項，保留 36 份首次交付、432 格、每個條件對 9 個結果的原分母。此次只重驗修訂處，前次未改的完整宿主與原生列印實測仍使用上層紀錄。

**非阻斷文字校正。** 列印舊失敗證據各在 method-review/label-sheet-1440、label-sheet-390、label-sheet-320 的 print-overlap.json 與 print-stale.json。direct.cjs 保存先按 Print 的圖文，fresh.cjs 另產生配對 PDF。建議在 Markdown 顯示的圖形操作單中以程式碼區塊保留 east 註記的實際換行。上述修訂不影響驗收方法。

重現指令在本目錄執行。

```sh
python3 -B calc-check.py
node entry.cjs
```
