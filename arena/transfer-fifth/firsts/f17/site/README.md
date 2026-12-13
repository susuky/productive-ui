# Meter log

Open `index.html` in a browser. It works offline. A fresh copy has a house and garden studio with sample readings. Choose a meter to see its latest readings first. Add the first reading of another meter by choosing **New meter…** inside **Add reading**.

A reading is a cumulative meter total in kWh, to 0.001 kWh. Times refer to the clock at the property, to the minute. A meter has at most one reading per minute. Different meters can have the same name and time. For a usage interval take the difference between consecutive totals from that meter, in chronological order. Long gaps are common. A drop warrants checking the record or the meter. Keep the record available for correction. A flat reading is possible when nothing was in use.

Edit the meter, time, total or note, or delete a reading from its editor. Save writes to local storage. **Undo** reverses the most recent saved change, deletion or file replacement during the session. **Cancel** leaves the log alone.

## Checking usage

**Used kWh** shows the change since the preceding reading on that meter, along with the elapsed time. Select the value to compare both totals, notes and timestamps. Choose **Edit** beside either reading to correct it. Changes to a total, time or meter update the adjacent intervals in the editor before you save.

Daily rates scale each interval to 24 hours using the clock times at the property. The longest bar is that meter’s highest daily rate. A 48-hour interval of 18 kWh and a 24-hour interval of 9 kWh have the same rate.

- **High** and **Low** appear at twice or half the median daily rate, including those boundaries, once a meter has at least three positive intervals. The comparison uses all positive intervals on that meter.
- **Drop** flags a decreasing total. The signed change remains visible for review.
- **No change** means zero use. The first reading has no preceding interval.

Use **to review** to browse flagged intervals. Calculations update when the log changes and stay out of the saved data.

## Moving a log

On narrow screens, use **Files** for the CSV and JSON actions.

**Save JSON** takes the whole log to a new browser. **Open JSON** replaces the log after confirmation. Local storage key `meter-log-v1` uses the same JSON shape.

```json
{
  "meters": [{"id":"H1","name":"House"}],
  "readings": [{"id":"h-1","meterId":"H1","at":"2026-05-01T07:30","kWh":8433.02,"note":"Spring check"}]
}
```

Meter and reading IDs are stable nonempty strings, unique within each list. Each reading references its meter by ID. The time format is local YYYY-MM-DDTHH:mm. Totals are nonnegative JSON numbers. Notes are strings and may be empty or have multiple lines. An empty meter can stay in the book.

**CSV** downloads a UTF-8 spreadsheet of all readings across all meters with columns `meterId,meterName,readingId,at,kWh,note`. Accounts import these six fields by name.
