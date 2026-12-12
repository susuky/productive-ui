# Heron Marsh · first submission

Serve `candidate/upstream/` as the static root and open `/index.html`. The original brief, source note and upstream credit and licenses remain in the candidate. The delivered runtime adds `trail.js`, `trail.css` and `landscapes.js`, revises `index.html` and scopes the original demo in `qrcodegen-input-demo.ts` and its corresponding browser JavaScript. The supplied QR library and stop data are unchanged.

## Design and behavior

The original single-code flow was exercised first. It used 658 CSS pixels of width on a 320-pixel viewport. Two small-screen sketches with actual encoded data are retained as `frame-a.png` and `frame-b.png`. I chose the continuous illustrated sign face around a white QR quiet zone. A different local vector scene for each stop connects the ID and caption to the sign a walker will see. The full link or note sits beside its own edit control. The sequence reads across two columns at a desk and down one on a phone.

The native dialog edits one stop. A successful QR encoding and localStorage write precede replacement of the saved preview. Storage is per stop in the browser at the same origin. Single-code controls retain an independent experiment when switching sections. The offline sheet contains embedded vector graphics, cut guides and print CSS. It needs no scripts or network access.

## Checks performed on this submission

- Chrome over an ephemeral loopback server at 1440 × 900, 390 × 640 and 320 × 480. Reviewed initial and active screens, including the short-phone editor and empty-field errors. Original and final captures and the scripts live beside this report.
- Open by keyboard and touch, empty caption and payload, cancel, Escape, excessive payload, simulated failed storage, retry, save, exact multiline caption-only change, edited accented and punctuated text, reload, untouched neighbors and restored focus. The original labels, input changes, boost, level, version clamping, mask, scale, border, colors, statistics and both native downloads were exercised.
- The first rendered audit flagged small radio and checkbox controls. Enlarged them to 24 px, then repeated the walkthrough. All nine tested combinations of width and list, editor or generator had no rendered audit findings or axe violations. Both 200% enlargement modes kept the document within each viewport. See `audit-first.json`, `audit.json` and `check.txt`.
- Both original and edited native HTML downloads were opened from disk with the browser offline, checked against expected caption and payload text, and printed with Chrome to one A4 page each. Poppler rasterization and local ZBar decoding returned all four exact strings on each page, including the French newline. Full-page screenshots at all three widths also yielded the four originals. Both single-code files decoded to the test message. See `decoded-preview.txt`, `decoded.txt`, `extra.txt`, the exported HTML and PDF files and the native test downloads.
- The browser and temporary server are closed. Self-check code and output are outside the served candidate.

## Scope

Printing was exercised through Chrome PDF and raster decoding. Physical paper, a camera phone and other browser engines were not tested. The A4 composition is sized for stop names and short signs. Long captions reduce type size and may omit the illustration. Extremely long captions could exceed their print cell. A field note over 130 characters or four lines stays in the QR code with the redundant text omitted on the sheet. Browser data is local to this site. No independent reviewer participated.

## Timing

Remote host UTC from 2026-12-12T12:07:16.028337Z to 2026-12-12T12:16:53.050673Z. Observed elapsed time was 577.022336 seconds, with 0 seconds over the 600-second soft budget. Elapsed remote UTC wall time from run.json timestamp before reading the brief or guide through the first-submission freeze. Includes design, coding, browser runs, tool waits, recovery, checks and report preparation. No time deducted.

Coordinator staged original input, installed guide and metadata before timing, supplied the work location and environment details, and sent a process capacity update. One builder, no external worker or reviewer. Existing local Playwright, Chrome, axe, guide helpers, Node, Python, poppler, PIL and libzbar used for self-checks.

One trail.js write request was rejected before execution because the process slots were full. It succeeded on resubmission. Included in elapsed time. A coordinator process-status message was answered during checks.

Host generation metrics were unavailable and remain null. This is the frozen first submission and the builder's own observed result.
