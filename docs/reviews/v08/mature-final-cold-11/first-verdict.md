# First verdict — cold review 11

Frozen at: 2026-12-05T00:21:48.604066+00:00

First observations: 2026-12-05T00:06:34.482674+00:00. Both running products were operated before application source, previous review material, implementation READMEs or the original MEND baseline were read.

## Verdict

Both are tools I would use daily for the operated tasks. Neither is quite a world-class reference in this scope.

Squoosh preserves real image-working space through desktop, phone and short layouts and produces correct files. Its copy-settings toast covers the zoom toolbar, small phone adjustment targets remain delicate, and changing to phone closes the expanded resize editor.

MEND is coherent and practical. Editing, notes, unfinished drafts, replacement cover, reload, Undo and real exports work. The clearest defect is silent title truncation: a requested 112-character title becomes 100 characters and ends with “fo”.

| Product | Actual visual craft /100 | Task /100 | Interaction /100 | Adaptation /100 | Preservation /100 | Keyboard /100 |
|---|---:|---:|---:|---:|---:|---:|
| Squoosh | 93 | 100 | 95 | 97 | 100 | 98 |
| MEND | 95 | 95 | 95 | 96 | 97 | 97 |

Each criterion is independent. Every deduction appears in criterion-ledger.json.

## Completed live operations

Squoosh: fresh service-worker-enabled context; first-use offline-ready toast; supplied photo; MozJPEG quality 75 to 35; width 1200 with height 803; WebP; two actual encodings compared; width 900 with height 602 entered at 320x360; retained values through viewport changes; manual zoom/pan; panel toggles; explicit Fit; 100% portrait inspection and pan; keyboard divider and Tab sequence; actual offline import, encoding and download; AVIF portrait encoding.

MEND: six sessions/four volunteers with notes/history; ordinary title and note saved/reloaded/undone; long title and multiline notes entered, left, reopened and reloaded as drafts; long title truncation observed; revised long title saved; Elliot assigned to bike session; Priya kept on clothes session and Tom chosen as replacement cover on appliance session; overlaps reduced from 2 to 1 with 6/6 coverage; CSV and HTML downloaded; exported HTML opened and read as a document; quick-note draft retained; Enter to open, Tab/Enter to save and Escape focus return.

Both were operated at 1440x900, 390x640, 320x568, 390x400 and 320x360. MEND Save remains visible at the smallest size. Effective 200% desktop enlargement used a 720x450 CSS viewport at device scale 2, producing 1440x900 screenshots with reflow and reachable Save.

## Real files decoded

| File | Format | Dimensions | Bytes |
|---|---|---:|---:|
| photo-mozjpeg-q75.jpg | JPEG | 3872x2592 | 862478 |
| photo-mozjpeg-q35-1200.jpg | JPEG | 1200x803 | 55626 |
| photo-webp-q75-1200.webp | WebP | 1200x803 | 105814 |
| photo-webp-q75-900.webp | WebP | 900x602 | 67552 |
| device-screen-original.png | PNG | 706x1442 | 1622142 |
| device-screen-avif-q50.avif | AVIF | 706x1442 | 93630 |
| offline-reencoded-photo.jpg | JPEG | 3872x2592 | 861373 |

CSV contains six correct rows, replacement cover, multiline notes and remaining overlap. HTML renders the same schedule.

## Setup

Owned Chromium 143.0.7499.4 contexts; service workers allowed; no COOP/COEP bypass, server restart, application-source edits or integrity mechanism.

A direct Squoosh GET at 00:16:11 UTC lacked COOP/COEP headers; the controlled page reported crossOriginIsolated=false. This is a served-environment observation with no app deduction. JPEG, WebP, AVIF and offline encoding succeeded.

A root-font-size 200% injection left MEND body text at 15px. Those screenshots are not enlargement evidence; the effective 200% viewport/device-scale screenshots are.

Automation selector errors involving hidden toggle inputs, multiple dialogs, responsive controls and “Save assignment” changing to “Save assignments” were resolved using visible UI and are not product failures.

Raw screenshots, downloads, timestamped commands and observations are retained. This verdict is frozen before baseline comparison.
