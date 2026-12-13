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

Select the meter name to switch meters. The ID distinguishes meters with matching names. The overview displays the latest interval and up to six recent daily rates. Each chart bar is labeled by the end of its interval. Open a bar or a **Used** value for both timestamps, totals, notes and edit buttons.

**Used** is the difference in kWh from the preceding reading on this meter. **Interval** shows days (d), hours (h) and minutes (m). The daily rate uses the exact number of minutes between property-clock readings. For example, 18 kWh in 2 days is 9 kWh/day. The first reading has no previous total, so its usage and daily rate are blank dashes.

**Flagged** shows readings to review. **High** means above twice the median of the preceding 7 positive daily rates. **Low** means below half that median. Both comparisons begin with 3 positive intervals, use only this meter and use rates before rounding. **Flat** means no change (0 kWh). **Drop** means the total fell. Usage is unknown on that interval. Open it to see the size of the fall and check either endpoint.

The editor previews the adjacent intervals at the selected meter and time. Saving a change updates the list and chart immediately. The log stores the original readings. Derived usage, rates and flags are recalculated when the log opens. On phones, open **Files** for JSON and CSV actions.
