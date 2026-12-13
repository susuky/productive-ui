# 初判　通過操作，進入原始碼及授權比對

在閱讀作者紀錄、修補檔及產品原始碼前固定這份判斷。使用 1440×900 鍵鼠、390×640 與 320×480 Chromium 觸控，實際開啟 reviewed-v1/site 及原始 g12/site。保留所有首輪查找、錯誤和下載。

- 原版以每鍵 62 ms 輸入，三尺寸的搜尋框各只收到 i、p、r，原檔內容都改變。原速時部分可碰巧輸入完整，但搜尋後焦點落到 DOT。修正版同樣輸入節奏、既存選取或游標位置共 24 次，搜尋框收到全字，Escape 回 DOT，下載資料逐字保留。另在三份新編輯內容中各搜一次。
- 以 Orbit、Lantern、Harbor 三份 DOT 測試復原、重做、設定、Gate 的 east 與 west 同名節點、方向、兩筆註記、neato、縮放及原始輸出。用獨立 Python 解讀三組原生下載，SVG 與 Graphviz JSON 的五個節點與有向邊吻合，PNG 為 247×228 且有圖。三種交接各用獨立新 context。檔案、Review link 保留選取及兩則註記，Graph only 僅帶圖和配置。
- first-open.txt、first-raw.txt 記錄第一次操作錯誤。Open 先開對話框，點選裡面的檔案欄才會啟動 chooser。JSON 自動顯示原始內容，Show raw output 於 SVG 另行操作。
