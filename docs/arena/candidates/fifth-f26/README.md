# Meter log

Open `index.html` in a browser. It works offline. A fresh copy has a house and garden studio with sample readings. Choose a meter to see its latest readings first. Add the first reading of another meter by choosing **New meter…** inside **Add reading**.

A reading is a cumulative meter total in kWh, to 0.001 kWh. Times refer to the clock at the property, to the minute. A meter has at most one reading per minute. Different meters can have the same name and time. For a usage interval take the difference between consecutive totals from that meter, in chronological order. Long gaps are common. A drop warrants checking the record or the meter. Keep the record available for correction. A flat reading is possible when nothing was in use.

Edit the meter, time, total or note, or delete a reading from its editor. Save writes to local storage. **Undo** reverses the most recent saved change, deletion or file replacement during the session. **Cancel** leaves the log alone.

## Moving a log

**Save JSON** takes the whole log to a new browser. **Open JSON** replaces the log after confirmation. Local storage key `meter-log-v1` uses the same JSON shape.

```json
{
  "meters": [{"id":"H1","name":"House"}],
  "readings": [{"id":"h-1","meterId":"H1","at":"2026-05-01T07:30","kWh":8433.02,"note":"Spring check"}]
}
```

Meter and reading IDs are stable nonempty strings, unique within each list. Each reading references its meter by ID. The time format is local YYYY-MM-DDTHH:mm. Totals are nonnegative JSON numbers. Notes are strings and may be empty or have multiple lines. An empty meter can stay in the book.

**CSV** downloads a UTF-8 spreadsheet of all readings across all meters with columns `meterId,meterName,readingId,at,kWh,note`. Accounts import these six fields by name.

## Checking a reading

The **Used** column gives the change since the preceding reading on the same meter. Each bar compares usage per 24 hours of property time with the other intervals on that meter. Its vertical mark is the median positive daily average. A gap of two days with 18 kWh used has a daily average of 9 kWh.

With three or more positive intervals, **High** marks at least twice the median and **Low** marks half or less. A falling total always gets a check. Select **to check** to see these readings with their original starting times. **Show all** restores the full list. The filter keeps the calculation, scale and exports based on the full history.

In the editor, changing the time, meter or total previews the intervals on each side. Save keeps the reading ID. Undo and Redo are available from the header during this session. A new change in another tab refreshes the log and clears the previous undo history. On narrow screens the CSV and JSON actions are under **Files**.
