# Review regions in AudioMass

Serve this directory with a static HTTP server and open `upstream/src/index.html`. Choose **File → Load from Computer** and open an interview. **Regions**, beside the zoom bar, opens and closes the list.

1. Drag over a passage or choose **Set range…** and enter start and end seconds. Click the current times to adjust the selection.
2. Type a name and press Enter or **+ Add region**. Alt+R opens the list and focuses the name field. Escape cancels an edit or closes the list.
3. Choose a name to select that exact passage. Use the pencil to rename or the bin to delete. **Undo delete** (**Undo** on phones) restores the last deleted entry at its original position. The editor's audio undo stays separate.

The list is saved locally in this browser by audio filename. Open the same file again after reloading. Use distinct filenames for different interviews. The list stores fixed seconds. If a later cut shortens the file past a saved endpoint, undo the cut before selecting that passage. On short screens scroll the list to see more passages.

**Export** downloads `sample.wav.regions.json` for `sample.wav`. Times display to milliseconds and the JSON preserves the underlying numeric seconds.

```json
{
  "source": "sample.wav",
  "regions": [
    { "name": "First answer", "start": 0.326789101, "end": 2.75 }
  ]
}
```

**Import** replaces the current list once all entries pass validation. Export a copy first to keep both lists. The source filename must match when present. A bare array of entries also works. Names must contain text and times must satisfy `0 ≤ start < end ≤ clip duration`.

For the browser regression suite run `node review-regions.test.cjs` here with Playwright and Chromium installed.
