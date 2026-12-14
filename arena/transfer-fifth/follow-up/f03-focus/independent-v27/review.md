# SVG-Edit v27 獨立驗收

**PASS。** 依 REVIEW-v27.md 逐項操作，指定主流程均完成。首次失敗、測試修正及兩項既有操作行為列於下方。初判見 preliminary.md，結構化結果見 results.json。首次判斷前只讀驗收要求、通用操作工具與實際畫面／DOM。保存初判後才查 frozen source。沒有讀用其他驗收的結論。

## 環境及資料

在 ../reviewed-v27/site/index.html 以 Chromium 實測 1440×900 滑鼠、390×640 及 320×480 裝置觸控，DPR 1。保留觸控與鍵盤交錯的事件時間、輸入選取、實際控制項焦點、物件及歷史。不改產品狀態，未強制點按、放大視窗或插入延遲以跳過快動作。使用 Chromium 原生鍵盤、Ctrl／Meta 組合、CDP 注音 composition、真實剪貼簿及檔案傳輸。每個 runs/案例/寬度 內有 data.json、events.json 和對應下載、畫面。

- 自製 Pine-Ridge.svg 為 218×304，含 Rivers 圖層、兩矩形、路徑、繼承及覆寫填色的群組、普通字、不同顏色 tspan、兩種多行定位及父層逐字 x/y。Sky-Berries.svg 為 192×174，含 Gravel、Sky 兩層。首份 Larch-Pier.svg 是一般群組，保留作對照。
- upstream.cjs 使用 /home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor 及本版各自真正下載 inputs/original.svg 與 inputs/current.svg。兩者原生縮排和折疊空白均保留，另有緊湊原檔。
- 849 份 SVG 全部經 ElementTree 解析及 librsvg/Cairo 繪圖；三份 JSON 獨立讀取及繪出色塊。853 次全新 Chromium context 重開及繼續編輯成功，含前述兩個原生對照各三尺寸。另 492 次在獨立 Chromium 直接開啟 SVG，檢查實際字形、顏色、幾何。librsvg 在兩個版本的逐字座標範例都把 PIER34 排成一列，Chromium 直接顯示、編輯器重開、XML 座標與矩陣均保留錯落位置。逐字位置以這三種可檢查該特性的觀察判定。
- 讀回資料見 readback/svg.json、palette.json、numeric.json、browser.jsonl、browser/、native/、renders/。853 筆無開檔、續編或瀏覽器錯誤。849 包含最初測試的實際下載，未把所有下載當成彼此獨立的功能項目。

## 三尺寸實測結果

| 範圍 | 核心流程與實際結果 | 代表證據 |
|---|---|---|
| 文件 | 空白→A 與 A→B，直接開選單或選單取得焦點後 Escape 再開，Save／Save As 共 24 組。文件、原生檔名、畫布尺寸及圖層隨鍵盤及工具列復原重做。另交替開 A/B 六輪，每輪連續兩次儲存，再移動並另存。CDP 選檔取消產生可信任 cancel，內容、歷史均不動。 | visible-*、repeat、cancel2 |
| 調色盤 | Tidal Gorge 新增、第一次填色、改名 Otter Falls、移動、改色、排序、刪色、多物件套色、重名匯入 Otter Falls (2)、刪盤。十步逆序再正序還原。無修改儲存停在第八層歷史。重載仍保留。三份 otter.json 均為 #A41E62、#218976，於新環境匯入並修改另存。 | palette、paletteCaret |
| 可見填色 | 單選文字、Multi-select、Shift 滑鼠與觸控。透過群組子物件、tspan、路徑反覆加入與排除。只改選中的可見物件，異色文字、描邊、內容、位置原樣復原，一步重做。 | color-single、color-{multi,shift}-{all,skip,minus} |
| 繪圖與焦點 | 畫矩形、線、組群、移動、拆群、27° 旋轉、復原重做與另存，建立 Iris Coast 圖層再繪圖。ID/class 原欄連點重入、Ctrl+A、替換、Enter／Tab、重複 ID 拒絕、再選另一物件與移動均完成。Toolbar 經 Tab 到達，Enter／Space 連續保留焦點，Escape 或觸控退回畫布。橫滑未執行歷史操作。 | draw2、layers、ids2、nativeId、keyboard、back |
| 數值 | 逐字、整段 insertText 和於另一頁以鍵盤 Ctrl+C／Ctrl+V 的 Chromium 系統剪貼簿。座標、尺寸、圓角含 px、mm、cm、in、pt、pc、百分比。Enter、Tab、離欄、Escape、按鈕／方向鍵即時提交、負座標、負尺寸拒絕、零、次像素、圓角上下界與 ±180° 邊界均測。231 個數值下載樣本依 96 dpi 及畫布軸長換算，原檔與重開均吻合原生序列化精度。 | units2、step、radius2、base-*、bounds、zero |
| 文字與組字 | 既有及新文字、快速重複字、中段打字／刪除、剪貼、正反向替換、跨行、取消及連續注音提交。Ctrl 和 Meta 各自的 Z、Y、Shift+Z、工具列、文字框重入重做與直接續打。另分別復原圖形或色票並維持編輯位置。Undo 後輸入清除舊重做。 | fresh、ime-*、type-*、paletteCaret |
| 定位 | 緊湊、原上游、本版的多行與 dy 文字分別測 Home／End／方向鍵不改歷史、第二行左右點、拖選、雙擊選字、修改復原。文字模式三擊全選。父層 x/y 清單、多行及 dy 都經方向鍵、拖曳、屬性 X/Y、逐步復原／重做與另存。 | direct-*、triple、moved-* |

