# Meter log

Open `index.html` in a browser. It works offline. A fresh copy has a house and garden studio with sample readings. Choose a meter to see its latest readings first. Add the first reading of another meter by choosing **New meter…** inside **Add reading**.

A reading is a cumulative meter total in kWh, to 0.001 kWh. Times refer to the clock at the property, to the minute. A meter has at most one reading per minute. Different meters can have the same name and time. For a usage interval take the difference between consecutive totals from that meter, in chronological order. Long gaps are common. A drop warrants checking the record or the meter. Keep the record available for correction. A flat reading is possible when nothing was in use.

Edit the meter, time, total or note, or delete a reading from its editor. Save writes to local storage. **Undo** reverses the most recent saved change, deletion or file replacement during the session. **Cancel** leaves the log alone.

## Reviewing usage

**Used** shows the difference since the previous reading of the selected meter. Select the number or a chart bar to inspect both dates, totals and the interval. The pencils beside the totals open the corresponding readings. The editor previews the changes on either side of the proposed reading, including a backdated entry.

Bars compare kWh per 24 hours, dividing the change by elapsed minutes on the property clock and multiplying by 1,440. The chart shows up to seven intervals around your selection. Select any older **Used** number to bring that part of the history into view.

After three positive intervals on a meter, the dashed reference marks the median daily rate of all its positive intervals. **High** means at least double that rate and **Low** means at most half. **Drop** marks a lower register total. Inspect both readings before changing either. A drop has a signed difference and no consumption rate. **Flat** records zero use. Choose **unusual** to see high, low and falling readings together. The list filter leaves calculations and downloads unchanged.

## Moving a log

Choose **Files** for the transfer and export commands.

**Save JSON** takes the whole log to a new browser. **Open JSON** replaces the log after confirmation. Local storage key `meter-log-v1` uses the same JSON shape.

```json
{
  "meters": [{"id":"H1","name":"House"}],
  "readings": [{"id":"h-1","meterId":"H1","at":"2026-05-01T07:30","kWh":8433.02,"note":"Spring check"}]
}
```

Meter and reading IDs are stable nonempty strings, unique within each list. Each reading references its meter by ID. The time format is local YYYY-MM-DDTHH:mm. Totals are nonnegative JSON numbers. Notes are strings and may be empty or have multiple lines. An empty meter can stay in the book.

**CSV** downloads a UTF-8 spreadsheet of all readings across all meters with columns `meterId,meterName,readingId,at,kWh,note`. Accounts import these six fields by name.
