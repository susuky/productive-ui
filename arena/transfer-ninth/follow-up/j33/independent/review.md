# ASCIIFlow 匯出面板的 Escape 獨立驗收

**通過。** 1440×900、390×640、320×480 各做四次滑鼠或觸控開啟，Esc 按下的目標全是外層 `export-trigger`。12 次都只開關一次，選中的小框可直接用 Delete 或 Backspace 刪除。另一框的座標、文字和空白逐字符合該尺寸原生刪除結果。每次撤銷還原兩框，Ctrl+Shift+Z 與 Ctrl+Y 均可重做，最後撤銷回原稿。

## 自然焦點與時間

時間取原生按鍵事件與匯出 click 在文件擷取階段的 `performance.now()` 差，單位為毫秒。每次使用者手勢以 Chromium 滑鼠、鍵盤或觸控輸入送出。測具只讀取焦點。

| 視窗 | Delete 立即 | Delete 停留 | Backspace 立即 | Backspace 停留 | 刪除後大框起點與寬高，單位為字格 |
|---|---:|---:|---:|---:|---|
| 1440×900 | 15.1 | 721.4 | 4.3 | 717.5 | (937,291) 14×8 |
| 390×640 | 8.1 | 720.8 | 4.1 | 717.1 | (996,298) 13×7 |
| 320×480 | 8.0 | 721.0 | 3.5 | 714.2 | (999,301) 14×8 |

- 短間隔 Esc 後，兩支手機的焦點落在 BODY。桌機快速 Delete 前回到 export，快速 Backspace 前落在 BODY。停留約 700 毫秒的六次均回到 export。後續均未點畫布或重新聚焦。
- 桌機另以 Tab 後 Enter、Space 開啟，Esc 分別於 3.4、711.0 毫秒抵達面板內的 text，刪除與復原皆通過。三尺寸在 export 按鈕上以 Enter、Space 各開合一輪，每次按鍵各產生一次 click 和一次狀態轉換。
- 兩框從 (45,145) 到 (118,223)、(159,257) 到 (275,390)。單點 select，點 (260,128) 清除上次選區，從 (25,110) 到 (141,234) 圈小框。先在同一圖稿直接 Delete 和 Undo 建立對照，再重新圈選與測試。
- 證據在 `raw/{寬}-focus.json`，配圖為 `-marked.png`、`-settled-after.png` 和 `-restored.png`。例如 [320 選中](raw/320-focus-marked.png)、[刪除](raw/320-focus-settled-after.png)、[恢復](raw/320-focus-restored.png)。

## 中性程序

| 項目 | 結果 | 觀察與原始證據，檔名前綴為 raw/ 與視窗寬 |
|---|---|---|
| 1 關面板後操作 | 通過 | 按鈕或 Esc 關閉後直接撤銷及重做箭頭。Alt+6 後在 (80,256) 輸入 X7，和 (80,210) 的 A&B <C> 起始欄位相同，框線與箭頭不變。見 -enter.json。 |
| 2 選取及文字游標 | 通過 | 兩框結果見上表。原版桌機保留游標對照，修正版三尺寸左右移位覆寫 X7 為 B9，撤銷還原 X7。見 -focus.json、-enter.json、1440-original.json。 |
| 3 未按 Enter 匯出 | 通過 | 每個尺寸各用新的 Desk，X7 後直接匯出或先切 select，逐字比對文字預覽、剪貼簿、SVG 預覽及下載。立即 Undo/Redo 後重開。見 -direct.json、-select.json。 |
| 4 重載與歷史 | 通過 | Enter、直接匯出、先 select 三種路徑各從新頁 BODY 起按 Ctrl+Z 移除 X7，Ctrl+Y 還原。Tab 到 [undo] 按 Enter、[redo] 按 Space 各執行一次。手機另重載再單點 select，以 Ctrl+Z、Ctrl+Shift+Z 復原。見 -enter.json、-direct.json、-select.json。 |
| 5 連續觸控 | 通過 | 12 次均第一下啟動一次。文字能寫入 A&B <C>，匯出能用 Esc 收合，撤銷後能重做框線。見 -fast-{text,export,undo}-{20,80}.json。 |
| 6 離線 SVG | 通過 | 九個下載各用全新離線 Chromium 開啟。含 extended/none、basic/# hash 及先切 select 的 extended/none。逐行文字保留前後空白、特殊字元及 X7。每列 x=18、基準線 y=33+21×行號、每字 9px、邊界內、Source Code Pro 已載入。每次只讀本機檔，以滑鼠拖選 A&B <C>，Ctrl+C、另頁 Ctrl+V 完整一致。見 -direct-basic.svg、-direct-extended.svg、-select-extended.svg 和對應 -offline.json、-offline.png、.txt。 |
| 7 原生分享 | 通過 | 各尺寸重做直接匯出與先切 select 兩條路徑。六次從 files 的 share 讀得連結，另一新工作階段讀回文字，fork & edit、命名 Fork、按 fork，於 (132,256) 加 F2，Undo/Redo、重載與複製均正確。傳送端重載及第三個工作階段重讀原連結，均保留原稿。見 -sender-*、-recipient-*、-unchanged-*。 |
| 8 面板及輸入層級 | 通過 | 文字與 SVG 預覽實際取得焦點後，Esc 關面板並接續畫布 Undo/Redo。原生選單以滑鼠或觸控開啟，方向鍵移到 basic，首個 Esc 收下拉，選單保有焦點、面板仍在。再選以 Enter 確定，Esc 收面板。files 新圖欄位輸入 Draft、游標與退格改至 DraMt，只變欄位，Esc 取消後仍為 Desk。見 -layers.json。 |

