# MEND 草稿選擇與便箋保留修正

[前輪獨立審查](../mend-draft-collision-independent/README.md)找出同班次雙草稿誤刪／搬移、延後存檔覆蓋最新便箋、空白裁切造成假變更，以及短手機文字相撞。本次把班次編輯器與獨立便箋草稿分開處理；只有實際修改的欄位會提交，便箋保留原始空白與換行。顯示真實草稿筆數。320 px 的時間建議按鈕可在原標籤列換行，時刻與 AM/PM 維持完整一組。

原 Reviewer 的雙草稿 123 項、升級與延後寫入 134 項、空白便箋 31 項，合計 288 項全部通過。四種尺寸的時間按鈕邊界、兩時間輸入對齊與實際移動到 12:20–13:30 通過。保留換行前後兩種畫面。

維護測試通過 1440、390 與 320 px，包含 18 組正式存檔、三種同班次雙草稿選擇、舊頁下載、跨頁 Undo 與含空白便箋。320 首次遇到測試把已展開 Notes 再收起的入口錯誤，修正該 adapter 後完整重跑 320；原錯誤與原測試保存。另一個短手機重播首次誤用了舊審查腳本的隱藏 heading 等待條件，記錄為 adapter 失敗，實際排版與操作另以四尺寸直接重做。

固定版本、分項原始結果及時序見 [revision.json](revision.json)。新 Reviewer 的獨立判決另存。從新輸出目錄重播修正版：

```bash
python3 research/work-continuity/mend-draft-choice-repair/replay.py .artifacts/mend-draft-choice-replay
```
