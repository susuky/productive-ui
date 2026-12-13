# Room Ledger

Open `index.html` and select a room in the list. Use 儲存 to record the status and note together. 復原 restores the previous saved change. The floor and status filters combine. Selecting a room or changing filters saves the new position immediately. When a save takes a room out of the filtered list, its details stay open until another selection or filter change.

## Existing work files

The localStorage key `room-ledger/v1` and downloaded UTF-8 JSON contain the same object. The complete example `samples/evening-shift.json` can be opened with 匯入. It contains a saved change and a multiline note.

| Field | Content |
| --- | --- |
| `format` | String `room-ledger/v1` |
| `rooms` | Ordered records with string fields `id`, `floor`, `name`, `status`, `note` |
| `filters` | `floor` and `status`, each a corresponding string or `all` |
| `selectedId` | Stable room ID or `null` when nothing is selected |
| `undo` | `null` or the previous `{id,status,note}` for the last changed room |

The status choices are 待檢, 待修 and 完成. The file includes the full register, even under a filter. Import replaces the working register and saves it locally. Room numbers are strings. Notes preserve spaces, line breaks and Unicode.

## 巡房與交班

點選房號後，選擇巡檢狀態並填寫備註。「儲存」會停在這一間。「儲存並下一間」會同時儲存和換房。左右換房依工作檔中的房間順序，跳過不符合篩選條件的房間，走到最後一間會回到第一間。若清單只剩目前房間，換房鍵會停用。

「匯出」下載完整的 room-ledger.json。接班者在另一台裝置按「匯入」選擇檔案，會接續上次的樓層、篩選條件、房間與復原紀錄。範例可用 samples/evening-shift.json。直接開啟 index.html 即可離線工作，使用原來的網站位址可沿用該站的裝置儲存資料。
