# Field Notes

The updated entry is `site/index.html`. The unmodified starter, recording, license, waveform and sample are preserved in `site/original/`. Both entries use the original local session key, so opening either entry on the same origin shares saved edits.

## Editing

Select the row or its waveform band. Drag the highlighted band to move it, or either handle to trim it. Keyboard users can tab to position, move, start and end. Arrow keys adjust a handle by one millisecond, Shift with an arrow adjusts it by 100. Home and End reach each control's limits. Use the time display for native audio controls. The phone view starts with a five-second window. Drag the overview to pan or select 20 s for the whole recording.

Escape and the editor's close button keep a draft. Cancel discards it. The session download includes the selected ID and any outstanding drafts in an optional fieldNotesView entry. It keeps the original session fields, regions and history. CSV uses the committed regions.

## Reproduction and evidence

The Node harness serves the local files at a nested path on a temporary loopback server. It blocks outside requests, launches Chromium without GPU acceleration, and closes the browser and server on exit. Each script runs from this run directory.

- `starter.cjs` ran against the supplied entry before the upgrade. Its log, screenshot and actual starter-saved.json demonstrate the original operations. The direct starter-to-upgrade check in `edges.cjs` uses the preserved copy.
- `node output/look.cjs` records CSS viewport and element positions. See look-1440.png, look-390.png and look-320.png.
- `node output/keyboard.cjs` exercises the migrated local session, tab order, editing, playback, drafts, filtering, file downloads, clean-context open, undo and continued editing. Its portable.json and regions.csv were downloaded under an active filter. The CSV was parsed with Python csv.DictReader and compared to the same five fields in each JSON region.
- `node output/edges.cjs` checks same-origin upgrade, invalid ranges, mouse gestures, overlap, recording boundaries, one-millisecond edits and pending draft transfer to a phone context.
- `node output/touch.cjs` uses actual Chromium touch input via Input.dispatchTouchEvent, including nine movement steps before release or cancellation. See move-, start-, end- and invalid- screenshots for each width. The script checks the list times against the live waveform readout mid-gesture.
- The named logs retain previous runs. The latest- logs contain the final pass. The first overlapping R03 and R06 tags partially obscured each other in overlap-before.png. See portable-open.png after the adjustment.
