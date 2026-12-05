# Phase 1 methodology and failed-attempt ledger

## Boundaries and evidence

The review used WebCodex ll1 task **7ebd4c86b83f4d22a10ffafd057d7376**, operating the two supplied frozen frontends through installed Chrome/Playwright. The task bootstrap files and automatically supplied repository instructions were setup information. Frontend source, Productive UI skills, prior reviews, scores, builder reports, repair reports and parent conclusions were not opened before phase 1 sealing.

The [original preregistration](phase1-preregistration.md) precedes both first UI captures. The [complete original inputs](../../../../evidence/v08/daily-cold-24/original-inputs.json) include realistic short titles and full Traditional Chinese, English and Japanese prose. Later recovery never substitutes shortened content.

All authored work came through visible UI controls, keyboard entry or native clipboard paste. Native imports used the application's existing chooser, and exports used native browser download events. DOM inspection was used for rendered text, accessible controls and actual typography/geometry. Typography alteration was confined to the required test styling. No application state was injected.

The [command log](../../../../evidence/v08/daily-cold-24/command-log.json), [first browser transcript](../../../../evidence/v08/daily-cold-24/browser-first-redacted.log), [recovered browser transcript](../../../../evidence/v08/daily-cold-24/browser-current-redacted.log), [failure data](../../../../evidence/v08/daily-cold-24/failed-attempt-ledger.json), complete downloads and original screenshots preserve the operation sequence.

## Adjudicated failed attempts

| Attempt | Original evidence | Classification | Correction and scoring treatment |
|---|---|---|---|
| Atlas fixture generator waits for an older sync phrase | [bootstrap record](../../../../evidence/v08/daily-cold-24/bootstrap-attempts.json), lifecycle exit 1 | Bootstrap expectation | The private fixture existed; visible sign-in and the deployed sync label worked. No product deduction. |
| Return-to-list click after saving the complete short run | [failure-015](../../../../evidence/v08/daily-cold-24/failure-015.json), [original screenshot](../../../../evidence/v08/daily-cold-24/failed-015.png) | Locator/navigation mistake | Save had already returned to the list. Continued from the actual page. No product deduction. |
| Kanso rich editor fill leaves only the initial line | [original attempted writing](../../../../evidence/v08/daily-cold-24/kanso-original-long-writing.json) | Automation input method | Actual clipboard and native paste entered the complete 712-character body. Both attempts retained; full persisted content compared. |
| Direct check of native rectangle radio | [failure-024](../../../../evidence/v08/daily-cold-24/failure-024.json), [screenshot](../../../../evidence/v08/daily-cold-24/failed-024.png) | Locator hit target | The native visible label/SVG covers the input. Clicking its observed visible label activates the tool. No product deduction. |
| Initial Kanso download promise / assumed button locator | [browser interruption](../../../../evidence/v08/daily-cold-24/browser-interruption.json), original browser transcript | Harness error | Initial harness exited 1. Actual export link/role used after recovery. Original output retained. |
| Download save after context/browser closed | [failure-102](../../../../evidence/v08/daily-cold-24/failure-102.json), [failure-109](../../../../evidence/v08/daily-cold-24/failure-109.json), [recovery record](../../../../evidence/v08/daily-cold-24/browser-disconnect-recovery.json) | Browser/runtime interruption | Fresh private profile and explicit download directory produced real native files. The target had already closed, so a new screenshot could not be captured for these two failures. No product deduction. |
| First keyboard Undo after native export | [move/Undo comparison](../../../../evidence/v08/daily-cold-24/kanso-native-move-undo-comparison.json), native before/moved/undo downloads | Focus uncertain | Did not infer a product defect. Repeated with an actual selected card and the visible Undo control. |
| Drag hits blank canvas and leaves Undo disabled | [failure-111](../../../../evidence/v08/daily-cold-24/failure-111.json), [screenshot](../../../../evidence/v08/daily-cold-24/failed-111.png) | Coordinate mistake | Corrected current card coordinates, confirmed Undo enabled, and used the native button. Complete post-Undo differences are retained and receive the localized K5 deduction. |
| Assumed Ctrl+O canvas file chooser | [failure-113](../../../../evidence/v08/daily-cold-24/failure-113.json), [screenshot](../../../../evidence/v08/daily-cold-24/failed-113.png) | Unsupported assumed shortcut | Existing Settings → Import file chooser succeeds. No deduction for the assumed shortcut; K4 addresses the actual discoverability cost of the import location. |
| Atlas complete-backup download | [failure-120](../../../../evidence/v08/daily-cold-24/failure-120.json), [failure-123](../../../../evidence/v08/daily-cold-24/failure-123.json), both original screenshots | Product journey failure in the reviewed deployment | Repeated in a separate real-time profile and with context-wide download/new-page observation. CSV downloads worked. No backup file delivered. A1 remains a major. |
| Atlas CSV accessible label searched as visible text | [failure-139](../../../../evidence/v08/daily-cold-24/failure-139.json), [screenshot](../../../../evidence/v08/daily-cold-24/failed-139.png) | Locator mistake | The input is labelled Training CSV, while visible text says choose CSV file. Used the real labelled input. No product deduction. |
| CSV decorative strong text intercepted by transparent file input | [failure-141](../../../../evidence/v08/daily-cold-24/failure-141.json), [screenshot](../../../../evidence/v08/daily-cold-24/failed-141.png) | Locator hit target | Clicked the actual file input, handled the native chooser, and completed import. No product deduction. |
| Initial offline Atlas reload screenshot shows loading | [original reload](../../../../evidence/v08/daily-cold-24/atlas-offline-reload.png) | Early observation | Waited for the actual session title while still offline. Draft returned. [Correction](../../../../evidence/v08/daily-cold-24/atlas-offline-reload-timing-correction.json). No lost-work finding. |
| Running set with time but no distance remains pending | [validation screenshot](../../../../evidence/v08/daily-cold-24/atlas-continued-time-only-after-record.png) | Incomplete user input | Native required-field feedback is visible. Supplied distance, retained the same full note, recorded/reloaded/finished the session. No failure deduction. |
| Initial phone Space-drag changes no image | [original pan](../../../../evidence/v08/daily-cold-24/kanso-phone-camera-space-pan.png) | Focus mistake | Fit button retained focus. Clicked blank canvas, selected the native selection tool, then Space-drag visibly moved the view. [Correction](../../../../evidence/v08/daily-cold-24/kanso-phone-camera-focus-correction.json). |

