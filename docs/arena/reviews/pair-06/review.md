# pair-06 · AudioMass

**Task preference — B**

B lets me mark a precise second passage from the keyboard. Range accepted 4 to 6 seconds on the short phone after rejecting 9 as an endpoint, and a bad import named the specific row and the valid 0–8 second interval. A's inline name field is faster after a drag and its undo includes renames. But opening its desktop sidebar initially put the highlight at the wrong ruler positions. Both restored the renamed First region at 1–2.5 seconds after deletion and reload, kept the full precision of dragged endpoints, and separated filenames.

**Visual preference — B**

B's bottom list preserves the full time axis and shows a name, endpoints and cyan position bar together. The bright Add state sits next to Range and the file actions. A's unobtrusive top entry saves space before editing, and the desktop sidebar gives long lists more vertical room. While working on a short phone, A devotes much of that area to the name field and unlabeled icons, leaving less space to compare the actual passages.

## Initial and active views

- **1440×900** A starts with a taller waveform, then opens a right sidebar. The numeric readout and the shaded selection disagree until reselection. B keeps the horizontal scale stable when adding a row, with duration shown at the right.
- **390×640** The active views both show Intro and the selected eight-second range. B leaves about 370 pixels of waveform height above the controls, versus about 245 for A. Both preserved a separately dragged 1.006825…–2.502290… second interval in exported JSON.
- **320×480** A initially gives the waveform more space. With two regions restored, A shows the first row and the top edge of the next one. B shows both names, endpoint pairs, rename and delete controls below the waveform.

## Reproduction notes

- **A** At 1440×900, with Regions closed, load sample.wav, drag from 1.000 to 2.500 seconds, open Regions and save Intro. The ruler contracts but the shaded interval stays near x=221–479, visually about 1.33–3.33 seconds. The displayed values still say 1.000–2.500. Selecting the saved row again aligns it to x=178–372, and the exported seconds are correct.

See `verdict.json` for the evidence and actions, and `journey.log` for observed results.
