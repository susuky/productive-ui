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

## 巡房操作

手機左右滑動房號或點「選房」查看各樓層。電腦上可直接點各層的房間。選房時請核對樓層及名稱。

- 「儲存」會保留目前房間，改變狀態後離開篩選範圍的房間也能繼續編輯。
- 「下一間」依工作檔順序前往符合篩選的房間，到末間後回到第一間。有修改時按「儲存並換房」會先存檔再前進。
- 手動改選房間或匯出前，請先儲存要交接的變更。「復原」會回到最後修改的房間並還原狀態與備註。
