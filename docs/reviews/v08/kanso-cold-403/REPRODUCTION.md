# 403 可重做操作

候選入口：`docs/reviews/v08/skill-cold-400/REVIEWER-START.md`。使用該入口所指向的凍結候選，建立空白工作區，從產品「設定 → 匯入檔案」匯入完整 `evidence/v08/kanso-cold-403/natives/08-recipient-b-final-output.zip`（931,235 bytes）。以下資料及目標 ID 均來自本次原生產物。

## 1. 舊標題別名的回找

目標筆記：

- ID：`1833b959-9edf-4354-8726-0075c5179b47`
- 目前標題：`春季修繕課程｜六月工作方案`
- 已保存的舊標題 alias：`春季修繕課程｜工作方案`

原生 `workspace.json` 的 aliases 中，以上兩個 title 都指向同一 note_id。原始 846,048 bytes 輸入及最終輸出都保留這兩筆。

### 筆記總覽搜尋

1. 使用 1440 × 900 viewport、Chrome 100%。
2. 按左上 `kanso 筆記總覽`。
3. 在 `搜尋全部知識` 輸入完整字串：`春季修繕課程｜工作方案`。
4. 等候搜尋結果更新完成。
5. 本次畫面顯示一筆《如何留下可用的工作筆記｜現場版｜整合離線補記》；其內文引用了舊名稱，目標《春季修繕課程｜六月工作方案》沒有出現。
6. 清除搜尋，改輸入 `春季修繕`；目標目前標題出現，可正常開啟。

原圖：`evidence/v08/kanso-cold-403/screens/73-overview-original-alias-search.jpg`

完整文字及 alias 原值：`evidence/v08/kanso-cold-403/recipient-b-old-alias-overview-search.json`

### 建立關係的目標搜尋

1. 開啟《社區修繕｜下次工作坊分工與回訪清單（403）》。
2. 點內容使編輯工具列可見，按 `建立知識關係`。
3. 在 `目標筆記` 輸入完整舊標題：`春季修繕課程｜工作方案`。
4. 等候結果更新；本次沒有出現該目標選項。
5. 改輸入 `春季修繕`；出現《春季修繕課程｜六月工作方案》，可以選取。

原始觀察：`evidence/v08/kanso-cold-403/original-alias-search.json`、`original-alias-search-settled.txt`。

## 2. 320 編輯時 T 控制單獨換行

1. 使用 Chrome 100%、viewport **320 × 740 CSS px**、DPR **1**；本次 touch emulation 為 1 touch point。
2. 開啟《現場值班｜入口觀察與回覆整理（403-A）》；ID `a4675cf3-ffec-4acd-9d77-2d460e939a52`。
3. 在內文段落中 touch 點入，使內容進入編輯狀態。
4. 捲至尾段，可使用同一段落續寫；本次寫入的最後段落以 `收件端 B 接續（403）：` 開頭，已保存在提供的完整輸出內。
5. 頂部第一行工具列包含「內文」、粗體、Undo、Redo、附件；T 控制落到單獨的下一行，約占另一個 48 px 高度的列。
6. 同一篇筆記改為 390 × 844 時，可比較工具列換行情況。

直接原圖：`evidence/v08/kanso-cold-403/screens/74-recipient-b-phone320-actual-writing.jpg`

另一篇同樣狀態的第一張原圖：`evidence/v08/kanso-cold-403/screens/47-phone320-actual-end.jpg`，文件為《社區修繕｜下次工作坊分工與回訪清單（403）》。

實際 viewport 記錄：`evidence/v08/kanso-cold-403/recipient-b-phone320.json`（innerWidth 320、innerHeight 740、scrollWidth 320、touchPoints 1）。
