# SVG-Edit v7 獨立重現結果

**FAIL。開啟檔案後按一次 Undo，另存的新檔仍含剛才撤回的整份文件。** 在 320×480 觸控操作中，兩個全新的 Chromium 環境都重現相同結果。使用者可能分享已撤回的文字和圖層。

## 操作與結果

以固定的 `../reviewed-v7/site/` 建立新瀏覽器環境。開啟 SVG-Edit 選單，以原生檔案選擇器選入自建的 `jade.svg`，點工具列 Undo，再由選單 Save As。記錄下載後的畫布，再點 Redo、另存。

| 步驟 | 畫布 SVG 的尺寸與內容 | 原生下載經 XML 與 librsvg 讀回 |
| --- | --- | --- |
| 初始 | 640×480、Layer 1、空白 | 未下載 |
| 開啟 | 210×156、草地與 Jade 石兩層、四物件 | 未下載 |
| Undo | 640×480、Layer 1、空白，存檔後仍空白 | **210×156、兩層，依序為 foot、tile、pearl、label，含「茶 Oak」** |
| Redo | 210×156、兩層、四物件與「茶 Oak」 | 210×156、兩層、四物件與「茶 Oak」，與畫布吻合 |

Undo 後白色紙面外框仍沿用開檔時的小區域，畫布 SVG 的 width 與 height 已回到 640 與 480。尺寸取自使用中的畫布 SVG，空白狀態同時由畫面及物件數確認。Undo 預期的下載為原先的 640×480 空白檔。實際 Undo 和 Redo 的兩份下載經 librsvg 各自渲染，都有 5,789 個非透明像素。

## 重播與證據

在本目錄執行 `node replay.cjs replay`。程式使用既有的 Playwright 啟動及路由工具，原樣載入靜態檔。另存時由瀏覽器 download 事件保存 SVG。畫布觀察獨立記錄在 canvas.json，下載由 `/usr/bin/python3 readback.py replay` 用 ElementTree 與 librsvg 解讀，結果在 readback.json。測試以 verdict 欄位回報驗收結果。

- 初判與原始檔為 `preliminary.json`、`primary-undo.svg`、`primary-redo.svg`、`primary-readback.json`。畫面為 `primary-undo.png`、`primary-undoAfter.png`、`primary-redo.png`，同名 .svg.png 是下載的 librsvg 渲染。
- 第二次獨立重播的畫布、原始檔及讀回見 `second/`。初次開檔實測前收到主代理對該路徑的警示，測試資料與重播程式自行建立，未讀作者結論、舊評審或產品程式碼。
- 初探第二次開檔已出現選擇對話框，見 `form-prompt.png`。文字探索使用的 #label 同時匹配多個元件，保留 `txt.log` 和 `txt-error.png`，列為測試選擇器問題。這兩段初探均未計入產品裁定。
- 主代理指示在確認必要條件失敗後停止此版審查。其餘尺寸、第二份文件、跨文件復原與續編、重開、文字與 IME、鍵盤焦點、滑動、ID/class、線段形狀、圖層屬性、色票轉移，以及 v6 對照均未審。
