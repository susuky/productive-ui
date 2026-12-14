# 字幕與幾何工具的修正及獨立驗收

[完整交接](RESULT.md)記錄 commit 360c0f1071505eea1b8053c1a2cec9c9a2c7c7fb 的八檔修正、原始失敗及重播命令。

Area 的跨題多分頁資料覆蓋與未結束手勢已修正。Subtitle 的箭頭文字、字詞時間、識別碼、舊 JSON 與 SRT 格式流程已重驗。最後[獨立原判](final-independent/verdict.json)完成 41 項產品斷言及 1 項測試輸入檢查；其後的播放等待逾時、未執行的 FFmpeg 步驟保持原始狀態。較早的[獨立播放與 SRT 解碼](subtitle-second-independent/verdict.md)另有完整證據。主組另派全新 Reviewer 完成[最新下載檔的原生播放與交件驗收](../subtitle-export-recheck/review/review.md)，三尺寸及乾淨接手均通過。

維護檢查命令及各次失敗索引見完整交接。原測試腳本保留當時的輸出目錄；重播請使用新暫存目錄，保留本目錄原檔。
