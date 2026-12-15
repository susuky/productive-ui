# Patchsheet independent evidence index

The [original verdict](verdict.md) was recorded at 2026-12-15 18:32:43 UTC, before reviewing implementation logic. The application and its replay were left unchanged. These observations concern the reviewed version only.

The run directory on ll1 is `/home/nvidia/ping/productive-ui/.artifacts/design-intelligence-independent/patchsheet/`. Each Node script has a matching JSON observation file in that directory. The observations use the rendered interface with Chromium mobile emulation for phones. The files are local research evidence.

| Question | Run | Evidence |
| --- | --- | --- |
| Can the crew preserve exceptions, recover mistakes and take both lists to soundcheck? | `phone.cjs` | `320-except12.png`, `320-applied.png`, `320-undo.png`, `390-to-v7s.png` and 8 CSV files |
| Can the keyboard operate across sets? | `keys.cjs` | Tab traces, restored Night Relay rows, Low Tide after reload and 4 CSV files |
| Does 200% text or resizing preserve scope? | `zoom.cjs` | `1440-mixed.png`, `320-mixed.png`, `390-mixed.png`, and 3 CSV files |
| Is focus visible on backward navigation? Does selecting M57 move Snare? | `focus.cjs` | `focus-320-x1-Shift+Tab-01-28.png`, `focus-390-x1-Shift+Tab-01-28.png`, `touch-320-x2-before.png`, `touch-320-x2-after.png` |
| Can a matching destination be left untouched and the previous change undone after reload? | `edges.cjs` | `320-edge-same-plus.png`, `320-edge-undo-reload.png`, `1440-edge-low-selected.png`, `1440-edge-low-applied.png` |
| Do the exported records match every supplied field and expected change? | `compare.py` | `compare.txt` covers the first three runs, 15 CSVs and 156 data rows |
| What happens if the operator presses Space on the obscured channel? | `all.cjs` | Follow-up already in progress when the review closed. `320-hidden-focus-before.png`, `320-hidden-focus-after.png` and `320-hidden-focus-apply.png` show selection expanding from 02/09 to 01/02/09, then three inputs set to V7. The same sequence works at 390. In a 12-input batch, choosing C8 after selecting all V7 S inputs moves the first row at normal 320 width from y = 315 to 340. These supplemental observations are outside the original CSV count. |

The original evidence should remain separate from any rerun against a revised application. The scripts write to the run directory named above.
