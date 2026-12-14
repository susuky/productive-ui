# 第三組觀察紀錄

首先檢視主持者 60 張圖。第一輪視覺拼圖因 ImageMagick 預設色深，桌面檔超過顯示工具上限，改為 8 位深後逐組查看。第五狀態的顯示呼叫第一次沒有圖片內容，包裝程式的錯誤為 `TypeError: Cannot read properties of undefined (reading 'text')`。第二次重新讀原圖，三尺寸顯示完整。來源圖未改。隨後獨立完成 visual-01 並保存 visual.json，才讀判準。

- Ace 初次探索觀察 `#ace_settingsmenu select`，可見文字 Keybinding／Ace／Vim／Emacs，選單清單中無鍵盤模式。host-01 保留設定截圖與選單內容。host-02 經可見按鈕進入 Emacs，實按 Ctrl+E、Ctrl+A，再輸入。
- 上游先在 Ace 搜尋 cluster_1，Escape 關閉後，立即 Ctrl+, 沒有開啟設定。第一次見 upstream-host-01，再驗見 upstream-search-01。以新頁直接進入 Ace 按 Ctrl+, 可打開並改用 Emacs，見 upstream-keys-01。成品相同兩條路徑在 search-01、keys-01。
- 檢閱十種引擎的主控台初次彙報，原版輸出沒有 selected 欄位。原始報錯為 `Traceback (most recent call last): File "<stdin>", line 3, in <module> KeyError: 'selected'`。現用 read-engines.py 按原版與成品各自顯示的欄位列出結果。原引擎與成品逐筆原始觀察在各自 observed.json。
- PS 解析第一次把第 54 行 `% styles` 前言當作節點。保留 parse-first.py、parsed-01.log、read-01/。依 %%Page 與 %%PageTrailer 取頁面內容後，以同一組實際下載物重跑，見 parse.py、parsed-final-01.log、parsed-01/。這些檔案也保留逐一解讀的 DOT、註記、邊、節點與圖像位置。
- 產品操作從第一次走到接收後搜尋均有原始事件與圖面，四份成品的原生操作紀錄沒有例外或需重試的入口。上游 Share 的網路阻擋原樣保存。
