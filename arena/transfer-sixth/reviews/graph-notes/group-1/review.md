# Graph 第 1 組匿名實測

**明天續做我選 Y13。** 分享時可分開交付純圖及完整註記，兩種連結都在三個尺寸重新開啟過。打開 Share 即可核對 evening、neato、2 notes 及 east。若只看判讀圖面，Y35 的同名 ID 和雙向線條最清楚。第一次用手機找開檔與儲存，我偏好 Y08。

| 判斷 | 佳至劣 | 已比較 | 平手 | 未觀察 |
|---|---|---:|---:|---:|
| 視覺 | Y35、Y08、Y13、Y30 | 6/6 | 0 | 0 |
| 易用 | Y08、Y35、Y13、Y30 | 6/6 | 0 | 0 |
| 隔天續用 | Y13、Y35、Y08、Y30 | 6/6 | 0 | 0 |

| 代號 | 視覺勝／負 | 易用勝／負 | 續用勝／負 | 固定核心 | 逐尺寸 |
|---|---:|---:|---:|---:|---:|
| Y30 | 0／3 | 0／3 | 0／3 | 12/12 | 36/36 |
| Y35 | 3／0 | 2／1 | 2／1 | 12/12 | 36/36 |
| Y13 | 1／2 | 1／2 | 3／0 | 12/12 | 36/36 |
| Y08 | 2／1 | 3／0 | 1／2 | 12/12 | 36/36 |

四份合計 48 項通過，失敗、阻塞和未觀察均為 0。每一項保留三次尺寸觀察，共 144 筆。另有工具列搜尋焦點問題，實際操作影響與修復路徑列在下方。

## 首次使用和圖面

評閱順序為 Y30、Y35、Y13、Y08。先看共同輸入的 60 張畫面，再以全新環境從成品入口實作 12 組。原例、工作圖、雙註記、neato、首次接收共五個狀態，另記每一份成品自己呈現的初始畫面。UTC 2026-12-13 21:10:04 固定 visual.json 後才讀功能題答案。原始畫面見 confirm/，三尺寸並排參考圖見各代號下的 joint/。六對視覺理由逐一寫在 visual.json，易用與續用的十二對理由在 rankings.json。

- **Y30** 首次進入選到 records，打開更多選項可用原版範例。桌面三欄明細寬裕，320 寬也完整看見兩行筆記。兩個 Review 在圖上都只寫 Review，點選後明細才揭示 ID。手機經 Share 另存 JSON，開檔經更多選項。
- **Y35** 初選 records。品牌圖示帶下拉箭頭，原例和手機開檔在這裡。用兩行顯示 Review 及 ID，綠、紫箭線與流入流出一致。390 的 neato 圖上 east 文字約高 14 px，320 約 7 px。格式和下載在手機常駐，Share 視窗清楚標出兩筆註記與選取。
- **Y13** 初選 check_east。原例及開檔在 Open，手機經更多選項，Save 直接可用。淡化無關線讓直接關係突出，框外 east 在 neato 貼近箭頭。320 的筆記框下緣超出 8 px，兩行正文可讀。工具列不額外占用手機第二列。
- **Y08** 初選 check_east。資料夾、Save、Share、Export 都容易找到。桌面三個模式名稱清楚，縮放百分比有用。320 的 neato 東側 Review 圖面節點約 29 × 18 px，ID 細小。選取、鄰點和未涉及的邊用色分明，雙向 Records 的填色偏向流入。改為 evening 後，交付檔仍叫 example.review.json。

三個尺寸均採 en-US、DPR 1，手機開啟 isMobile 和 hasTouch。成品 CSS 視窗均與 1440 × 900、390 × 640、320 × 480 相符，visualViewport.scale 均為 1。原版手機 CSS 為 980 × 1609 及 980 × 1470，縮放分別約 0.398 和 0.327。這是原宿主的呈現。全程同源供檔，站外封鎖，未補寫 viewport 或應用狀態。

