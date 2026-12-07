# Frame Studio — first autonomous delivery

**Working product:** [留白 · 裱框工作台](../../../studies/frame-studio/). Start the local server below, then open **http://127.0.0.1:24440/studies/frame-studio/**.

The studio can receive a work, retain its original image, enter dimensions and customer details, compare all four material totals, save a customer quote, and move the work from confirmation through collection. Authored work and unfinished intake survive a complete browser restart with the server stopped. The native file restored into an independent empty workspace while offline, including every record, draft and original image, and the unfinished intake was then completed there.

![Finished desktop workspace](assets/final-desktop.jpg)

## Start and use

From the productive-ui project root:

```sh
python3 docs/reviews/v08/novice-builder-201/serve.py
```

The helper checks `df -P /`, requires root Use% below 80, and binds only to the chosen free localhost port, default 24440. It serves `docs` without a build step. Stop it with Ctrl-C. The task-owned browsers, preview services and private profiles were closed and removed after verification; this command reopens the reviewable product.

On the product, choose **新接一件**, add a photo and the work details, choose a material total, then **儲存案件**. Existing work opens from the list. Customer, due date, contact and stage are in the disclosure directly under its title. The top-right action advances its stage; the result provides Undo. **下載報價** saves the current record and downloads a self-contained HTML quote. Its **列印／存成 PDF** button opens the browser print flow.

**資料與設定** contains the shop name, full native export/import and removal of untouched demonstration records. Open the app once online and wait for **離線可用 · 本機儲存**. Continue using the same URL and browser profile. Data is local to that origin and browser; the JSON file carries it to another device.

Ready-to-use review files:

- [Complete workspace: 7 committed cases and 1 unfinished intake](downloads/studio-workspace.json)
- [Customer quote with the original artwork embedded](downloads/customer-quote.html)
- [Original landscape artwork](downloads/original-garden.png)
- [Original portrait artwork](downloads/original-night.png)
- [Original long-record input](downloads/original-input.json)

For the authored review workspace, use **資料與設定 → 匯入案件檔案** and select `studio-workspace.json`, then confirm **匯入並合併**. The six demonstration IDs match their counterparts in the file; no duplicate demonstration cases are added. The first-load demo contains a waiting set, in-progress work, an overdue collection, future dates and a collected case.

## Product and visual decisions

The working brief was: a studio operator needs to recognize the next work, inspect its original image, decide material and price, then preserve the job and the customer-facing quote. The repeated task is a material decision attached to a physical object. Original imagery therefore sits beside the estimate, with the queue remaining visible on desktop.

Two small compositions used identical fictional works and the same viewport. **Route A** used a large artwork board. **Route B** used a ledger attached to an image and estimate. The board gave the images an attractive gallery rhythm, but separated frequent price work from the queue and exposed fewer complete jobs. The ledger was selected. Both rendered directions are preserved in `route-a.html` and `route-b.html`, with normal-size and thumbnail captures in the evidence directory.

![Competing compositions](assets/direction-thumbnails.jpg)

The chosen grammar is warm paper, a dark green selected state, serif artwork titles, quiet sans-serif controls and aligned tabular amounts. The remembered visual is a framed original beside four live prices. The list keeps image, title, customer, stage, date and total together. On the phone it becomes a list-to-detail journey; optional metadata folds into its existing disclosure so the work and estimate lead the active frame.

