# Provenance — mature-photo-cold-20

## Independent review boundary

Reviewer: fresh-context subagent `mature_photo_cold_20`. Date: 2026-12-05 UTC. WebCodex ll1 task: `c12aa9c2c8684f67bfd02be108bdfcc0`. Repository: `/home/nvidia/ping/productive-ui`.

The rubric was saved before the first UI command. First recorded product interaction: 2026-12-05T10:03:02.106Z. The first verdict was frozen after the final interaction records at approximately 10:28 UTC. No product source, implementation README, patch note, previous review contents, scores or another reviewer's conclusions were read before this verdict.

Permitted preparatory reads were the webcodex-tasks skill, repository AGENTS instructions, and `docs/studies/squoosh/v08/iteration-13/fixture-setup.md`. A filename-only search exposed names of existing fixture/screenshots; those historical review files were not opened. An attempted ancestor AGENTS read outside the workspace was denied and not retried.

The test process used installed Playwright with headless Chromium 159.0.8154.6 on the ll1 Linux runner. Fourteen isolated browser contexts were created for first use, repeat work, offline operation, artifact reopening, and independent import. All data was fictional. The servers at ports 5964 and 5840 were left running. No product files or shared index were modified.

## Targets

| Product | Frozen target |
| --- | --- |
| S | http://127.0.0.1:5964/ |
| D | http://127.0.0.1:5840/studies/editable-diagram/refinement-4/output/ |
| F | http://127.0.0.1:5840/studies/plain-brief-photo/refinement-1/app/ |

## Actual images and artifacts

The neutral S fixtures were initially exercised. Visual inspection showed a calibration pattern, so the photographic tests then used S's built-in Large photo, downloaded through its original-image UI action: a red panda photograph, 3872 × 2592 RGB, 2,790,013 bytes. This was the basis for the real photographic workloads; the pattern was not counted as a real photograph.

Pillow prepared a 1195 × 800 JPEG, a 600 × 800 PNG detail, and a 960 × 640 RGBA photograph with transparent, partial-alpha and opaque vertical regions. These input-only transformations did not alter any app. The files are `cold20-real-panda.jpg`, `cold20-real-panda-detail.png` and `cold20-real-rgba.png` in the evidence directory.

All named exports were obtained through actual UI download events. File contents were then decoded or opened. Meaningful JSON fields were compared directly; no hash or integrity mechanism was added.

- S: original photo, initial JPEG, resized JPEG, resized WebP, offline JPEG/WebP, and short-screen WebP were downloaded. Pillow decoded format, dimensions, mode and alpha. A fresh S context reopened the exported WebP.
- D: `D-original.excalidraw` and `D-original.svg` came from the product export actions. The SVG was opened as a local file and visually inspected. The native document was imported into the official editor, changed through its canvas/text UI, saved through an actual download, imported into a second fresh official-editor context, visually inspected, and downloaded again.
- F: the real JPEG and PNG were uploaded using the visible Add photos action and its chooser. `F-backup.json` and `F-delivery.html` came from the app's export actions. The HTML was opened in a new offline context and both embedded originals were downloaded and decoded. A fresh app context imported the JSON through the visible import confirmation.

## Official native-editor environment

Official editor: https://excalidraw.com/ .

The first Open action attempted the native File System Access picker; this headless environment did not emit a supported filechooser event within the observed timeout. The attempt and screenshot are retained. The authorized fallback used a new official-editor context with the browser File System Access picker functions unavailable, allowing the official application's existing HTML file input and download fallback to operate. The reviewer then used the actual Open menu, filechooser and Save keyboard action. No application state or native document elements were injected.

The input was the downloaded local file:

`/home/nvidia/ping/productive-ui/evidence/v08/mature-photo-cold-20/D-original.excalidraw`

The edited and reopened downloads are `D-edited.excalidraw` and `D-reopened.excalidraw` in that same directory. The visible label changed from Web app to Client portal. The Google group moved 70 units right and 30 units down. Its attached arrow adjusted with it. The fresh reopen displayed both changes.

Independent enumeration of the actual native downloads found 79 elements: 17 rectangles, 45 text elements, 14 arrows, 2 lines and 1 ellipse. There were 14 groups, 28 arrow endpoint bindings and 42 bound-element references. All referenced IDs existed. Original-to-edited ID preservation and edited-to-reopened text, geometry, groups and bindings were checked. No task-supplied count was used as a target.