例：原上游檔中 PIER34 經右移 1、拖曳 (+14,−9)、屬性 (+7.25,−4.5)，原始 x 清單改為 22.25 49.25 72.25 102.25 130.25 146.25，矩陣平移 (15,−9)。直接開啟 runs/moved-up-beads/320/editY.svg，首末字實際起點 (37.25,258.5) 和 (161.25,271.5)，符合預期。畫面另見 readback/native/1440-runs-moved-up-beads-1440-editY.png、runs/ptprobe/320/double.png、runs/type-orchid/390/cross.png、runs/ime-Control-coast/320/canceled.png、readback/browser/runs/direct-up-coast/320/glyphs.png。

## 首試異常、既有行為與實作核對

1. **選單尚未取得焦點時的 Escape**。首次 12 組 Escape 分支有 9 組在儲存前中斷，首試未執行的後段保留在 docs-*/data.json。320 的 docs-A-save-esc 記下 1198.1 ms 點開、1202.2 ms Escape 在 popupToggle、1216.8 ms 首項才取得焦點、1277.7 ms 點擊把選單關閉。原上游 originEarly 兩種手機也出現。visible-A-save-esc/320 為 1240.3 ms 首項有焦點、1259.3 ms Escape、1320.4 ms 重開、1407.9 ms Save 並立即下載。更正流程依首項焦點，無固定睡眠。無 Escape 的快速分支從首次就可直接下載。
2. **物件歷史清除選取**。原上游 origin 和本版都會清除。首次 docs、draw、identifiers、keyboard 在復原後對空選取送方向鍵或找已隱藏欄位，這些不會改動物件。重選目標後再按方向鍵即可移動。packages/svgcanvas/core/undo.js 的 BEFORE_APPLY／BEFORE_UNAPPLY 清除選取，src/editor/panels/TopPanel.js 明確區分鍵盤保留焦點及一般點按失焦。src/editor/EditorStartup.js 另處理文字歷史、保留游標及 Save 後的快捷鍵。手機普通選取模式連點保持物件選取，文字模式才執行字形點位、雙擊及三擊。
3. **測試預期修正**。position-* 首輪漏算父層 transform，移動後又點舊位置，moved-* 改用字形與 getScreenCTM。paint-* 初次提早讀取非同步 JSON 且要求群組本身變色，color-* 以實際色票出現及可見子物件判定。base-* 初始 54 個顯示比較過嚴，兩位小數顯示最大差 0.005 個目前單位，另核原始 SVG 幾何及重開值。原上游 37.75 上鍵得到 38、0.75 下鍵得到 0，本版為 38.75 及 0.75。
4. **測試工具停點**。unit、radius 首次非安全頁無 navigator.clipboard，改用鍵盤剪貼簿，保留可信任 insertFromPaste。一般空檔案清單只產生 change，另以 cancel2 驗證可信任 cancel。extra.cjs 舊 cancel 分支等不到 CDP 事件，已停止，重播採 cancel.cjs。首輪 localhost 讀回無 Playwright filechooser，已停用該程序，保留 readback/reopened*，全量改回同一中性工具的 editor.test。render.py 起初未換算外層 cm 等單位，首輪留存 first-parse.json，render2.py 已更正。上述首輪停點均有對應完成紀錄。

## 重播

在此目錄的平行空白副本內保留相同相對路徑、複製腳本並依次執行，讓已封存事件維持原樣。通用驅動為 common.cjs、harness.cjs 及 ../replay-support/editor.cjs。上游路徑及 Chromium 執行檔採本次主機值。影像與解析使用 /usr/bin/python3 的 gi、Rsvg、Cairo。

```sh
node cases.cjs
node upstream.cjs
node upstream-control.cjs
node visible.cjs
node motion.cjs '^(layers|keyboard)$'
node motion2.cjs
node extra.cjs '^(nativeId|repeat|triple|back)$'
node cancel.cjs
node palette.cjs
node color.cjs
node numeric.cjs '^(step|base-)'
SERIAL=1 node units2.cjs '^(units2|radius2)$'
node moved.cjs
node direct.cjs
node text.cjs '^(fresh|ime-)'
SERIAL=1 node text.cjs '^type-'
node bonus.cjs
/usr/bin/python3 render2.py
node contexts.cjs
node native.cjs
/usr/bin/python3 summary.py
```

首輪原始腳本另含 docs.cjs、position.cjs、paint.cjs、probe*.cjs、entry.cjs、point.cjs、glyph-probe.cjs 等。results.json 的 attempts 同時列出首試及正式重測，明列原始不符與停點。該次瀏覽器與暫用伺服器均已停止。