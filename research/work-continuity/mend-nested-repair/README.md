# MEND 相鄰備註草稿修正

班次編輯器只更新其草稿；輸入或捨棄 Session notes 不刪除獨立便箋。存檔後重新讀取待辦草稿，保留另一編輯器中內容不同的文字，已與正式資料相同的欄位則結束待辦。

`results/mend/results.json` 保存 320 px 完整流程與五個新增案例：改 TEMP 捨棄、改回原文捨棄、先存班次、先存便箋、兩稿相同後繼續改新便箋。兩種儲存順序皆核對原始六筆、完整歷史與 Undo。

`independent-replay/proof` 保留首次啟動目錄錯誤；`proof-corrected-cwd` 使用同一 Reviewer 程序在正確目錄重播。這是修正者的重現；新的獨立 Reviewer 結論另存。

```bash
python3 research/work-continuity/mend-nested-repair/replay.py .artifacts/mend-nested-repair-replay
```
