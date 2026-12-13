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

## Reading the log

**Used kWh** belongs to the interval ending at that row. Select the amount or a chart bar to see the exact start, end, calculation, duration and notes. Edit either reading from that view. The editor shows how the proposed total fits between its new neighbors. Saving recomputes the intervals for the changed records.

The first reading sets the starting point. An unchanged total shows zero usage. A lower total shows the size of the drop, with usage marked unknown. Check the two readings for a typing mistake or a meter reset.

The chart compares average kWh per 24 hours on the property clock. The most recent 6 intervals appear on narrow screens and up to 12 on wider screens. For example, 18 kWh over two days and 9 kWh over one day both average 9 kWh/day. Chart labels are rounded. Select a bar for the readings at full precision.

Once a meter has three or more intervals with positive usage, the dashed line shows the median of all its positive daily averages. **High** marks at least twice this median and **Low** marks half or less. **To review** shows these intervals and drops. **Show all** restores the complete list. The file controls are under **Files** on narrow screens.
