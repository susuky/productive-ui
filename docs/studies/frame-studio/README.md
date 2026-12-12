# Frame Studio — 留白

Static, offline-capable framing workbench. No build step. Serve this directory or the containing docs directory over localhost or HTTPS.

[Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) by [susuky](https://github.com/susuky/productive-ui/tree/main/docs/studies/frame-studio) is a picture framing calculator and job desk for small studios. Compare a wood or aluminum frame with standard or low-reflection glass, send an itemized NT$ quote, then hand the editable job to a colleague. Rates are fixed. Printing, matting and shipping are outside the estimate.

## Start

From the Productive UI repository root, run `python3 -m http.server 24440 --bind 127.0.0.1 --directory docs`. Open [Frame Studio locally](http://127.0.0.1:24440/studies/frame-studio/). The English and [Traditional Chinese](zh.html) views share the same jobs on one origin. After “Offline ready”, reopen at that address to work offline.

## Try a real handoff

1. Open the [30 × 40 cm example](quote/), choose **Try Pine Ridge** and compare the four totals. Each trial creates its own draft. For wood, switch from standard glass at NT$1,134 to low reflection at NT$1,230. The 0.12 m² pane adds NT$96.
2. **Download quote** saves the job. Open the HTML, inspect its artwork, customer details and notes, then use **Print / Save as PDF**. Compare the [standard glass quote](quote/pine-ridge.html).
3. **Job JSON** exports that job’s saved version and any draft, including contact details and original artwork. In another browser choose **Import a job**, **Import job file**, then **Import and merge**. Try the [example file](quote/pine-ridge.json) first. A matching saved job is updated. If you already have a draft, the preview names a new copy. For example, a draft on F-0107 stays intact and the incoming copy becomes F-0108 when that is the next free number. The P-3040 sample keeps its own number.
4. Change the width to 50 cm, keep the height at 40 cm and choose aluminum with standard glass. Save, reload and check NT$1,258. The recipient retains their studio name.
5. For a new job choose **New job**, enter a title, customer, due date and artwork size. Add the original image, notes and contact details as needed. **Start work** advances the stage. The data menu manages the studio name, full backup, imports and untouched samples.

## Storage and portability

IndexedDB stores committed jobs and recoverable drafts. Original images retain the supplied bytes as data URLs. The full workspace JSON backup includes all jobs, drafts, original images and settings. Import merges by stable job ID and updates matching records. Local data belongs to the browser profile and this origin. Keep using the same URL for daily work.

## Pricing

Frame: 2 × (width + height) / 100 × NT$420 (wood) or NT$360 (aluminum).
Glass: width × height / 10000 × NT$800 (standard) or NT$1600 (low reflection).
Labor: NT$450 per item. Tax included. Round the final total to an integer dollar.

## 繁體中文操作

開啟[繁中工作台](zh.html)，選「新接一件」或[試算 30 × 40 cm](zh.html#try)。輸入作品尺寸與客戶資料後選擇框材和玻璃。「下載報價」會儲存案件，並下載含原圖的 HTML，可直接列印或存成 PDF。「交接 JSON」保留本案及草稿，接手者從「匯入案件」開啟。工作室全案備份與名稱在「資料與設定」。

## Original materials

The four SVG sample artworks were authored for this study. Fictional records use dates relative to first launch. All assets are local after the first visit. Native browser text rendering supplies CJK fonts.

[Application source](app.js) · [MIT license](LICENSE)
