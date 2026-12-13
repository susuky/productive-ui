# 第三次獨立操作審查初判

**須修正。** 手機執行一次 Tab 就會把未選取矩形的 ID 寫成圓形的 ID。原生 Save 帶出兩個 seal。另一個全新環境開檔後，矩形取得 seal，圓形被改為 svg_1。畫面幾何相同，文件中的指向已改變。

## 最短已驗證路徑

在 390×640、320×480 以新環境開啟原始 tags.svg，直接依序觸碰 Undo、Redo、綠色圓形 seal，然後按一次 Tab。焦點進入 elem_id，欄位仍是 seal，矩形立即由 tag 改為 seal。透過選單 Save 下載。除 Tab 外無鍵盤輸入，未動過圖形。single/390-opened/ 與 single/320-opened/ 的 07-after-one-tab.svg 皆為重複 ID，10-recovery.svg 都經原會話觸按 Undo 一次後 Save As，此時 ID 恢復。XML、截圖、事件及重開資料均已保存。

原始驗收的路徑也可重現。點 tag、右移、Tab 到 Undo 按 Enter、Tab 到 Redo 按 Space、觸控 seal、下移，接著用 Tab 前往 Undo。第二輪第一個 Tab 就把 tag 改為 seal。最後 Undo 一次僅回復 ID，圓心仍為 50，第二次才回到 49。用觸控直接點 Undo 則一次回到 49。重播範圍含逐次停 170 ms 與快速 Tab。桌面相同鍵盤路徑可一次還原。

## 來源對照

390×640 相同操作在 reviewed-v2/site 已有相同重複 ID。首次成品的焦點停在 tool_redo，方向鍵未移動圓形，後續 Tab 進 ID 欄時沒有更動物件 ID。可辨識阻斷點在 v2 就已存在。

## 其餘驗收

三尺寸都能保存 Lime、繁中Q、Or臺灣b!its，再以新環境開啟、移動游標、插字並儲存為 LimXe、繁中續編Q、Or臺灣b!it7s。每一檔均重新開啟。原有 caption 以工具編為 Har潮汐bor，桌面雙擊為 HarZbor。ID、座標、錨點與其他文字和矩形均保持。桌面雙擊多出 cursor: text 的樣式，完整屬性比對記為差異，librsvg 像素差為零。三尺寸 v2 相同節奏均丟字為 me 和 Q。

三尺寸在原始及分層透明度素材上的兩物件填色、單步 Undo/Redo、保存與重開都保持原有其餘物件、幾何、筆畫及透明度。外部 XML 與 librsvg 檢查在 first/ 的 palette 和 tint 各三組均通過。

first/ 保存首次小寫鍵序列誤差和手機 ID 問題引起的定位例外。main/ 改以指定大寫鍵實測，behavior/、reduced/、single/ 改以圖形順序與屬性追蹤重複 ID。沒有改動產品、瀏覽器儲存內容或以程式設定焦點。

