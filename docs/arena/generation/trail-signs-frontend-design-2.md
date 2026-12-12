# Heron Marsh trail signs

## Design and files

Serve candidate/upstream as the static root and open index.html. The park panorama in scene.svg gives the walk a recognizable place and leaves the white sign faces quiet. The desktop row compares the four stops in order. Smaller screens put each code beside its caption. The source of each code appears just below it. The two-by-two offline print sheet keeps the ID, caption, black modules and white margin and adds dashed cut guides.

I changed candidate/upstream/index.html and qrcodegen-input-demo.js, and added marsh.css, scene.svg and trail.js. The supplied signs.json and Project Nayuki encoder remain in use. The generator events are scoped to its own controls. I retained Project Nayuki's credit, license notices, original TypeScript and original entry reference. The browser runs JavaScript directly. Regenerating the demo JavaScript from the original TypeScript would discard the UI integration changes.

Sign edits use one localStorage entry per stop in this browser and origin. Validation checks for blank fields without trimming the saved text. QR encoding uses medium correction with UTF-8 ECI for non-ASCII text. The downloaded HTML contains inline SVG, captions and print styles, so colleagues can open and print it offline.

## Observed checks

- Ran checks.cjs using installed Chrome, Playwright and a temporary loopback server. The browser and server were closed. The final checks.log records no browser errors. Kept the checks, screenshots, test downloads and print proofs outside candidate.
- Compared the trail, touch-opened editor and generator widths at 1440 × 900, 390 × 640 and 320 × 480. None exceeded the viewport horizontally. I moved the mobile generator preview next to its download action below the text input. After one transient blank panel in a full-page capture, I replaced the filtered shadow with a border, allowed a brief settling interval before capture and reviewed the final 320 and 1440 layouts.
- Used the system ZBar decoder via scan.py to read all four rendered codes at all three sizes. All 12 matched their source payloads.
- Tested keyboard opening, initial focus, two blank-field errors, unchanged saved data, Cancel, focus return, Escape, editing T02 with multiline accented and CJK text, and reloading. Compared all four saved records after the change and again after using the single generator.
- Tested live statistics with medium correction, boost off, mask 3, versions 5–8, border 5, scale 7 and custom colors. Verified a downloaded 329-pixel PNG and the SVG viewBox and colors.
- Downloaded the original and edited sets and opened both offline with scripts disabled. IDs and captions matched in order. Chrome printed each to one A4 PDF. ZBar decoded all eight codes from the 160 dpi print rasters, including line breaks and punctuation.

## Scope

The print checks cover the supplied captions and a two-line edit. Exceptionally long captions may exceed their print panel. Testing used Chrome and PDF rasterization, without a physical printer. The phone layout scrolls vertically. Browser storage must be enabled for local edits.

## Timing

2026-12-12T12:17:31.178Z to 2026-12-12T12:27:06.373Z on WebCodex ll1 remote host UTC, Node Date. Observed 575.195 seconds. Soft budget 600 seconds. Overrun 0 seconds. Elapsed wall time between remote UTC timestamps, including guide and task reading, design, implementation, tool waits, checks and report preparation. Coordinator staged the original input, installed guide and run metadata before timing. No other assistance. No external interruptions. Tool queue waits and one corrected newline typo in the self-check script are included. Host generation usage was unavailable, so generation fields remain null. This is the frozen first submission.
