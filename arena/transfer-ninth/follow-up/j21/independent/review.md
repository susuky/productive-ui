# ASCIIFlow 獨立驗收 · Z02

**通過**。8 個驗收段落完成，產品失敗 0 項，未觀察 0 項。18 份 SVG 在離線瀏覽器全部可讀，198 行與原生輸出逐字相符，30 次拖選複製成功。三個尺寸的復原、重做與分享副本都保留原稿。

試件 B 位於 ../working-touch/site/，凍結於 2026-12-14 21:16:56 UTC。獨立判決於同日 21:33:54 UTC 寫入 raw/independent-verdict.json，隨後才讀作者結論。

## 驗收結果

| 項目 | 結果 | 操作與觀察 | 原始證據（相對於 raw/） |
|---|---|---|---|
| 1．收合與快捷鍵 | 通過 | 6/6 次以 export 或 Escape 收合，自然焦點留在 export。Ctrl 和 Meta 撤銷、Shift 重做、Ctrl+Y 均只改變箭頭，Alt+6 後在 (80,256) 鍵入 X7。原字串在第 3 行，X7 在第 5 行。桌機與 390 寬均從第 3 欄起，320 寬從第 4 欄起。 | natural-{button,Escape}-\* |
| 2．選區與方向鍵 | 通過 | 3/3 原生 Delete 與開關 export 後 Delete 留下完全一致的下框，Undo 還原。原站和本件圈選後單按 → 均有 0/3 移框，接著 Undo 撤回前一筆畫框，屬原站行為。拖曳一格再 Undo 3/3。原站支援的文字游標左右鍵 3/3，AXC 左移兩格鍵入 B、右移一格鍵入 D 得 ABCD，開關 export 後切回文字得到 X678，Undo 保留首行。 | selection-fix-\*、move-B-\*、caret-B-\* |
| 3．未按 Enter 即匯出 | 通過 | 直接開 export 3/3、先切 select 3/3。每種路徑各下載兩種格式，共 12/12 份保留 X7、特殊字元、框與箭頭。含按 Enter 的對照組共 9/9 組，撤銷、重做、重載和新接收者讀回均與原生文字一致。 | format-{direct,select,normal}-\*、receipt-{direct,select,normal}-\* |
| 4．重載與歷史 | 通過 | 三種文字結束方式 × 三尺寸。重載後無面板、焦點 BODY，Ctrl+Z 接 Ctrl+Y 9/9，Meta+Z 接 Meta+Shift+Z 9/9。Tab 到 [undo] 按 Enter 再到 [redo] 按 Space 9/9。手機重載後單點 select 再撤銷重做 6/6。共 33/33 對連續按鍵，中途未開面板。另以原生文字回讀每一步，9/9 組可連續撤銷 X7 和箭頭再重做，換回另一張圖仍為 KEEP。 | pair-\* 的三階段畫面與 events.jsonl、body-\* 的 steps.jsonl |
| 5．手機單次觸控 | 通過 | 兩個尺寸 × 兩種設定等待 × 三個控制項。首輪事件 12/12，等啟動畫面退出後獨立重測 12/12。每次均有一組可信 touchstart、touchend 和一次由頁面產生的 click。text 首次輸入 A&B &lt;C&gt;，export 焦點落在 character set，Undo 使畫布回到空白，Ctrl+Y 恢復原框。 | fast-\*、visible-\*、observations.json 的 timings |
| 6．離線 SVG | 通過 | 18/18 份由實際下載取得。每份在獨立離線情境以 file URL 開啟，只請求該檔。兩種格式各 9 份，198/198 行符合原生文字和預覽，逐字起訖位置按格對齊，行界均在 viewBox 內。字型載入完成，渲染器回報 Source Code Pro 自訂字型。滑鼠實拖後 Ctrl+C 並讀回剪貼簿，A&B &lt;C&gt; 18/18、X7 12/12。 | format-\* 的 \*.svg、\*.svg.json、\*.svg.offline.json、\*-offline.png、\*-label.png、\*-X7.png |
| 7．原生分享與續作 | 通過 | 3/3 組從 files 取分享連結，新情境以唯讀開啟並按 fork & edit 和 fork。副本加 X7、Undo、Redo、重載均一致。另開新情境重讀原分享與重載傳送端，兩處原稿未改，原生文字匯出可用。 | sender-\*、handoff-\*、source-after-\* |
| 8．選單與文字欄 | 通過 | 格式設定切換 40/40 次，含桌機方向鍵、Enter、Space、滑鼠及手機觸控。選項中按 Escape 3/3 次保留原設定，焦點回到 character set，再收合 export 後能接續操作畫布。3/3 次在副本名稱欄以向左方向鍵、Delete 與輸入把 Copy1 改為 CopyX，畫布原文未變。 | format-\*/steps.jsonl 的 arrow-select、pointer-select、menu-Escape，以及 handoff-\*/steps.jsonl 的 input |

