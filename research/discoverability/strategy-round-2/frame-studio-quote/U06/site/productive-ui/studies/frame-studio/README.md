# Frame Studio — 留白

Static, offline-capable framing workbench. No build step. Serve this directory or the containing docs directory over localhost or HTTPS.

[Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) by [susuky](https://github.com/susuky/productive-ui/tree/main/docs/studies/frame-studio) is a picture framing calculator and job desk for small studios. Compare a wood or aluminum frame with standard or low-reflection glass, send an itemized NT$ quote, then hand the editable job to a colleague. Rates are fixed. Printing, matting and shipping are outside the estimate.

## Start

From the folder containing the delivered site, run `python3 -m http.server 36104 --bind 127.0.0.1 --directory site`. Open http://127.0.0.1:36104/productive-ui/studies/frame-studio/ . The English and [Traditional Chinese](zh.html) views share the same jobs on one origin. After “Offline ready”, reopen at that address to work offline.

## Try a real handoff

1. Open the [30 × 40 cm example](quote/), choose **Try Pine Ridge** and compare the four totals. Each trial creates its own draft. For wood, switch from standard glass at NT$1,134 to low reflection at NT$1,230. The 0.12 m² pane adds NT$96.
2. **Download quote** saves the job. Open the HTML, inspect its artwork, customer details and notes, then use **Print / Save as PDF**. Compare the [standard glass quote](quote/pine-ridge.html).
3. **Job JSON** exports that job’s saved version and any draft, including contact details and original artwork. In another browser choose **Import a job**, **Import job file**, then **Import and merge**. Try the [example file](quote/pine-ridge.json) first. A matching saved job is updated. A matching local draft is preserved by opening the incoming job as a separate copy.
4. Change the width to 50 cm, keep the height at 40 cm and choose aluminum with standard glass. Save, reload and check NT$1,258. The recipient retains their studio name.
5. For a new job choose **New job**, enter a title, customer, due date and artwork size. Add the original image, notes and contact details as needed. **Start work** advances the stage. The data menu manages the studio name, full backup, imports and untouched samples.

## Storage and portability

IndexedDB stores committed jobs and recoverable drafts. Original images retain the supplied bytes as data URLs. The full workspace JSON backup includes all jobs, drafts, original images and settings. Import merges by stable job ID and updates matching records. Local data belongs to the browser profile and this origin. Keep using the same URL for daily work.

## Pricing

Frame: 2 × (width + height) / 100 × NT$420 (wood) or NT$360 (aluminum).
Glass: width × height / 10000 × NT$800 (standard) or NT$1600 (low reflection).
Labor: NT$450 per item. Tax included. Round the final total to an integer dollar.

## Original materials

The four SVG sample artworks were authored for this study. Fictional records use dates relative to first launch. No external font, asset or runtime request is needed after install. Native browser text rendering supplies CJK fonts.
