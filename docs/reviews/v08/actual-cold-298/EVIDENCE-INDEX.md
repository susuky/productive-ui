# Evidence index — independent actual cold review 298

Project: `/home/nvidia/ping/productive-ui`  
Durable task: `c426266116174c8d9d3f737a48d5a236`  
Evidence root: `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-298`  
Owned runtime root: `/home/nvidia/ping/productive-ui/.artifacts/actual-cold-298`  
Owned ports: 26060–26079

## Decisions

- `ATLAS-VERDICT.md`: daily adoption yes; 84.4/100; world-class no.
- `KANSO-VERDICT.md`: daily adoption yes; 89.3/100; world-class no.
- `CRITERIA.md`: criteria, weights and 90-point threshold fixed before opening either UI.
- `FIRST-FAILURES.md`: first failures, controls and classification.
- `SEALED-VERDICTS.json`: final numeric decisions and seal time.

## Complete supplied business input

The original files are `evidence/v08/actual-refinement-294/inputs/atlas-fresh-submitted-next-edit.atlas` and `evidence/v08/actual-refinement-294/inputs/kanso-fresh-next-edit.zip`. Full parsed originals and original payload bytes are retained under `.artifacts/actual-cold-298/original-inputs/`. `input-business.json` retains the supplied business inventory.

| Product | Original content used | Final completed content |
|---|---|---|
| Atlas | 108 records: 57 sets, 19 blocks, 12 exercises, six sessions, three plans, three plan versions, three media assets, three media links, one training block, one preferences record; complete pending plan-form draft; three originals | 125 records, four media entries, complete original pending plan draft. One original active-session note and first-set status/weight/effort intentionally changed. A complete new ten-set session, five-paragraph note and original image were added |
| Kanso | 14 notes, six notebooks, three manual links, 24 aliases, 26 versions, ten attachments, one unfinished capture with one 86-byte original file | 15 notes, six notebooks, four links, 26 aliases, 34 versions, 13 attachment rows, complete original capture and file. One original note received the handoff/offline continuation. A complete six-paragraph note, named relationship and visible original image/CSV were added |

Kanso's thirteenth attachment row is the CSV uploaded during a collection attempt that dismissed the dialog before Insert. The two visible attachments in the completed new note are the intended image and inserted CSV. No original attachment was replaced.

## Exact native archive chain

Paths below are relative to the evidence root. The actual browser download receipts contain the complete file paths, Browser.downloadWillBegin event, Browser.downloadProgress events and completed.filePath. Disk bytes were read from that path.

| Stage | Actual artifact | Meaning |
|---|---|---|
| Qualified Atlas first export | `downloads/atlas-authoritative-full-export-one/training-atlas-b0174963-8d44-4c00-9d07-32c01cbef40b.atlas` | Correct native device setup; complete original draft; original edits and cold-offline continuation; three originals |
| Kanso first export | `downloads/kanso-full-export-one/kanso-workspace-2026-12-08.zip` | Complete original workspace plus intended existing-note edits and pending capture; imported into empty fresh backend before the new note was created |
| First Atlas new-work final export | `downloads/atlas-final-export/training-atlas-07241381-c9a8-4dc6-a36c-e2df74fdd0dd.atlas` | Retained first failure: 125 records and four media entries, but original plan-form draft absent after an interrupted earlier restore |
| Complete-wait Atlas control | `downloads/atlas3-immediate-full-restore-export/training-atlas-e5102ebc-ea4f-4051-9002-b6b0140ee5c1.atlas` | Another empty backend/profile waited for explicit restore completion; original draft preserved immediately |
| Atlas native resume export | `downloads/atlas-after-interruption-resume-export/training-atlas-21a4a009-775c-44c1-a9ac-ba9fc2e49279.atlas` | Same original file reselected through native resume; original draft recovered, new ten-set session preserved; input to final complete empty restore |
| Kanso final new-work export | `downloads/kanso-final-export/kanso-workspace-2026-12-08.zip` | Complete original workspace and complete new note after whole-browser/backend closure and reopening; input to final empty restore |
| Atlas export after final complete restore | `downloads/atlas-final-complete-post-restore-export/training-atlas-f4f0c0d0-a030-42fe-9be1-911611272bc8.atlas` | 225,908 bytes; 125 records, four media entries and complete pending plan draft |
| Kanso export after final complete restore | `downloads/kanso-final-complete-post-restore-export/kanso-workspace-2026-12-08.zip` | 317,590 bytes; all original and new note/relationship/history/media/capture content |

`final-actual-native-exports.json` retains the first pair, including the missing-draft Atlas outcome. `final-complete-native-chain.json` identifies the completed inputs and final post-restore exports. The early contaminated Atlas export in `first-actual-native-exports.json` is preserved but is not the qualified Atlas source chain.

## Direct business comparison

- `exact-native-comparison-final-complete-post-restore.json`: every original Atlas record's complete data object, every original Kanso note/notebook/link/alias/version row, original draft data and all originals' bytes. Strings are not trimmed.
- `exact-native-comparison-final-complete-post-restore-summary.json`: zero missing original records/rows; only intended original note/first-set changes; original draft equality; all original media bytes equal; 29 actual original-file download readbacks all equal.
- `final-native-roundtrip-full-business.json`: full final pre-restore versus post-restore values, including complete new note/session content. All 125 Atlas kind/data values and full draft entries/fields/units have zero differences. All 15 Kanso notes, six notebooks, four links, 26 aliases and 34 versions have zero differences. All four Atlas media and 13 Kanso attachment byte bodies are equal; the pending capture and 86-byte file are exact.
- `final-native-roundtrip-summary.json`: compact counts. Its 13 Kanso attachment metadata differences are all `/path`: new internal storage filenames generated on import. Full raw differences remain in the detailed report. IDs, names, ownership, MIME, sizes and content references are unchanged.
- `kanso-exact-undo-business-text.json`: complete before/edited/after UI strings, exactEqual true, plus explicit note that the earlier first Undo comparison used trim.
- `atlas-correct-auth-offline-originals.json` and `offline-edits-full-text.json`: complete existing-note text before and after offline additions, retaining whitespace/newlines.
- `native-business-final-complete-post-restore.json`: final business inventory. Full parsed native data is in `.artifacts/actual-cold-298/business-final-complete-post-restore/`.

