# Kestrel · first submission

Serve `candidate/upstream/` as the static HTTP root and open `index.html`. Changed `index.html`, `contrast-ratio.js`, `style.css` and added `palette.js`. The local dataset and original color engine drive a 3 × 3 proof sheet. Each sample opens the live calculator. Pencil controls preview three changes together and save the shared hex in local storage. Both views download all nine saved results.

The initial six passes and three failures fit even at 320 × 480. Muted failed on Page (4.478089453577214), Inset and Notice. The two views now agree on the displayed 4.48. Decisions and JSON use full precision.

Headless Chrome 152.0.7977.82 on temporary loopback HTTP ran `verify.cjs` at 1440 × 900, 390 × 640 and 320 × 480. Mouse, touch and keyboard exercised all nine links and Swap, text and native color inputs, arrow adjustment, transparent pair URL reopening, invalid input, cancelled changes, failed storage and retry, all six edits and reload. Independently recomputed all ratios and checked IDs, values and decisions in both downloads at each size (`finalcheck-*-initial.json`, `finalcheck-*-from-trial.json`). All passed. Browser and server closed.

`studies.png` compares two layouts. `audit1.json` and `audit1-palette320-zoom.png` retain the early naming and enlarged type problems. Fixed control names and reflowed 200% phone text by surface within each row. Final screenshots and audit records are `finalview-*.png` and `finalview.json`. Both text enlargement modes ran. Axe and the rendered audit reported no palette or editor issues. The calculator findings are the intentionally failing Muted on Page sample prose. No horizontal page overflow. No task features left incomplete.

Measured 570.518 s, overrun 0.000 s. Coordinator staged inputs only. No outside interruptions or assistance. Test harness retries are included. Host generation metrics were unavailable.
