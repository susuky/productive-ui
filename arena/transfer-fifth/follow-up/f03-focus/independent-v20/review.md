# SVG-Edit v20 獨立驗收

**FAIL。三個尺寸都有兩個可直接重現的阻擋。** 在既有文字的子節點上移動游標會退出編輯，下一次鍵入遺失。移除選取物件後，調色盤顯示的目標數量與實際套色範圍不符。下列路徑及檔名以本報告所在目錄為準。

## 1　點第二行後，下一次鍵入遺失

開啟 `lantern.svg`。桌面雙擊第一行 Lime，手機觸控 Text 工具再點 Lime。按 Home、→，再點第二行 Abba 第一個 b 的左側，按 8，另存並重開。

| 目標 | 點擊後焦點 | 預期字串 | 畫布、下載與新環境 |
| --- | --- | --- | --- |
| 明確 x/y 的第二行 | body | LimeA8bbaZoo | LimeAbbaZoo |
| 相對 dy 的第二行 | body | Taiwa8n2 | Taiwan2 |
| 同檔的一般文字 | input#text | caca8o77 | caca8o77 |

三尺寸一致。第一例的游標索引從 1 變 5，畫布座標更新到 x=69.046875、y=164，但輸入焦點已離開文字欄。初次混合流程在此後按 Ctrl+Z，退回前一次 Open，得空白檔，見 `final-pointer-320.json` 和 `final-pointer-320-point.svg`。縮短重現時立即儲存，以分離遺失鍵入和另一步 Undo 的影響。

- 證據在 `hit.cjs`、`linehit-390.json`、`linehit-390-after-key.png`、`linehit-390-click.svg`、`dyhit-320.json`、`wordhit-390.json`。每個尺寸均有相應檔案。
- 上游對照 `origin-linehit-1440.json` 同樣失焦且鍵入遺失。v20 將索引 5 對應的游標 y 從 129 改到 164，仍在放開指標時退出編輯。
- 原因在固定 source 的 `packages/svgcanvas/core/text-actions.js` 約 414–424 行。mouseUp 直接比較事件目標與父 text。命中內部 tspan、位移小於 2 時進入 toSelectMode(true)，497 行將輸入框 blur。驗收修正時，點在當前文字之內應留在編輯狀態，接著的字應落在該位置，點外面才退出。

## 2　調色盤保留移除前的選取數量

開啟 `lantern.svg`，展開 Palettes，啟用 Multi-select。依序點紫色矩形 A、褐色矩形 B、再點 A。等候 750 毫秒後，畫布僅 B 有框，面板仍顯示 Fill · 2 selected。點第二枚色票後，面板才更新為 1。原生 SVG 與獨立渲染確認 A 保留 #201980，B 為 #3F3F3F。在只剩一個選取時再移除，0 個框仍顯示 1。關閉 Multi-select，以 A、Shift+B、Shift+A 操作亦相同。

群組、文字與路徑亦可重現。依序選群組的矩形、第一行文字及三角路徑，再點群組的圓及第二行文字。實際只剩路徑，面板仍顯示 3。手機觸控和 Shift 配合觸控均相同。排除後原圖形與各段原字色都得以保留。

- 證據在 `selection.cjs`、`normal-320-one.png`、`normal-320-empty.png`、`normal-320-after.svg`、`shifted-390.json`、`mixed-320-one.png`、`mixedShift-1440.json`。記錄含畫布選框、面板文字與套色後讀回。
- 上游 `origin-oldselection-1440.json` 顯示 Shift 排除後確實剩一個框。色票數量是這次擴充的介面。
- `packages/svgcanvas/core/event.js` 第 748 行呼叫 removeFromSelection。`packages/svgcanvas/svgcanvas.js` 第 995–1019 行移除選框、重建選取陣列，未發出 selected 通知。event.js 第 772 行的通知限定框選模式。於是 `src/editor/Editor.js` 第 682、777 行沒有刷新 `src/editor/panels/PaletteLibrary.js` 第 150 行的數量及色票狀態。選取縮減時應立即以剩餘陣列更新所有使用此狀態的介面，包含空選取。

