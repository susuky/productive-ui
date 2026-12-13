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

## Reading intervals

The Used column compares each total with the immediately preceding reading on the same meter. The time below it is the elapsed property-clock interval in days, hours and minutes. Select Edit to see the adjacent totals and the effect of changing a time, amount or meter. A negative change stays visible as a drop. A flat reading shows zero and the earliest reading has no preceding interval.

Daily averages use the exact number of elapsed minutes. Each bar starts at zero and the longest bar shows that meter’s highest rate. The tick is the median of all its positive daily rates. When at least three positive rates are available, a positive rate below half the median is low and one above twice the median is high. Use the review count to visit these intervals and any drops.

Undo and Redo work on the latest saved change in this session. An unchanged edit keeps that history. The most recently selected meter stays selected across reloads of this tab. On a phone, open Files for CSV and JSON actions.
