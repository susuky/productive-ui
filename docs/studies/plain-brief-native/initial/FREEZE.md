# First-delivery FREEZE — 餘光 / Afterlight

The native iPhone first delivery is frozen at **2026-12-05T14:44:28.238975+00:00**.

The delivered SwiftUI app supports exhibitions, linked works, complete notes, local drafts, selected-record continuation and body-text search. It has been built and operated in an actual iOS Simulator. Source, native executable download, authored tests, real screenshots, original action/audit evidence and all 13 CI runs are retained.

## Exact boundary and elapsed time

| Item | Value |
| --- | --- |
| Setup started | 2026-12-05T09:19:07.816051+00:00 |
| Complete design input frozen | 2026-12-05T09:19:44.624957+00:00 |
| First delivery frozen | 2026-12-05T14:44:28.238975+00:00 |
| Exact setup → freeze | 5:25:20.422924 |
| Elapsed seconds | 19520.422924 |
| Actual CI job execution total | 11508.0 seconds across 13 jobs |
| Native exported PNGs | 162 |
| Branch | study/native-first-20 |
| App implementation | c655691e7c93825db2e4c522d21146b5393e3cbf |
| Final source/project/tests | 7abc4c06010a85ba3bcadf8c54f7e1c8448a583f |
| Frozen design input | 18d5e7fb7522b8753acd992fb49bfa1558ef92d1 |

Elapsed time includes the initial setup attempt, every build/test failure, downloads, image inspection, diagnosis, self-iterations, packaging and record preparation. Job execution duration is recorded separately and is not a billing estimate.

The App file is unchanged between the two source commits above. The later commit narrows the diagnostic query to its actual Other element, uses the existing 15-second exact-value wait and runs only normal test42.

## Delivered files

- downloads/Afterlight-source.zip — exact final source/project/tests with Xcode opening instructions.
- downloads/Afterlight-simulator.app.zip — actual run13 arm64 Simulator app,752,153 bytes.
- source/, project/, tests/ — editable source and reproducible native automation.
- input-skill/ — complete fixed Productive UI input.
- alternatives/ — the two actually rendered native compositions and the author's selection.
- screenshots/ and origins.json — direct copies of selected native captures with exact original source/run.
- validation.md, provenance.md and self-iterations.md — scope, observations and full authoring history.
- integration-files.txt — exact narrow integration path list.

Use INTEGRATION.md to take only the listed files from this frozen branch tree. Earlier committed large archives remain in the original branch history; main integration is controlled by the root integrator.

## Final native operation evidence

| Evidence | Source/run | Result |
| --- | --- | --- |
| Complete create/edit/draft/terminate/relaunch/selection/dismissal/search journey and AX5 continuation | Run06,92500f4 /47513746594 | All functional assertions complete;13 direct data comparisons pass. Original final normal audit assertion remains failed. |
| Complete normal/AX5 reading tails and four native search-clear boundary points | Run07,b393af3 /47516523478 | Reading reaches the full final paragraph. Four actual clear taps succeed. Original final reading audit failures remain. |
| Final AX5 input, keyboard, Save/reopen/close, actual native caret | Run12,c655691 /47528458923 | AX5 test42 passes in66.627 seconds, including selection485/485, first responder, caret/toolbar and full text.13 data comparisons pass. |
| Final normal input, keyboard, Save/reopen/close, actual native caret | Run13,7abc4c06 /47530492472 | test42 passes in114.717 seconds with every data and geometry assertion.13 data comparisons pass. |

The normal and AX5 final native viewports both stay aty148,height300. Their settled caret bottoms are410.6667 and380 points. The keyboard reference is the hide-keyboard button's frame.minY at496 points. The actual images were inspected: the final sentence is complete above the keyboard, and focused frames show the end caret.

Final ordinary-size image: screenshots/normal-final-editor-later.png, from run13.

Final enlarged image: screenshots/large-editor-later.png, from run12.

The test performs native Select All and actual full-note input. The diagnostic probe only observes the existing TextEditor's UITextView; it never changes text, focus, selection, content offset or insets. The test does not scroll the editor to its end.

Run12's normal5-second observation waiter failure stays unchanged. Save/reopen/close had completed before its final assertion; later normal caret assertions were not reached in that run. The same run's raw native JSON and probe attachment already contain layout-settled geometry. Run13 supplies the corrected normal measurement with all assertions completed.

