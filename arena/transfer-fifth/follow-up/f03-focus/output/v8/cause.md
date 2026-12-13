# 第八版根因與修正

原生操作固定第七版後，歷史 BatchCommand 在正式建置的 type() 實際回傳 Zg；before／after 文件狀態已存在，字串分支未執行，畫布清空但 current drawing 仍指向已脫離 DOM 的文件。保留 output/v7/type-readback.json 與原生 SVG。

各歷史命令明確回傳穩定的既有 type 名稱，讓正式建置與來源碼使用同一種命令判定。另外 Open 在 setSvgString 前先 clear() 會清掉目前文件及歷史；由 setSvgString 既有的移除／插入歷史處理文件切換，使第二次開檔也可復原。

reviewed-v7 完全保留。第八版需重新驗證實際建置、文字、文件切換、圖層、工具列與匯出。
