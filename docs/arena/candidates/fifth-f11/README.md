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

## Reviewing intervals

The row at the end of each interval shows **Used kWh** and the time since the preceding reading. **Daily use** is the change multiplied by 1,440 and divided by the number of minutes between the two property clock times. Each meter has its own bar scale. Its largest positive daily rate fills the track. The tick marks the median of all positive daily rates once three such intervals are available.

**High** starts at twice the median and **Low** covers positive rates up to half the median. The multiplier compares the daily rate with this reference. A **Drop** always gets flagged, shows the signed change and has no consumption bar. **Flat** shows zero use. The first total starts the series.

Choose **to check** to see just the flagged intervals. **Edit start** changes the earlier reading and **Edit** changes the later one. The editor previews how a new total, time or meter affects the intervals on either side. Saving recalculates the list. The filter returns to all readings when the saved reading falls outside the current review.

Undo and Redo step through saved changes during the session. Outside the editor use Ctrl+Z or Command+Z to undo and add Shift to redo. On a narrow screen, **Files** holds the CSV download and JSON transfer actions. Both downloads always include the complete log, including meters outside the selected view.
