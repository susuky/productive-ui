# 最後四份 SVG 可修改來源檢查

以 Git 2464886146f1ca9f53f564a127da31a8bc5ee582 取出 j27、j30、j33、j36 的完整交付來源，執行公開 prepare-editable.py、各自的新依賴安裝與原建置指令，四份均建置成功。

Chromium 159 逐一開啟新建成品，在畫布輸入 Build & Check，經可見匯出取得四份 SVG。每份都在新環境獨立開啟，文字內容與原生選取讀回相符，內嵌字型載入，無 XML 錯誤、外部請求或頁面錯誤。

第一次 j36 流程把實際下載連結當按鈕，因此沒有啟動下載；原畫面、等待與錯誤保留於 native-download/。讀取實際介面後，另以原生連結完成相同流程，資料在 native-download-j36-followup/，成品未變。

run.py 和 run.log 記錄乾淨來源準備與建置；browser/ 為四個實際入口；native-download/ 及 j36 follow-up 保存原生檔、選取、字型及渲染。可重建的 work/ 已在完成後清除，原來源與測試證據保留。
