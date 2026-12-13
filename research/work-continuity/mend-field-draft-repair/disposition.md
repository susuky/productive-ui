# 候選版處置

本目錄保留按欄位合併草稿與匯出排序的修正過程。完整 MEND 維護測試通過，三個視窗尺寸合計耗時 628.63 秒，見 maintained-command.json。

隨後[全新獨立審查](../mend-field-draft-independent/review.md)發現，另一頁繼承的草稿被捨棄後，舊表單可再將該值寫成正式資料。候選因此未發布，修正持續進行。此次 9/9 與 27/27 的作者重播結果按原樣保存。

執行 bash replay.sh 重建起點與凍結候選、重播相同案例及相鄰操作。附加 maintained 參數再跑完整維護測試。輸出寫入專案的 .artifacts/mend-field-replay/。既有工具先讀 sample.json，重播入口會先解出樣本；首次初始化失敗的紀錄仍保留。完整候選以 frozen-candidate.patch 保存，起點由 Git 提取。
