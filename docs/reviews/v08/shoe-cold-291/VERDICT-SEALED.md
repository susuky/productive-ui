# 履修所 — sealed independent cold product review

**Sealed decision: 88.9 / 100. Daily-use choice: YES. World-class choice: NO.**

Reviewer: shoe-cold-291  
Durable WebCodex task: `181e2bcd3a214ea88edec3d03ee9e9ab`  
Date: 2026-12-08  
Frozen application: `docs/reviews/v08/shoe-refinement-288/frozen-source`

## Decision

I would use this product to run the brief's small shoe-repair counter. It turns a shoe, a customer, a repair agreement and a collection time into a clear working record, then carries that record through repair, notification and collection. Its strongest result is continuity: complete original photographs, long customer instructions, existing drafts, progress history and subsequent new work survived the exercised browser shutdown, server shutdown, cold offline reopening and native transfer.

The product has a distinctive, coherent appearance and unusually solid handling of unfinished work for a small local tool. The remaining gap to a world-class daily product is the treatment of ordinary shop exceptions and the hierarchy of operational details: cancellation has no entry in the inspected ticket actions, deposit/balance information remains paragraph text, and the original-photo dialog gives a filename excessive space at 200% text size.

These are independent product judgments. The rubric was written before opening the UI. This verdict was sealed before reading any prior verdict, builder explanation, HANDOFF, installable product Skill text or comparative score. The neutral entry, procedural WebCodex instructions and automatically supplied root AGENTS were the only initial instructions read.

## Scores

| Dimension | Weight | Score / 10 | Weighted points | Basis |
|---|---:|---:|---:|---|
| First-glance aesthetics | 15 | 9.0 | 13.50 | Warm paper, green ink, restrained gold rule, strong type hierarchy and a singular first action make the tool feel specific to its shop. |
| Daily usefulness and navigation | 25 | 8.7 | 21.75 | Fast intake, visible stages, phone search, earliest collection ordering, overdue emphasis, direct rescheduling and ready-to-copy notification text work well. Cancellation and pickup money need a more complete operational treatment. |
| Full content and interaction quality | 20 | 8.8 | 17.60 | Complete customer text, original photos, native drafts and history survive. Stage changes, undo, copy, form save and keyboard behavior worked. The confirmed-ticket action surface is narrow for exceptions. |
| Small screens and text-only 200% | 15 | 8.2 | 12.30 | 390×844 and 320×568 remain usable. Measured text enlargement preserves content and saves correctly. The enlarged photo filename dominates the dialog. |
| Durability, native interchange and subsequent work | 25 | 9.5 | 23.75 | Whole Chrome/server shutdown, server-stopped offline reopening, native media download, fresh-profile native import and new records all completed with complete values. |
| **Total** | **100** | | **88.90** | |

The daily-use choice is affirmative for the small shop represented by the brief and the exercised records. The world-class choice is negative because the gaps above affect repeated, ordinary shop work and accessible viewing of the primary evidence.

## What the product does well

### A recognizable, useful first view

The first screen presents the shop identity and one action: take in a pair of shoes. The restrained palette and typography carry into the populated workspace. The desktop layout puts the queue beside a document-like repair sheet. Customer, phone, date and quote are easy to distinguish. The mobile view switches to a single pane and keeps the next stage action within reach.

The visual identity stays coherent when the actual long records are loaded. The original paragraphs remain paragraphs, customer instructions receive a distinct inset, and a shoe preview helps recognition. The work list exposes status, price, pickup time and unfinished edits without turning each ticket into a full form.

Evidence: `evidence/v08/shoe-cold-291/screenshots/01-first-view.png`, `evidence/v08/shoe-cold-291/screenshots/05-populated-detail.jpg`, `evidence/v08/shoe-cold-291/screenshots/12-phone-detail-viewport.jpg`.

### The daily sequence is legible

