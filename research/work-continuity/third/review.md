# Stillwork 範例工作區獨立複核

**下載、匯入、篩選、返回與鍵盤操作通過。** 320 × 568 首次觸控展開時，Sample 在畫面下方，向上滑動一次即可看到和下載。

以本機 HTTP 開啟 docs/work/，使用 Google Chrome 152.0.7977.82 無頭模式。每個尺寸各用獨立瀏覽器環境，兩個手機尺寸開啟行動與觸控模擬。由 Files → Sample 和 Transfer → Example workspace 各下載一次。六份檔案的建議檔名都是 sample-workspace.json，每份 9,693 位元組。逐份解析 JSON，全部欄位與 scripts/fixtures/stillwork-workspace.json 相同。

| 視窗 | Sample | Example workspace | 匯入 Sample 並開啟 #1041 | Work 與對話頁水平溢出 |
|---|---|---|---|---:|
| 1440 × 900 | Enter 下載 | 下載一致 | 正文一致 | 0 px |
| 390 × 844 | 點按下載 | 下載一致 | 正文一致 | 0 px |
| 320 × 568 | 點按下載 | 下載一致 | 正文一致 | 0 px |

## 觀察

- 從 23 張卡片篩選 Workspaces、Write & read、Workspace，搜尋 Stillwork 後只剩該卡片。改選 Shops 出現零筆，瀏覽器返回復原四項條件與唯一結果。
- 由搜尋欄 Tab 到 Files，以 Enter 展開，兩次 Tab 到 Sample。Escape 關閉且焦點回到 Files，以空白鍵再開。三個尺寸的 Sample 可點範圍均為 132 × 44 px。
- 透過 Stillwork Open app 進入 docs/demo/，選取實際下載的 Sample。匯入確認顯示 12 筆對話、6 份文件。確認後顯示 Workspace imported.，以 Needs reply 和 Leo Martin 篩選後只剩一筆。Enter 開啟 #1041，主旨 A quick question about exports 和完整正文與原始資料一致。兩手機尺寸返回清單保留搜尋條件。三個尺寸返回 Work 後四項篩選與網址均復原。
- 額外以 320 × 568 在頁頂僅搜尋 Stillwork，直接點 Files，此時只見第一項 Brief，Sample 頂緣為 575.73 px。一次觸控上滑，頁面捲動 147 px，Sample 頂緣為 428.73 px，整份選單可見。這次直接觸控取得的第七份 JSON 也與原始資料一致。鍵盤流程 Tab 到 Sample 時會自動捲動 52 px。

## 現場資料

journey.cjs 和 results.json 為三尺寸流程與量測，touch.cjs 和 touch.json 保留短螢幕直接觸控結果。各尺寸的 -sample.json、-example.json 是實際下載檔。截圖依流程標為 files、transfer、import、1041。320-touch-open.png 與 320-touch-swipe.png 可對照觸控開啟後及滑動後的選單。
