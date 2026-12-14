# v19 操作初判　FAIL

依 REVIEW-v19.md 與原始 TASK.md，使用凍結於 2026-12-14T01:45:02.913985Z 的 reviewed-v19/site/index.html。此稿保存時尚未閱讀 reviewed-v19/source 或作者測試、其他 reviewer 結論。

## 阻擋驗收的回歸

repeat.svg 的 simple 原文是 Soooa。桌面雙擊，手機選文字工具後點同一字串。按 Home、Right 兩次、o、Ctrl+Z、Ctrl+Y、2。上游桌面恢復兩個正確游標位置，v19 三尺寸在 Undo、Redo 都跳到最後一字後。讀取純文字欄 selectionStart / selectionEnd 與可見線 text_cursor.x1，並逐步截圖，兩條證據相符。

| 步驟 | 上游選取與游標 x | v19 選取與游標 x |
| --- | --- | --- |
| 起點 | [2,2] 113.453125 | [2,2] 113.453125 |
| 插入 o | [3,3] 124.578125 | [3,3] 124.578125 |
| Undo | [2,2] 113.453125 | [5,5] 146.84375 |
| Redo | [3,3] 124.578125 | [6,6] 157.96875 |
| 原生另存 | Soo2ooa | Sooooa2 |

同樣把游標定位在 Soda 的 S 後，輸入如。直接復原、2 得 Soda2，預期 S2oda。復原、重做、2 得 S如oda2，預期 S如2oda。以 w、Meta 快捷鍵及多行 tspan 重現。保存 traces/v19-repeat-*、traces/up-repeat-*、traces/attempt8-caret-*、traces/*-middle-* 及對應 native 檔。上游的組字 Undo 殘留 ㄖㄨ，但 Redo 再續打的位置正確。非組字的拉丁字母對照獨立證明此回歸。

## 其餘操作

- 測試尺寸 1440×900、390×640、320×480，實測 CSS viewport、DPR 1、en-US，兩支手機使用觸控。手機從 Undo 上滑動工具列而無歷史異動。Tab 到工具列以 Enter、Space 連續操作，Escape 返回畫布再選物移動皆通過。
- 配色建立、套色、改名、移動物件、改色、換序、移除、刪除、匯入、重名匯入共十步可逐項復原重做。Multi-select 與 Shift 命中群組子物件及 tspan 可加退，單色填色、描邊及原始異色 Undo 正確。新環境匯入 JSON、套色、實際下載與重開後續編成功。
- 原生開啟空白→A、A→B、取消、Undo/Redo、Save/Save As 之後檔名、圖層及尺寸相符。圖形繪製、線、建立群組及解除、建立新層及續畫、改 ID 及 class、座標後換物件、旋轉再復原重做都通過。
- 新文字和已有文字的字尾連續組字、取消、Undo 後續寫、重進文字後 Redo、純導覽與原排版復原皆通過。上游與 v19 都在實際文字更改時合併 tspan，v19 可一步復原。多行絕對 y、相對 dy 與逐字 x/y 的移動、位置欄位、重開續編符合要求。
- px、mm、cm、in、pt、pc、%、毫米顯示、鍵盤與按鈕、草稿受上下限阻擋時、負值和零尺寸、貼上、Tab 與離開欄位操作結果吻合。瀏覽器以 96 px/in 及 212×192 視口換算，測試活值容許小於 0.00001 px，輸出檔兩位小數取 0.005001 px。
- readback.py 已用獨立 XML、Rsvg 96 DPI 與 Cairo 讀回全部 205 份 SVG，另有 3 份配色 JSON。上游另存在主控台報錯，實際下載仍可解析。重複案例、操作與驅動錯誤保留在 traces、native 及各輪 log。
