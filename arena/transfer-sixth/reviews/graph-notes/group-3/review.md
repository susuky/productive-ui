# Graphviz 節點註記｜第三組匿名審閱

**明天我會留 Y24。** 開啟接手檔後，圖上的兩顆 Review 仍各自寫著 east 與 west，還能一眼看到兩份註記的位置。這是換成 neato 之後最有價值的提示。若工作重點改為逐條核對回路，Y25 的清單直接列出 draft 與 return，省去從小圖追線的時間。

| 判斷 | 由佳至劣 | 配對 |
| --- | --- | --- |
| 視覺 | Y24 ＞ Y25 ＞ Y31 ＞ Y18 | 6 組已比較 |
| 易用 | Y24 ＞ Y31 ＞ Y25 ＞ Y18 | 6 組已比較 |
| 隔天續用 | Y24 ＞ Y25 ＞ Y31 ＞ Y18 | 6 組已比較 |

視覺於 2026-12-14 00:55:42 UTC 鎖定。先檢視每份五個狀態、三個尺寸的原始畫面，再照 Y25、Y31、Y18、Y24 的順序各自重做並接收。visual.json 及 rankings.json 分別附全部六組配對理由，三類都無平手或未觀察配對。

## 四份使用經驗

| 成品 | 第一次開圖與續用 | 小螢幕實際取捨 |
| --- | --- | --- |
| Y25 | 從 Intake 的 outgoing 就能分辨兩個 Review。選 east 後可在 Records 下直接讀到來回邊名。桌面 Open review 與 Save review 清楚，Share 還可切成純圖形連結。 | 390 的 neato 圖最易讀。320 的清單保留邊名，項目高度隨文字改變。引擎、存檔、下載都進 Graph options。 |
| Y31 | 貼入工作圖後直接選 east，首屏即見兩進兩出。Share 同時提供存檔與開檔，另有 More options。 | Fit 和前後節點按鈕容易找，切換 neato 後兩個 Review 需看面板 ID 辨認，手機換引擎需先開選單。 |
| Y18 | 貼入後顯示 Select a node。Node 選單可辨認雙 ID，原範例和工作檔都在 File and examples。 | 單列工具把引擎留在手邊。圖上的兩個 Review 缺少 ID，雙向線都是藍色，需再看面板。 |
| Y24 | 選節點前就能看到兩個 ID，圖和清單用綠、橘區分方向。開啟檔案後仍可直接核對位置。 | 工具多佔一列，320 的 neato 小字需要放大。引擎、格式、下載和儲存都直接可用。開檔在左上品牌選單。 |

桌面分割畫面能同時對照來源、圖形與註記。兩種手機都能同時看見四個關係項和兩行文字。比較圖 comparison/ 順序為 Y25、Y31、Y18、Y24，桌面由左到右再換行。own 開頭的圖是獨立接收後點入註記欄的畫面。

## 核心驗收

四份各通過 12 項，合計 **48 / 48**。每項另有三尺寸原始觀察，共 144 筆。G11 依指定方法以桌面裁定，兩種手機另走相同鏈路。每項結果均可在 results.json 的 products、checks、byViewport 找到原始值與相對檔名。

| 項目 | 實際觀察 | 證據入口 |
| --- | --- | --- |
| G01 原產品 | 內附原 HTML、CSS、JS、宿主授權、七個第三方聲明、380 個 Ace 檔。原圖來源 431 字元。註解後 446，Undo 431，Redo 446。Ctrl+F 找到 cluster_1，切 Emacs 後 Ctrl+E 到欄 11、Ctrl+A 回 0，可接著輸入。 | host-02、keys-01、search-01、parsed-01 各成品的 host.json |
| G02 輸入與舊圖 | 內建五點圖先換成原十點圖，再經 Ace 寫入 546 字元。首份下載 XML 有七個 node title、九個 edge title。Undo 回原範例，Redo 回工作圖。 | work-01 的 00 至 02、原生 SVG |
| G03 直接連線 | 由 start 和 archive 進入 east，從 east 去 archive 和 north。publish、west 均未列入。 | work-01 的 03-east |
| G04 同名身分 | east 填寫後切 west 仍為空白。輸入 West review; separate record.，來回選擇兩份均正確。 | work-01 的 04 |
| G05 編輯及重繪 | 在 Ace 首行加註解後 565 字元，復原 546。選取維持 east，首行 Draft, "北場"、次行先核對兩條回路與換行完全保留。 | work-01 的 05 |
| G06 引擎、移動及格式 | neato 放大，原生拖移右 38、下 14 CSS 像素，切來源再回圖後 x、y、寬、高差皆 0。六種格式與 Raw SVG 均可取得。 | work-01 的 06、engines-01、output-01 |
| G07 同機重開 | 儲存 east／neato 後先改成 west／dot，再以真實檔案入口重開，直接回到原選取及引擎。 | work-01 的 07 及首個工作檔 |
| G08 乾淨接收 | 再匯出，空白情境用檔案選擇器接收。Y18 的原圖在 graph，其餘在 dot。各檔的 engine、selected、notes.east、notes.west 與接收畫面吻合。 | work-01 的 08、parsed-01 |
| G09 再編與復原 | 接收者改東邊註記末行為「已核，保留原圖」，Undo 回舊文字、Redo 回新文字。來回選取、儲存、第二個空白接收端重開、再次匯出，保有 west 與全部原文。 | work-01 的 09、末兩個工作檔 |
| G10 原生輸出 | 七個節點與九個有向邊、兩個邊名皆正確。原生 PNG 為 375 × 305，配對 SVG 經 librsvg 繪製。逐圖確認標籤、箭頭及無控制列覆蓋。 | output-01 的 native 圖、work-01 的 svg 圖、parsed-01 |
| G11 原 Share | 桌面上游攔截一次 AllOrigins → is.gd，產生 527 字元連結。四份直接本機組裝 680 字元可攜連結，零外連。欄位原樣讀取、獨立解壓、兩個接收程式均得完整原圖及 neato。 | upstream-share-01、share-01、trace-01、cross-01 |
| G12 連續操作 | 桌面 Shift+Tab 至 west、Enter 選取、Tab 到註記，寫入後 Shift+Tab 至 east、空白鍵選回。手機原生 tap、觸控拖曳及文字輸入。最後在修訂版 Ace 搜尋 east -> north，命中後回圖仍選 east。 | tabs-01、work-01 的 12 |

