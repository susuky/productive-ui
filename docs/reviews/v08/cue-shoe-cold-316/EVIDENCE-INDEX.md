# Evidence index — review 316

All paths in this table are relative to `evidence/v08/cue-shoe-cold-316/`.

| Question | Primary evidence |
|---|---|
| What was decided before inspection? | `docs/reviews/v08/cue-shoe-cold-316/RUBRIC-SEALED.md` |
| What did each empty screen look like? | `{cue,shoe}-first-empty-{1440,390,320}.png`, matching text and geometry JSON |
| What was the populated first view? | `{cue,shoe}-first-populated-{1440,390,320}.png`; the earlier `first-imported` series is the native confirmation dialog |
| Was every original Cue instruction/history read? | `cue-original-show-{1,2}-full-corrected.txt`, full screenshots, `original-content-complete.json` |
| Were the original drafts opened? | `cue-original-draft.*`, `shoe-original-draft-job-{1,2}.*`, `cue-fresh2-original-draft.*` |
| Were original images actually opened and downloaded? | `shoe-native-photo-job-{1,2}.*`, `download-{lin-oxford,chou-canvas}-original.png` |
| Did initial import retain all fields? | `initial-import-comparison.json`, `{cue,shoe}-imported-native.json` |
| Was full new work entered at 320px? | `cue-new-show-320-filled.*`, `cue-new-task-320-filled.*`, `cue-new-show-with-tasks-320.*`, `shoe-new-intake-320-*.png` |
| Was touch Undo performed? | `cue-touch-undo-320.*`, touch commands and payment before/after values in `raw-events.jsonl` |
| Were payments, pickup and cancel/restore completed? | `shoe-partial-payment-320.*`, `shoe-main-settled-320.*`, `shoe-main-collected-320.*`, `shoe-main-cancelled-320.*`, `shoe-main-restored-320.*` |
| Was 200% text tested? | `text200-results.json`, `{cue,shoe}-text200-*-320.png` |
| Was actual Chrome page zoom tested? | `actual-chrome-zoom200.json`, `{cue,shoe}-actual-chrome200-*.png` |
| Were Chrome and servers all closed before cold start? | `cold-shutdown-proof.json`, `cold-os-shutdown-proof.json` |
| Was first navigation genuinely network offline? | `cold-offline-results.json`, `{cue,shoe}-cold-offline-first-navigation.*`, raw network failures |
| Did data survive the cold start? | `cold-full-data-comparison.json`, `*-before-cold.json`, `*-cold-restored-before-new-work.json` |
| Was new offline work completed? | `offline-new-work-results.json`, `cue-offline-new-task-completed.*`, `shoe-offline-draft-saved.*`, `cold-*-original.png` |
| Were fresh profiles actually empty? | `fresh{1,2}-blank-import-proof.json`, `{cue,shoe}-fresh{1,2}-genuinely-empty.*`, `*-fresh{1,2}-empty-native.json`, raw profile-before-launch entries |
| Was full new work done after first transfer? | `fresh1-new-work-creation.json`, `fresh1-new-work-completion.json`, `cue-fresh1-new-work-completed.*`, `shoe-fresh1-new-job-completed-history.*` |
| Did every native field and image survive two transfers? | `complete-native-comparison.json`, `*-transfer-source.json`, `*-fresh1-imported-native.json`, `*-transfer-after-new-work.json`, `*-fresh2-imported-native.json` |
| Were native documents preserved? | `cue-native-handoff-*.md`, `shoe-native-customer-notice-*.txt`, `fresh2-native-documents-and-media.json` |
| Were original bytes downloadable after second transfer? | `fresh2-{lin-oxford,chou-canvas}-original.png`, `shoe-fresh2-media-*.png` |
| What is the exact partial-payment accessible name? | `accessible-payment-and-environment.json`, `shoe-partial-payment-accessible-name-mismatch.*`; actual label is “記錄本次收款” |
| Where are original failures retained? | `raw-events.jsonl`, original first-sweep files and screenshots |
| Was final cleanup complete? | `final-browser-server-closure.json`, `final-controller-drained.json`, `final-os-cleanup.json`, `final-task-state.json` |

Review documents: [REPORT.md](REPORT.md), [SCORES-SEALED.json](SCORES-SEALED.json), [REPRODUCE.md](REPRODUCE.md), [CLEANUP.md](CLEANUP.md).

The browser controller, recorded-action replay runner and direct native-data comparison script are under `.artifacts/cue-shoe-cold-316/`. Full stdout/stderr logs from every owned Chrome/server are retained alongside the evidence.