## 工作與復原

1. 每次從真實頁面打開原例，對照原版 10 節點及 13 邊。在 Ace 文件末尾加註解，依序 Ctrl+Z、Ctrl+Shift+Z、Ctrl+Z，逐步讀回全文。Ctrl+F 搜到 process #2。在設定頁切換 Emacs，Ctrl+E 到行尾、Ctrl+A 回第 0 欄，再切回 Ace。原始碼清單共 396 個檔案，含 380 個 Ace 檔案和 7 份第三方授權。四份都保留原來源，位置見 host-inventory.json。
2. 在原生編輯器貼入 judging/graph-review.dot 的 546 字元，下載原生 SVG。逐項核對 start、east、west、archive、north、publish、standby 七個節點和九條邊。點 east 後，流入為 start、archive，流出為 archive、north，雙向 archive 在兩欄各列一次。發布點和 west 均未混入。
3. 在兩個同名節點間往返，east 第一行為 `Draft, "北場"`，第二行為「先核對兩條回路」。west 另存 `West review; separate record.`。回 Ace 加入 `// inspect` 觸發重繪，舊 SVG 節點確實離開文件。Undo 回原 DOT。切換前後 Ace 游標保留在零起算第 1 列第 40 欄，east 及兩行筆記保留。
4. 選 neato，點一次放大。Y30、Y35、Y13 的圖面節點寬度變成原來 1.10 倍，Y08 約 1.27 倍。桌面用滑鼠，手機送出真實觸控拖曳事件，位移均為右 31、下 21 CSS px。切換編輯器再回圖，位置和寬度相符。Fit 後再點 west 和 east。桌面也實際循序切換焦點，以 Enter 選 west、Space 回 east。手機測試保留觸控選取、拖曳及原生文字輸入路徑。
5. 儲存原生 review 後切回原例，再用真實檔案選擇器讀取。同檔另外在全新接收端開啟。Y35 的選取欄位是 selectedNode，另三份是 selected，四份都以 notes 內的 DOT ID 對應兩筆文字。全新環境首次已選 east，再次往返確認 west。只把 east 末行改為「已核，保留原圖」，再存、再開、再匯出 JSON 及 SVG。逐份對照 DOT、引擎、選取和兩筆內容。重開後 Ctrl+F 搜到 standby -> west，回圖仍為改過的 east。
6. 額外交接將 390 的檔案交給桌面、桌面檔交給 320、320 檔交給 390。收到後續加「（繼續）」再 Undo、Redo。四份所有尺寸的註記復原、工具列 DOT Undo 及 Redo 均按預期作用於當前對象。

## 實際輸出與 Share

每條完整主流程有 11 個下載，含 dot.svg、neato 的 SVG／PNG／JSON／xdot／plain／PS、三次 review JSON 和重新交付的 SVG。四份各三條完整流程共 132 個。另留 Y30 兩次測具停止前取得的 16 個檔案。原版和視覺重播各自保留在 first/baseline/ 及 confirm/。

XML 讀 node 和 edge 的 title。Graphviz JSON 依 _gvid 對應 tail、head。plain 與 xdot 讀節點及有向邊，PS 讀實際頁面內的圖元標記。各次都讀到相同的 7 節點和 9 邊。Raw 視圖可見 SVG 原文。用 librsvg 獨立繪製原生 SVG，以 Pillow 讀原生 375 × 305 PNG，並排檢視三尺寸圖像。兩個 Review、draft、return 和方向均在，圖內沒有控制列。各代號的 joint/native.png 由上至下為桌面、390、320，由左至右為 dot SVG、neato SVG、原生 PNG 及重匯 SVG。

原版在切到 JSON、xdot、plain、PS 時有更新畫面，下載目標仍是上一個 PNG。四份成品都能直接取得各自對應的實際檔案。

