# Reproducing Kanso cold 106 Phase 1

The fixed score and thresholds are in preregistered-rubric.json. Read phase1.md and phase1-frozen.json for the observed result.

## Frozen target and isolated setup

Use the exact frozen frontend /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-105/dist-integrated-actual. The retained launcher.mjs and launcher-import.mjs under .artifacts/kanso-cold-106 set KANSO_DIST_DIR before importing startKanso. They use seed:false and task-owned data directories. Source ports are 24206/24207; independent import ports are 24208/24209. Create fresh owned runtime/profile directories if replaying; the original ones were cleaned.

The retained driver.py documents Chromium executable, launch options, viewport, native action dispatch and screenshot capture. native-ui-actions.jsonl retains 51 timestamped action-code blocks from the working session. Original prose, title, image and CSV are preserved in authored-source.json, authored-final-source.json, station-plan.png and weekend-supplies.csv. The first log entry begins after initial long-note creation; the complete 22-paragraph title reproduction records and the title method below preserve that native creation recipe.

## Native work

1. From an empty workspace, create a note and a notebook through the UI. Enter the full multilingual title and the 22 paragraphs from authored-source.json through the editor keyboard, Enter between paragraphs. Add the authored tags.
2. Insert the exact middle update through native keyboard input; Undo and Redo, then save/reload. middle-native-edit.json contains full before/after strings.
3. Create the child checklist, second-notebook reading note and quick-capture note. Preserve parent membership, tags and favorite. Upload the original PNG and CSV through native file controls; enter captions and the parent link. child-authored-state.json and the complete native source export preserve all authored values.
4. Search the tail phrase B-17, an absent term and the complete note title. search-flow.json preserves the observed UI result.
5. Export using native settings. Launch an independent empty runtime and fresh browser profile; import the ZIP with native settings, then export again. Do not use a fresh browser profile against the original populated server as the destination.
6. Compare all values recursively in the two exported manifests, array order, parsed note/version content, complete original strings, relationship and owner IDs, and complete attachment bytes. roundtrip-analysis.py documents comparisons; roundtrip-comparison.json and roundtrip-semantic-and-bytes.json retain every difference. The original two ZIPs remain available.

## Responsive and keyboard matrix

Run normal and true 2x at 1440×960, 390×844, 320×568 and 390×480. In each cell, open the long note from the overview; edit the middle through keyboard input; check complete Undo/Redo/Undo equality; move to the tail; open the menu/tag dialog; dismiss with Escape.

Use text2x-measured.js and matrix-measured.py for the final valid v3 instrument. Root stays 16px, zoom 1, native appearance preserved; every nonroot HTML/SVG numeric computed font-size and line-height doubles, including newly revealed controls. Font transitions are suppressed only during synchronous normal-value measurement and restored before painting. All v1/v2 failures are retained separately in matrix-results.json. matrix-valid-summary.json records valid final cells. Native select font measurements and popup screenshot are retained; internal browser popup fonts have no invented DOM measurement.

## Exact title reproduction pair

Failing path: native new note → native new notebook/save → immediate title fill without an explicit wait → original 22 paragraphs via keyboard → two tags → reload. title-reproduction.json records the title as 未命名 at each stage and complete body equality.

Keyboard counterpart: same new-note/notebook/save sequence → click title → Control+A → keyboard insertion of the same full title → original 22 paragraphs → same tags → reload. title-keyboard-reproduction.json records correct title and exact complete body at every stage. Retain both observations and their differing input methods.

## Offline restart

Use the native full-workspace offline download and wait for the settled four-note downloaded state. Close the entire browser, reopen the persistent profile, set offline before the first navigation, then retrieve all four full titles/bodies and both attachments. Compare PNG response bytes and native CSV downloaded bytes against originals. offline-full-final-state.json is the complete final-state comparison. offline-result.json retains the earlier false long-note comparison; offline-long-original-comparison.json identifies the authored child-link addition relative to that earlier baseline.

## Evidence and cleanup

All evidence is under evidence/v08/kanso-cold-106. Initial failures remain. The final report identifies every deduction by action, observation and concrete evidence. Clean only owned browser profiles and runtimes after preserving results. Shared 19544 stays running. Do not modify the actual Kanso source, backend, database, config or env.
