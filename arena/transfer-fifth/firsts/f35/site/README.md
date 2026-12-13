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

## Reading usage

Choose a meter by ID and name. Each row shows the meter total and how much it changed since the next row down. The first reading starts the series. Use **Add reading** to insert a missed reading, including one in the past.

Compare unequal intervals using **Daily average**. Each bar starts at zero and uses the same scale within one meter. The line marks the median of positive daily averages. With three or more positive intervals, rates at least twice the median are marked High and rates at or below half are marked Low. The comparison uses the full history on that meter and updates when you correct readings.

No change means zero use. A Drop shows the signed change in total and stays out of the rate comparison. Check the readings on either side or record a reset in the note.

Use **to check** to jump to a marked reading. Open a row or its pencil to see the earlier and later totals and how both intervals would change as you type. Save commits the reading, including a move to another meter. Undo restores the previous book. On a phone, **Files** holds CSV, Save JSON and Open JSON.
