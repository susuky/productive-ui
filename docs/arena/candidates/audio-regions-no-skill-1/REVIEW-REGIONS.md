# AudioMass review regions

Open a local recording or drop it onto the editor. Drag across the waveform or use **Select all**. Type a **Region name**, then press Enter or **Add region**. Click **Regions** to collapse or expand the list. Scroll the list on a short screen.

Choose a saved name to restore the selection. The pencil edits the name, Enter saves and Escape cancels. The trash button removes a bookmark. **Undo delete** restores the original name, position and endpoints. While a region button has focus, Ctrl+Z or Command+Z also restores a deletion. Use the editor's own Undo for changes to the audio.

Lists are saved in this browser by filename. Reopen the same recording after a reload. Appending audio keeps the first file's list. Bookmarks retain their original seconds when you edit the audio. Entries outside a shortened recording are unavailable until the recording is long enough again.

**Export** downloads a JSON file. Times are numeric seconds from the start of the audio. The panel shows milliseconds and the file retains full precision.

```json
{
  "source": "sample.wav",
  "regions": [
    {"name": "First answer", "start": 1.125, "end": 4.7654321}
  ]
}
```

**Import** replaces this file's list after validating every name and range. The source must match the open filename when provided. A bare array of regions is also accepted. Each entry needs a nonblank name and times satisfying 0 ≤ start < end ≤ duration.