### 手機實際間隔

取畫布 touchend 到下一個控制項 touchstart，單位為毫秒。每組三值依序為 text、export、[undo]。

| 視窗 | 設定 20 毫秒 | 設定 80 毫秒 |
|---|---|---|
| 320×480 | 23.2 / 30.2 / 24.6 | 87.1 / 93.1 / 90.7 |
| 390×640 | 19.2 / 25.6 / 25.9 | 81.7 / 91.0 / 92.1 |

## 首次偏差與恢復

- 首輪原生刪除並 Undo 後選區保留。從原起點再拖會把小框移往大框，開面板前圖稿已改。初版測具亦把大框固定成同一字格寬度，且失敗時先收集並清空事件，導致後段統計讀到空陣列。原事件保留在 `harness/{寬}-pairs.json` 及 fail 畫面。改成先點空白，再圈選並核對圖稿，逐尺寸以原生刪除結果比較，事件直接從完整時間序列擷取。原門檻重跑通過。
- 首輪在 fork 對話框輸入名稱後按 Enter，對話框仍在。首輪畫面與事件見 `harness/{寬}-receive-*-fork.png`、`-stopped.png`、`.json`。改以可見的 fork 按鈕完成提交，六條相同分享、續改和重載路徑通過。探查階段已改以 Preview text 的顯示內容定位，share 依 Desk 所在列定位。
- 原生限制單列。原版選區的方向鍵不作搬框判準，方向鍵在文字游標上驗收。Chromium 原生下拉在方向鍵切換時即採用 basic，Esc 收下拉時仍為 basic。此處驗收收合層級、焦點和畫布內容。

## 判定與重現

先存 [blind-decision.json](blind-decision.json)，其後檢視試件來源。toolbar.tsx 的 PanelBtn 在 export 啟用且按 Escape 時呼叫切換，export.tsx 另處理面板內 Esc。程式碼與外層、內層兩組事件吻合。獨立判定維持通過，限此修正與上述相鄰資料，不改既有評分。

在本目錄以 Node 和專案 Playwright 依次跑 focus.cjs、main.cjs、speed.cjs、layers.cjs、recipient.cjs、original.cjs、offline.cjs 可重現。每個腳本用回環臨時連接埠或本機檔，結束關閉自己啟動的瀏覽器與服務。DPR 1，手機採 Chromium 觸控模式，桌機採滑鼠和鍵盤。原始事件列依序為毫秒、事件、鍵或座標、事件目標、焦點、面板狀態與 isTrusted。觸控的 touchstart/end 為瀏覽器輸入，後接產品自行產生的 click。panel 列為 DOM 變更觀察。
