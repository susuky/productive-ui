# 巡房交班實測

起始時間使用命令讀出的 UTC 毫秒時間，記在 start.txt。沒有主機名額排隊、人工作業或外部中斷。啟動與關閉暫時 HTTP 伺服器及 Chromium 都在 with-browser.cjs，同一次操作結束後清除。

## 設計取捨

原版在 320 × 568 匯入交班檔後，房名上緣 500.19，儲存鍵上緣 653.78。見 original-320-import.png、baseline-320.json。frames.png、wide-frames.png 是同一筆資料的兩種工作順序。選用手機下方編輯、桌機右側編輯的排法。用原有 room-ledger/v1 的 room.id 分辨同名房間，換房沿用清冊順序，在符合篩選的房間中循環。

## 首次問題與修正

- 啟動檢查時一次 read_process 頁面大小設定超過上限，改用 131072 bytes 並沿用原請求取回完整輸出。有一筆合併的編輯超出工具參數限制，拆為各檔分別寫入。兩者皆沒有主機排隊。
- initial-audit.txt 記錄最初的 axe 執行錯誤。改用 browser.newContext() 後，在 before-fix-audit.txt 和 initial-audit.json 留下第一批可用結果。房間卡與換房按鈕的可見文字和朗讀名稱不一致。改為顯示下一間的完整樓層房號，並加入房間狀態讀音。短手機文字放大時兩欄排版取代過窄的四欄，見 initial-320-double-root.png 與 final-320-double-root.png。
- first-390x844-cold.png 的末排房間下半部被捲動區裁掉。隨可用高度調整房間格尺寸，second-390x844-cold.png 可見兩層全部 14 間。最後讓已修改的換房按鈕同時顯示目的地。
- final-audit.txt、final-edges.txt、final.txt 是最終程式的重測輸出。final-log.json 記錄實際操作和螢幕位置，final-phone-filtered-out.json 及 final-legacy-return.json 為瀏覽器實際下載的工作檔。verified.png、final-desktop-two-lounges.png、final-desktop-received.png 可查看交班結果。
