# Patchsheet independent review

**Pass for the [Pier Stage request](../patchsheet/request.txt).** I completed the microphone substitution, correction, reopen and soundcheck export in all five Chromium configurations. I used the [standalone page](../patchsheet/index.html) and the request before consulting any prior results.

## The change the crew needed

I selected V7 for Night Relay. The selection contained 03, 07, 10 and 12. Channel 11 uses V7 S and stayed out. I deselected the keys vocalist on 07 to keep that microphone. The summary identified 03, 10 and 12, and the action showed Apply 3.

I deliberately assigned D4 to those three channels. Undo restored the original 12 inputs and cleared the selection. I selected V7 again, removed 07 and applied M57. After switching to Low Tide, exporting that set, returning to Night Relay and reloading, I exported Night Relay.

| Changed input | Before | After | Stand |
| --- | --- | --- | --- |
| 03 Lead vocal | V7 | M57 | Tall |
| 10 Drum vocal | V7 | M57 | Boom |
| 12 Guest vocal | V7 | M57 | Tall |

I parsed all ten downloaded files and compared channel numbers, names, microphones and stands to the displayed records. [Night Relay](night-relay.csv) retained all 12 channels, including 07 Keys vocal on V7 and 11 Talkback on V7 S. [Low Tide](low-tide.csv) retained all eight original channels. These two files are from the 320 × 480 run with root enlargement.

## Interaction observations

- Desktop at 1360 × 800 used Tab, Shift+Tab, Space, Enter and arrow keys. I shrank the window to [320 × 480 with M57 selected](patch-resize.png) before applying. The three intended channel numbers and replacement survived the resize.
- Touch at 320 × 480 and 390 × 640 used 200% text with and without root enlargement. I scrolled between the checkbox, model controls and Apply. The [selected channels, model and count](patch-selection.png) fit together. Following Apply and Undo, channel 03 received visible focus. The [corrected channel](patch-applied.png) showed the new model and unchanged stand.
- The first automation pass looked for an exact button name of Undo. The control's accessible name also gives the affected channels. Using the displayed action and its full accessible name worked. Reapplying the enlargement stylesheet mid-scroll moved the viewport in one probe. I repeated the workflow with the scale held constant until reload. Focus remained visible after Apply and Undo.
