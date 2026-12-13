# SVG 第五次修正獨立驗收

只寫 independent-v5/。待審入口 app/dist/editor/index.html，HTTP 根 app/dist/editor/。原始需求是完整 SVG-Edit 的命名色票、原生編輯、保存及跨環境續編可連續操作。先操作並寫 preliminary.md，再讀 correction.json、patch、output/ 或先前作者與 reviewer 結論。可先讀 helper 與素材 ../../private/svg/；所有路徑以實際存在位置為準。

三尺寸 1440×900、390×640、320×480，手機真正觸控與鍵盤事件；不得注入 app state。先自行準備不同 ID 的矩形、圓形、路徑、文字 SVG。可從 tags.svg / native-text.svg 改一個陌生 ID 或文字值。

1. Open → Undo → Redo → 選另一圖形 → Tab / Shift+Tab。核對畫布選取、屬性欄及下一次實際輸入的對象一致。先不輸入而保存，ID 不變；再 End 後續打一字、替換值、Tab 離開，原生 Save、Undo、Redo、新環境 Open 續編。與固定 reviewed-v4/site 對照。保留原有循環選取快捷鍵；不以停用功能通過。
2. 經自然 Tab 以 Enter／Space 操作歷史，再回到畫布點／觸控另一圖形、方向鍵移動、Undo／Redo；觀察實際焦點、對象與幾何。
3. 實際修改 ID 與 class（含繁中），保持無關物件；核對原生 SVG，保存、重開後的下一次修改與復原。
4. 快速新文字、繁中 composition、既有文字續編與字內游標，三尺寸覆蓋；保存、重開後正確。使用新字串，不需重複全部舊排列。
5. 一條多選配色 → Undo／Redo → 切換物件 → 下一次屬性輸入的完整路徑，核對色彩、透明度、選取與實際修改對象。

每份原生 SVG 使用獨立 XML 讀取；需要比對繪圖時使用獨立 renderer。測具首錯與恢復原樣保留。先保存 preliminary.md 後再比作者證據。發現阻斷時記錄最短重現、上版對照及可行恢復；此輪範圍為已知修正及上述鄰近操作。最後交 result.json、繁體中文 review.md、可重播程式及 FINAL，停止修改回報。不得改待審產品、首交、舊紀錄、其他專案、任務卡或發布，不派子代理、不下載模型、不用付費 API、GPU 或新增雜湊。
