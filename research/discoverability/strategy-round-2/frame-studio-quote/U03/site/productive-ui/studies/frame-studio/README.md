# 留白 Frame Studio

Estimate one framed print, poster or photograph at a time in New Taiwan dollars. The English and [Traditional Chinese](zh-Hant.html) interfaces share the same local jobs. The [price comparison](quote/) lists all four frame and glass combinations for three sizes.

## Try a job

1. Open [a 30 × 40 cm print](./#try-print), [an A2 illustration](./#try-a2) or [a 50 × 70 cm poster](./#try-poster). Each link creates an independent draft. For a blank record, choose **New job**.
2. Measure the artwork edge to edge in centimeters. Change the size or choose a different frame and glass. Open **Price breakdown** to see the itemized cost.
3. Replace the image, edit the title and expand the client row for the name and due date. Both fields and the title are required to save or export. Enter contact details and notes if you want them in the quote. Set the shop name in **Import & data**.
4. Choose **Download quote** for a self-contained HTML document with the original image. Open it and choose **Print / Save as PDF**. [View a sample quote](examples/print.html).
5. Choose **Export job JSON** for the current saved job and its original image. On a second device, open [Import & data](./#import), select **Import job or backup**, choose the JSON, then **Import and merge**. [Example editable job](examples/print.json). Set the height to 50 cm to change the example price from NT$1,134 to NT$1,242. The receiving studio keeps its own name.
6. Save changes, start framing and mark the job ready for pickup or collected. For a full transfer, **Back up all jobs and drafts** includes all customer records, images, drafts and settings.

## Rates

| Item | Calculation |
| --- | --- |
| Frame | 2 × (width + height) / 100 × NT$420 for wood or NT$360 for aluminum |
| Glass | width × height / 10,000 × NT$800 for standard or NT$1,600 for low reflection |
| Labor | NT$450 per item |

Tax is included. Round the final sum once to the nearest dollar. The fixed rates cover these three items. Budget separately for printing, mats and delivery.

## Local storage and deployment

Serve this static directory over HTTPS or localhost. From the directory that contains productive-ui, run the following command.

~~~sh
python3 -m http.server 24440 --bind 127.0.0.1
~~~

Open <http://127.0.0.1:24440/productive-ui/studies/frame-studio/>. No build or account is required. Wait for **Offline ready** on the desktop before reopening offline. IndexedDB stores jobs and recoverable drafts per browser profile and origin. The four original SVGs and the six fictional sample records are included. Their dates are relative to first launch. No external runtime is required.

Imports merge by stable job ID. A single job sent over an open draft becomes a separate copy. Workspace imports also restore settings. Single-job files follow the original frame-studio version 1 format with one record, zero drafts and no settings. The HTML quote and JSON file both contain the supplied original as a data URL.

[Source directory](https://github.com/susuky/productive-ui/tree/main/docs/studies/frame-studio) · [License](https://github.com/susuky/productive-ui/blob/main/LICENSE)