## Actual platform

Standard GitHub macos-26 arm64 runner; macOS26.7.2 build25G332; runner image20261130.0538.1; Xcode26.6 build17F113; iOS Simulator SDK26.5.

The selected available device is iPhone17, UDIDC231B9E7-0AAD-424B-AE62-E5FDB90E8C57, runtime iOS26.5 build23F77. Native captures are1206×2622 pixels. Ordinary system text size is large; enlarged size is accessibility-extra-extra-extra-large.

The scripts select the actual available Simulator from xcrun simctl output. Each job is bounded to20 minutes with a19-minute native step. No new credential or paid external service is used.

## Retained original accessibility findings

The all-types native audits preserve their original findings and failed statuses:

- Run06: native search-clear hit-area report. Run07's four measured boundary taps all clear the real query; the audit finding remains.
- Run07 normal reading: type131072 Text clipped on record-note.
- Run07 AX5 reading: type1 Contrast failed on the native navigation UILabel 作品.

Actual VoiceOver operation was not performed. Native audits, AX trees, system text-size operations and screenshots are available. No later editor replay silently reruns or clears the earlier audits.

The Simulator retains default connectivity. Application persistence, draft state, selection and search use local Foundation JSON with no network API in that data path.

## Original archives and narrow evidence

All13 original Actions ZIPs are published at:

https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence

The release-assets.json and original-artifact-locations.json records under evidence/v08/plain-brief-native-initial/ contain exact artifact IDs, bytes, local original directories and asset URLs. Runs12/13 were saved as original ZIPs before extraction and uploaded as those same files; both uploads returned exit0. Earlier parent publication receipts remain retained.

Full xcresults, automatic recordings and binary event snapshots remain in the original ZIPs and expanded raw locations. The narrow manifest includes the original small logs/JSON/action/audit text and all exported native PNGs. It excludes the98,189,470-byte run02 normal-tests.xcresult.zip and all other full result bundles.

## Every original CI outcome

| Run | CI | Tested source | Original CI outcome | Job seconds |
| --- | --- | --- | --- | ---: |
| run-01 | [47504009381](https://github.com/susuky/productive-ui/actions/runs/47504009381) | b4f6cf5b | success | 484 |
| run-02 | [47505353167](https://github.com/susuky/productive-ui/actions/runs/47505353167) | 98954637 | failure | 860 |
| run-03 | [47507503613](https://github.com/susuky/productive-ui/actions/runs/47507503613) | 3e098b49 | failure | 1148 |
| run-04 | [47509531478](https://github.com/susuky/productive-ui/actions/runs/47509531478) | 01b1f844 | failure | 1053 |
| run-05 | [47511613810](https://github.com/susuky/productive-ui/actions/runs/47511613810) | f982790d | failure | 981 |
| run-06 | [47513746594](https://github.com/susuky/productive-ui/actions/runs/47513746594) | 92500f44 | failure | 1041 |
| run-07 | [47516523478](https://github.com/susuky/productive-ui/actions/runs/47516523478) | b393af3c | failure | 906 |
| run-08 | [47518663567](https://github.com/susuky/productive-ui/actions/runs/47518663567) | 19566e50 | success | 806 |
| run-09 | [47520709455](https://github.com/susuky/productive-ui/actions/runs/47520709455) | c587b974 | success | 827 |
| run-10 | [47523339530](https://github.com/susuky/productive-ui/actions/runs/47523339530) | 698b70c6 | failure | 918 |
| run-11 | [47525316444](https://github.com/susuky/productive-ui/actions/runs/47525316444) | 14387336 | failure | 906 |
| run-12 | [47528458923](https://github.com/susuky/productive-ui/actions/runs/47528458923) | c655691e | failure | 836 |
| run-13 | [47530492472](https://github.com/susuky/productive-ui/actions/runs/47530492472) | 7abc4c06 | success | 742 |

Original outcomes are retained even when later self-iterations resolve the defect. The final repository gate python3 scripts/check.py exits0; raw output and timestamps are in repository-check-delivery.log/json.

No independent product review was received before this freeze. Parent engineering coordination on the observed keyboard defect and diagnostic query is disclosed in provenance.md. No score or preset review conclusion is assigned.
