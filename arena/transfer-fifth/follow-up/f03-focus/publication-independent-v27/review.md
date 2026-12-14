# SVG-Edit v27 與 Arena 第六輪獨立驗收

**兩項未通過。** 手機在 Select 下雙點文字無法編輯，切換 Text 後可完成。Arena 從 Run 換題目再回 Results，頁面、網址和重新整理後的題目各不相同。其餘受測流程可完成，15 份實際寫出的 SVG 全部通過 XML 讀取及 Rsvg 渲染。

本次比對版本為 005b94ad05a31d491f6941c19df33a5647913b56，SVG 目標為 v27。正式測試於 2026-12-14 UTC 進行。第一段桌機操作所讀 SVG 頁面回報 Last-Modified 06:12:35。手機、全新環境續編、桌機鍵盤跨檔寫回又以 06:37:37 的部署實測。中央 Arena 正式頁面逐筆選取時回報 06:37:35。先完成操作並寫下 preliminary.md，再針對這次的實作比對兩個失敗點。

## 1　正式站 SVG-Edit

[實測入口](https://susuky.github.io/productive-ui/arena/candidates/fifth-f03-corrected/index.html)

使用 Linux 獨立 Xvfb、Playwright 的 Chromium 1255 有頭模式。1440 × 900 用滑鼠及鍵盤，390 × 640、320 × 480 用行動版 viewport、touchscreen.tap 與鍵盤。輸入法測試用 Chromium 的 Input.imeSetComposition 先送出組字，再以 Input.insertText 確認中文字。系統 Open 和 Save As 由 xdotool 操作隔離畫面的原生檔案選擇器，首次寫回按下瀏覽器權限提示的 Save changes。只有色盤 JSON 使用網頁的檔案選擇欄位。測試全程保留瀏覽器及產品的原始 API。

### 失敗一　手機從 Select 雙點沒有進入文字編輯

1. 開啟兩層的 B 檔。上層 Ink B 有普通文字 East four 以及 Solar 加上粗體紅色 Wind 的 tspan。
2. 點 Select，在 Wind 的字形上間隔約 115 ms 連點兩下。觀察到選取外框，焦點為 BODY，文字選區停在 [10, 10)。普通字 East four 同樣停在 [9, 9)。390 實際輸入「雨」並存檔，mobile-Bcopy.svg 內仍為 East four。
3. 點 Text 後在同一位置雙點，焦點變為 #text。兩個手機尺寸都能選到 Wind 的 [6, 10)，320 也能選到 East 的 [0, 4)。390 單點可置入游標，接續輸入「紅」及「泉」，Undo、Redo 後分別寫入 mobile-typed.svg 與 tiny-Bcopy.svg。桌機滑鼠從 Select 可以雙擊進入編輯，再雙擊選到 Tide 的 [6, 10)。

可見工具狀態在 tools.jsonl，事件在 touch.jsonl。390 普通字的兩個受信任 touchstart 相差 135 ms，皆落在 plainB，僅轉成 detail 1 的 mousedown、mouseup。切 Text 後才有 detail 2 的 dblclick。截圖可對照 mobile-run-Select-dbl.png、mobile-run-T-dbl.png、tiny-plain-Select-dbl.png、tiny-plain-T-dbl.png。固定版本中的 tests/vendor/svgcanvas/core/touch.js 第 43 至 65 行，把雙點事件的處理限制在 textedit，與這組操作結果吻合。

### 已通過的操作

| 流程 | 可核對的結果與證據 |
|---|---|
| 原生開啟及寫回 | 先開 A，再開 B。選單焦點停在 tool_clear，Escape 後立即存檔或另存。1440、390 初次寫回 B 的權限畫面為 10-prompt.png、mobile-prompt.png。320 直接另存，見 tiny-as.png。 |
| 跨文件 Undo、Redo | 三尺寸都回到 A 的圖層、文字及尺寸，Redo 回 B 的另存檔名。特別以桌機 Ctrl+Z、Save、Ctrl+Shift+Z、Save 驗證 restoreA.svg 為 210 × 180 且 Lunar Tide，restoreB.svg 為 248 × 186 且 Solar Wind。續用 Save As 後把 x 從 24 改為 38，鍵盤 S 僅寫入 restore-copy.svg。 |
| 系統取消 | 兩種對話框各按 Escape，原檔名、圖形、文字不變，後續可編輯。桌機 14-document.png、15-document.png，手機 mobile-cancelled.png、tiny-cancelled.png。 |
| 圖層、幾何及單位 | class=layer 的 Base、Ink 分列兩層，可切換選取圓形。普通群組初次開檔為 Layer 1 下的群組，另以明確圖層標記完成圖層測試。桌機寬 77 → 94，手機 77 → 86，Undo 與 Redo 各還原正確值。84 mm × 67 mm 寫出 317.4803 × 253.2283 px。 |
| 命名色盤 | 新增「河岸」並匯出 own-palette.json，自製 lake.json 匯入「玄湖」。重載仍可選兩者。手機各匯出 mobile-lake.json 及 tiny-lake.json。兩物件同選，填色 #375275、Shift 點描邊 #EDFA9B，可單步復原及重做描邊，見 multi.svg。將「玄湖」改名、重排及移除色塊，匯出 reordered.json 的「玄湖二」。 |
| 文字及 tspan | 桌機 IME 輸入 West two潮聲、Lunar Tide霧。Undo、Redo 保留 Tide 的粗體與 #DE5132。手機 Text 工具的對照結果如上。 |
| 重開續編 | 三組新瀏覽環境分別開 desktop-mm.svg、mobile-typed.svg、tiny-Bcopy.svg。各將高改為 61、匯入另一環境的「河岸」、填色 #DA950F、切 Base 選圓形、把畫布設 3in × 2.5in、Undo／Redo 後寫回。三份 fresh-*-continued.svg 實測均為 288 × 240，矩形中心 RGB 為 (218, 149, 15)，圖層名、粗體及繁中皆保留。 |

原始步驟在 steps.jsonl，觀測在 observations.jsonl，實際檔名與解析資料在 results.json、native-readback.json，渲染圖在 renders/。三份 fresh-*-continued.png 已直接查看。初次系統提示攔住下個選單、儲存偏好稍晚出現及 SVG 文字節點不支援 innerText 的三次測試問題保留在 errors.jsonl。分別以點擊權限、等待初始對話框、讀取 XML 復查。這三筆列作測試操作紀錄。

## 2　中央 Arena

[正式起點](https://susuky.github.io/productive-ui/arena/?view=results&run=sixth-g12)

### 失敗二　切題回 Results 後，相同網址無法重現同一筆

由上方起點點 Run，選 sixth-heat-sheet 與 no-skill，然後點 Results。URL 變成 ?view=results&task=sixth-heat-sheet&arm=no-skill。按重新整理，URL 完全相同，Run 和標題卻改變。在 390 × 640 再測 sixth-label-sheet 及舊 graph-notes，兩個環境結論相同。另於三尺寸經 Blind review、Run 切換舊 graph-notes 再回 Results，均留在第六輪的 Graph Review。

| 時點 | 實際選取 | 畫面標題 | Task prompt |
|---|---|---|---|
| 返回 Results | sixth-g12 · Productive UI · release | Productive UI · release | task-sixth-graph-notes.html |
| 同一網址重整 | queue-v08-no-skill-1 · No skill | No skill | task-queue.html |

正式站證據為 checked-live.json 及 chosen-live-sixth-heat-sheet-{return,reload}.png。本機對照為 checked-local.json 與 chosen-local-*。最初 run 切換記錄在 restore-live.json、restore-local.json。固定版本 docs/arena/arena.js 第 196 至 199 行刪除 run，150 至 156 行只更新顯示頁面，143 至 144 行載入時缺少 run 則選 queue。驗收標準是同一 Results 網址在返回、重新整理及重新開啟都顯示同一個候選、題目和方法。

### 正常路徑的覆蓋

| 實測內容 | 本機 | 正式站 |
|---|---:|---:|
| 第六輪 run 下拉逐筆選取，核對任務、方法、原始資料與候選入口 | 36/36 | 36/36 |
| 三尺寸初始／操作後圖檔，各用瀏覽器請求、讀取 HTTP 200 與實際解碼尺寸 | 216/216 | 216/216 |
| 第二輪同名舊題仍指向原 prompt 及 transfer-second 方法 | 36/36 | 36/36 |
| 靜態表格的三題盲評與重現直連 | 6/6 | 6/6 |
| 三尺寸三題選 active 並抽新匿名配對，圖屬於該題且 A、B 相異 | 9/9 | 9/9 |
| 三尺寸三題的重現命令、方法與 Task brief | 9/9 | 9/9 |

停用 JavaScript 逐一讀取兩輪共六張表格，各 12 筆。三個新任務的實際題目頁首段對應原始 Heat Sheet、Paperform、Graph Review。桌機以鍵盤進入及切換 Run，方向鍵 g12 → g11 → g12。兩個手機尺寸以觸控操作導覽及 New pair，表單選擇使用 Playwright 的 selectOption。各尺寸顯示區寬度與文件寬度相同。grid-*、travel-*、legacy-* 檔案分別保留選取和圖片、使用者操作、舊題與直連資料。

## 3　本機 CLI

在獨立目錄複製 CLI，輸入來自專案原始 arena。第一個錯誤 arm baseline 被拒，記錄在 cli/01.log。依 competitors.json 使用 no-skill 後三題都能 prepare。原始 run.json 直接 evaluate 回報缺少 model、modelSettings、tools。另存 prepared.json，測試 metadata 標記 NO_GENERATION、generation=false、Node CLI only，然後執行 evaluate。三次都指向各自的 transfer-sixth/judging 目錄、prepare-replay.py 和 No score was created。全程未呼叫發佈。

| 任務 | 內容及入口 |
|---|---|
| sixth-heat-sheet | 從零開始的 TASK.md、entries.csv、meet.json、CLUB_RULES.md，規劃入口 index.html，未生成 |
| sixth-label-sheet | Paperform 原題及既有 product/index.html |
| sixth-graph-notes | GraphvizOnline 原題、dependencies.dot 及既有 product/index.html |

## 重播

在本目錄執行 bash replay-svg.sh、bash replay-arena.sh、bash cli.sh。三支腳本各開新的子目錄，保留首輪證據。靜態伺服器只在回環位址使用 18942、18943 埠。SVG 腳本沿用同一 Linux 環境、Chromium 路徑與視窗大小，系統權限按鈕採該環境截圖的實測位置。正式網址重播會讀取當下的網站版本。原始操作腳本已執行，重播封裝另做語法檢查。/usr/bin/python3 readback.py 可僅以現有 SVG 再產生 XML 和 Rsvg 結果。