## 原版、分享與解析

三種 Chromium 情境皆為 en-US、DPR 1，停用 service workers。四份成品的 CSS 實際尺寸等於指定 1440 × 900、390 × 640、320 × 480，縮放均為 1。額外用內附上游原版開啟同一條連結時，兩手機的原版頁寬為 980，比例分別約 0.398、0.327。全程保留原始 viewport。

上游原版在搜尋後關閉搜尋框並立刻按 Ctrl+, 時，兩次都沒有打開設定。重新從 Ace 點入後可以開啟，四個成品在兩條路徑都能操作。另用具有明確座標的七點圖測十種引擎，為 nop、nop2 提供位置資料。上游與成品的 patchwork 都顯示七個節點、零條邊，其他九種引擎顯示七點九邊。切回 dot 恢復九條。

**G11 判斷依據。** 按鈕前後的唯讀 V8 執行紀錄見 trace-01。上游對照使用 Y25 內附原版三個來源檔與同份執行資源，以相同 /site/index.html 啟動。upstream/main.js 第 164–200 行執行 Share 與縮址失敗分支，原版第 525–527 行讀回 compressed。四份都保留可見 Share 點擊事件、取得目前 DOT、LZ 字串壓縮、原生 engine 與 compressed 參數、可取用的 URL 欄位和原本的接收分支。原服務請求在成品已省去，直接採用原本機回退流程。Y25、Y24 於 main.js 的 copyShareURL 組裝，Y18 經 reviewURL，Y31 經 review.js 的 share 和 link，編輯與 Share 共用同一組原生參數。每份精確行號載於 results.json 的 shareMethod。

從可見欄位取得原樣 URL 後，按 Copy 觀察回應，另以 Python 位元讀取器解出完整 DOT。先送入乾淨成品，再將相同網址交給內附原版，均為七點九邊與 neato。瀏覽器封鎖規則在第一次導航前生效。工作檔交接的 G07–G09 另以實際下載與新環境驗證。

功能階段每個尺寸各有四份工作檔、兩份工作流程 SVG、六格式原生檔和一份 Raw SVG，合計 156 份。加上視覺階段的 12 份共 168 份下載。XML 逐一讀取 title 與文字，librsvg 以 96 dpi 繪製，Pillow 解碼 PNG，按同狀態 SVG 的標籤座標與箭頭中心確認墨跡並對照原圖。JSON 以 _gvid 回查端點，plain 依引號分欄，XDOT 讀節點與有向邊，PS 讀頁內圖元並以 Ghostscript 繪製。五種文字視圖皆與下載結果一致。

首次讀取 PS 的程式把前言 % styles 當成一個節點。初版讀值保存在 read-01，修正後限定頁面範圍，再讀同一批下載物，結果保存在 parsed-01。原始錯誤、設定入口探索、工具修正與恢復見 operator-log.md。

## 重播

在本目錄執行 `bash replay.sh`。腳本使用專案已安裝的 Node、Playwright 與 Chromium，並使用現場 Python、Pillow、librsvg、Ghostscript 和 ImageMagick。新輸出存至帶時間的目錄。個別測試也可用 `SIZE=320 ALIAS=Y24 node workflow.cjs retry-work`，以 320 寬情境重做 Y24。原始資料都在各批次的成品代號及尺寸目錄中，observed.json 按 UTC 保留事件、實際文字、視窗、截圖、下載與瀏覽器事件。
