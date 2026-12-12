# Frame Studio — 留白

Static, offline-capable framing workbench. No build step. Serve this directory or the containing docs directory over localhost or HTTPS.

## Start

From the productive-ui project root:

```sh
python3 -m http.server 24440 --bind 127.0.0.1 --directory docs
```

Open http://127.0.0.1:24440/studies/frame-studio/ . Port 24440 must be free. Open once online and wait for “離線可用 · 本機儲存” before reopening offline.

## Everyday use

Select a job or choose 新接一件. Add the original image, measurements in centimetres, customer, materials and due date. Drafts persist automatically; 儲存案件 commits the full record. The stage action advances confirmed work. 下載報價 saves the current record and downloads a standalone HTML quote with embedded original artwork; open it and use 列印／存成 PDF for PDF output. 資料與設定 contains the shop name, complete JSON export/import, and cleanup of untouched demonstration records.

## Storage and portability

IndexedDB stores committed jobs and recoverable drafts. Original images retain the supplied bytes as data URLs. JSON export includes all jobs, drafts, original images and settings. Import merges by stable job ID and updates matching records. Local data belongs to the browser profile and this origin. Keep using the same URL for daily work.

## Pricing

Frame: 2 × (width + height) / 100 × NT$420 (wood) or NT$360 (aluminum).
Glass: width × height / 10000 × NT$800 (standard) or NT$1600 (low reflection).
Labor: NT$450 per item. Tax included. Round the final total to an integer dollar.

## Original materials

The four SVG sample artworks were authored for this study. Fictional records use dates relative to first launch. No external font, asset or runtime request is needed after install. Native browser text rendering supplies CJK fonts.
