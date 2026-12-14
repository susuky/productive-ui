# SVG v27 作者驗證

手機雙點可選取整個單字，接著輸入、復原、重做、另存及重開均保留正確的文字與位置。桌面快速開檔後另存時，先前選單的延遲關閉也已修正。最終建置的 96 組作者測試、49 個單元測試與 111 份原生檔案讀回全數通過。原始契約的獨立驗收交給新 Reviewer。

## 重新操作 v26

自製 `orchard.svg` 包含緊湊三行文字、相對 dy 與絕對 x/y、明確及繼承填色、單行文字、矩形、群組與路徑。透過上游 `arena/transfer-fifth/inputs/svg-palettes/app/dist/editor` 實際開啟及 Save As 取得 `old-orchard.svg`，保留原生縮排與折疊空白。上游下載成功後另有讀取空檔案控制代碼的 name 錯誤，紀錄於 `legacy.log`。

凍結的 `reviewed-v26/site` 在 390×640、320×480 用兩次 touchscreen.tap 點選第二行 quince，輸入 X 都會得到 silver quinXce。用 Chromium Input.synthesizeTapGesture 的觸控雙點選第三行 winter，結果皆為 wiXnter gala。四組觸控都沒有選字。相同手機視口與 1440×900 的滑鼠對照均選到整個 quince。詳見 `baseline/*/trace.json` 與 `baseline.log`。

## 修正

- `packages/svgcanvas/core/touch.js` 保留原先的按下、移動、放開與修飾鍵傳遞。放開後根據文字編輯器實際算出的游標位置識別連點。在相同文字目標、相同插入位置、間隔 350 毫秒以內且兩次落點相距 8 CSS 像素以內，才累計點按。每次接觸最長 350 毫秒。第二次產生 dblclick，第三次以 click 的 detail 3 全選。拖移、取消、多指、輸入、按鍵、失焦及不同插入位置會中斷連點。這讓快速點同一字形左右半邊仍可分別定位。
- `packages/svgcanvas/core/text-actions.js` 將畫布游標設為 pointer-events none。最早一版在窄字 i 的右緣，桌面放開滑鼠或手機第二次按下會打到游標本身，導致離開文字編輯。`gestures-1/` 14／18 保留這四個錯誤，`gestures-2/` 同組 18／18。原有字詞分段、文字輸入與文件歷史直接沿用。
- `src/editor/components/sePlainMenuButton.js` 在編輯器的主選單元件略過 Elix 選取閃爍。原有 PopupListMixin 在 mouseup 後等待 Menu 的兩段 75 毫秒動畫，再執行關閉。使用者按 Escape 關閉並重新打開後，前一次的關閉動作會誤關新選單。修正保留原有選單項目、點擊和原生 Open／Save／Save As，未改動套件。
- `tests/unit/touch.test.js` 使用既有測試環境，驗證從 tspan 冒泡的事件次序、完成點按次數，以及改變插入位置、輸入、拖移、取消、間距或間隔造成的中斷。

## 桌面選單的首次失敗與對照

最初 `shapes-1/` 17／18，測具在選單尚顯示時再按主按鈕，導致畫布被重新開啟的選單擋住。改以 Escape 關閉後繪圖通過。早期 `matrix-1/` 曾通過 39／39，另一次桌面快速開檔並立即另存發生下載逾時，見 `matrix-menu-first.log`。補記開闔狀態後，`matrix/1440-seed/trace.json` 確認選單自行收合。當次 34／37，另兩次缺少前一步的原生來源，兩次依賴該來源的重開未執行。`verified/` 先點一下矩形再匯出來源可通過 39／39，這條不同操作另存作對照。

