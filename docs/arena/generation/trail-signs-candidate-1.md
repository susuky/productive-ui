# Heron Marsh · first submission

Open candidate/upstream/index.html with candidate/upstream served as the local static root.

## Design

One illustrated sign per stop keeps the ID, caption, landscape and QR together on screen and on paper. A four-across desktop row exposes the exact destinations beneath it. The two-column phone layout fits all four original signs at both requested phone sizes. Edit shows the full destination on small screens. The single-code generator has a separate form and retains its settings in place when switching views. Each stop saves independently in localStorage.

## Observed checks

- Operated the original generator and compared two working 320px compositions. The grid kept the most stops in view.
- Ran Chrome with Playwright against loopback. Measured all four original signs inside 1440 × 900, 390 × 640 and 320 × 480. ZBar decoded all twelve screen crops to the supplied text.
- Tested keyboard launch and focus, touch on T04, both empty fields separately and together, cancel, excessive input, failed write and retry, caption-only changes, accented and multiline changes, untouched neighbors, and reload.
- Opened both original and edited HTML downloads in network-offline browser contexts. Each printed to a single A4 PDF. Decoded the four codes from each rasterized PDF using installed libzbar. Fixed cropped print illustrations and rechecked.
- Checked generator version 5, mask 4, level Q with boost off, border 5, scale 7, colors, statistics and PNG/SVG downloads. The PNG returned its accented input in UTF-8 byte mode. The original generator uses untagged bytes, which ZBar guessed as a different encoding in automatic mode. Trail signs explicitly specify UTF-8 for accented text.
- Ran the guide's rendered audit and axe on signs, editor and generator at all three widths. Enlarged 18px radio/checkbox targets to 24px. Rerun reported no findings or violations. Exercised both 200% text modes and observed no horizontal page overflow.

## Scope and files

Printing was checked through Chrome PDF output. Very long captions may outgrow the fixed A4 layout. No physical printer or handset test. The source inputs, credit and license remain in candidate/. Product changes are upstream/index.html, styles.css, habitats.js, trail.js and qrcodegen-input-demo.js. The original TypeScript remains the upstream reference. Local checks and artifacts are outside candidate/, including first.cjs, proof.cjs, scan.py, touch.cjs, final.log, start.png, small-targets.json, clipped-art.png and proof.png. All test browsers and temporary servers closed.

## Timing

2026-12-12T11:46:33.593Z to 2026-12-12T11:56:13.730Z (580.137 seconds). Elapsed UTC on WebCodex ll1 host from before reading TASK.md through implementation, checks, waits and report. Node.js Date. Coordinator staged the original task, installed guide and metadata before timing. No other assistance or reviewers. None. Tool waits included. Generation metrics were not exposed by the host.
