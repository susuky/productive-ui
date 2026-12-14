# SVG-Edit v14 獨立驗收

**FAIL。選取含有自訂填色的 tspan 文字時，色票看似套用成功，但畫面與原生 SVG 仍保留舊字色。** 三個尺寸各用 Multi-select 和 Shift 操作都能重現。手機兩種模式實際使用觸控。

## 交付證據

- 最短對照可直接開啟 [原生 SVG](phaseE/320/tspanMulti/colored.svg)、[librsvg 畫面](phaseE/320/tspanMulti/colored.png)、[新環境重開畫面](phaseE/320/tspanMulti/reopened.png) 及 [逐步動作與狀態](phaseE/320/tspanMulti/record.json)。
- [初判](preliminary.md) 在讀取固定版的 678 份來源檔案清單前寫入。其後只在固定版查閱相關實作。初判的選單觀察已於下文補充。
- [結果索引](results.json) 列出案例、操作紀錄、原始檔、下載建議檔名、失敗實值、畫面與未納入主計數的首次嘗試。[獨立輸出索引](renders.json) 涵蓋 249 份 SVG，包含早期重測樣本。每個 record.json 的 actions 是執行順序，states 是具名觀察點，checks 含預期值及實際值。

| 實際 CSS 尺寸 | 主案例 | 通過／檢查 | 產品差異 | 原生 SVG／調色盤 JSON | 主流程頁面及主控台錯誤 |
|---|---:|---:|---:|---:|---:|
| 1440×900 | 21 | 493／499 | 6 | 61／2 | 0 |
| 390×640 | 21 | 494／500 | 6 | 61／2 | 0 |
| 320×480 | 21 | 494／500 | 6 | 61／2 | 0 |

共 63 個主案例，1,481／1,499 項檢查通過，沒有中斷。18 個失敗觀察都對應同一個可見色差。額外快速開選單壓力測試與驅動校正分開記錄。

## 重現與根因

1. 開啟 Echo.svg。框內兩個矩形屬於同一個群組，Echo 與 Luna 是同一個 text 的兩個 tspan。左矩形和 Echo 自帶 #FC4400，右矩形和 Luna 繼承父層 #856421。
2. 點左矩形，展開 Palettes，開啟 Multi-select 後點 Echo。第二個案例用 Shift 加滑鼠或 Shift 加觸控點 Echo。兩者皆選到 brace 與 poem。
3. 點 #007FFF。另存 colored.svg，Undo 還原，再 Redo，另存 redone.svg。於全新環境開啟第一個下載檔，點 Echo 再按右方向鍵，另存 continued.svg。
4. 三尺寸、兩模式的 18 個輸出經系統 librsvg 渲染，Echo 各有 113 個純橘色像素、0 個藍色像素。兩個矩形各 2,405 個藍色像素，Luna 有 103 個藍色像素。計數只取不透明純色像素。Undo 可還原起始色，Redo 重現相同漏染。最初用自訂 Violet Tide 色票替 Pebble.svg 中的 Joey 填色，也在 phaseD 的 multi 與 shift 兩組原生 included.svg 重現。
5. 固定版 src/editor/panels/PaletteLibrary.js 第 185 行轉交 BottomPanel.js 第 170–183 行，最後呼叫 packages/svgcanvas/core/elem-get-set.js 的 setColorMethod。第 429–437 行對 g 使用 walkTree，對已選 text 只把父元素送入變更。原生檔保留 poem 的新 fill 與 hard 的舊 fill，hard 明確指定的色彩優先。修復驗收應涵蓋選取 text 的明確子色、繼承色、未選物件，以及一次 Undo 恢復原來的明確值與繼承關係。

## 操作範圍

進入 reviewed-v14/site/index.html。Playwright 使用現有 Chromium、en-US、DPR 1，手機設 isMobile 與 hasTouch，逐案例觀察 innerWidth、innerHeight 和觸控能力。靜態路由、原生檔案選擇與 Chromium 啟動沿用允許的 helper。透過點擊、tap、Input.dispatchTouchEvent、鍵盤、真實下載與新 context 操作。讀取 DOM、可見填色、文字位置、選取與歷史，不注入產品狀態。所有鍵入使用連續原生事件，沒有額外的固定延遲。工具列移動及版面讀取使用逐幀觀察。程式未使用 force 點擊。

