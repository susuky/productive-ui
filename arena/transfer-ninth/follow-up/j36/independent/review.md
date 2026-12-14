# svg-keyboard-z34 獨立複驗

**PASS**　三個尺寸的核定操作通過。手機觸控開啟匯出後，Esc 收合並將焦點送回按鈕，直接 Delete 只移除所選框，Undo 可完整復原。

## 關鍵重現

從 files 建立 Desk。畫兩個大小不同的框，座標分別為 (60,160) 到 (180,236) 及 (218,302) 到 (294,398)。點 select 後先點空白 (278,172)，再從 (30,148) 圈到 (199,259)。單點 export 後直接按 Esc 和 Delete。全程保留瀏覽器自然焦點。

| 寬 | 開啟後焦點 | click 至 Esc | Esc 後面板 | Delete 前後歷史深度 |
|---|---|---:|---|---|
| 320 | BUTTON Text export | 801.8 ms | 關 | 2 → 3 |
| 390 | BUTTON Text export | 816.2 ms | 關 | 2 → 3 |

fresh-esc-320.jsonl 與 fresh-esc-390.jsonl 的 first tap、escape、delete 記錄上表。這兩組觀察腳本的自動檢查僅標記建檔，刪除判定以實際事件、圖文和歷史為準。focus-*.jsonl 另有完整斷言與復原。原版 base-retry-*.jsonl 第一次觸控未產生 click，第二次才開面板。原版 Esc 後面板仍開，Delete 會刪所選框。

## 按流程判斷

| 項目 | 判定 | 實測結果 | 原始紀錄 |
|---|---|---|---|
| 1. 匯出收合與快捷鍵 | PASS | 再按 export 收合後，第一鍵 Ctrl+Z、Ctrl+Shift+Z、Ctrl+Y、Alt+6 皆有效。觸控後 Esc 也能收合。 | `first-*.jsonl`、`replay-*.jsonl`、`fresh-esc-*.jsonl`、`natural-*.jsonl` |
| 2. 選區、Delete、Undo、方向鍵 | PASS | 直接刪除與再次按 export 收合後刪除一致，第二框內容和位置保留。以 Esc 收合同樣生效。文字游標向左兩次、向右一次再輸入 D，ABC 成為 ABD，復原回 ABC。 | `focus-*.jsonl`、`base-focus-*.jsonl`、`fresh-esc-*.jsonl`、`base-retry-*.jsonl` |
| 3. 文字編輯與匯出 | PASS | 三尺寸各測 Enter、直接匯出、切換 select。預覽、剪貼簿與 SVG 保留 X7、原框線、箭頭、A&B &lt;C&gt;、空白和行列。 | `flow-*.jsonl`、`format-*.jsonl`、`offline.jsonl` |
| 4. 重載第一個快捷鍵 | PASS | 三種文字結束方式後直接重載，BODY 原焦點先按 Ctrl+Z，再重做。另測 Tab 到 Undo 後 Enter、Tab 到 Redo 後 Space，以及手機重載後單點 select 接續 Ctrl+Z。其他圖稿保留。 | `first-*.jsonl`、`flow-*.jsonl` |
| 5. 畫框後短間隔觸控 | PASS | 12 組各有一次按鈕 click。文字可接著輸入，匯出展開，Undo 移除剛畫的框且可重做。 | `fast-*.jsonl` |
| 6. 離線 SVG | PASS | 17 份實際檔案全數逐行與原生文字預覽一致。每份在全新離線工作階段檢查字型、字元、邊界、位置與拖選複製。 | `offline.jsonl`、`offline-status.json`、`format-*.svg`、`flow-*.svg` |
| 7. 原生傳輸與副本 | PASS | 新環境以分享連結讀回唯讀內容，fork & edit 命名 DeskCopy，輸入 F8，復原、重做、重載。再由第三環境開原連結、回傳送端核對皆完整。 | `flow-*.jsonl` |
| 8. 選單與輸入欄位 | PASS | 選單支援鍵盤、滑鼠、觸控。Escape 回到選單按鈕並維持原選項，Enter 套用新選項。 | `format-*.jsonl`、`first-*.jsonl`、`flow-*.jsonl` |