The staged queue distinguishes 待修, 可通知, 待取件 and 已取件. I searched by a partial telephone number, viewed an empty search, reopened a collected ticket and used the imported unfinished edits. I advanced 林語安 through repair completion, copied the actual notification text, recorded notification, recorded collection and withdrew the collection step. The visible state and history followed those actions.

The new overdue order received red 已逾約定 emphasis in both its detail and queue entry. Its earlier pickup placed it first. A compact 改時間 dialog changed a new order's pickup and added the change to history. The keyboard focus observations stayed inside that open dialog.

Evidence: `evidence/v08/shoe-cold-291/10-stage-ready-result.json`, `evidence/v08/shoe-cold-291/11-notification-result.json`, `evidence/v08/shoe-cold-291/12-collect-undo-mobile-result.json`, `evidence/v08/shoe-cold-291/26-reschedule-save-restart-result.json`, `evidence/v08/shoe-cold-291/screenshots/30-after-import-new-004.jpg`.

### Unfinished work has real continuity

The supplied workspace contains two records and two drafts. Both drafts were restored as complete input values. 林語安's pending note was later saved after the ticket had progressed to 待取件; the progressed status remained, and the note entered the full customer instructions. 周以辰's pending repair addition remained a draft through the later export/import work.

I also entered a complete new record, including an original PNG, and closed it as an unfinished intake. That new draft returned after a complete Chrome shutdown and offline cold opening. Saving it produced ticket #003. Importing an actual downloaded workspace into a separate empty profile then permitted a new #004, with nextNumber becoming 5.

Evidence: `evidence/v08/shoe-cold-291/07-draft-lin-result.json`, `evidence/v08/shoe-cold-291/09-collected-record-result.json`, `evidence/v08/shoe-cold-291/15-text-only-edit-result.json`, `evidence/v08/shoe-cold-291/23-offline-continue-result.json`, `evidence/v08/shoe-cold-291/29-empty-profile-actual-download-import-result.json`, `evidence/v08/shoe-cold-291/31-final-native-export-result.json`.

## Findings that determine the next improvement

### 1. Give a confirmed repair a cancellation path

**Priority: medium.** The inspected confirmed-ticket actions provide editing, rescheduling, stage advancement and stage withdrawal. The edit sheet provides photo removal, discard-edit and save. A customer deciding against the repair has no cancellation entry on those action surfaces.

A small shop needs to retain the received item and agreement while removing canceled work from the repair queue. Put that action in the existing ticket/edit controls, preserve a cancellation reason and history, and keep the closed record available for later lookup. That is a more valuable next capability than additional visual decoration.

Observed controls are preserved in `evidence/v08/shoe-cold-291/34-final-dialog-and-actions-result.json`. This finding is based on the visible product actions exercised during the review.

### 2. Put the amount to collect beside pickup work

**Priority: medium.** The main money field is 報價. The supplied 周以辰 record includes a NT$300 deposit and NT$560 balance inside 客人交代. The new #004 similarly displays a NT$680 quote while its NT$500 deposit and NT$180 balance remain paragraph text.

The text is preserved correctly. At the counter, the operator must return to that paragraph to determine the amount still due. Dedicated received/remaining amounts, displayed with pickup work, would turn already present information into a clearer action and reduce repeated reading.

Evidence: `evidence/v08/shoe-cold-291/09-collected-record-result.json`, `evidence/v08/shoe-cold-291/screenshots/30-after-import-new-004.jpg`, and the complete originals in `evidence/v08/shoe-cold-291/inputs-original/records.json`.

### 3. Give the shoe image priority over its filename at large text sizes

**Priority: medium for accessibility.** At 320×568 with actual font sizes doubled, the photo dialog title turns `lin-oxford-original.png` into several large broken lines and occupies over half of the initial view. The shoe image and download control move down the dialog. The control remains reachable by scrolling, and its native download completes with the full original bytes.

