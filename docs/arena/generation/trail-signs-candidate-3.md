# Heron Marsh • first submission

Serve candidate/upstream as the static root and open /index.html. The page starts with four signs in trail order. A white code field sits next to a stop number, caption and original illustration. This arrangement grew out of two 320 px studies in draft.png. The illustrated version makes the three nearly identical guide addresses easier to identify by stop. The smaller screen keeps both halves of each sign together. The A4 sheet stacks the artwork above each code so four signs can use large, square codes within the cut lines.

## Files

- candidate/upstream/index.html and studio.css contain the board, native edit dialog, generator and responsive layout.
- candidate/upstream/marsh.js contains four original wetland illustrations. signs.js handles the signage, saved values by stop in browser storage, and self-contained HTML export.
- candidate/upstream/qrcodegen-input-demo.ts scopes the original generator to its form, communicates unavailable settings and labels the download format. Its JavaScript was refreshed by the supplied Node transform. The QR engine, signs.json, credits, MIT notice, readme and source material remain in place.

## Checks in local Chrome

- Operated the initial live generator and SVG switch before changes. Inspected 1440 × 900, 390 × 640 and 320 × 480 layouts. Compared the initial and edited views. Screenshots include wide.png, phone320.png, phone390.png, editing.png, desk-edit.png, single.png and singledesk.png.
- Keyboard opening, Escape, Cancel, whitespace errors in both fields, failed storage write, retry, reload and unaffected neighbors passed. A touch near the inner edge of T02 opened the editor. A multiline caption with punctuation survived reload with its original link, and focus returned after Save.
- The first rendered audit showed small radio controls. Enlarged them and moved the phone preview next to the text. The repeat rendered audit reported zero findings on the inspected board, editor and generator surfaces. Axe reported zero violations on the phone board, editor and generator and desktop board. Both text enlargement checks showed zero horizontal page overflow at the measured sizes.
- The generator produced PNG and SVG downloads with custom colors, border, version range, scale, mask and correction settings. Its statistics showed version 4, mask 3, byte mode and level Q. The sign records remained untouched.
- Opened the native HTML download offline and printed sheet.pdf with CSS page size and browser background printing off. One A4 page was observed. Read the original and edited QR byte payloads from rasterized symbols, then sampled the printed PDF raster itself. All three link strings and the edited multilingual field note matched, including punctuation, line break and emoji. The local test reader uses Nayuki's function-pattern and mask routines with its own sampling and byte extraction.
- Browser and temporary loopback server closed. Supporting checks are in draft.cjs, check.cjs, recheck.cjs and scan.cjs. first-pass.log, first-scan.log, check.log and scan.log retain the first issues and repeat results outside the submission. A canvas read of a local PNG initially failed, so the test loaded its bytes as a data URL.

## Scope

Storage is per browser origin. The printed design was exercised with short wayfinding captions and a field note. Extremely long captions may exceed the print area. Testing used Chrome and a digital A4 printout. Physical paper, camera scanning, other browsers and independent human review were outside this run.

## Timing

2026-12-12T12:27:59.527Z to 2026-12-12T12:37:29.814Z on remote UTC, 570.287 seconds. Soft budget 600 seconds, overrun 0 seconds. Elapsed runner UTC from before reading the task and installed guide through the final report and freeze, including checks and waits. Coordinator staged the original input, installed guide and metadata before timing. Sole builder, no other assistance. Runner rejected 3 exec starts for capacity. Retried after confirmed non-execution. Queued jobs and active processes were followed to completion. Waits included. Host generation usage was unavailable.
