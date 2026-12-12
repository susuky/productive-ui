# Review regions in AudioMass

Serve the candidate directory over HTTP and open `upstream/src/index.html`. In the single-track editor, use **File → Load from Computer** or drop an audio file. Try `sample.wav`.

1. Drag across the waveform. Open **Regions**, enter a name and press **Enter** or **Add region**. The displayed range follows the live selection.
2. Choose a saved name to recall both endpoints. The small line beneath it shows its position in the whole clip. The pencil renames a passage. Press **Escape** to cancel a rename or close the panel.
3. Delete with the trash button. **Undo** in Regions reverses the last list change while the file remains open. AudioMass keeps its own audio undo history.
4. Use the down arrow to export a JSON list and the up arrow to import one. The phone layout uses these icons in the file row. Tab to a button and press Enter or Space to activate it.

The browser saves each list by exact audio filename. Reopen the file under that name to resume. Use different filenames for separate recordings. The positions stay fixed in seconds during edits. A passage beyond a shortened clip stays listed and becomes selectable again when the clip is long enough.

## JSON

```json
{
  "filename": "sample.wav",
  "regions": [
    {"name": "Cold open", "start": 1.125, "end": 2.987654321}
  ]
}
```

Import replaces the list after checking every entry. A bare array or an object with a `regions` array also works. If included, `filename` must match the open file. Each name must contain text. Both endpoints must be numeric, in seconds, with `0 ≤ start < end ≤ clip duration`. The editor displays milliseconds and exports the stored numbers at full precision.

Run the local regression check from this directory with `node review.test.cjs` in an environment with Playwright and Chromium.