| 案例所在目錄 | 實際操作與判斷 |
|---|---|
| first／IME、newText | Lua 即時鍵入、游標插字、取消注音、連續提交藍與光，另建 V3ibe深海。用 Chromium Input.imeSetComposition 與 Input.insertText 送出組字。在文字焦點及離開後各自按 Ctrl 和 Meta 搭配 Z、Y、Shift+Z，另測工具列。每次復原一筆提交，重開可續編。 |
| phaseA／arrowList、explicit、relative | Beat 的 JAZZ 有四組 x/y。下移、拖曳、X 改 23、Y 改 33，各步 Undo／Redo。下載文字保留座標清單與矩陣，重開可再移動。另測 Harp／Oboe 明確分行及 Horn／Wind 相對 dy，先原生另存再於新 context 開啟。Home、End、四方向鍵保留位置與歷史，實改可復原版面，整段平移後重開續打。 |
| phaseA／document、phaseF／layers、phaseH／blank | 未命名空白、Pebble 186×166、Beat 179×151 互切及復原重做，測試空白原生 Save、另存、取消選檔、檔名、內容與重開。另用 Panel 建 Seafoam 圖層，改名 Spray 並繪線。切到單層後復原兩層、下載、重做、重開續畫。取消選檔由檔案選擇器回傳空清單，無頁面錯誤。 |
| phaseB／identity、toolbar | 重複 ID stern 保留 tile，合法 glint97、class「kelp sun」、X 112、Y 105 均逐字送出。Enter／Tab／直接切物件及方向鍵後，各步可復原、重做。原生 identity.svg 已讀回。Tab 到 Undo 後 Enter、Space 連續執行，Tab 到 Redo 後 Space、Enter，焦點留在各自按鈕。Escape 退出後重選可用方向鍵，滑鼠及觸控直接離開工具列。手機在 Undo 圖示開始橫滑，捲動而未執行歷史。 |
| phaseB／unitsInsert、unitsPaste，phaseC／unitsType、spin，phaseH／allReadback | 逐字、整段 insertText、另開純文字分頁以 Ctrl+A、Ctrl+C 及回編輯器 Ctrl+V 的 Chromium 剪貼簿，分別提交 px、mm、cm、in、pt、pc、百分比，輪替位置及尺寸。每筆對照 96px/in、72pt/in、6pc/in 與畫布基準，檢查一次復原、重做、原生檔。63 筆全在新環境重新開啟及續編，讀回容差 0.011px。另測小數鍵盤及微調鈕、合法單位草稿、Escape、寬度最小值 1、角度最大值 180。 |
| phaseG／geometry | 直接拖矩形、改 53.75×41.25 及位置、旋轉 27°、復原、重做，下載保留有效 rotate。另畫斜線、Shift 多選、群組、移動、另存、解組與復原重做、新環境繼續操作。 |
| phaseD／order | 建 Violet Tide → 填矩形 → 改名 Fog & Fern → 移另一矩形 → 改色 → 排序 → 填另一矩形 → 刪一色 → 匯入原色盤 → 刪色盤 → 移物件。11 次 Undo 及 11 次 Redo 逐步比對色票名稱、順序、色碼、圖形位置填色、文件尺寸與檔名。無修改儲存未新增歷史。相同儲存環境再開分頁持續保存，重名匯入加 (2)。新 context 匯入實際 edited.json，套色另存，再次全新開啟並續編。 |
| phaseD／multi、shift，phaseE／tspanMulti、tspanShift | 透過不同子物件加入及排除同一群組，tspan 命中 text，單一路徑、矩形及圓形均測。排除物件不變，選中的矩形及圓形一筆上色與還原。重新選入自有字色的 tspan 時發生本次 FAIL。 |

Python ElementTree 獨立檢查原生 XML、ID、尺寸、圖層及輸出值，系統 librsvg 和 GdkPixbuf 實際渲染。包括早期嘗試的 249 張 SVG 都能解析及渲染，無重複 ID、NaN、Infinity、undefined 或意外空白圖。原生下載留在案例資料夾，檔名轉為測項名以區別先後，原生建議檔名留在 downloads。

## 首次紀錄與額外觀察

- p1.log、p2.log 記錄手機連續兩次 tap 只會選取文字。第一次未進入文字框就鍵入 tango，其中 n 觸發新文件對話框。改用文字工具後點字立即輸入成功。桌面 dblclick 有效。屬使用路徑差異。
- early.log 的桌面選檔等待逾時中止第一輪，first 另留當時的選單錯誤。主流程同步等候點擊與檔案事件，按鈕按下後若觀察到選單處於關閉狀態，記錄畫面並再點一次。phaseH 的 fastMenu 記錄快速 Open 後桌面四次都還處在 opened，這時再按主按鈕會將其關閉，初判所稱「第一下未打開」由此修正。phaseI 改成直接使用已顯示的選項，桌面第 3 次仍有一次 filechooser 等待逾時，兩個手機各四次順利。故保留為快速連續切檔的額外觀察，現有證據不足以歸因於產品。正常 Open、Undo、Redo 和原生下載皆已逐項完成。
- first 的文字初測以局部字形位置判斷移動，忽略 transform。phaseA 使用文字與畫布的螢幕矩陣換算後，字形位置及持久化均正確。
- phaseB 的單位箭頭初判使用輸入單位增減，實際依畫布 1px 進位。9.45mm 下調成 34.72px，1.375pc 上調成 23px，與 seSpinInput.js 第 74–84、159–168 行的當前文件單位相符。逐字案例中矩形中心因重疊被 iris 遮住，phaseC 改點仍可見的左上區域。
- phaseE 使用水平線時 Playwright 把零高的線判成 hidden，圖形確實已寫入檔案。phaseF 改畫斜線。初次群組驅動用錯按鈕 ID，後改為實際的 tool_group_elements。桌面半像素畫布原點以輸入事件的像素精度比對。phaseF 另存後選取已清空，phaseG 重新點群組子物件再解組。這些首次紀錄均保留。

## 重播

在此目錄執行 `bash replay.sh color` 可重跑三尺寸的兩種 Echo 對照，或執行 `bash replay.sh` 產生整套主案例與補充測試。每次輸出寫入此目錄下新的 replay- 開頭資料夾。完整重播使用本次確認過的操作，不重演早期驅動錯誤。原始腳本、日誌及樣本都保留在本目錄。

短程入口已實跑一次，見 replay-color.log 與 replay-DtX65Lkj。另產出 18 份獨立渲染及原生檔，均再次重現相同問題，這一輪未重複加入主計數。