## 觸控時序

每格是畫框放手到下一次單點的實測毫秒數，取自同一頁的 touchend 與 touchstart。首輪保留最早的事件，第二輪等啟動畫面消失再開始。兩輪各 12 組，每組都是新圖稿。

| 手機寬度 | 設定等待 | 首輪 text | 首輪 export | 首輪 undo | 可視重測 text | 可視重測 export | 可視重測 undo |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 390 | 20 | 36.5 | 32.4 | 40.7 | 38.6 | 35.7 | 34.9 |
| 390 | 80 | 99.9 | 93.3 | 103.2 | 96.8 | 100.3 | 101.8 |
| 320 | 20 | 41.7 | 36.1 | 43.8 | 37.1 | 39.8 | 39.5 |
| 320 | 80 | 103 | 95.8 | 94.2 | 96.4 | 97.7 | 99.3 |

## 首次觀察與恢復

- 首輪快速操作有啟動畫面遮住截圖。保留 fast-\* 事件與剪貼簿，再以全新工作階段等啟動畫面消失才畫框，visible-\* 留有第一下的畫面。原站手機 text 首觸收到 touchend 卻少了 click，原站補點一次才取得完整對照。兩件試件各自依第一下結果判定。
- 首次圈選復原後，藍色選區仍留在上框。再從選區內起拖會移動原框。保留 selection-\*，在 selection-fix-\* 點空白處取消選區，再圈選同一框。
- 分享副本的名稱欄按 Enter 後對話框仍開著。receipt-normal-\* 保留第一次逾時。handoff-\* 按可見的 fork，完成續改與重載。
- 390 寬的箭頭連著第 8 行框底。body-\* 的初次比對假設 7 行，walk-undo2 在該尺寸出現 3 筆假失敗。以各尺寸原稿還原框底，並交叉核對 format-normal-\* 自己撤銷箭頭的匯出，3 筆都相符。
- 原站 export 無試件的 aria-expanded。arrow-O-native-\* 留有初次誤判。改讀可見的原生複製鈕，原站手機的首次開關事件另存於 move-O-\*，穩定重試存於 origin-ready-\*。
- 首次彙整把 click.isTrusted 當作觸控來源，誤判了 24 筆。原始事件顯示兩次觸碰各有可信起訖，工具啟動時另產生一次 isTrusted=false 的 click。改以觸控來源、啟動次數和可見結果判定。observations-first.json 留存原誤判，當中的 trustedClicks 是 click 總數，正確欄位見 observations.json。

## 操作條件與判讀

Chromium 159.0.8154.6，以暫時回環 HTTP 開啟。桌機 1440×900，手機 390×640、320×480，DPR 1。手機使用 Chromium 觸控模式及鍵盤輸入。以 files 建立 Desk，畫框 (60,160) 至 (250,300)，在 (80,210) 輸入 A&B &lt;C&gt;，箭頭從 (100,330) 至 (220,380)。實際匯出入口為 text／SVG、[preview]、[copy text]、[download SVG]。

原生剪貼簿、文字預覽、SVG 預覽及離線檔交叉比對，包含行尾空白。extended／none 與 basic／# hash 分開下載。離線瀏覽器逐行讀字元起訖位置、字型及邊界，再用滑鼠拖選、Ctrl+C 與剪貼簿讀回。原始輸入在各案例的 events.jsonl，動作、焦點、原生文字與畫面索引在 steps.jsonl，彙整於 raw/observations.json。

共用腳本在 ../../svg-keyboard/final-independent/。原站比對存於該目錄 raw/ 下的 original-native、orig-recover、origin-ready、move-O 和 caret-O 各組。

## 對照作者結論

作者記錄的三尺寸重載歷史、復原重做按鈕、桌機 Delete 與 Undo、兩款手機設定等待 80 ms 後點 text 均重現。原站及修正版選區按方向鍵皆未移動。作者 README 也記錄早期版的結果，本次結論依 21:16:56 UTC 的 working-touch/site 實測。

所有本輪瀏覽器、暫時回環 HTTP 伺服器均已結束。 保持產品與原研究評分原狀。
