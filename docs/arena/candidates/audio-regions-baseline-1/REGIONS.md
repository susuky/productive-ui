# Review regions in AudioMass

Start a static server from this directory and open `upstream/src/index.html`. In **File → Load from Computer**, choose an interview or the supplied eight-second `sample.wav`.

1. Open **Regions** in the menu bar. Drag across the waveform, or choose **set a range**, enter start and end in seconds, and press **Select**.
2. Enter a region name and press **Enter** or **+ Add**. Select a saved row to recall the exact range. The cyan stripe shows its position within the recording. Use the regular transport to listen.
3. Use the pencil to rename and the trash button to delete. **Undo** inside Regions restores the last deleted row. AudioMass retains its separate audio undo history. **Escape** cancels an edit or closes Regions.

The browser saves regions under the exact local filename. Reopen the same filename after reload. Appending keeps the original file’s list. Time ranges stay fixed after audio edits. Ranges beyond a shortened clip become unavailable until the clip is long enough again. AudioMass drafts and unnamed sources have session-only lists.

**Export** downloads `<filename>.regions.json`. A valid **Import** replaces this file’s list. The optional filename must match. Each region needs a nonblank name and numeric seconds with 0 ≤ start < end ≤ clip duration. The display rounds to milliseconds, while the file keeps the original numeric values.

```json
{
  "filename": "sample.wav",
  "regions": [
    {"name": "Host intro", "start": 1.1954648526077098, "end": 3.113650793650794},
    {"name": "Question 2", "start": 4.156789, "end": 7.641234}
  ]
}
```

A JSON array of the same region objects is also accepted. With Playwright and Chromium installed, run `node region-check.cjs` from this directory for the three-size browser journey.
