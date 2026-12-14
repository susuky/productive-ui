# 首次獨立操作判斷

驗收目標為正式站 SVG-Edit v27 及中央 Arena（005b94ad）。以 Chromium 獨立 Xvfb 工作階段、滑鼠鍵盤與 Playwright 真實觸控事件操作。以下記錄以當時的畫面、焦點、事件紀錄和落地檔為據。先保存操作結論，再做程式比對。

**判定為兩項未通過。**

1. SVG 在 390 × 640 及 320 × 480，處於 Select 時雙點普通字與 tspan，只出現外框，焦點留在 BODY，輸入「雨」未寫入。相同位置先切換 T 再雙點，Wind 選區為 [6, 10)，East 選區為 [0, 4)，可以輸入、復原、重做。桌機可用滑鼠雙擊進入文字編輯，再雙擊選字。手機有明確可用的文字工具路徑，仍欠缺由 Select 直接雙點進入的對等操作。
2. Arena 本機及正式站以 sixth-g12 開始，在 Run 換成 sixth-heat-sheet 或 sixth-label-sheet，arm 選 no-skill，按 Results，網址的 task 已跟著換，頁面仍顯示 sixth-g12，標題 Productive UI · release。相同網址重整後則到 queue-v08-no-skill-1，標題 No skill。舊 graph-notes 也能重現。證據為 checked-live.json、checked-local.json 和 chosen-* 圖片。這會使複製回傳結果網址的人讀到另一個題目。

原生開 A 再開 B、主選單取得焦點後 Escape、立即存或另存、跨檔 Undo／Redo、兩種取消均可操作。桌機另以 Ctrl+Z 退回 A 寫回 A，Ctrl+Shift+Z 回 B 寫回 B，再以 S 將 x=38 存入副本。兩個手機尺寸都有圖片、實際輸出、圖層切換、數值與 Unicode 輸入復原重做、色盤匯入及匯出。三種尺寸各以新瀏覽環境開自己寫出的檔，改高 61，改填色 #DA950F，再將畫布設 3in × 2.5in，實際輸出 288 × 240。開檔與另存全程由獨立 Xvfb 內的系統視窗選路徑，首次寫回由 Chromium 另請求檔案權限。保留早期選單被權限提示攔住的第一次失敗。

中央 Arena 的兩組環境各 36 筆第六輪、36 筆第二輪舊題、6 條靜態盲評／重現入口，均指向所屬輪次。第六輪每站各 216 張圖片解析尺寸符合各自連結。三尺寸匿名配對與重現指令符合所選任務。CLI 的三組 prepare 和 evaluate 各自指向正確題目與方法，兩個既有產品均有 product/index.html。環境欄位明載 NO_GENERATION，無產生成績。
