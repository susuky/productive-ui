# MEND 正式儲存、下載與復原修正

[前輪獨立首判](../mend-formal-independent/README.md)在四組分頁操作中發現先存資料被覆蓋；較早分頁下載及 Undo 亦使用舊副本。本次在儲存、下載、開啟編輯器及 Undo 前讀取共享正式狀態，並同步其他頁面。班次表單只套用實際修改的欄位，保留另一頁更新的便箋或時間。便箋與班次皆以 Discard 明確捨棄草稿。

作者重播原 Reviewer 的 12 組共 59 項檢核全部通過。維護中的測試在 1440、390、320 px 實際操作 18 組正式儲存案例，涵蓋不同紀錄、同班次不同欄位、兩頁先後儲存、舊頁下載、從不同頁面逐次 Undo；並保留六組原草稿共存與 Discard 流程。原六筆正式資料、既有歷史與其他草稿均比對實際 JSON 下載。

另保存同班次不同欄位的[首次失敗](same-record-before-v2/result.json)及[修正後結果](same-record-after/result.json)。初次腳本在第一筆草稿出現後才找第二頁的 Edit，遇到入口已變 Resume；原腳本和原因保留，改成兩個編輯器都先開啟後才輸入，產品不變即可重現覆蓋。

固定版本及各項原始結果見 [revision.json](revision.json)。全新 Reviewer 的複驗另存。重播固定修正版：

```bash
python3 research/work-continuity/mend-formal-repair/replay.py .artifacts/mend-formal-replay
```
