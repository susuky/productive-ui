# AudioMass — named review regions

I edit interviews in AudioMass. I want to mark several passages for a producer, give each a short name and revisit the exact range later without moving the audio. Add a small, clear region list to this existing editor. I should be able to create a named region from the current selection, select it again, rename it, delete it and undo a mistaken deletion. Save the list across reloads and let me export/import it as JSON with seconds and names. Keep the editor's existing character and editing tools. Make the region controls useful on a short phone too.

## Existing product and files

This is the actual upstream AudioMass source, revision 21f5ee1362a47be6f0dbe6e4969a15e43d21b044, by Pantelis Kalogiros, supplied with its original license and notices. Run its `src/index.html` with a normal static HTTP server; do not replace the existing editor with a new mock application. The runtime uses individual source files and supports local audio files. The supplied `sample.wav` is a synthetic eight-second test signal created for this task.

Preserve loading a local file, visible waveform, play/pause, selection, cut, undo and export. Region names and precise start/end seconds must round-trip without changing the audio. A new region requires a nonempty name and a selected, positive-duration range within the loaded clip. When importing, keep the current list intact if the input is invalid. Deleting and undoing must restore the original name and both endpoints. Record lists for different audio filenames separately so an interview is not silently relabelled by another file. Existing audio drafts still belong to AudioMass.

Use the existing stack and local assets. Avoid new remote dependencies, services, model calls or build systems. Region export may contain the source filename and an array of `{name,start,end}` objects; record the actual format in a short usage note. Give controls meaningful accessible names. Keep the waveform useful at 1440×900, 390×640 and 320×480 and support keyboard operation.
