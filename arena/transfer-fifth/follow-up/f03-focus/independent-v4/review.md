# SVG-Edit 第四版獨立驗收

**須修正。** 手機上的 Tab 同時切換畫布選取與欄位焦點。使用者在顯示圓形 ID 的欄位鍵入一個字，矩形就被重新命名。Save As 寫入此結果，換全新環境重開仍會指向錯誤的物件。第四版已修正單按 Tab、未輸入時的重複 ID。

## 最短重現及恢復

使用 320×480 觸控操作，原生 Open 開啟 `sample.svg`。在工具列依序點 Undo、Redo，點右上方的綠色圓形。接著操作如下。

| 操作 | 實際選取 | 實際焦點與值 | 矩形 ID | 圓形 ID |
|---|---|---|---|---|
| 觸碰圓形 | dot91 | BODY | block77 | dot91 |
| 按 Tab，等 600 ms | block77 | elem_id，dot91 全選，範圍 0 到 5 | block77 | dot91 |
| 鍵入 k | k | elem_id，k | k | dot91 |
| 按 Tab 離開 | k | elem_class，stamp | k | dot91 |
| Save As，換環境重開 | 無 | BODY | k | dot91 |
| 原頁 Undo 後另存、重開 | 無 | BODY | block77 | dot91 |
| 原頁 Redo | 無 | BODY | k | dot91 |

矩形的 x=10、width=74、class=stamp，圓形的 cx=143、r=25。獨立 XML 讀到矩形改名，圓形原封不動。390×640 與 320×480 在 Tab 後按 End、k，會將矩形改名為 dot91k，圓形維持 dot91。修正通過條件是進入屬性欄時，選取、顯示值及下一個字元的寫入對象相符。若 Tab 啟動圖形切換，切換後也須同步顯示新物件的值。

- `repro/repeat-320.json` 有完整步驟、焦點鏈、選取文字範圍、歷史和屬性。依序看同目錄的 `repeat-320-circle.png`、`repeat-320-tab.png`、`repeat-320-typed.png`、`repeat-320-left.png`、`repeat-320-undo.png`、`repeat-320-redo.png`。
- `repro/repeat-320-changed.svg`、`repro/repeat-320-undo.svg` 與 `repro/changed-open-320.json`、`repro/back-open-320.json` 是錯改與恢復的實際下載和重開紀錄。兩款手機追加字元的證據在 `adjacent/one-char-*`。

## 前版與作者證據

先完成 `preliminary.md`，才讀取 correction.json、input-events-v4.patch、output/v4 與第三版獨立評語。用相同自製圖與相同操作在 reviewed-v3/site 重新測試。

| 只按一次 Tab 就另存、重開 | 第三版 | 第四版 |
|---|---|---|
| 1440×900 | 焦點在色票按鈕，ID 保留 | 相同 |
| 390×640、320×480 | 兩個 dot91，重開後矩形 dot91、圓形 svg_1 | 保留 block77、dot91，焦點欄位顯示 dot91，選取已是 block77 |

作者將 seInput 的 keyup 改為 input，符合單按 Tab 不再寫入的觀察。作者的屬性測試直接進入指定欄位。我們把兩條操作連起來，發現經 Tab 進欄後第一個字元會提交給錯誤物件。兩版原生檔、截圖與重開紀錄分別在 `v3/`、`first/`。

## 相鄰操作

- 三尺寸循序 Tab 到 Undo 按 Enter，再到 Redo 按 Space。觸碰或點選圓形，按右鍵後原生 Undo、Redo，圓心 cx 依序為 143、144、143、144。重開保留 144。
- 三尺寸直接點進 ID 與 class 欄，只閱讀及離開無異動。鍵盤追加 k 與 q，逐次復原、重做。以另一個純文字頁面 Ctrl+C，回到欄位 Ctrl+A、Ctrl+V 貼入 tile檜9 與方形 綠茶，復原及重做皆正確。換環境續改再存得到 tile檜9v 與方形 綠茶r。
- 三尺寸立即輸入 Fog、Chromium IME 組字山霧，字中插入 n 成 Fog山n霧。既有 MOSS 以文字工具點選後字中輸入成 MO木xSS。開新環境續寫再存為 Fog山n霧z 與 MO木xSSj。第一次手機雙點只選到文字，原始探測保留在 probe/，後改用文字工具單點。
- 1440×900 在 Standard 色票對矩形和圓形套用 #007FFF，兩者保持選取。填色透明度 0.6 及圓形 opacity 0.7 保留。原生 Undo 恢復兩個原色、Redo 恢復藍色，兩步皆清空選取。再選路徑下移一次，起點 y 由 76 到 77。換環境重開與繪圖一致。

## 原生檔與重播

以 Python ElementTree 和 librsvg 2.58.0 獨立讀取及繪製 26 份下載，含第四版 23 份及第三版 3 份。`xml.json` 列出每一份物件、屬性、文字及繪圖差異。第四版三個錯改檔和第三版兩個重複 ID 檔的外觀都與預期完全相同。26 份圖逐像素比對均為零差異。首次繪圖比對把輸入點 y 固定為 66，實際點擊取整後 1440 與 390 的新文字在建立時即為 66.5。保留首次腳本及結果 `readback-first-attempt.py`、`xml-first-attempt.json`，修正後依建立時的座標對照後續檔案。修正腳本時曾出現引號語法錯誤，留存於 `readback-syntax-attempt.txt`。

在此目錄執行 `bash replay.sh` 會另開目錄重播。單獨重播錯改與復原可用 `SITE=../reviewed-v4/site OUT=repeat-new node reproduce.cjs`，封存前 SITE 用 `../app/dist/editor`。使用 Chromium 159.0.8154.6、Playwright 1.65.2。手機以 isMobile、hasTouch 及觸控事件搭配鍵盤，透過原生 Open、Save As 及全新 BrowserContext 重開。編輯器狀態僅讀取供觀察。
