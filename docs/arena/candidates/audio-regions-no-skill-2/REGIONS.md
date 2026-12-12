# Review regions

Open a local audio file. The Regions panel opens beside the waveform on wide screens. On phones tap **Regions** in the menu bar to open the list below the waveform. Drag across the waveform, enter a name and press **Enter** or **Add region**. A cyan line marks each saved range.

Select a row to recall its exact range, then use the editor's playback or editing controls. The pencil renames a passage. The bin removes it. **Undo** in the panel restores deleted rows in reverse order for this session. AudioMass keeps its own audio undo history.

**Alt+R** opens the panel and focuses the name. Use **Tab**, **Shift+Tab** and **Enter** to operate the controls. **Escape** cancels a rename or closes the panel.

The browser remembers lists by exact filename. Reopen the same file after a reload. Saved times stay fixed when cutting audio. Ranges beyond a shortened clip become unavailable until the audio is restored.

**Export** writes a JSON file with a source filename and numeric seconds. The list displays milliseconds and keeps the full values.

```json
{"source":"sample.wav","regions":[{"name":"Intro","start":0.125,"end":2.34567}]}
```

**Import** replaces the current list after checking every record. A plain array also works. If supplied, the source must match the loaded filename. Each name needs visible text and each range must satisfy 0 ≤ start < end ≤ clip duration. Export the current list first to keep a copy.