## Typography attempts and accepted evidence

The original requirement is literal: snapshot every HTMLElement, including HTML; apply exactly 2× each original computed font size and every originally numeric computed line height; preserve native appearance; measure actual values and remeasure after rerenders.

The first inline method directly styled elements. Atlas measurements matched, but the rich editor replaced 42 styled descendants and ten block wrappers had delayed font-size transitions. A stylesheet method avoided editing the rich document DOM. Its first timing variant still measured some transitions before an actual rendering frame. The accepted method forces computed-style evaluation for all elements, lets real animation frames and the original transitions settle, restores the previous test sheet before taking the next baseline, and captures every current HTMLElement again after a rerender.

No native appearance, tool behavior, app content, object state, theme, spacing rule or animation definition was changed for these tests. The test sheet contains only font-size and numeric line-height declarations. The final all-element references remain connected and no newly rendered HTMLElement is missing from the measured set.

| Evidence prefix | Status |
|---|---|
| atlas-matrix-* | Retained failed first pass. Same-route navigation left a dialog open, contaminating later attempts. |
| atlas-corrected-* | Retained intermediate pass. Its first desktop normal screenshot caught a prepaint blank content area. |
| **atlas-settled-*** | **Accepted final Atlas matrix**, all five viewports, session and settings-dialog rerenders. |
| kanso-document-* without settled | Retained initial inline pass or intermediate stylesheet pass. Ten transitions and/or replaced nodes invalidate a claim that all elements had final exact 2× values. |
| kanso-document-final-* | Despite the filename, this is an intermediate stylesheet timing pass. Its after-rerender baselines were not yet settled. It is not the accepted matrix. |
| **kanso-document-settled-*** | **Accepted final document matrix**, all five viewports, document and chapter-panel rerenders. |
| **kanso-canvas-{viewport}-*** | **Accepted final native canvas matrix**, all five viewports, collapsed/expanded drawing tools. |
| kanso-font-*, kanso-stylesheet-* | Diagnostic snapshots preserving the transition and element-replacement observations. |

The exact accepted file mapping is in [typography-final-ledger.json](../../../../evidence/v08/daily-cold-24/typography-final-ledger.json). Every final initial and post-rerender snapshot has zero font-size mismatches, zero numeric line-height mismatches, zero appearance changes, zero disconnected elements and zero unmeasured current elements.

Atlas's root is 16 → 32 px, with numeric line height 25.6 → 51.2 px. Kanso's root is 16 → 32 px with line height “normal” → requested numeric target null → actual “normal.” Nonnumeric line heights are recorded as such; an undefined numeric doubling is never claimed.

| Surface | Viewports | HTMLElement count, initial / after rerender | Nonnumeric line heights, initial / after |
|---|---|---:|---:|
| Atlas session / settings | All five | 250 / 393 | 0 / 0 |
| Kanso document / chapters | 1440×900, 1024×768 | 519 / 531 | 238 / 243 |
| Kanso document / chapters | 390×844, 320×568, 390×420 | 521 / 533 | 238 / 243 |
| Kanso native canvas / tools | 1440×900, 1024×768 | 582 / 582 | 316 / 316 |
| Kanso native canvas / tools | 390×844, 320×568, 390×420 | 566 / 566 | 298 / 298 |

Native canvas object text is represented in the native file and drawn by the canvas renderer. The HTML typography matrix covers app chrome and native tool UI; native object readability and camera behavior were exercised through actual zoom and editing.

## Comparison and privacy

Full native files are preserved. Data comparison uses actual fields and explicit identity maps, with complete differences retained. Binary archive entries are compared directly byte for byte. No hashes, checksums or fingerprints were added.

The original Atlas CSVs contain every exported row, and the comparison retains every row and all eleven columns. Kanso comparisons retain all note fields, block IDs, element geometry, text, bindings, note links, aliases, version metadata, app-state and file fields. Source and destination collision maps are explicit. Native null-to-empty-list normalization and rich-block default additions remain visible.

Public text snapshots and logs substitute the exact private account label and fixture password. Unmodified originals remain in the private task directory. Original screenshots and native user-work downloads were not edited. The [redaction record](../../../../evidence/v08/daily-cold-24/privacy-redaction-record.json) identifies the public text files affected. Accounts, browser profiles and private databases are outside the public manifest.

## Process closure

The final browser process exited 0 after all review-owned contexts closed and its input pipe reached EOF. The Atlas server, original Kanso fixture and fresh-import Kanso fixture each reported exit 0 when cancelled by their own task-owned IDs. Their final output was drained. The first browser process and bootstrap generator retain their original exit 1 outcomes. The task's final process listing had no running processes. Details: [process-lifecycle.json](../../../../evidence/v08/daily-cold-24/process-lifecycle.json).