## 其他驗收結果

| 範圍 | 實際操作及結果 | 入口 |
| --- | --- | --- |
| 配色歷程 | 建立 Sage 87、移動圖形、改名 Spring 6、填色、改色、排序、移除色票、重名匯入 Spring 6 (2)、刪除副本。無修改按儲存後，九步 Undo 及九步 Redo 仍逐一符合原操作。重新載入保留 Spring 6 和兩色。 | `swap-1440.json`、`swap-320-sage.json` |
| 可見填色 | 多選群組、路徑與文字，明確與繼承填色均更新，描邊 #283943、字串及定位保留。一次復原還原各段顏色，重做與重新開啟得到相同結果。Rsvg 320 測件三段字色均讀到 #3F3F3F，原色依次為 #921014、#0050A2、#105410。 | `multiColor-320-fills.svg`、`shiftColor-390.json`、`render-multiColor-320-fills.png` |
| 跨環境 | 另啟 Chromium 程序，載入真實 SVG、匯入下載的 Spring 6 JSON、套色，再中段輸入、復原、重做及續打。三尺寸原生檔皆得到 #EB6523 和 catu8cao77。 | `restart.cjs`、`restart-320-continued.svg` |
| 文件 | 空白→A→復原→重做，移動後另開 B、復原回 A、Save、重做到 B、取消選檔、Save As。Lantern 240×288 和 Lagoon 216×230、檔名、圖層及既有移動都一致。新環境可續編。 | `files-390.json`、`files-390-undo-A.svg`、`files-390-redo-B.svg` |
| 圖形及屬性 | 畫矩形和線，Shift 群組、移動、解散；新增 New Horizon 圖層畫線，重開保留兩層。旋轉 27°、復原、重做與重開回零，未見瀏覽器錯誤。拒絕重複 ID，torch、falcon72 與多位座標可提交和單步復原。 | `draw-320-tools.svg`、`layer-320-layer.svg`、`angle-1440.json`、`idcase-320-attrs.svg` |
| 工具列 | Tab 到 Undo、Redo，Enter 與 Space 連續操作留在按鈕，Escape、滑鼠或觸控回到 body。手機橫滑未誤觸。原生歷程清除原選取，直接按 → 時 x 維持 19；重選後 → 移至 20，指標操作後再選則至 21。需要重選這一步。 | `tools-390.json`、`focus-320.json` |
| 數值 | 逐字、整段插入及系統剪貼簿貼上，Enter、Tab、點其他物件。寬和圓角各 8 種輸入，含小數、px、mm、cm、in、pt、pc、百分比。三尺寸共 48 組單步歷程、下載與重開均符合 96 dpi 換算，依編輯器儲存至小數兩位容差 0.005。cm 顯示下 0.3675 圓角另存 13.89。 | `numeric-320.json`、`rx-390.json`、`recheck-basis-1440-base.svg`、`results.json` 的 units |
| 步進邊界 | 13.625px 上鍵得 14.625，4.4mm 下鍵得 15.629921，負 x 步進連續，Escape 復原草稿。0.375px 寬或 0.125mm 高遇下限仍提交草稿；透明度與角度上下限、零寬、零座標、負座標可存，負寬高拒絕。上游 0.625px 下鍵得到 0，v20 保留 0.625。 | `spin-320.json`、`recheck-bound-390.json`、`recheck-negatives-1440.json`、`final-coord-320.json`、`origin-exact-1440.json` |
| 文字與組字 | 新文字、重複字元、中段新增、剪貼、刪除、正逆選取、滑鼠與觸控拖選、復原後分支均實操。逆選 cacao77 的 [3,6) 取消組字保留方向，接著 Q 得 cacQ7。月、花、珠分次提交；Ctrl 或 Meta 的 Z、Y、Shift+Z 在文字與畫布均沿用文件歷程。重入後重做可續打。其他圖形與色票歷程維持文字範圍。 | `word-390.json`、`phonetic-320.json`、`metakeys-1440.json`、`other-390.json`、`newtext-320-new.svg` |
| 排版 | 父層逐字 x/y 清單經方向鍵、拖曳、屬性、復原重做、儲存及重開續移後間距保留。舊新版本儲存的 tspan 只用鍵盤導覽保留排版與歷程。跨行反白分別落在 y 129–154、164–189。 | `mapcheck-320-continued-map.svg`、`recheck-oldnav-390.json`、`rows-320-cross.png`、`nav-320.json` |

