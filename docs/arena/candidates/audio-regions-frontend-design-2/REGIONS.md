# Review regions in AudioMass

Open a local recording in the single-track editor. Drag over the waveform or use **Set range** (**Range** on phones) to select an interval in seconds. Choose **Add region**, enter a name and press Enter. Escape cancels a dialog. Use Tab to reach each control and Enter or Space to activate it.

Choose a name to recall the interval and cue playback at its start. The rail shows its position in the full recording. The pencil renames a region and the bin deletes it. **Undo delete** restores the most recent deletion, including its position in the list. Repeat to recover earlier deletions in the current session. Audio editing retains its own undo history.

The list saves in this browser under the exact audio filename. Reopen that filename on the same site after a reload. Use distinct filenames for different recordings. Start and end stay fixed when audio is edited. An interval extending beyond a shortened clip is marked outside the clip.

**Export JSON** downloads a file such as `sample.wav.regions.json`. Times are seconds with the original precision. The list displays rounded milliseconds.

```json
{
  "source": "sample.wav",
  "regions": [
    {"name": "First answer", "start": 0.123456789, "end": 2.10000001}
  ]
}
```

**Import JSON** replaces the current list after validating every entry. An array of regions also works. A supplied source must match the open filename. Each name must contain text and both endpoints must be numbers with `0 <= start < end <= clip duration`. Invalid imports keep the previous list. Use File → Export / Download for the actual audio.
