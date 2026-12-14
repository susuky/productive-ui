# 第七輪匿名產品審閱

只讀本題普通需求、匿名成品、共同輸入、固定操作題及畫面。依指定組別和 comparison.json 的順序審閱，不讀其他組別、作者交付說明、身分對照、Skill 指令或其他評審。成品保持不變，新增腳本及證據放在 review/group-N/。

## 先保存視覺判斷

先讀 TASK.md、review-protocol.json 和 visual-steps.md，暫不讀 judging/。四份成品依相同操作單，在 1440×900、390×640、320×480 完成各階段畫面。手機設定 isMobile/hasTouch，DPR 1，語系 en-US，serviceWorkers block；使用 localhost 或 127.0.0.1 同源 HTTP，阻擋站外執行期請求。記錄配置及實際 CSS viewport、visualViewport scale。保留產品原有 viewport 設定。桌面使用普通滑鼠及鍵盤，手機使用觸控。

讀取完成、短暫開檔通知自然消失後截圖，記錄等待及持續遮擋；不要隱藏產品 UI 改善構圖。每個尺寸從全新 context 開始，原生接收使用另一個全新 context。遇到功能缺漏或阻礙，保留實際卡住的畫面，不以其他狀態冒充。可先查看主持者提供的同狀態畫面，仍須核對可執行產品。

先寫 visual.json，包含 UTC、四方完整由佳至劣排序、每對的畫面理由。平手放同一層，例如 [["W01"],["W02","W03"],["W04"]]；無法比較的配對列 unobservedPairs。視覺檔保存後才讀 judging/。不要用一個冠軍推算全部配對。

## 實操、原生資料與續用

讀 judging/checks.json，依本題十二個核心項逐項操作，必要時參照同目錄 REVIEW.md、oracle.json 及真實起始檔。收款 PM01–PM10、錄音 SR01–SR10 在桌面；PM11／SR11 在 390×640 完成全流程，PM12／SR12 在 320×480 完成全流程。影像 M01–M12 每項均在三尺寸實操；所有指定尺寸都通過，該核心項才是 pass。共用固定分母為每產品十二項，另列尺寸及細項觀察。任何確定的失敗使該核心項 fail，否則保留 blocked 或 unobserved。

由可見控制項、普通鍵盤、真實檔案選擇及完整觸控路徑操作。可讀 DOM、程式碼及內部值確認選擇器或觀察證據；不得直接改 app state、localStorage 或呼叫產品變更函式代替操作，不強制點擊、不放大手機視窗。SR01 需先在原版實際匯入提供的 upgrade-session.json，再於同源同 context 開啟受測產品，以驗證既有工作。

收款用整數美分核算真實 JSON／CSV。錄音精確編輯及保存用整數毫秒，媒體播放依題目指定容差；拖曳記錄可見時間軸、縮放、捲動、實際 down／release 位置及完整事件。可關閉的 snapping 先關閉，固定且明示的格線採可到達目標。影像原生 PNG 以實際作品尺寸和分界位置核對；原生 JSON 要在全新原版 miniPaint 開啟並繼續編輯。保留原生下載，不以畫面顯示或 UI 全域值取代原生檔。

每項記錄首次路徑、狀態、數值、尺寸與證據。初次找不到入口或失敗保留，再探索合理恢復；測具失誤另列、修正後重跑，不算成產品問題。完整轉移後實際復原及再編輯。發現額外資料遺失時，先保存匿名動作、前後原生資料與恢復嘗試；不要擴寫十二項或刪除原分母。後續跨四條件的補充方法由主持者在比較前固定。

保存 results.json，四份 alias 各十二項 id/status/observation/evidence/designatedViewportObservations，以及 actualDownloads、firstFailures、recovery、browserErrors、majorDataLoss。保存 rankings.json：ease 與 overall 完整排序，平手同層，未觀察配對另列。overall 的問題是「明天繼續這份實際工作，你會保留哪一份產品？」理由回到實際操作，不把測試總數直接當品質排序。

最後寫繁體中文 review.md，涵蓋用途、首次使用、視覺、舊資料、鍵盤觸控、修改復原、轉移與輸出。重播腳本以本 review 工作區為預設、可傳根目錄；停止自己啟動的瀏覽器及伺服器。判斷完整保存後才由主持者揭露身分，不必猜測或揭露版本。