## Viewports and genuine typography scaling

All products were exercised at 1440 × 900, 1024 × 768, 390 × 844, 320 × 640, 390 × 420 and 390 × 480. Baseline and 2× screenshots were captured. Individual desktop images, mobile contact sheets, and additional short-screen states were viewed through the image tool. DOM dimensions supplemented the visual inspection.

For each scaling pass, the harness first captured computed fontSize and lineHeight for every element with nonempty visible getClientRects, including HTML and visible SVG text/tspan. It then assigned twice the captured fontSize to each element in one pass. Numeric lineHeight values were also doubled once. The recorded before/after values were read back from computed styles. No stage scaling, font reduction or viewport enlargement substituted for text scaling.

Twenty-one typography snapshots contain 2,065 element records with zero immediate font/line-height multiplication mismatches. The main six-viewport matrix contributes 18 snapshots; the other three cover S settings and F photo-modal states. Root examples: S 12 → 24 px and line-height 15.6 → 31.2 px; D/F 16 → 32 px. D's visible SVG title changed 34 → 68 px and section text 26 → 52 px. Settled D observations and screenshots checked the responsive SVG after layout.

A later route click may create fresh DOM elements. The reports use the exact captured scaling states for numerical evidence. F's final short-screen photo download was repeated after a clean reload, modal open and a fresh one-pass 2× snapshot; it decoded to the original 1195 × 800 RGB JPEG.

## Persistence, failures and recovery

S was put offline, reloaded in the same context and used to re-encode/download. The process remained alive while observing pending work. Dimensions and alpha were decoded from the actual offline output.

F's write-failure test temporarily replaced Storage.setItem and readwrite IndexedDB transactions with a QuotaExceededError in an isolated fictional context. The app displayed the failure, retained the entered title, client and notes, and presented a retry action. The original browser methods were restored before retry. The subsequent save and reload retained the new case. The test did not inject app data. Separate tests covered a draft across cancel/reopen and across reload, archival undo, completed feedback, and a delivery marked complete.

## Failed attempts and corrections

The complete raw sequence is in `evidence/v08/mature-photo-cold-20/events.jsonl`; failed commands were retained, not overwritten. Relevant corrections:

| Attempt | Correction and interpretation |
| --- | --- |
| S guessed visible text Edit as its accessible name | Inspected rendered controls; used Edit image and the state-dependent Resize-enabled name. |
| S check() targeted a styled checkbox's underlying input | Used keyboard focus and Space on the same control; resize then worked and the downloaded dimensions matched. |
| S positional numeric selector reached a hidden width field | Used the rendered Quality spinbutton's accessible name. The short-screen quality change and download succeeded. |
| D guessed Compact was a button | Used the actual rendered control. |
| D official native picker in headless Chromium | Used the official application's existing file-input/download fallback in a fresh context, as documented above. |
| SVG screenshot helper expected an HTML body | Captured the SVG page directly and inspected its SVG DOM/artifact. |
| F title regex matched both project row and edit-title action | Selected the actual rendered project-row action. |
| F first upload set the hidden file input without opening the visible Add photos action | This bypassed target selection and caused an explicit case-missing message. A clean reload followed by the visible chooser succeeded; a separate fresh context also succeeded. These bypass attempts remain in the log and are not product deductions. |
| F photo selector used immediately after saving feedback | Saving correctly navigated to the feedback tab; opened Photos before selecting the photo again. |
| F resolved-feedback control guessed as a button | Rendered control was a labeled checkbox; checked it normally. |
| F exact feedback string comparison included fixture trailing whitespace and guessed a restore label | Compared trimmed rendered text and inspected the actual Reopen button. Full feedback and reopen action were present. |
| F screenshot immediately after reload showed loading | Continued observation in the same process until the case was rendered; then verified the saved delivery and resolved feedback. |

## Evidence directory

Raw evidence: `evidence/v08/mature-photo-cold-20/`.

The directory includes the event log, harness, screenshots with matching rendered-DOM snapshots, exact typography before/after records, original and edited downloaded documents, downloaded photo formats, offline HTML, JSON backup, and decode/roundtrip reports. Cleanup is recorded separately after the verdict freeze.
