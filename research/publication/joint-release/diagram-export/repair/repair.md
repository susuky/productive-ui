# 圖稿匯出修正與重播

**兩項缺陷已先重現，再用相同資料逐項驗收。** 以竹風書房三方調閱圖實測，同目錄品牌檔兩次都保留原文，正文跟隨 1000、1280 px。1180 px 寬圖匯成 1000 px 版面，右側「館際調閱中心」、送出及回覆端點、分支框都在實際 PNG 內。

## 首次失敗與修正後結果

| 觀察 | 首次重播 | 修正後 |
| --- | --- | --- |
| 475 字元的 [品牌原稿](inputs/brand.css) | 首次變成 [3057 字](before/repeat-1000/styles.css)，重跑變成 [5639 字](before/repeat/styles.css) | [首次](after/repeat-1000/styles.css)及[重跑](after/repeat/styles.css)均為 475 字元，UTF-8 內容完全相同 |
| 同目錄 1000 → 1280 | [第二次正文](before/repeat-1280-1280.png) 1000 px，兩側各留下 140 px | [第一次](after/repeat-1000-1000.png) 1000 px、[第二次](after/repeat-1280-1280.png) 1280 px |
| 品牌與樣式檔 | 第二次讀到上次版寬，產生 1280、1000 兩條規則 | 新的 [diagram.css](after/repeat/diagram.css) 只含當次版寬。[HTML](after/repeat/index.html) 和 [delivery.json](after/repeat/delivery.json) 指向相同檔名 |
| 1180 px 原圖，1000 px 版面 | [2000 × 2872 PNG](before/wide/figure.png) 上方只剩兩位參與者，調閱箭頭右端被截斷 | [2000 × 2678 PNG](after/wide/figure.png) 三位參與者、四條訊息及巢狀分支完整，文字流程維持原字級 |
| 寬圖 HTML | [原尺寸顯示](before/wide-1000.png)，能向右捲 252 px | [初始位置](after/wide-1000.png)及[捲到最右](after/wide-1000-right.png)維持 1180 px 原尺寸和 928 px 可見寬度 |
| 320 px 手機 | [HTML](before/wide-320.png) 流程在前，[PNG](before/mobile/figure.png) 只有流程和圖說 | [HTML](after/wide-320.png) 延續原順序，[640 × 2376 PNG](after/mobile/figure.png) 流程在前，文末附整張縮圖 |

直接查看前後兩張寬圖 PNG，並在修正後圖形對應的實體像素取色。左側標題底色 (111, 309) 兩次均為 RGB 230,239,255。右側標題底色 (1635, 312)、實線箭頭 (1761, 826)、右框 (1915, 698) 原先全白，修正後依序得到 RGB 230,239,255、24,68,125、105,132,166，與[原始 SVG](inputs/wide.svg) 色值一致。[量測輸出](comparison.json)保留全部取樣。1000 px 版面的縮放比例是 928 / 1180，原圖 16 px 文字在 2× PNG 約 25 實體像素。手機文末圖供掌握全貌，逐句閱讀用上方 16 px 流程正文。

## 修正範圍

- [匯出器](after/export-diagram.mjs) 將 `--css` 路徑與輸出目錄的 `styles.css` 轉為絕對路徑比較。同路徑時以 `diagram.css` 輸出合併樣式，寫檔、連結及清單共用檔名。獨立品牌檔及省略 `--css` 時維持 `styles.css`。交付清單列四個生成檔，另有清單本身。同目錄情境另保留使用者原始品牌檔。
- 擷取 PNG 前在暫時瀏覽器頁加入兩條樣式，讓圖寬至多等於容器寬、手機序列圖顯示於正文之後。HTML 檔及其樣式保持可捲動、桌面可收合、手機文字在前。原始圖連結可開啟完整 SVG。
- 更新[英文使用文件](after/diagram-import.md)及[匯出回歸測試](after/export-diagram.test.mjs)。既有 [test:diagram](after/test-command.txt) 已串接這個測試，沿用原有指令。

## 驗收與證據

[首次數值](before/checks.json)及[修正後數值](after/checks.json)各含 5 次匯出、9 個瀏覽視窗。使用 [native_svg](inputs/native.json) 與 [rendered_svg](inputs/rendered.json)，含繁中換行、巢狀可選步驟及條件分支。外部品牌樣式和[省略品牌樣式](after/plain/figure.png)均驗收。逐一比對兩種 SVG 原文，包含 CRLF 及末尾換行。9 筆事件、7 個訊息或分支標題、4 組參與者方向、品牌色、頁寬、流程收合及展開、原圖開啟均符合。標準輸出與清單逐次相符。

新版回歸測試先在修正前腳本讀到[箭頭與右端皆為背景色](regression/png-before.log)，只修 PNG 後再讀到[同名品牌檔被覆寫](regression/css-before.log)。完成兩項修正後執行 [npm run test:diagram](test-diagram.log) 通過 11 項來源測試、5 項瀏覽器測試、4 次匯出。測試產生的暫存成品移至 [test-diagram](test-diagram/result.json)，原生紀錄沿用當時暫存路徑。[語法、變更格式及文件檢查](check.log)通過，既有封存作品與來源快照的 377 筆失效連結由原檢查程式列出，保留原狀。

## 重播方式

在專案根目錄執行。實測環境為 Node v24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6。Python 檢視腳本用 ImageMagick 的 `convert` 讀取上列實體像素，圖形座標以這台機器的繁中字型與版面為準。

```sh
r=.artifacts/joint-iteration/export-diagram-review/repair
node "$r/replay.mjs" replay-before "$r/before/export-diagram.mjs"
node "$r/replay.mjs" replay-after "$r/after/export-diagram.mjs"
python3 "$r/inspect.py" replay-before replay-after
npm run test:diagram
```

[重播程式](replay.mjs)用本目錄下的圖稿及品牌檔副本，先複製品牌檔，再對同一位置連續匯出兩種寬度。完整的[首次指令](before/commands.txt)、[修正後指令](after/commands.txt)、各次 stdout JSON、HTML、CSS、SVG、PNG 及清單均保留於對應目錄。重播使用新的子目錄，保留這次量測。
