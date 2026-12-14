# SVG 第 27 版正式 HTTPS 原生檔案流程

正式網址的六條實際流程通過 114 項檢查，18 份實際儲存的 SVG 加兩份來源完成 XML 與 Rsvg／Cairo 96 DPI 讀回，六份最後交接檔在新的瀏覽環境重新開啟與續編均通過。桌面、390 × 640、320 × 480 各執行開 A 再 B、選單 Escape、Save As／Save、取消、Undo／Redo、方向鍵續編，以及文字定位、雙點選字、修改、復原與重做。

## 原生檔案視窗

公開 HTTPS 會使用 File System Access。測試在獨立臨時 Xvfb 內啟動實際 Chromium，透過 xdotool 對作業系統檔案視窗輸入路徑，接受實際寫出的檔案；沒有替換 API、攔截回應內容或寫入產品狀態。所有編輯仍由滑鼠、鍵盤及觸控完成。測試結束已關閉 Chromium 及 Xvfb。

最初以 HTML filechooser／download 事件等待的六條流程停住，完整結果在 review/runs。原生視窗探查及開檔時的偏好對話框等待失誤也保留，後續以實際對話框狀態操作。native/ 保留修正後的原生檔案、視窗畫面、頁面事件、判定及讀回。已完成的獨立完整功能審查與本次正式站驗收分開保存。

## 重播

需要 Linux、Xvfb、xdotool、Node／Playwright，以及 /usr/bin/python3 的 gi、Rsvg、cairo 和 PIL。可用 CHROME 指定 Chromium 執行檔，SVG_REPLAY_URL 指定同版正式產品網址。

```sh
python3 arena/transfer-fifth/follow-up/f03-focus/publication-live-v27/replay.py --output .artifacts/svg27-public-native-replay
```

輸出路徑需為新目錄。重播器保留原本六條操作與六次接收，實際結果寫在指定目錄。replay.py 已語法檢查；各項實際執行命令及原始輸出在 native/，本次結果見 results.json。此頁是主持者的正式站紀錄，新的獨立正式站審查另外進行。
