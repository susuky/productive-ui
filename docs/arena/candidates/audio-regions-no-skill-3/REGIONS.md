# AudioMass review regions

Open a local file with **File → Load from Computer** or drop it onto the editor. Drag across the waveform, type a **Region name** and press **Enter** or **Add region**. The cyan bars under the waveform mark saved passages. Click a row to restore its selection and cue playback at the start. Use the pencil to rename, the bin to delete and **Undo** to restore the most recently deleted row. Audio edits retain their own Undo history.

**Regions** toggles the panel. **Alt+R** focuses the name field for a selection or the first saved passage. **Tab** moves through controls. **Escape** cancels renaming or closes the panel. On phones, swipe within the list to reach more passages.

The browser saves each list under the exact audio filename. Reopen that name after refreshing. Two files with the same name share their list. Positions are fixed in seconds. Cutting audio leaves the annotations in place and disables ranges past the new end until the clip is long enough again.

**Export** in Regions downloads a JSON file. The displayed times round to milliseconds, while JSON keeps the saved seconds.

```json
{
  "source": "sample.wav",
  "regions": [
    { "name": "Opening", "start": 0.533125, "end": 2.75 }
  ]
}
```

**Import** replaces the current list. A raw array is also accepted. When included, the source must match the open filename. Each entry needs a nonblank name and numeric seconds with 0 ≤ start < end ≤ clip duration. Invalid input leaves the list intact. File → Export / Download continues to export audio.