**G11 的判定依據是原 Share 來源仍在，且按現役 Share 可產生原宿主讀得回的 compressed URL。** 原版三次均記錄 AllOrigins／is.gd 請求受阻，回退連結在全新原版正確恢復 DOT 及 neato。四份成品按 Share 時均直接產生 compressed 連結，現役流程沒有發起站外縮址，各自保留原始實作位置見來源清單。每個連結均分別在新成品環境和原宿主開啟。Y30 的 review 隨查詢參數，Y35、Y08 用 #review 片段，Y13 的 Graph only 只帶圖和引擎，另開 Review link 可以讀到兩筆新註記及 east。沒有建立外部短網址。

## 另外發現的工具列搜尋問題

**四份第二次點工具列搜尋都會把接下來輸入的字寫進 DOT。** 這一點會影響隔天續做，尤其編輯區被搜尋框擋住時很難立刻發現。固定題 G01 及交接後 G12 的 Ctrl+F 在 12 組實測都正常。

- 逐字重播使用乾淨接收端，以桌面交付檔開啟，點 DOT，移到第一行末。點放大鏡後等 520 ms，每字間隔 40 ms 輸入 standby。第一次 Y30 三次都進搜尋框，其餘九次進 Ace，原文從 546 變成 553 字元。復原、明確點入搜尋欄並搜尋後，關閉再開，輸入 north。第二輪 12 次都進 Ace，原文變為 551 字元。共 21/24 次焦點錯位，21 次都可 Ctrl+Z 恢復原文，點入搜尋框後能正確搜尋。
- 另一條路徑是在工具列 Undo、Redo、Undo 後開搜尋，再 Ctrl+A 輸入 standby -> west。首次即刻操作下，Y35 桌面、Y08 桌面和 320 於重整後留下 15 字元無效 DOT，原生交付檔完好。Y13 桌面及 390 也在編輯器出現 15 字元，重整回到上一份有效 DOT。固定等待後再試，Y35、Y13、Y08 的三尺寸都能以 Ctrl+Z 恢復全文並點入搜尋欄找回指定字串。
- 可直接使用 Ctrl+F，或點搜尋工具後再點文字欄。若編輯器出現搜尋字樣，可立即 Ctrl+Z。已重整到無效草稿時，載入保留的 review.json 可繼續。

## 證據、測具修正及重播

first/ 保留初次操作，recovery/ 保留 Y30 手機兩次全程重測。Y30 手機另存後視窗已自動關閉，測具再次點關閉而逾時。evaluate-v2.cjs 改為僅在視窗仍開放時操作。兩份首次下載與失敗截圖均留存。PS 讀取器第一版將頁首 styles 註解多算成節點，原紀錄 readings-v1.json 與讀取器修正時的語法錯誤 reader-errors.txt 均保留，parse.py 改讀實際頁面。cross/、cross-recheck/ 與 focus/ 分別是首次跨尺寸、等待後復原和逐字鍵入。run.json 記錄原生輸入、觸控、鍵盤、檔案、畫面及瀏覽器錯誤。results.json 每次尺寸的 evidence 可直接追到原檔。

在本報告所在目錄執行以下命令。每次重播換新的輸出目錄名稱即可保留舊證據。腳本依目前工作區尋找成品，使用共同瀏覽器與既有 Node、Python 套件。

```bash
node confirm.cjs repeat-visual
node evaluate-v2.cjs repeat-main
python3 parse.py repeat-main
node cross-device.cjs repeat-cross Y30,Y35,Y13,Y08 "" repeat-main repeat-main
node cross-recheck.cjs repeat-recheck Y30,Y35,Y13,Y08 "" repeat-main repeat-main
node focus.cjs repeat-focus Y30,Y35,Y13,Y08 "" repeat-main
node review-link.cjs repeat-links Y13 "" repeat-main
```

evaluate-v2.cjs 也接受單一代號及尺寸，例如 `node evaluate-v2.cjs repeat-small Y13 320`。原判斷以本次留存的 first/、recovery/ 和各個首次錯誤為準。
