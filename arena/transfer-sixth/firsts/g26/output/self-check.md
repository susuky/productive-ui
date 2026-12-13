# Paperform self-check

The main task was correcting a crowded A4 sheet on a 390 × 640 phone, with the same tools available at 320 × 480 and the familiar desktop arrangement at 1440 × 900. The first phone layout left just 136 CSS pixels for the paper at the smallest size. Moving the page controls alongside the paper increased this to 184 pixels and kept geometry fields visible. The list takes the place of the properties panel when opened. Choosing a sticker brings back the fields.

The original artwork, brand blue, neutral dotted surface and Helvetica Neue / Arial typography carry through. The blue frame marks selection and dashed red edges signal a problem. Position, outlines and warnings update immediately. A selected sticker beneath another can be dragged out without changing print order. Find space favours a 1 mm separating gap and falls back to edge contact if necessary. It changes only the selected position and creates one undo entry.

Navigation updates the saved selection on a clean project. Save still commits edits or an import. Portable JSON remains version 1 with optional page and sticker IDs at the top level. The original storage key and wrapper are unchanged.

## Reproduction and evidence

All interaction checks were run in headless Chromium using Playwright, en-US, DPR 1, touch and mobile emulation on phones, one local HTTP origin under /design/stickers/ and rejection of requests to other origins. The browser and HTTP server close after the checks. The final runs used the three exact CSS viewport sizes with no document scroll. This is a self-check. No independent review was performed.

- baseline.txt and baseline-*.png show the supplied editor. The 320 and 390 phone document heights were 1268 and 1366 pixels.
- env.cjs, flow.cjs and edges.cjs are the interaction checks. Run from the directory containing site using node output/flow.cjs and node output/edges.cjs with a fresh output name as the last argument.
- final-flow.txt and final-extra.txt contain the final passing results. final/ contains screenshots, actual downloaded JSON and SVG files and printed A4 PDFs. final-extra/ includes the fully covered sticker drag, identical duplicates, invalid height, menu, storage failure and recovery downloads.
- lint-final/report.json contains the final screenshot checks. Manual inspection of desktop and phone screenshots led to a second layout for short screens and spacing changes to fit two overlap links alongside the safe-area warning.
- First failures were retained. The screenshot helper initially exited at launch with an absolute temporary directory. It worked using a relative directory inside output, recorded in lint-first.txt and lint-second.txt. The first print test invoked two print operations at once. The second extracted rotated text in spatial order and split a label. first-flow.txt and second-flow.txt record these failures. The print control is now checked before reloading the saved page to run the PDF operation separately. Text extraction uses content order. second/320-print.png shows a rendered print. All three final PDFs have a single A4 page.