Use a short primary title, keep the filename as secondary metadata, and let the picture occupy the initial view. File type and byte count can sit with the download details. This preserves the useful original-file affordance while making inspection of the shoe easier.

Evidence: `evidence/v08/shoe-cold-291/screenshots/33-photo-text-only-200-viewport.jpg`, `evidence/v08/shoe-cold-291/33-photo-text-only-200-result.json`, `evidence/v08/shoe-cold-291/34-final-dialog-and-actions-result.json`.

## Required workflow evidence

| Work exercised | Observed result | Primary receipt |
|---|---|---|
| New-profile first glance | Empty shop, one intake action; 1440×1000 | `01-first-view-meta.json`, first-view screenshot |
| Full native import | 2 complete records and 2 drafts accepted | `03-native-import-result.json`, `05-populated-detail-result.json` |
| Complete text and original media | All supplied repair/customer paragraphs and 1600×1200 originals available | `06-original-media-result.json`, `07-draft-lin-result.json`, `09-collected-record-result.json` |
| Native original-photo download | Lin 1,006,693 bytes and Chou 1,103,911 bytes; direct equality to preserved input files | `06-original-media-result.json`, `23-offline-continue-result.json` |
| Stage, notification, collection, undo | Actual copied notification and corresponding history/state transitions | `11-notification-result.json`, `12-collect-undo-mobile-result.json` |
| Small/short screens | Single-pane detail, queue and edit at 390×844 and 320×568; no page horizontal overflow in the recorded states | `13-small-screen-result.json` |
| Text-only 200% | DPR 1 and visual scale 1 retained; 16px→32px and 19.2px→38.4px; save and native photo download completed | `14-text-only-detail-result.json`, `15-text-only-edit-result.json`, `34-final-dialog-and-actions-result.json` |
| Native browser zoom | Chrome Appearance zoom select set to 2; separate width/DPR observations recorded | `18-native-zoom-observed.json`, `32-native-zoom-framing-result.json` |
| Whole Chrome/server shutdown | Chrome exit 0; owned Node server SIGTERM exit | `21-cold-shutdown-result.json`, `session-events.jsonl` |
| Offline before first navigation | New Chrome begins at about:blank; offline enabled before app navigation; server remains exited | `22-cold-offline-result.json` |
| Network failure proof | Unique same-page no-store fetch with SW bypass fails TypeError / net::ERR_INTERNET_DISCONNECTED | `22-cold-offline-result.json` |
| New work offline | Complete new intake draft restored and saved as #003; original photo and original draft accessible | `23-offline-continue-result.json` |
| Server restart continuity | #003 and changed pickup/history remain after server restart and reload | `26-reschedule-save-restart-result.json` |
| Actual download into empty profile | The native-download-03 file is imported after an observed empty screen | `29-empty-profile-actual-download-import-result.json` |
| New work after import | #004 created; previous records, original draft and original media unchanged; nextNumber 5 | `31-final-native-export-result.json` |

Receipt names in this table are relative to `evidence/v08/shoe-cold-291/`.

## Cold offline facts

The initial Chrome process was PID 1490042 and exited with code 0. The server PID 1490028 received SIGTERM and exited with that signal. Chrome PID 1531195 then started with the same owned profile and an about:blank page.

Before the first app navigation, the recorded native `navigator.onLine` value was false. In the restored application document it was true. Those actual values are retained; the harness did not replace that property. The stopped server remained stopped. The same restored page attempted:

`http://127.0.0.1:25842/__shoe291_unique_no_store_probe__?t=1796736046055`

The request used `cache: 'no-store'` while `Network.setBypassServiceWorker({bypass:true})` was active. It rejected with `TypeError: Failed to fetch`; the network event was `net::ERR_INTERNET_DISCONNECTED`. The bypass was then removed, and the actual UI completed the original-photo download, draft continuation, new #003 save and native workspace export before the server restarted.

The restored document's online boolean and the failed network request are both part of the result. See `evidence/v08/shoe-cold-291/22-cold-offline-result.json` and `evidence/v08/shoe-cold-291/23-offline-continue-result.json`.

