# SVG-Edit v11 獨立初判

**退回修正。** 在固定的 reviewed-v11/site，用自製 Quill.svg、Air.svg 和指定的六份舊版原生下載實測。初判形成前只讀需求、版本、允許的共用瀏覽器 helper 和六份舊檔，未讀實作、作者測試或其他評審結論。

三個 CSS 視窗為 1440×900、390×640、320×480。手機在 Chromium 觸控環境使用 tap 與 CDP 觸控拖曳。所有 SVG 和色票檔案均由使用者介面觸發瀏覽器下載。用鍵盤逐字輸入與單次文字插入分測，沒有寫入編輯器狀態或欄位值。組字使用 CDP Input.imeSetComposition 與 Input.insertText，記錄瀏覽器可信事件。

## 必修

1. 在三尺寸打開 Quill.svg，文字工具點 Lark，End，注音提交「坡」。Ctrl+Z 後由文字欄退回畫布，文字為 Lark，Undo/Redo 各 1。接著 Ctrl+Shift+Z 竟再撤銷開檔，畫布由 240×160 變為 640×480 空白，Undo/Redo 為 0/2，下載建議名稱變為 untitled.svg。Meta+Z 後按 Meta+Shift+Z 或 Meta+Y 則停在 Lark。Ctrl+Y、工具列、重新進入文字欄後的 Ctrl+Shift+Z、Meta+Shift+Z 與 Meta+Y 都能正確重做。可對照 checks/r1-shift-1440.json、native/r1-shift-1440-result.svg、native/r1-again-1440-result.svg、native/r1-board-1440-result.svg。
2. 三尺寸在 Palettes 的 Multi-select 依序點 brick、flag、flag 後，第二次點同一子矩形未排除其所屬 twins 群組。面板仍顯示兩物件。按黑色色票後，brick、flag、dart 三處均成黑色。一般圓形重點可排除。原始畫面命中、選取與下載見 checks/r1-groupColor-320.json、native/r1-groupColor-320-unexpected.svg 和 renders/r1-groupColor-320-unexpected.png。第一次 Undo 可回復三者。

## 次要觀察

逐鍵將 redleaf 改成已存在的 button 並 Tab，未產生重複 ID，卻保存成 butto。逐鍵將文字 x 改成 36 並 Enter，第一次 Undo 回到第一位 3，第二次才回原來 17，單次貼入則一步復原。多行文字真正改字時改為平面文字，Undo 可完整恢復 tspan 與定位。純導航不觸發這項變化。上述範圍分別記錄於 focus、numeric 與 Nav 案例。

## 已通過

命名色票新增、改名、刪色、順序、移除、同機保存、跨環境 JSON、雙物件套色、一步 Undo/Redo，獨立渲染顏色相符。圖層、新矩形、直線、群組、旋轉、尺寸、焦點切換、觸控滑動、鍵盤工具列通過。文件 A/B 與空白切換、New、Save、Save As、標題、實際檔名與圖層、原生取消選檔後續編通過。既有與新增文字快速輸入及提交／取消、父層 x/y 清單和多行移位、v10 及 v11 純導航與另存重開通過。

原始下載共 223 份 SVG 和 3 份 JSON。SVG 均經 XML 解析並由 Rsvg/Cairo 重繪，無 XML 重號或渲染錯誤。readback.json 的 147 個下載內容斷言有 12 項失敗，為三種尺寸各四項，即重做快捷鍵三條失敗路徑與群組色彩一條。首次探索、驅動失敗和追測分檔保留，後續將說明。
