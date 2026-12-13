# 巡房交班實測

採用既有 HTML 與原生 JavaScript，延續 room-ledger/v1 資料與 localStorage。上一間和下一間依原始房間順序，在符合目前篩選的房間之間循環。新按鈕會在有草稿時改成「儲存並下一間」。單獨按儲存保留選房。房號和樓層以文字顯示，選房及復原以 id 辨識。

## 實測及修正

- 測試站第一次啟動時，測試路由未接受目錄網址，見 first-route-failure.log。修正 output/browser.cjs 的路徑匹配後，baseline.log、baseline-320.png 記錄原版匯入晚班的備註起點 562 px，儲存鍵下緣 692 px。
- 首輪 first/report.json 顯示兩個手機篩選器的字級為 14 px；first/import-320.png 可見變色時出現前一間的選態，first/inspect.log 記錄手機匯入後單層清單超出 12 px。移除狀態延遲、篩選調到 16 px、收緊間距。second/report.json 與 final/report.json 均零提示。
- check-a/height-290.png 與 check-a/edge.log 記錄在備註聚焦後將可用高度縮短至 290 px，儲存鍵下緣為 337 px。調整短視窗樣式後 final/height-290.png、final/edge.log 中下緣為 279 px。此項使用 Chromium 觸控模擬及可用視窗縮放，未操作實機輸入法。
- final/mobile-review.png 為 320 × 568 匯入、觸控滑動與跨層換房畫面。final/scroll.log 記錄清單位移 57 px，頁面位移 0。final/page-1440x900.png 為桌機雙層全覽。已自行檢視畫面。獨立作業，未另派評審。
- final/test.log 記錄 roundtrip.cjs 的七組流程。final/original-export.json 由原版下載，final/mobile-export.json 為手機編輯後下載並傳回原版，final/desktop-export.json 為桌機修改及雙篩選後下載再交給手機，final/outside-filter.json 為選房落在篩選範圍外的交接。
- 測試使用僅綁定本機的臨時 HTTP 站台，網址含 /nest/shift/ 子路徑，每輪關閉 Chromium 與伺服器。首次讀取檢查輸出時 read_process 的 max_bytes 引數不合範圍，省略該參數後續讀原程序至完成。
- 由 Runner UTC 連續計時。未遇名額等待或人工介入，排隊扣除 0 秒。
