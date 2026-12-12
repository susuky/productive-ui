# Review regions

Open AudioMass at `upstream/src/index.html` through a static HTTP server. Use **File → Load from Computer** or drop an audio file on the waveform. Drag across a passage, type a region name and press Enter or **+ Add region**. Alt+N focuses the field. Tab through the list, then press Enter to select a saved range. Press Escape to cancel a rename. On a phone, tap the pencil to rename or the bin to delete. **Undo** restores a deletion or import during the current session. Collapse **Regions** to give the waveform more room.

The list is saved in this browser under the exact audio filename. Reopen that file on the same site to resume. The entries keep their original times through audio edits. If a cut leaves a region outside the clip, undo the cut to select the full passage again.

**Export** downloads the whole list as UTF-8 JSON. Start and end are seconds from the beginning of the file. The display rounds to milliseconds and the JSON keeps the original values.

```json
{
  "source": "sample.wav",
  "regions": [
    {"name": "Opening question", "start": 1.23456789, "end": 3.75}
  ]
}
```

**Import** replaces the current list after checking every name and range and matching the source filename when supplied. A plain array of regions also works. Use the editor's **File → Export / Download** for the audio itself.
