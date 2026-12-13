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

## Comparing readings

The meter menu lists each ID and name, with the count to review. Choose **Review** to see unusual intervals on the selected meter. Select the usage number in a row or a daily-use bar to see the exact start and end times. The pencil beside either time opens that reading. In the editor, the preview shows how the two neighboring intervals would change.

Each bar shows average use per 24 hours at the property. Its label is the end date. Use the previous and next arrows for older or newer groups of bars. When the chart has keyboard focus, the arrow keys move one interval, Home selects the first and End selects the latest.

Daily rates are compared with the median of this meter’s positive intervals. With at least three positive intervals, a rate twice the median or higher is marked **High**. A rate half the median or lower is marked **Low**. A **Drop** shows the signed decrease and calls for checking the two readings. It has no daily rate. A **Flat** reading records zero use. The first reading sets the baseline.

The chart rounds rates for space. The readings list keeps differences to 0.001 kWh and daily rates to three decimal places. Editing, moving or deleting a reading recalculates the intervals directly from the log. **All** and **Review** only affect the list. Both downloads always include every meter's readings. On phones, use **Files** for the three file actions.
