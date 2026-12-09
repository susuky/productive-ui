# Film 383 replay

## Environment and fixed inputs

Use the unique frozen after and fixed before described in REVIEWER-START.md. The actual run used Chrome for Testing 159.0.8154.6, headed on Xvfb :383. Chrome152 was the single bounded secondary save verification at /usr/bin/google-chrome. All HTTP servers used ports 27260–27264.

The before and after comparison both began from an empty native export and restored the full 375 native (19 orders / 121 history / 6 drafts / 38 files / 117 undo / 1 redo). No fixture replacement was used. The 351 original source, Skill and original values remain available.

## Comparable UI views

1. Export the new profile before import; confirm zero orders, history, drafts, media, undo and redo.
2. Restore inputs/complete-native-375.json with the data dialog.
3. Select SR-0059. Capture the full 1440 × 1000 view and its history. Also capture the empty page before import.
4. At widths 1440, 390 and 320, record normal rendering; set root font-size to 200%; restore; then double every rendered element's computed font size and line height from the normal baseline. Do not use CSS zoom. Capture viewport, all element rectangles, text ranges and computed sizes for each method.
5. At each enlarged width open the original full order editor, append a short visible string to the note, use native undo/redo/undo to return its original full value, save, and read it back.
6. Reset text changes. Use native Chrome Ctrl-plus to 200%; verify DPR 2 and CSS viewport half the starting width. Open/edit the complete form, undo/redo/undo and save. At 390 use real touch taps to go back, select, and open edit. Traverse keyboard focus in the full app.
7. Read all original complete order and draft form values. The actual recorded files are complete-original-ui-values-and-history.json and recipient2-all-seven-drafts-ui-values.json. Measurements and screenshots are named before/after-WIDTH-METHOD.

The exact measurement implementation used is preserved as reused-measurement.mjs. All actual per-step commands and unedited output failures remain in steps/ and controller.jsonl. Their historical paths refer to the runtime after/ directory; that directory was renamed frozen/ at delivery. For a fresh rerun use a new owned output root and the frozen source.

## Workflows

1. In SR-0059 inspect its scan-only service and prohibition on redevelopment. Replay its original pending redo, inspect the actual resulting stage and history, then undo. Progress intake directly to scan, undo and redo natively, complete scan, record the NT$300 transfer, open delivery and mark the roll delivered in that same dialog.
2. Create the full SR-0060 work shown in new-work-inputs.json: Portra C-41 with scan plus FP4 black-and-white without scan. Attach the complete original JPEG and full instruction file. Complete intake → development → scan → ready for the first roll and intake → development → ready for the second. Settle the balance and deliver both in the delivery dialog.
3. Save the actual delivery HTML, open it as the recipient, download each original file and compare its bytes to the attached source. Both actual downloaded files and HTML are retained.
4. Export the complete main native through the OS Save picker.

## Whole-browser/server cold offline save

1. Wait for persisted client data and installed service worker. Close the entire browser and server, drain exits, close Xvfb, and observe owned children gone and ports unbound.
2. Start a new headed browser process using the same persistent profile, with its page still about:blank. Set browser-context offline before first navigation. Do not restart the HTTP server.
3. Navigate to the same URL from the service-worker cache. Operate the real data dialog, choose complete export and finish the native OS Save dialog. Compare the actual file's complete values and original media bytes with the previous actual export.
4. The main 159 cold session created SR-0061 with its original JPEG while offline, progressed and used native undo/redo, then retained and reloaded a complete unsent amendment. Export that complete work.
5. For 152, use the identical full main native. One warm import and whole shutdown preceded one cold launch/export. The native Save dialog remained open after Return; the observed visible Save button was clicked once in that same dialog. The saved file is chrome152-cold-complete-native.json. Raw 375 exit133 failures and current screenshot/timeout observations are retained separately.

## Two empty recipients and useful work between

1. Start a genuinely new profile/server/data directory. Native export it first: recipient1-empty-native.json is all zero. Restore the actual offline new-work export, then export again. Full value difference list is empty.
2. Create the complete SR-0062 Provia scan-only order with the original TIFF, detailed no-redevelopment instruction and NT$160 deposit. Progress directly to scanning, undo while awaiting colour confirmation, reload and inspect the explicit undo/current-stage history. Export between-restores-complete-native.json.
3. Start another genuinely new profile/server/data directory. Native export zero before importing the preceding actual file. Restore, reopen all seven complete draft forms, and export again. The comparison remains empty.
4. Close the whole recipient2 browser/server/Xvfb; start a new browser process, offline before first navigation with server off; load and export through the native OS picker. This is final-cold-complete-native.json, the frozen final data.

## Existing installation update and shutdown

The original 351 profile was reopened with its complete dataset, then the server was replaced by after at the same origin. The first reload occurred while the new worker was installing and still used old app/style resources. This observation and picker collector failure remain in failures.log. After the worker activated, a real reload loaded all five resources exactly equal to the frozen source and native export preserved every value. existing-installation-upgrade-comparison.json records both observations.

All browser/server/Xvfb processes were closed. Original351 servers exit by the explicitly requested SIGTERM; after servers and Xvfb exit0. Wrapped Chrome sessions exit0. The original before browser's close API resolved; it was not launched through the later exit wrapper. The controller received EOF and its process output was drained through completed exit0. final-owned-cleanup.json records no remaining descendants and no listeners in the owned port range; controller-exit.json records the final controller exit.

## Storage

No additional portable archive was created after the disk-reclamation instruction. The three owned directories are the complete handoff. Exact duplicate native exports share storage through hard links after direct byte comparison; each original evidence filename is retained. Rebuildable browser profiles and runtime copies were removed only after shutdown. DATA-EXCEPTIONS.md describes complete values and intentional changes.
