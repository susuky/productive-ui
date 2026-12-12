# AudioMass review regions

Serve upstream/src with a static HTTP server and open index.html. Use File → Load from Computer or drop a local audio file. Drag across the waveform, open Regions, choose + Add region, type a name and press Enter. Select a row to return to that passage and use the normal Play control. The pencil renames and the bin removes a row. Undo restores the last deletion or import. Tab navigates actions and Escape cancels a name edit or closes the panel.

Reopen the same filename in this browser to recover the list. A different filename gets a separate list. Appending keeps the open file's list. Region times stay fixed in seconds after audio edits. An endpoint beyond the current clip becomes unavailable until the clip is long enough again. Draft and URL sessions can transfer their lists through JSON.

Export JSON writes an object such as `{"source":"sample.wav","regions":[{"name":"Opening","start":0.125,"end":2.35}]}`. The display rounds to milliseconds. The file retains full numeric seconds. Import replaces the list after every entry passes validation. Use the matching source name, omit source, or import the bare array. A name needs visible text and the times must satisfy 0 ≤ start < end ≤ clip duration.
