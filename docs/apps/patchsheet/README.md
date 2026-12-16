# Patchsheet

[Open Patchsheet](https://susuky.github.io/productive-ui/apps/patchsheet/) · [Example CSV](example.csv) · [Crew brief](TASK.md) · [Author checks](evidence.md)

Patchsheet is a free stage input list editor for live sound. Pick a set, change a microphone across selected channels or correct one input, then download the full show as a CSV. Your file stays in your browser.

## Make a change at soundcheck

1. Start with the Pier Stage example or choose **Import CSV**. The set button shows the artist, stage and set time. Open it to switch sets or download a fresh example.
2. For Night Relay, select **V7 ×4**. Uncheck **12 Guest vocal**. Channels 03, 07 and 10 stay checked. Channel 11 uses **V7 S** and stays separate.
3. Type a model in **New mic** or choose a suggestion. Open the channel numbers beside the field to check each change. A channel already using the replacement stays unchanged. **Apply 3** changes only the three targets.
4. To correct one input, select its pencil, edit **Source**, **Mic** or **Stand** and choose **Save**. Each save or batch change is one step in the current set's Undo and Redo history.

Use Space on a checkbox or microphone and Enter on a button. Outside a text field, Ctrl or Command + Z undoes a saved change. Add Shift to redo. Inside a text field, the browser handles text editing.

## Hand off the whole show

Choose **Export all sets**. The download includes every set in original row order, even when a selection is active. Apply or save pending edits before exporting. On another device, open Patchsheet and import the downloaded file. The recipient starts with the exported values and a new local history.

The same browser remembers the current file, set, pending batch selection, replacement and saved history. An invalid import leaves your work in place. Before replacing edited data, export a copy to keep. If browser storage is unavailable, export before closing the tab.

## CSV format

Use a UTF-8, comma-separated file with a header and one or more input rows. The seven required columns can appear in any order.

| Columns | Used for |
| --- | --- |
| Stage, Artist, Set | The exact three values identify a set. Sets appear in order of first occurrence. |
| Channel | A nonblank label, kept as text. A value such as 0003 retains its leading zeros in the CSV. |
| Source, Mic, Stand | Editable cells. Matching a microphone uses its exact value in the active set. |
| Any additional columns | Retained for handoff, including notes, patch order and other crew data. |

Each required header must appear once. Header matching ignores case and surrounding spaces. Export keeps the original names and order. Each row must have the same number of cells as the header. Quote fields containing commas, double quotes or line breaks, doubling each literal quote. Completely blank lines are skipped. Export uses CRLF record separators and keeps a source UTF-8 byte order mark. CSV quoting may change while the field values stay the same.

## Run locally

From the repository root, serve the static site and open [the local app](http://127.0.0.1:8765/apps/patchsheet/).

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

On localhost or HTTPS, let the first load complete before going offline. The [service worker](sw.js) caches the editor and example. Reload offline once before arriving at the venue. No account or build step is required.

[Application source](app.js) · [CSV reader and writer](csv.js) · [MIT license](LICENSE) · [Productive UI Work](https://susuky.github.io/productive-ui/work/)