以同一檔案及瀏覽器操作重現 Open → Escape → 立即再開主選單 → Save As。`menu-baseline/` 中凍結 v26 與只修文字版均為 0／4。v26 在 Open 滑鼠放開後 64.4 至 68.6 毫秒由 Escape 關閉，126.7 至 131.0 毫秒重新展開，154.1 至 158.6 毫秒再度意外關閉。修正後第一次關閉在 0.3 至 1.2 毫秒內完成，原腳本 4／4、強制輸入 Escape 再開 4／4，見 `menu-timing.json`。最終 `final-text/` 回到原來的直接 Open → Save As，無中途選物件。無額外睡眠或重試下載。

## 最終建置的原生驗證

Chromium 159.0.8154.6 使用 1440×900、390×640、320×480 CSS 視口。兩款手機採 isMobile、hasTouch 的 Chromium 觸控模擬，以可信 touchstart／touchend、原生拖移、鍵盤與組字操作。中立 helper 將靜態頁路由到本地建置，測試觀測器只記錄 DOM、焦點、反白範圍與事件。各測試使用獨立瀏覽器環境，重新開啟段再啟動新 Chromium。下列 96 組均無頁面或主控台錯誤。

| 最終資料夾 | 通過 | 已執行操作 |
| --- | --- | --- |
| final-reproduction | 7／7 | 原先四組手機失敗與三組滑鼠對照，選字、直接替換、Undo、Redo。 |
| final-text | 39／39 | 三份原生來源、18 組緊湊／舊版／新版與兩種行定位、18 組新程序重開續編。以實際字形座標、反白位置、可信 beforeinput、控制鍵及 Meta 歷史、存檔後立即續打驗證。 |
| final-gestures | 18／18 | 左右半字、窄字邊界、跨行正反拖選、三連點全選、單行改寫與新分支、注音取消與提交後復原重做。 |
| final-shapes | 18／18 | 矩形、拖移、線段、Shift 與 Multi-select 對群組子節點、tspan 和路徑加入／排除，已排除群組維持原色。一次 Undo／Redo、另存及重開移動。 |
| menu-fixed、menu-explicit | 8／8 | 桌面快速開檔後立即另存，包含明確 Escape。 |
| final-burst | 6／6 | 三種尺寸各連續五次交錯 Save、Save As。每次收到下載就 Ctrl 或 Meta 復原／重做，直接續寫 ABCDE。各自全新瀏覽器重開後得到 ABCDEF 再儲存。 |

`final-readback.py` 獨立以 ElementTree、Rsvg 2.58 與 Cairo 96 DPI 讀回最終候選 110 份原生 SVG 和上游原生 1 份。逐份檢查 218×178 畫布、圖層、四行實際文字、tspan 位置、填色、描邊、矩形像素及四行可見墨跡。新增圖形另核對座標，允許原生點按四捨五入的 0.5 像素差距。111／111 通過，詳見 `final-readback.json` 與 `final-renders/`。

## 可重播資料

`before/` 保存四份完整修改前檔案，`touch-word.patch` 為可由 app 根目錄套用的差異，`patch-dry-run.log` 記錄四檔預演。最初單元測試的物件換行格式錯誤保留於 `standard-pre.log`，調整換行後由 `build-menu.py` 執行四檔語法、Standard、Vitest 和 npm 離線建置，命令與退出狀態見 `build-execution.json`。既有 Vite 組態棄用提示和兩個空文字測試中的模擬節點轉換提示保留於日誌。

重播以 `output/v27/` 為工作目錄，沿用專案現有相依套件及上游下載檔。以下指令採用新輸出目錄。原始失敗與獨立審查目錄保持不變。

```sh
node reproduce.cjs v26 replay-v26
node reproduce.cjs app replay-app
node matrix.first.cjs replay-direct
node gestures.cjs replay-gestures
node shapes.cjs replay-shapes
node menu.cjs replay-menu app
node menu-escape.cjs replay-escape app
node burst.cjs replay-burst
```

第一行重現舊版四個手機錯誤時會以狀態 1 結束。正式結果僅計最終建置，前幾版與測具失敗分開保存。
