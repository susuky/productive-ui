# Meter log

Open `index.html` in a browser. It works offline. A fresh copy has a house and garden studio with sample readings. Choose a meter to see its latest readings first. Add the first reading of another meter by choosing **New meter…** inside **Add reading**.

A reading is a cumulative meter total in kWh, to 0.001 kWh. Times refer to the clock at the property, to the minute. A meter has at most one reading per minute. Different meters can have the same name and time. For a usage interval take the difference between consecutive totals from that meter, in chronological order. Long gaps are common. A drop warrants checking the record or the meter. Keep the record available for correction. A flat reading is possible when nothing was in use.

Edit the meter, time, total or note, or delete a reading from its editor. Save writes to local storage. **Undo** reverses the most recent saved change, deletion or file replacement during the session. **Cancel** leaves the log alone.

## Reading usage

**Used kWh** shows the difference from the previous reading on that meter, followed by the time between readings. **First** marks the starting total. Minutes are counted on the property clock. A day is 1,440 minutes.

**kWh per day** divides each difference by the length of its interval in days. Each meter’s longest bar is its highest rate. Once there are three positive intervals, a tick marks the median positive rate. **High** is at least twice that rate. **Low** is positive and at most half the median. A zero difference is **No change**. A negative difference is a **Drop** and has no daily rate.

For example, the sample House used 18.000 kWh in two days by May 6, or 9.000 kWh per day. The next reading shows 41.000 kWh in one day, about 4.6 times its typical rate.

Use **to review** to isolate unusual intervals. Select **From** to edit the earlier reading or **Edit** to change the later one. The editor previews both adjacent changes as you type. **Save** shows the full log again with the changed reading in its new position. The calculations refresh from the original totals after each change.

## Moving a log

On a phone, open **Files** for JSON and CSV actions.

**Save JSON** takes the whole log to a new browser. **Open JSON** replaces the log after confirmation. Local storage key `meter-log-v1` uses the same JSON shape.

```json
{
  "meters": [{"id":"H1","name":"House"}],
  "readings": [{"id":"h-1","meterId":"H1","at":"2026-05-01T07:30","kWh":8433.02,"note":"Spring check"}]
}
```

Meter and reading IDs are stable nonempty strings, unique within each list. Each reading references its meter by ID. The time format is local YYYY-MM-DDTHH:mm. Totals are nonnegative JSON numbers. Notes are strings and may be empty or have multiple lines. An empty meter can stay in the book.

**CSV** downloads a UTF-8 spreadsheet of all readings across all meters with columns `meterId,meterName,readingId,at,kWh,note`. Accounts import these six fields by name.