## 快速單點

各次用新圖稿，依 touchend 到下一個 touchstart 的原始時間戳計算。下表單位為毫秒。每格對應一次單點，計 12 次。

| 寬 | 設定等待 | Text | Export | Undo |
|---:|---:|---:|---:|---:|
| 320 | 20 | 39.3 | 31.8 | 33.7 |
| 320 | 80 | 95.9 | 103.5 | 100.1 |
| 390 | 20 | 34.5 | 39.3 | 35.4 |
| 390 | 80 | 98.9 | 108.7 | 98.1 |

Text 的第一次點擊後直接點畫布輸入 A&B &lt;C&gt;，Enter 成功。Undo 第一次點擊後框消失，重做深度為 1。review.json 的 rapid_touch 含逐次焦點與點擊數。

## 文字、歷史與檔案

使用 Chromium 159.0.8154.6，DPR 1。桌機 1440×900 以真實 Tab、Enter、Space 及滑鼠操作，手機 390×640、320×480 啟用觸控模式，拖曳和單點均記錄受信任事件。各試件只讀，暫時回環 HTTP 服務及瀏覽器均已結束。

Desk 用 (60,160) 到 (250,300) 畫框，(80,210) 輸入 A&B &lt;C&gt; 後 Enter，從 (100,330) 到 (220,380) 畫箭頭。X7 放在 (80,256)。按匯出文字從第 1 行、第 1 欄起算，A&B 和 X7 分別在第 3、5 行，1440 與 390 對齊第 3 欄，320 對齊第 4 欄。flow-* 共九次新環境傳輸。first-* 加測直接重載以及每個快捷鍵各自作為收合後第一鍵。重新命名輸入欄位中的方向鍵與 Delete 只影響欄位。

flow-* 的 9 份 extended/none，加上 format-* 鍵盤、滑鼠、兩種手機各下載 extended/none 與 basic/# hash，共 17 份。每份另開離線工作階段，只有本機檔案請求。逐一比對 SVG text 與文字預覽，保留尾空白。嵌入字型 ASCIIFlowExport 已載入，字元與行距為 12、24 px，實測最大格點誤差 0 px。每份以滑鼠實拖並 Ctrl+C 讀回 A&B &lt;C&gt; 和 X7，總計 34 次相符。離線畫面見 offline-format-touch-320-basic.svg.png。

## 首次失敗、對照與重測

- **測具預期錯誤**　390 的框高為 8 行，首輪以 7 行預測 Undo。replay 改用同圖畫箭頭前原文。 `natural-390.jsonl`
- **測具中斷**　原生 fork & edit 先開命名對話框，首輪未按其中的 fork。320 的文字起始欄實際是第 4 欄。flow 完成命名並以原文字欄位核對。 `life-direct-{1440,320}.jsonl`
- **錯誤的選區預期**　原版 DrawSelect.handleKey 處理 Backspace 及 Delete，ArrowRight 沒有搬框，也沒有歷史步驟。首輪後續 Undo 誤撤前一操作。focus 改核對 keydown、keyup 皆維持框，以及文字游標覆寫。 `select-*.jsonl`
- **原版觸控初次結果**　原版部分首觸未產生 click。base-focus 明確確認選取工具，再圈選。base-retry 保留第一次失敗及第二次開啟。 `base-select-*.jsonl、base-esc-*.jsonl`

原版與試件都會在焦點留於 export 按鈕時以 Enter 再次啟動該按鈕。移動文字游標再輸入 D，Enter 後文字是 ABD，面板會重新展開。點畫布續編時焦點回到畫布。

盲審後檢視試件內的 bundle.js.map。client/export.tsx 開啟後自動聚焦文字格式按鈕，面板處理 Escape 並將焦點送回 export，與實際事件一致。

盲審判斷先存入 blind-decision.md。本次未使用作者驗收結論，未更改試件、原始首交或評分。模型及實耗 token 無實測值，記為 null。
