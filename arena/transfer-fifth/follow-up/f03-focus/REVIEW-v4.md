# SVG 第四次修正獨立驗收

只寫 independent-v4/，待審入口 app/dist/editor/index.html、HTTP 根 app/dist/editor/。原始需求是完整 SVG-Edit 原生編輯與命名色票可正常連續操作、保存及跨環境續編。先實際操作並寫 preliminary.md，之後才讀 correction.json、patch、作者 output/ 或前次判斷。原始 helper、測試素材可讀 ../../private/svg/；請確認相對路徑。對照 reviewed-v3/site 是前一份固定版本，首次成品在 /home/nvidia/ping/productive-ui/arena/transfer-fifth/firsts/f03/site，上游在 arena/transfer-fifth/inputs/svg-palettes/app/dist/editor。

以 1440×900、390×640、320×480；手機採真正觸控加鍵盤事件，保留實際焦點，不注入 app state。先自行準備一份含不同 ID 的矩形、圓形、路徑及文字 SVG，可使用提供的 tags.svg / native-text.svg 並補一個陌生值。

必驗：

1. 原生 Open → Undo → Redo → 選另一個圖形 → 一次 Tab，保存並於新環境開啟；所有 ID 與物件關係保持原樣。將此路徑與 reviewed-v3 的真實結果對照。
2. 經自然 Tab 以 Enter／Space 操作歷史，再點／觸控另一個圖形，以方向鍵移動、Undo／Redo；一次動作的對象和數值正確。
3. 真正編輯 ID 與 class（含繁中），鍵盤續打一個字、貼入／替換，Tab 離開、Undo／Redo，保存、另一環境續改再保存。核對原生 SVG 物件 ID、屬性和幾何，避免只看畫面。讀取欄位未輸入時不可產生屬性更動。
4. 快速新文字、繁中 composition、既有文字續編與字內游標維持正常，原生檔案保存、重開可續編。覆蓋三尺寸；可用新字串檢驗，無需重做所有舊排列。
5. 一條多選配色 → 原生 Undo／Redo → 再選另一物件的連續路徑，確定填色、透明度、選取與下一次操作保留。

每份真實原生 SVG 以獨立 XML 讀取；必要的繪圖使用獨立 renderer。首次測具失敗及恢復原樣保存，不變成產品失敗。先寫 preliminary.md，再閱讀作者及前次證據查差異。發現實際阻斷時保存最短重現、對照與恢復；此輪以這些已知修正及鄰近真實操作為範圍，不展開其他產品探索。最後寫 result.json、繁體中文 review.md、可重播程式與 FINAL，停止修改回報。不得改待審產品、前次紀錄、首次成品、其他專案、任務卡或發布；不派子代理、不下載模型、不使用付費 API/GPU/新增雜湊。
