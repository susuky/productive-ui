# 銀鹽工作室 · 340

完整可執行源碼、原生工作資料與客戶交付已封存。

- 新 context 操作入口：[reviewer-entry.md](reviewer-entry.md)
- 實作與驗證紀錄：[report.md](report.md)
- 兩種構圖及最終取捨：[decision-note.md](decision-note.md)
- 首次觀察與原始失敗：[first-observations.md](first-observations.md)
- 證據及原生輸出索引：[evidence-index.md](evidence-index.md)
- 精確源碼差異：[source-change.diff](source-change.diff)

執行：

~~~sh
./start.sh 26680 /tmp/silver-room-340-work
~~~

開啟 http://127.0.0.1:26680/。預設載入本目錄的 final-native-work.json。Python 3 標準函式庫即可執行，前端為完整靜態 ES modules，沒有建置或安裝步驟。

final-native-work.json 包含 10 張工作單、4 份草稿、58 筆歷史、57 筆可復原操作及 20 個完整原始檔。final-phone-native-work.json 保存另一個獨立手機設定檔的完整工作與待接件草稿。原始初始、329 交付、336 完成工作另存於 input/。

客戶交付：[郭以禾-完整作品交付.html](output/郭以禾-完整作品交付.html)。HTML 包含原始 JPEG、TIFF、文字檔與全部交付內容，可直接開啟；原生下載後的三個檔案也保留於 output/originals/。
