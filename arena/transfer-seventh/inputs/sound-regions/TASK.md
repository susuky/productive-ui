# Field recording regions

Improve the supplied Field Notes tool so I can review and correct recording regions directly on a waveform, then continue the same work on another device.

Keep the supplied working product and my existing local session. It already opens a session, plays the recording, seeks to a region, adds and edits regions, deletes them, undoes edits, and saves a full JSON session. Open the starter and use these operations before changing it. Existing edits and history under `field-notes:v1` must survive the upgrade.

Add a useful waveform and a clear relationship between it and the region list. I need to select a region, move the whole region without changing its duration, and adjust either endpoint by dragging. Support a full touch gesture on both phone sizes. Overlap between regions is allowed. Exact millisecond fields remain available for precise corrections. Keep every region within the 20-second recording with start strictly before end; invalid edits leave the previous region unchanged. Distinguish the two Bell regions by their IDs, times and notes.

Let me preview the selected region from its start to its end. Keep normal full-recording playback and the original region operations available. I need to find a region by text, retain selection and unsaved editing intent through ordinary navigation, undo an edit after reopening, and download the entire editable session while a filter is active. Open that actual file on a clean browser and continue editing, including undoing the last region edit. Retain original IDs, tags, notes, recording metadata and unrelated regions. A separate export of the current regions as CSV should include ID, label, startMs, endMs and note, correctly quoting text. Filters do not limit either export.

Use `product/` as the complete starting application and `session.json` as the sample. The original generated WAV and waveform peaks are supplied in the product. No account or network service is needed. The updated product must support keyboard use, desktop, 390 px touch and 320 px touch. Choose the layout and visual treatment.
