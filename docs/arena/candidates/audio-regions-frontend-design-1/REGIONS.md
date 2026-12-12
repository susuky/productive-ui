# Review regions in AudioMass

Serve `upstream/src/index.html` over HTTP and choose **Open audio** in Regions, use **File → Load from Computer**, or drop an audio file on the editor.

Drag across the waveform, or use **Set range** (brackets around a plus) to enter start and end in seconds. **Add region** saves the current selection under the name you enter. Click a name to select the passage for playback or editing. The small colored bar shows where it falls in the clip. Use the pencil to rename, the bin to delete and **Undo delete** to restore. Collapse **Regions** to enlarge the waveform.

Use Tab and Shift+Tab to move between controls, Enter or Space to activate, Enter to save a form and Escape to cancel. On phones, the upward arrow imports JSON and the downward arrow exports it.

The browser saves the list under the audio filename. Reload the editor and reopen the same filename to revisit it. Appending keeps the original file's list. A cut leaves the saved start and end unchanged. Reopen the original audio or undo the cut to revisit a range outside the shortened clip. AudioMass drafts remain separate.

## JSON

**Export regions** downloads a JSON file such as `sample.wav.regions.json`.

```json
{
  "source": "sample.wav",
  "regions": [
    { "name": "Opening", "start": 0.25, "end": 1.932506 },
    { "name": "Follow-up", "start": 4, "end": 7.8 }
  ]
}
```

**Import regions** replaces the list, with **Undo import** available until changing files or reloading. A bare array also works. An optional source must match the open filename. Each name must contain non-whitespace text. Start and end must be numbers in seconds with `0 ≤ start < end ≤ clip duration`. Times appear to three decimals in the list. JSON retains their full numeric precision.