The external craft anchor was [Vesper's live billing interface](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html), reached from the Skill's reference list. I operated its Needs attention filter and Lumina AI detail. The standard taken from that screen was aligned financial information with a persistent selected record and action attached to its context. Its final settled entry and active views were inspected at normal size and as thumbnails. The early active screenshot was taken before the drawer animation had settled; that original is retained, with a corrected settled capture alongside it.

Vesper's strongest advantage in the first comparison was its focused detail and immediate principal action. The first studio version spent too much phone height on static contact fields. The revised disclosure and contextual footer address that observed gap. The studio's task-specific advantage is that the original artwork and four actionable totals stay together, while a real local record feeds both the workbench and customer file.

## The first working version and autonomous revision

The first working source is preserved under `evidence/v08/novice-builder-201/first-working/`. It already supported intake, original image storage, calculated quotes, four stages, saving, a quote download and JSON transfer. Its native exports, screenshots, first audit and failed attempts are retained.

The consequential friction was price comparison. The first version exposed two selects and one resulting price. To compare alternatives, the operator changed a value, read the total and remembered it for the next choice. The revision shows all four valid combinations with their current total; one choice sets frame and glass together. A changed estimate also shows its difference from the committed quote.

| Observed first version | Implemented result |
|---|---|
| One computed price visible at a time | Four comparable totals are simultaneously visible and individually actionable |
| Contact, date and stage fields precede the image | Existing-work summary keeps customer and date visible, expanding when needed |
| Opening a record focuses its title input | Existing work focuses the work surface; new intake focuses the title |
| Long title is a horizontally scrolling input | A native content-sized textarea wraps the complete title |
| Detailed arithmetic consumes active space | The pricing block contains a **計價明細** disclosure |
| Two fixed dimension columns clip a number at 200% text | Text-relative column sizing reflows them to a single readable column |
| Record replacement loses keyboard focus in some transitions | Stage transitions and deletion recovery focus the rendered successor |

The matched comparison imports the same complete native records into the preserved first source on a separate local origin. It uses the same selected work, 1440×1000 desktop viewport and 390×844 phone viewport. This corrects an early media-fixture problem: the first landscape PNG was blank because a raw SVG data URL was truncated at a `#` color. Both the blank original and corrected original remain in evidence. The corrected PNG was uploaded through the shipped UI before the matched comparison; the first source was not altered.

![Matched first and revised views](assets/evolution-thumbnails.jpg)

The finished phone frame shows the complete long title, customer and date, original work, dimensions and all four totals above the sticky actions. These are observed composition and action-count gains. No task-speed timing claim is made.

## Pricing contract

Dimensions are in centimetres. Frame length is `2 × (width + height) / 100` metres. Glass area is `width × height / 10000` square metres. Frame rates are NT$420/m for wood and NT$360/m for aluminum. Glass rates are NT$800/m² for standard and NT$1600/m² for low-reflection. Labor is NT$450 per work. Tax is included; only the final total is rounded to a whole dollar.

For the authored 45.5 × 61.2 cm work, the frame length is 2.134 m and area is 0.27846 m²:

| Frame and glass | Calculation before final rounding | Displayed total |
|---|---:|---:|
| Wood, standard | 896.28 + 222.768 + 450 | NT$1,569 |
| Wood, low-reflection | 896.28 + 445.536 + 450 | NT$1,792 |
| Aluminum, standard | 768.24 + 222.768 + 450 | NT$1,441 |
| Aluminum, low-reflection | 768.24 + 445.536 + 450 | NT$1,664 |

All four choices were operated through the UI and checked against independent Python Decimal calculations. A 40 × 1.25 cm wood/standard case produces 800.5 before rounding and downloaded as NT$801. An invalid zero dimension remains in the editor with a local error and blocks quote download until corrected.

Visual inspection of the exported file also found that its area was displayed to four decimals while the amount used the full area. The shared decimal display was expanded to eight fractional digits, so the representative quote now visibly shows `0.27846 × 1600 = 445.536`. Its total remains NT$1,664. The pre-repair quote is retained.

![Inspected downloaded quote](assets/final-quote-preview.jpg)

## Persistence, failure and transfer observations

IndexedDB stores committed jobs, recoverable drafts and settings. Input updates queue durable draft writes. **儲存案件** commits the complete snapshot and removes that draft only after the transaction completes. The saved message follows successful storage. Original files are retained as data URLs containing the supplied bytes. The service worker caches the application assets for reopening offline. The static product has no external runtime, font or image dependency.

The actual write path was made to fail by temporarily replacing `IDBObjectStore.put` in the test context. The UI retained the edited contact value, showed the write failure beside the save action, and the native export still contained the older committed job plus pending draft. Restoring the original method and using the same Save control committed the new value; reload confirmed it. This exercised the product's failure behavior, rather than only rendering an error message.

For the cold offline journey, both task-owned servers were stopped and their ports checked closed. The entire persistent browser context was closed after clearing its ordinary HTTP cache. A new browser process used the same profile, with offline mode enabled before navigation. The original 1600-pixel image, exact long title, dimensions, substantial notes and NT$1,664 quote reopened. A new note was saved and survived reload. HTML quote and original-image downloads worked offline; the downloaded image bytes equaled the authored corrected PNG.

A separate profile had first cached the app and removed all untouched demo work through the UI. Its ordinary HTTP cache was cleared and the browser closed. That empty profile was then reopened offline before navigation. Importing the complete JSON restored **7 committed records and 1 draft**. Full record and draft objects matched the source export; all **8 original media payloads** matched byte for byte. The unfinished portrait intake was edited, saved and reloaded there, producing **8 committed records and 0 drafts**, with its original image unchanged.

![Independent offline restored work](assets/transfer-edited-offline.jpg)

The transfer result, comparison details and complete media byte lengths are in `offline-transfer-results.json`. The native readback before edits and the edited transfer workspace are preserved as separate outputs.

## Verification actually performed

The twelve checks in `final-flow-results.json` cover material totals, final rounding with immediate export, invalid dimension correction, native text Undo/Redo, draft retention across a filtered-empty set and reload, failed-write retry, stage progression and Undo, delete/Undo/reload, demo cleanup with preservation of edited/authored work, unfinished intake export, final quote/original downloads, and keyboard focus after recovery or filtering transitions.

Both text-enlargement modes were exercised at **320×480 and 200% text**: including the root, and enlarging descendants while retaining the root. The same authored work was used. Original, requested and actual font size/line height and native appearance are retained. Material changes, Save, return to the list, opening the data menu and JSON export were actually operated. Controls were measured after reaching them in the scrollable surface, and post-interaction DOM observations were kept before fresh measurement. The final runs reported no auditInterface findings in the observed entry and active menu states. Manual image inspection found the numeric clipping that geometry alone had missed, and both modes were replayed after its repair.

![200% text numeric field](assets/final-enlarged-root-pricing.jpg)

`watch-interface.mjs` watched only the new product source during editing. `audit-page.mjs --axe` ran the default workbench, active data menu and short-phone enlarged state. The final default watcher and active/short-phone reports have no automated findings and no axe violations. Incomplete paint cases were the disclosure chevron, selected-choice checkmark and dialog close glyph; these were visually inspected on their actual surfaces. The selected filter-count opacity cases were inspected in the desktop and phone list. Their parent foreground/background relationship remains legible. These observations and report paths are in `manual-paint-review.md`.

The full authored interaction and offline transfer runs produced no browser `pageerror`. Final `node --check` passed for `app.js` and `sw.js`; relative resources in this product resolve and its web manifest parses. The repository-wide `scripts/check.py` was read but not executed because it traverses all existing docs/studies, outside this task's permitted files. The scoped source results are retained in `final-source-checks.json`.

The executed browser was installed Linux Chrome 159. Phone checks used browser viewports at 390×844 and 320×480. Native Chinese insertion behavior was compared with a blank native textarea control; the final whole-edit Undo/Redo check used a Latin phrase. Physical device IME composition and software-keyboard ergonomics remain a useful device-specific follow-up.

## Real failures retained

The evidence preserves failures before repair, including failures in the harness itself:

| Observation | Disposition and retained evidence |
|---|---|
| Oversized stdin payload rejected; later missing source variable | Switched to a small reviewable helper file in the same task and driver; `failure-input-too-long.txt` and original helpers remain |
| New-job locator included an aria-hidden plus sign | Corrected the locator; `first-journey-locator-failure.txt` and original script remain |
| Landscape fixture rendered white | Raw SVG data URL had an unescaped fragment marker; corrected media was uploaded through the UI; original blank PNG/download remain |
| Root text enlargement overflowed and control area consumed the short viewport | Actual initial screenshots and measurements retained; source-level reflow repaired and replayed |
| Offscreen workspace measurement raised an error | The runner recorded the unreachable initial geometry, then measured the required control after scrolling |
| A material click following a dimension edit was lost | Duplicate change handling recreated the clicked control on blur; removed redundant handling; `material-click-race.md` retains diagnosis |
| Native Undo split the typed edit | Controlled native tests isolated feedback Text-node replacement; updating the existing node plus delayed nonessential repaint preserved the edit transaction |
| Failed-write injection first used an incorrect receiver | Restored the original function, corrected the test setup, then exercised the actual failure path; original error retained |
| Stage Undo assertion ran before commit | Retained the early observation, then awaited visible completion; no product data repair was used |
| Undo after deletion left focus on body | Implemented rendered-successor focus and replayed it through keyboard Enter |
| Dimension field clipped decimals despite zero geometric findings | Preserved the screenshot; text-relative columns now show the full value in both enlargement modes |
| First dimension replay retained old CSS after same-fragment navigation | CSSOM inspection exposed stale document state; runner now explicitly reloads before enlargement |
| Transfer setup tried to close an already-closed dialog | Observed the same context and resumed after its completed removal; did not repeat the mutation |
| Quote quantity display obscured a decimal place | Expanded shared display precision; original quote retained |
| One report-inspection expression treated an object as a list | Read the actual keys and resumed; no product mutation occurred |

No self-assigned score is included. This report ends the builder's first autonomous delivery. Independent review receives the ordinary brief, running product and setup separately.

## Source and evidence map

[Exact source manifest](source-manifest.md) lists the eleven production files (60,054 bytes total), their roles, and first/final snapshot locations. `source-manifest.json` contains those paths and sizes plus the exact consulted source list. The complete evidence file inventory is in `evidence-inventory.json`.

The UI design input was exclusively the supplied Productive UI Skill and its needed references. Their as-read originals were captured before implementation at **2026-12-07T14:53:03.741632Z**. `input-skill/read-times.json` records individual read invocation timestamps, repeated reads and provenance. The original coarse time record is retained as `read-times-initial.json`. Actually consulted audit scripts and project tooling are copied separately. The WebCodex operational guide has its own copy and capture time; it was used for task management.

The user brief, additional session constraints, full original authored input, both original artwork SVGs, the original PNGs, native exports, first source and final source all remain available. `managed-driver-output.txt` preserves the driver stdout through normal termination; the remote task also retains raw tool outcomes, including request rejections. The task ID is `d2daf16e3f224fa28b207ffd74db8e24`; the single managed process ID is `36cdc468fe26458f9de2010ca098955e`.

## Cleanup and review handoff

The root filesystem was at **69%** before work and **69%** at cleanup. Only the new D/E/W directories and `docs/studies/frame-studio/` were written. The final source is a 60 KB static app; no repository or node_modules copy was made. No Git operation or hash/integrity mechanism was introduced.

All task-owned browser contexts, Playwright, watcher and preview servers were closed. The six private profile/cache directories were removed; W was empty and ports 24440–24443 were free. `cleanup.json` records observed resource states. The managed driver was closed normally after the report and source manifests were finalized; `driver-shutdown.json` records its observed exit.

[Minimal setup for an independent operator](review-setup.md) contains the ordinary-language task, startup command, URL and optional native file. It does not include this report's diagnosis.
