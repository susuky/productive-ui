# 原生操作初判

已先閱讀 AGENTS.md、Ping Stack 與驗收指引、原始任務、REVIEW-v20 及固定 index.html。尚未讀產品 source、其他判斷與作者結果。

- 初判為部分路徑成立，保留整體判決至連續歷程、跨行與原生讀回完成。桌面及手機均有既有工具、色盤、歷程入口。320×480 的主工具列與屬性列共用水平空間。390×640 的新色盤表單提供名稱、色碼、增減及排序。
- Chromium 預設 File System Access 呼叫沒有產生 Playwright 可選取 input 的事件。測具改為在文件載入前關閉瀏覽器的兩個 picker API，以走網頁原有 file input 與下載路徑。保留真實選檔、下載、觸控、按鍵。未攔截產品函式。opening.json、chooser.json、native-first.svg 留存首輪。
- 第一份 seed/lantern.svg 的 g 屬於一般群組，點到子物件會選中外層。後續測件改用編輯器原有 class="layer" 的圖層，另有獨立子群組。原檔及修改前測具保留於 seed/。
- 兩次獨立 click/tap 命中文字時只選取物件（wordtest、wordtap）。桌面 dblclick 與手機 Text 工具加 tap 能進入文字輸入。對 cacao77 選取 [1,3) 後快速鍵入 WX，得到 cWXao77，兩次 Ctrl+Z 依序為 cWao77、cacao77，選區回到 [1,3) forward，反白可見。見 active1440.json、active320.json 與對應畫面。
- 下一步以同一資料加上逆向選取、既有文字組字取消與連續提交、跨行游標與色盤/圖形交錯等完整操作。
