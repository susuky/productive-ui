# Editable diagram — refinement 4

Ready: http://127.0.0.1:5840/studies/editable-diagram/refinement-4/output/

The desktop SVG uses the available reading width and recalculates node bounds, wrapped text, connector routes and label positions from its actual computed typography. It keeps all 14 node instances and 14 labeled arrows. Native export retains the original 79 editable elements and bindings.

## Matched observed result

At 1440 × 900, D3 displayed a 677 × 799 px diagram. D4 uses 1392 × 1295 px, with node titles at 26 px and connector labels at 22 px. The diagram scrolls vertically. Upload and Ask move to the relevant section; Compact uses a 1000 px layout and Fit width returns to available width without shrinking text.

The exact frozen daily18 method includes the html root: snapshot all elements with client rects, then set each computed font size and numeric line height to twice its original absolute px value. D3 reproduced 36 text overlap pairs. D4 produced zero, with 151/151 exact font samples and a 1392 × 2455 px layout. Every node contains its text, and no connector label intersects a node box. The preliminary all-elements D01 diagnostic is retained separately.

The actual SVG download was opened offline. Its embedded layout produced 129/129 exact doubled visible font samples, 14/14 contained node text bounds, zero text overlap and zero edge-label/node overlap. Full-page screenshot capture timed out; stable viewport captures at top, middle and bottom record the result.

Phone tests used 390 × 640, 320 × 568 and 390 × 420 with touch contexts. D3 and D4 preserved the HTML reading flow, each with 43/43 exact doubled font and numeric line-height samples. Ask steps remain readable at 32 px without horizontal overflow. The existing menu delivered actual SVG and native files at every size.

## Real native editing and persistence

The downloaded native file was opened through official Excalidraw's file chooser. Worker became **Page extractor**; Requests became **Document requests**; Google moved 80 px right and 20 px up. Save to file produced a real download. A fresh context opened that saved file and saved it again. All three files contain 79 elements, 14 arrows and 14 bound labels, with the text, movement and bindings retained.

The File System Access picker initially prevented Playwright from observing chooser/download events. Those attempts remain in the operator log. A separate Chromium instance with its real `--disable-blink-features=FileSystemAccessLocal` runtime option exposed the editor's standard file-input/download fallback. No API shim or application-state injection was used. Original, edited and reopened files remain in evidence/downloads.

## Keyboard and visual verification

Enter opens the native menu, Tab reaches Download file and Open editor, and Escape closes it and returns focus to the summary. Upload activates with Enter. Compact and Fit width retain the 26 px node font. Actual before/after SVG downloads were also embedded as 680 px images in local README hosts: the static 1000 × 1180 composition remains available inside an image.

The general DOM contrast audit reported 8 normal and 12 focus-state findings because it used the page background for SVG text painted over sibling node rectangles. Actual foreground/background ratios and manual resolution are recorded in `manual-audit-resolution.json`. Focus mode retains the prior intentional dimming of unrelated context. Its inactive content is not reported as a contrast pass.

## Files and reproducibility

- `source/composition.py`: preserved composition and semantics, redirected only to this owned tree.
- `source/build-diagram.py`: SVG/native/HTML builder.
- `source/responsive-diagram.js`: typography-driven layout for HTML and standalone SVG.
- `source.patch`: source changes against D3.
- `verification.json`, `provenance.json`, `ready.json`: frozen results and scope.
- Evidence: `evidence/v08/editable-diagram-refinement-4/`, including operations, screenshots, actual downloads and failed attempts.

Rebuild: `python3 docs/studies/editable-diagram/refinement-4/source/build-diagram.py`.

Python syntax, generated JavaScript syntax and the repository check passed. All 10 owned browser contexts, both live browsers and the driver were closed; the driver exited 0. No servers were started or stopped. Port 5840 remains available. No new score was assigned; D3 and its frozen verdict remain unchanged.
