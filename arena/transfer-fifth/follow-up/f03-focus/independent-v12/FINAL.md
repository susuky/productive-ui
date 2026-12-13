# document-history-v12　FAIL

**阻斷項目為帶單位的長度輸入回歸。** 在 1440×900、390×640、320×480 各自新開環境，將 42px 貼到寬度後 Enter，原始上游下載為 42，v12 退回 44。將 35mm 貼到 X 後 Tab，上游下載為 132.28，v12 退回 161。六次 v12 原生下載均保留舊值，Undo 歷史增量均為零。逐鍵輸入 px、in、mm、cm、pt、pc 也都被拒絕。

鍵盤 Tab 到歷史按鈕後 Enter／空白能正確執行，焦點會留在該按鈕，Escape 也未釋放。鍵盤重做組合與點回畫布後的物件移動均通過。原生色盤交換、分層多選、群組與路徑、ID／class、純數字一次歷史、文字與注音組字、重排與復原、繪圖、圖層及文件重開功能都有三尺寸的正向結果。

整合主測 57 案、749 項檢查，48 案全過。含補充測試共保存 108 份 v12 原生 SVG 與 33 份上游對照 SVG，以及逐檔解析、異頁渲染、原始結果和第一次失敗。上游 Save As 有既存 console 錯誤，六份剪貼簿對照檔的尺寸與內容皆已核對。

在本目錄執行 `node replay.cjs new-trial clipboard` 可重現最小對照，`node replay.cjs new-full` 重播全部操作。新目錄 `replayed-clipboard/` 已實跑，六組差異均重現。完整判讀見 `review.md`，彙整見 `results.json`，獨立初判見 `preliminary.md`。所有證據只寫在 independent-v12 內。
