# Review regions in AudioMass

Open a local recording with **File → Load from Computer** or drop it onto the editor. The **Regions** list sits under the level meter. Collapse it to give the waveform more room.

1. Drag across the waveform, choose **Add region**, enter a name and press **Enter** or **Save**. **Esc** cancels. **Ctrl+A** or **⌘A** selects the full clip.
2. Choose a name to restore that exact selection. Use the editor’s Play button to listen. Each small bar locates a passage within the whole recording.
3. Use the pencil to rename and the bin to delete. **Undo delete** (curved arrow) restores the last deleted entry, including its position. Press it again for earlier deletions in this session. Use **Tab** to navigate, **Enter** or **Space** to activate.

The list saves locally under the exact audio filename. After a reload, reopen the same filename in this browser. Appending keeps the first recording's list. Times stay fixed in seconds when you edit the audio. If a cut leaves a passage beyond the end, undo the cut or reopen the original. Audio drafts and audio undo remain separate.

**Export JSON** (up arrow) downloads a file like this.

```json
{
  "source": "sample.wav",
  "regions": [
    {"name": "First question", "start": 0.125, "end": 2.875}
  ]
}
```

**Import JSON** (down arrow) replaces this recording's list after validating all entries. Export first to keep a previous version. A bare array or an object with just `regions` also works. When present, `source` must match. Each name must contain text and each pair must satisfy `0 ≤ start < end ≤ clip duration`. The editor displays milliseconds and keeps the full numeric precision in the file.