The readers interpret the native files and compare direct values/bytes. Existing archive chunk addresses are read solely to decode the supplied format. No new digest, fingerprint or checksum layer was created.

## Native daily work and original attachment evidence

| Observation | Primary evidence |
|---|---|
| Atlas truthful initial in-progress state and next action | `screenshots/atlas-first1440.jpg` |
| Atlas ordinary first-set logging, delete/Undo and correct-auth preservation | Runs `058`–`060`; final original-record comparison |
| Atlas session/block/set original attachment relationships | Native inventory screenshots; `atlas-correct-auth-online-downloads.json`; three online download receipts |
| Atlas complete new session, all ten values, note, original, completion | Runs `066`–`067`; `screenshots/atlas-new-training-all-ten-sets-recorded.*`; `atlas-new-workout-finish-first-outcome.*`; `new-work-manifest.json` |
| Atlas new work after whole restart | Runs `074`–`075`; `screenshots/atlas-new-work-after-whole-restart.*`; `atlas-new-work-note-after-whole-restart.*` |
| Kanso settled first document view | `screenshots/kanso-first-settled1440.jpg`; `FIRST-VIEW.md` |
| Kanso all original attachments | `kanso-all-online-downloads.json`; `native-original-download-readback.json`; named receipts in `downloads/` |
| Kanso exact correction and Undo | `kanso-exact-undo-business-text.json` |
| Kanso full original manual version, 42 blocks | `screenshots/kanso-original-manual-version-read.*`; `kanso-original-version-page2.*`; `kanso-original-version-page3.*` |
| Complete new Kanso note, filing, relationship and original media | Runs `060`–`072`; `screenshots/kanso-complete-new-work-desktop.jpg`; `kanso-new-work-manual-relationship.*`; `new-work-manifest.json` |
| New Kanso note/relationship after whole restart | `screenshots/kanso-new-work-after-whole-restart.*`; `kanso-new-work-relation-after-whole-restart.*` |
| Final complete restore, both products | Runs `086`–`088`; `screenshots/atlas-final-complete-native-restored.*`; `kanso-final-complete-native-restored.*` |
| Final complete original pending work and new original downloads | Run `087`; `atlas-final-complete-original-pending-plan.*`; `kanso-final-complete-original-pending-capture.*`; three final-complete new-original receipts |
| Kanso pending attachment cannot open before submission | Run `090`; `kanso-pending-file-native-click.json`; `kanso-pending-original-file-click-outcome.*` |

## Offline and shutdown protocol

The controller separately spawned `/usr/bin/google-chrome` with owned profiles and debug ports, attaching stderr and exit listeners at spawn. Playwright connected over CDP to the default context. Browser-level Browser.setDownloadBehavior was used; Playwright saveAs/download interception and launchPersistentContext were not used.

The qualified Kanso cold run is in `whole-close-offline-before-navigation.json` and `whole-close-offline-protocol.json`. The qualified Atlas cold run is in `atlas-correct-auth-cold-protocol.json`. Both retain actual native online values: false on about:blank before navigation, true after navigation. Whole browser/backend exits were code 0. The backends remained stopped, their service ports returned ECONNREFUSED, and same-page unique no-store requests with SW bypass failed. No navigator property override or repeat-to-force-false was used.

Actual offline original downloads are recorded by `kanso-workshop-layout-original-offline.json`, `kanso-capture-doorway-original-offline.json`, and the three `atlas-correct-auth-*-offline.json` receipts. Full notes were continued and later exported through the native UI.

`whole-new-work-closure.json` records the later whole closure of the browsers and backends that contained the complete new work, including closed service/debug/preview ports before restart. `events.jsonl`, per-process logs and named trace ZIPs retain spawn/exit and browser histories.

## Viewports and enlargement

`layout-matrix.json` contains 16 matrix entries: both products at 1440 × 900, 390 × 844, 320 × 800 and 320 × 568, each normal and text-only 200%. Each text-only entry retains the computed font samples and allDoubled measurement; viewport and DPR 1 stay fixed. Normal and enlarged images are named `{atlas|kanso}-{normal|text200}-{width}x{height}.jpg`.

`atlas-text200-320x568-field-edit.*` records an actual edit/save/correction at the short enlarged-text size. Browser-native zoom is separate: run `034`, `chrome-native-zoom200-setting.jpg`, `atlas-native-chrome-zoom200.jpg`, `kanso-native-chrome-zoom200.jpg`. Chrome's own zoom select was set to 200%, observed as 720 CSS pixels/DPR 2, then reset.

## Cleanup

`owned-app-process-cleanup.json` records all owned app browsers removed, all retained backend process handles exited with code 0, all application/debug/preview ports 26060–26078 closed, and every spawn/exit lifecycle event. The controller's final exit and all-port/process verification are recorded in `FINAL-CLEANUP.json`. All named trace ZIPs were closed before the process exits. Formal app source/dist/config/dependencies/data/runtime, frozen candidates, shared port 19544 and tasks 176/177 were untouched.