**另有可見的上游限制。** 用鍵盤移到第二行輸入成功時，既有多行及相對 dy 文字合併為單行，分段顏色和定位隨之消失，另存重開沿用單行。Undo 能完整恢復原節點與排版。原上游 `origin-origin-1440-multiline.svg` 同樣合併。固定版 `packages/svgcanvas/core/undo.js` 第 196 行整段指定 textContent。對照 `nav-320-second.png`、`nav-320-changed-both.png`、`nav-320-edited.svg` 和 `render-nav-320-edited.png`。這和第一項的按鍵完全遺失可分別重現。

## 證據與執行

先以自製 SVG 操作並保存 `preliminary.md`，完整操作及首次獨立讀回後保存 `independent-judgment.md`，再看固定 source 定位、比對作者紀錄。作者 `../output/v20/accepted-readback.json` 報告原套件通過，`../output/v20/unit-comparison.json` 的兩版均有 36 項既存失敗。此處兩個阻擋分別用排除後套色前的顯示、文字編輯中點到 tspan 後的下一次輸入裁定。

在 1440×900 使用滑鼠、鍵盤。390×640、320×480 用 Chromium 觸控模擬，tap 或 touchStart、10 次 touchMove、touchEnd，文字及 Shift 用外接鍵盤情境。組字為 Chromium Input.imeSetComposition 和 Input.insertText，剪貼簿用 navigator.clipboard 及 Ctrl+V。測具只觀察 DOM、事件、游標、選取與可見幾何。無頭瀏覽器預設系統 picker 不產生可控制的選檔事件，於載入前停用兩個瀏覽器 picker API，採產品現有 file input 與下載；取消以空選檔清單操作。使用獨立 context 重開，另以新啟動的 Chromium 程序做跨機移轉。所有瀏覽器與本次啟動的本機靜態伺服器均已關閉。

`readback.json` 含 219 份 SVG，包含 2 個自製輸入、7 份上游對照及 210 份固定版下載，涵蓋首輪、重試及空白結果，另有 6 份實際色票 JSON。ElementTree 與 librsvg 2.58／Cairo 96 dpi 均讀取完成，沒有重複 ID。數量是檔案數。每個尺寸的操作結果、單位比較、色票紀錄和首輪停止點見 `results.json`。

首次未完成的路徑均保留。初稿外層是一般群組，正式輸入改為 layer。兩次獨立點擊只選取文字，改用雙擊或 Text 工具。rows 首次依賴的 #south 在文字合併後消失，nav 改以實際父文字進行重開續編。map 屬性欄在歷程後因解除選取隱藏，mapcheck 重新點選。尺寸縮至小於一像素和移至另一圖形下方時，中心點無法再點中，改在縮小前完成其他步驟或點未遮擋處。群組按鈕改用實際工具列入口，偏好選單在選取矩形後重試。各初次 STOP 保存在首輪 JSON 及 `results.json` 的 first_stops。

以安裝好 Playwright、Chromium、系統 Python gi／Rsvg／Cairo 的環境執行下列命令。相同專案結構可省略 SITE 和 UPSTREAM。公開重播時將它們設為含 index.html 的目錄，OUT 使用新的結果目錄。

```bash
SITE=/path/to/site OUT=/path/to/new-short ./replay.sh short
SITE=/path/to/site UPSTREAM=/path/to/dist/editor OUT=/path/to/new-full ./replay.sh full
```

short 產生兩個阻擋、對照及讀回。full 追加既定驗收流程。首次探查檔維持原貌，重播選用已找對入口的流程。各 JavaScript 均經 node --check，入口經 bash -n。
