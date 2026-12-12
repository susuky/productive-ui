# Review regions in AudioMass

Open an audio file in the waveform editor. Drag across a passage, open **Regions**, type a name and press **Enter** or **Add region**. To return, choose its name. The transport and audio editing tools use this selection. Choose the pencil to rename or the trash can to remove. **Undo** beside the filename restores deleted entries in reverse order until the list is imported or the file is reopened.

Use **Tab** to reach Regions and its controls, **Enter** or **Space** to activate a button, **↑** and **↓** between passage names and **Escape** to cancel a rename or close the list. In the audio editor, use its Select All command to start a selection from the keyboard.

Lists are stored in this browser for each exact filename. Reopen the same file after reload. Appending keeps the first filename. Ranges stay in seconds at their original positions through audio edits. Open the original audio to revisit a range past a shortened clip.

**Export** downloads UTF-8 JSON named after the audio file. Times are numeric seconds, with the original precision preserved. For example,

```json
{"source":"sample.wav","regions":[{"name":"Opening","start":0.1256789,"end":2.5}]}
```

Use **Import** with the matching file open. Valid input replaces the current list. A plain array or an object with just a regions array also works. Each entry needs a nonblank name and a range from zero to the clip duration, with the end after the start. Invalid input leaves the list intact. To share audio, use **File → Export / Download** separately.