## Preserved native files

Every listed file is an actual completed browser download. Native completion events, suggested filenames, byte counts and completed file paths are in `evidence/v08/shoe-cold-291/native-download-events.jsonl`.

| Preserved download | Bytes | State |
|---|---:|---|
| `native-download-04/履修所-2026-12-08.json` | 5,635,562 | Baseline with original 2 records and 2 drafts, reacquired in a dedicated directory |
| `downloads-pre-cold/履修所-2026-12-08.json` | 5,765,713 | 2 records, original Chou draft and complete new intake draft |
| `native-download-02/履修所-2026-12-08.json` | 5,765,897 | 3 records after offline new work, 1 original draft |
| `native-download-03/履修所-2026-12-08.json` | 5,766,033 | 3 records after offline rescheduling and server restart |
| `native-download-05/履修所-2026-12-08.json` | 5,766,033 | Native re-export after import; records/drafts exactly equal |
| `native-download-06/履修所-2026-12-08.json` | 7,109,423 | 4 records after subsequent new work, 1 original draft, nextNumber 5 |
| `downloads-main/lin-oxford-original.png` | 1,006,693 | Original-photo download |
| `native-download-01/chou-canvas-original.png` | 1,103,911 | Original-photo download with server stopped |
| `native-download-07/lin-oxford-original.png` | 1,006,693 | Original-photo download at text-only 200% |

Paths in this table are relative to `evidence/v08/shoe-cold-291/`.

The first baseline export used the same native suggested filename as the second export, and the Chrome download destination reused that path. Its original completion/readback receipt is retained in `08-native-export-baseline-result.json`. The complete baseline was then imported and downloaded again through the UI into `native-download-04`; that actual file is preserved and equals the complete original records and drafts. Subsequent downloads use separate owned directories. The first occurrence and correction are recorded in the method log.

## Method, failures and closure

The complete original inputs remain in `evidence/v08/shoe-cold-291/inputs-original/`, including the 5,635,562-byte native workspace, the full customer-text JSON, both original PNGs, both complete SVG sources and the original provenance text. Two additional full fictional intake records are retained alongside them. Original input files were not shortened.

The review used an owned headless Chrome process, its default browser context, native browser download-completion events and the supplied frozen server. No product source was changed. Formal training-atlas and kanso were not opened or modified. No search, auth, CAPTCHA or Search Console task was attempted. No hashes, checksums or fingerprint mechanism was added.

First harness failures are retained in `evidence/v08/shoe-cold-291/FIRST-FAILURES.json`, `evidence/v08/shoe-cold-291/session-events.jsonl` and the matching failure screenshots. Detailed method notes, including native zoom capture framing and the baseline-download directory correction, are in `METHOD-AND-FAILURES.md`.

All six owned server/Chrome PIDs exited. Both owned ports 25842 and 25843 refuse connections. The durable driver process `c82d70d1daa84e0cb9b929715aed5622` finished with exit code 0 and no unread output. See `evidence/v08/shoe-cold-291/CLEANUP.json`, `evidence/v08/shoe-cold-291/35-owned-cleanup-result.json` and `evidence/v08/shoe-cold-291/DRIVER-EXIT.json`.

## Exact artifact roots

- Sealed review: `/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-cold-291/VERDICT-SEALED.md`
- Sealed score: `/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-cold-291/SCORE-SEALED.json`
- Pre-UI rubric: `/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-cold-291/RUBRIC-SEALED.md`
- Evidence: `/home/nvidia/ping/productive-ui/evidence/v08/shoe-cold-291/`
- Complete evidence inventory: `/home/nvidia/ping/productive-ui/evidence/v08/shoe-cold-291/EVIDENCE-INDEX.json`
- Owned driver and browser profiles: `/home/nvidia/ping/productive-ui/.artifacts/shoe-cold-291/`
