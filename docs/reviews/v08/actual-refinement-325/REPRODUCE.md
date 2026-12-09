# Reproduction

## Candidate and native input

Use REVIEWER-START.md for a fresh owned runtime and browser profile. The frozen candidate supplies the full source, built app, public assets, static exercise media and launcher. The complete native input is evidence/v08/actual-refinement-325/inputs/atlas-original.atlas.

The final build was produced by build-owned.py bench-11-notes-layout, with the exact commands and logs in build-bench-11-notes-layout-results.json. It runs TypeScript and Vite --configLoader native with owned source, cache, TMPDIR and output. The installed dependency symlink is read-only.

## Browser observations

The browser runtime and controllers are native-runtime.mjs, controller.mjs, restore-controller.mjs, committed-transfer-controller.mjs and final-transfer-controller.mjs. They drive installed Chrome through Playwright CDP, keep a real persistent profile, and capture native screenshots/DOM/download receipts. The recorded programs in evidence/runs/ are the exact executed native UI actions.

For a separate rerun, copy the collector into your task namespace and use your own output, artifact paths, runtime/profile names and allocated localhost ports. Do not execute recorded mutations against the sealed profiles or overwrite the original evidence.

The 27-condition matrix uses Today, the original active Lower A workout and Analysis/Exercises at 1440×900, 390×844 and 320×568, each at normal, fixed-root text200 and root+text200. Text helpers come from the existing skill-evolution-321/after/scripts/text-enlargement.mjs. Actual browser page zoom is selected through chrome://settings/appearance #zoomLevel=2 and recorded with CDP native screenshots and effective CSS widths/DPR.

## Content and work

Import the full archive through the app. Open all six session notes, the unfinished plan form, plan relations, previous sets and all three full-resolution originals. The supplied record values are available in inputs-native-records.json. They are compared without trimming.

The two completed new work specifications and full notes are in cold-handoff.json and empty1b-completed-new-work.json. The exact native actions, keyboard/touch dispatch, Undo and downloads are retained in runs/ and their adjacent result files.

## Pending notes reproduction

The original failing flow and archive remain in whole-cold.mjs, whole-cold-result.json and the whole-cold-native-export download directory. NOTES-DRAFT-INCIDENT.md records the original omission, all-entry full-value inspection, correction and actual completion timeline.

To repeat the corrected pending-draft case, edit the existing note without submitting, close the dialog, export through Create backup, then import into a genuinely new profile/runtime whose native empty export contains no records or drafts. Open the same note natively, compare its complete value, continue editing, close/reopen and export. The run201–206 evidence demonstrates this with the original 1387-character draft and a 1450-character continuation.

## Whole cold and transfer

whole-cold-committed.mjs starts only after all 20 owned ports are closed. It starts the same profile at about:blank, sets offline before the first application navigation, disables cache, issues a unique no-store fetch while bypassing SW and records the actual failed request. It reads all original notes/draft/media, commits the continued note, reloads and exports natively.

The two successful fresh profiles are empty1b and empty2. Each has a native zero-record/zero-draft/zero-media export before import. empty1b performs a complete new six-set workout before its final native export. empty2 imports that file, reads all eight complete notes, original plan draft and five media associations, and exports again.

compare-atlas.py and native_business.py read the native container's existing chunk addresses. They compare complete record/header business values and actual media bytes without creating hashes. Explicit account ownership and draft key namespaces are mapped; all raw differences are also saved. The native customer CSV is compared byte-for-byte and read in full.

## Cleanup

Use each Chrome's Browser.close and stop its own launcher, await exits, drain the durable command output and verify the allocated ports refuse connection. CLEANUP.md and cleanup-final.json document this run's closed processes.
