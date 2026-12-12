# Frame Studio — 留白

Static, offline-capable framing workbench. No build step. Serve this directory or the containing docs directory over localhost or HTTPS.

## Start

From the productive-ui project root:

```sh
python3 -m http.server 24440 --bind 127.0.0.1 --directory docs
```

Open http://127.0.0.1:24440/studies/frame-studio/ . Port 24440 must be free. Open once online and wait for “Offline ready · Saved locally” before reopening offline. Choose 繁中 in the header for Traditional Chinese.

## Price a single picture

Open the [calculator](./#estimate) to price a print, photograph or poster. Enter the artwork dimensions in centimeters. Switch between wood and aluminum, then standard and low-reflection glass. The estimate uses fixed NT dollar rates and excludes matting and shipping.

Sample F-0101, exported on 13 December 2026 in Taipei, uses a 30 × 40 cm print. Wood costs 1.4 m × NT$420 = NT$588. Standard glass costs 0.12 m² × NT$800 = NT$96. With NT$450 labor the total is NT$1,134. Changing only the glass to low reflection brings it to NT$1,230. See the [printable sample](examples/mountain-quote.html) and [editable job](examples/mountain-job.json).

## From estimate to pickup

1. Choose **Create job for this quote** to carry size and materials into a new draft. Use **Jobs** for existing work or **New job** to start empty. Enter a title, customer and due date. Attach an original image, add contact details and write any customer-visible notes.
2. **Save job** commits edits. **Download quote** saves the current job and downloads standalone HTML including the original image, contact details and notes. Open the file and select **Print / Save as PDF**.
3. **Export job** saves one editable JSON file with the current job and original image. In another browser, use **Data → Import jobs** and confirm the merge. The incoming job opens with the recipient's studio settings. Matching IDs update the saved record. The example uses the ID of sample F-0101.
4. Advance a confirmed job with **Start work**, **Mark ready** and **Collect**. Use **Data** to name the studio, back up all jobs and drafts, or remove untouched examples.

## Storage and portability

IndexedDB stores committed jobs and recoverable drafts. Original images retain the supplied bytes as data URLs. Full workspace JSON export includes all jobs, drafts, original images and settings. Import merges by stable job ID and updates matching records. Local data belongs to the browser profile and this origin. Keep using the same URL for daily work.

## Pricing

Frame: 2 × (width + height) / 100 × NT$420 (wood) or NT$360 (aluminum).
Glass: width × height / 10000 × NT$800 (standard) or NT$1600 (low reflection).
Labor: NT$450 per item. Tax included. Round the final total to an integer dollar.

## Original materials

The four SVG sample artworks were authored for this study. Fictional records use dates relative to first launch. No external font, asset or runtime request is needed after install. Native browser text rendering supplies CJK fonts.
