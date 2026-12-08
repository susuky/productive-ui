# Evidence index — Independent review324

D=docs/reviews/v08/novice-product-cold-324  
E=evidence/v08/novice-product-cold-324  
W=.artifacts/novice-product-cold-324

## Decisions and execution

| File | Purpose |
|---|---|
| D/PRECOMMIT-RUBRIC.json | Pre-product standards |
| D/FIRST-IMPRESSION.json | Decision before import |
| D/REPORT.md | Product outcome and concrete deductions |
| D/SCORES.md / SCORES.json | Weights,scores,adoption,world-class decision |
| D/PRODUCT-JUDGMENT.json | Sealed decision timestamp |
| D/REPRODUCTION.md | Neutral native steps |
| D/FAILURES.md | First failure sources |
| D/CLEANUP.md | Resource cleanup |
| D/READ-LOG.md | Read scope |
| W/controller.cjs | Independent spawn/CDP controller |
| E/actions.jsonl | Exact executed actions |
| E/actions/*.json | Complete outputs |
| E/failures/*.json + PNG | Original first failures |
| E/artifact-inventory.json | Paths and byte sizes |
| E/NATIVE-DOWNLOADS.json | Completed actual download paths |

## Journey

| Topic | Evidence |
|---|---|
| First views | E/screens/first-1440.png,first-390.png,first-320.png and matchingJSON |
| Full input | E/actions/03-import-full-work.json; E/screens/import-confirm.png |
| Complete text/originals | E/actions/04-read-complete-and-original-downloads.json; E/screens/imported-lin-full-text.png |
| Originaldraft | E/actions/06-read-draft-native.json; E/screens/existing-chen-draft.png |
| Inputequivalence | E/actions/07-keyboard-close-and-baseline-export.json; E/downloads/main/silver-room-workspace.json |
| Phone/touchdraft | E/actions/09-complete-native-phone-draft.json; E/screens/new-phone-draft-two-rolls.png,new-draft-after-reload.png |
| Correction/Undo/Redo | E/actions/11-correct-requirement-price-and-undo.json; E/screens/new-work-corrected.png,new-work-undo.png,new-work-redo.png |
| Payments/progress | E/actions/12-pay-and-process-new-work.json; E/screens/new-work-ready-paid.png |
| History | E/screens/new-work-history.png; E/actions/27-restore2-keyboard-redo-and-all-originals.json |
| Delivered | E/screens/new-work-delivered.png |
| Externalcustomer | E/actions/15-confirm-delivery-open-file.json; E/screens/customer-package-desktop.png |
| Customerdownloads | E/actions/16-external-native-original-downloads.json; E/screens/customer-package-phone.png |
| Search | E/screens/search-existing-roll-note.png,search-no-results.png |
| Maincheckpoint | E/main-checkpoint-summary.json; E/downloads/main-checkpoint/silver-room-workspace.json |

## Text and actual Chrome zoom

E/actions/17-text200-fixed-root-and-root200.json records fonts and geometry.

Screens:

- fixed-root-200-1440-detail.png
- fixed-root-200-320-detail.png
- fixed-root-200-320-form.png
- root-plus-text-200-1440-detail.png
- root-plus-text-200-320-detail.png
- root-plus-text-200-320-form.png
- chrome-settings-200-selected.png
- chrome-native-200-desktop.png
- chrome-native-200-layout320.png
- chrome-native-200-layout320-form.png
- zoom-reset.png

E/actions/19-native-chrome-200.json and20-native-chrome200-form-and-reset.json record actualChromePagezoom,DPR,layoutwidth. Exploratorywindow780/640 captures retain actual720CSSmetrics; action20 supplies actual320CSSzoom evidence.

## Offline

E/before-offline-start.json; offline-browser.json; actions/22-offline-before-navigation-cold-start.json; network-failures.jsonl; screens/offline-cold-first-page.png; downloads/offline/; offline-trace.zip.

Raw navigator:beforeemulationtrue,beforefirstnavigationfalse,afterappnavigationtrue. Same-page bypassSW/no-store unique request:net::ERR_INTERNET_DISCONNECTED. Productserverstopped.

## Empty restores and middlework

| Stage | Evidence |
|---|---|
| Emptyprofile1 | E/actions/23-empty-profile1-native-restore.json; E/screens/restore1-empty-before-import.png; E/downloads/restore1-empty/silver-room-workspace.json |
| Restore1 re-export | E/downloads/restore1-reexport/silver-room-workspace.json; E/screens/restore1-native-restored.png |
| Draft/history | E/screens/restore1-existing-draft-reopened.png,restore1-existing-new-history.png |
| Middlecompletework | E/actions/24-restore1-read-draft-and-new-complete-work.json; E/screens/restore1-middle-work-complete.png |
| Middledelivery | E/downloads/restore1-middle-delivery/SR-0005-梁可柔-交付.html |
| Expandedcheckpoint | E/actions/25-middle-checkpoint-with-redo-and-close.json; E/middle-checkpoint-summary.json; E/downloads/middle-checkpoint/silver-room-workspace.json |
| Emptyprofile2 | E/actions/26-empty-profile2-native-restore.json; E/screens/restore2-empty-before-import.png; E/downloads/restore2-empty/silver-room-workspace.json |
| Restore2 re-export | E/downloads/restore2-reexport/silver-room-workspace.json; E/screens/restore2-native-restored.png |
| KeyboardRedo/Undo | E/actions/27-restore2-keyboard-redo-and-all-originals.json; E/screens/restore2-keyboard-redo.png,restore2-keyboard-undo.png |
| Allworkread | E/screens/restore2-read-SR-0039.png,restore2-read-SR-0041.png,restore2-read-SR-0042.png,restore2-read-SR-0004.png,restore2-read-SR-0005.png |
| Draftread | E/screens/restore2-draft-reopened.png |
| Eight originals | E/downloads/restore2-originals/SR-0041/,SR-0004/,SR-0005/ |

## Traces and cleanup

- E/main-trace.zip: firstviews,import,work,customerfile,zoom.
- E/offline-trace.zip: sameprofile offlinecold.
- E/restore1-trace.zip: emptyrestore1 andnewcompletework.
- E/restore2-trace.zip: emptyrestore2 andcontinuednativeuse.
- E/main-browser.json,offline-browser.json,restore1-browser.json,restore2-browser.json: versions/profile/PID/navigator.
- E/downloads.jsonl: rawBrowser.downloadWillBegin/downloadProgress.
- E/browser-errors.jsonl: originalbrowsererrors.
- E/cleanup.jsonl: eachChromeclose.
- E/cleanup-process-receipts.json: finalprocessoutcomes anddrain.
- E/cleanup.json: zeroownedprocesses/refusedports/absentChromePIDs.

All originalPNGs andtraces remain unchanged; candidate notedited.
