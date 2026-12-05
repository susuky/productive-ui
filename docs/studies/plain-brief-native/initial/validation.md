# Native validation record

## Delivery evidence and source boundaries

The product implementation is fixed at c655691e7c93825db2e4c522d21146b5393e3cbf. Run12's normal and AX5 native images show the complete final line and caret above the keyboard toolbar. A later test-only change targets the actual diagnostic element and gives its native query the same 15-second bound already used for exact text values.

| Scope | Source | CI run | Recorded result |
| --- | --- | --- | --- |
| Complete authored exhibition/work lifecycle, drafts, sheet dismissal, correction, relaunch, search and AX5 continuation | 92500f44a15ec04e4386ced1f55ad928d7bffc03 | [47513746594](https://github.com/susuky/productive-ui/actions/runs/47513746594) | All functional assertions completed; all 13 actual JSON comparisons passed. The final normal audit assertion failed on two retained findings. |
| Complete normal/AX5 reading tails; same-note input/save; four native search-clear boundary taps | b393af3cfd2c204ef43ab9267cd39c01574e0e73 | [47516523478](https://github.com/susuky/productive-ui/actions/runs/47516523478) | Functional assertions and all 13 data comparisons completed. Native clear measurement passed. Final normal/AX5 reading audit assertions failed. |
| Final product editor: actual input, immediate/later keyboard, Save/reopen/close and caret measurement | c655691e7c93825db2e4c522d21146b5393e3cbf | [47528458923](https://github.com/susuky/productive-ui/actions/runs/47528458923) | AX5 test42 passed including native caret assertions. Normal completed Save/reopen/close, then failed the assertion of its 5-second diagnostic waiter; later caret assertions were not reached. Both actual native geometry files and images show a fully visible final line/caret. All13 data comparisons passed. |
| Normal-only diagnostic query correction; identical App source | 7abc4c06010a85ba3bcadf8c54f7e1c8448a583f | [47530492472](https://github.com/susuky/productive-ui/actions/runs/47530492472) | Normal test42 passed all assertions in 114.717 seconds; all 13 persisted-data comparisons passed. Original immediate/later/reopened native images were inspected. |

The product changes after run06 are in source-changes-after-run06.patch. They concern reading height, editor positioning and visible area, the native scroll-content inset, a DEBUG-only read-only diagnostic probe, and replacement of the measured Form cell owner with ScrollView/VStack. The model, local persistence and search implementation remain unchanged. Run13 changes the test query/wait and limits that invocation to normal test42.

## Actual native environment

Each CI script records runner.txt, available-devices.json, runtimes.json and selected-device.json. The device is selected from actual xcrun simctl output.

| Item | Recorded through run13 |
| --- | --- |
| Hosted runner | Standard macos-26, arm64 |
| Runner image | macos26 / 20261130.0538.1 |
| macOS | 26.7.2, build25G332 |
| Xcode | 26.6, build17F113 |
| iOS Simulator SDK | 26.5 |
| Actual runtime | iOS26.5, build23F77 |
| Actual selected device | iPhone17 |
| Selected UDID | C231B9E7-0AAD-424B-AE62-E5FDB90E8C57 |
| Captured display | 1206×2622 pixels;402×874 logical points |
| Ordinary system text size | large |
| Enlarged system text size | accessibility-extra-extra-extra-large (AX5) |
| Bounded job | 20 minutes; native step19 minutes |
| CI artifact retention | Three days; original ZIPs also preserved in the evidence release |

Simulator boot, native build, UI-test installation, failed runs and evidence downloads remain included in setup-to-freeze elapsed time. Job execution duration is separately recorded in run-history.json; it is not a billing estimate.

## Authored input and real operations

The original fictional input is retained in tests/authored-input.json and the XCTest source.

- Exhibition: 當河流記得城市的名字：光、紙與潮汐的漫長對話 / The River Remembers Our Unfinished City
- Work: 給尚未抵達的人：第三扇窗與一百零八次呼吸 / A Window for Those Still on Their Way
- Artist: 林以澄 / Yi-Cheng Lin
- Corrected venue: 北岸當代藝術館・三樓長廊 / Northbank

The exhibition prose has 490 Unicode characters. The work begins with 417 characters, gains a 40-character draft continuation and a 28-character AX5 paragraph. Its final intended note has 485 characters. These include the original English prose and paragraph breaks.

| Test | Actual authored operation |
| --- | --- |
| test00NativeSampleComposition | Open the sample library, read a visit, open/close the native editor; audit active library/editor. |
| test10AuthoredOfflineJourney | Type a new exhibition and prose; save; correct venue with native Select All; add a linked work; replace its note with the continuation; terminate with draft open; relaunch at the selected work; resume the draft; drag the native sheet down and confirm its disappearance; reopen/save; terminate/relaunch; search by prose; retain query on return; exercise empty search; clear and return to the complete work. |
| test20ActualWriteFailureRetainsInput | Type into a separate test journal; attempt a real Foundation write to an existing directory; preserve input, display the actual write error and retry. |
| test30SystemDynamicType | Change the Simulator system text size; inspect reading/metadata; Select All and add the AX5 paragraph; capture keyboard; save/relaunch with exact full-note equality. |
| test40FinalReadingAndKeyboard | Restore actual run06 data; inspect selected reading and complete prose tail; audit active reading; replace the same full note through native Select All; capture keyboard; save and compare frame/toolbar. |
| test41NativeSearchClearBoundary | Enter the real body keyword; tap four measured points around the native clear icon; record returned query; return to the complete work. |
| test42FocusedNativeEditor | Restore actual run06 data; replace the 485-character note through native Select All/input; capture immediate and later keyboard; record native focus/selection/caret; save, reopen, compare full native value, close and compare full reading text. |

Every capture attaches the actual accessibility tree. Action attachments retain the typed text, selection operation, Save and subsequent navigation. A normal installation starts empty. The three original sample records appear only with the explicit sample-content test argument.

The app writes Foundation JSON locally and has no network API in its data path. The Simulator retained its default connectivity. The test journal is separate from the ordinary journal.

## Persisted data

After each xcodebuild invocation, the scripts query the current Simulator app-data container and copy the actual afterlight-testing.json file. A new container URL after reinstall is recorded rather than assumed.

tests/assert-library.py makes 13 direct comparisons: one exhibition; complete exhibition title, corrected venue and prose; one linked work; complete work title, artist and485-character prose; completed-draft removal; cleared query; selected exhibition and linked work; matching parent IDs.

Runs03,05,06,07,08,09,12 and13 passed all 13 comparisons. Run05 reached its final data through the enlarged test after a normal native-value snapshot timeout. Run06 completed the entire normal draft/dismissal/search sequence. Runs10/11 stopped before Save: eight comparisons passed, draft removal failed and four later comparisons were not reached. Their saved full note and edit draft remain in the originals.

## Actual reading and keyboard observations

Run07 normal reading displays the full mixed-language title and artist. Its end capture reaches both continuation paragraphs through 一層藍。 and the local-save footer. AX5 wraps the title/artist and reaches the same complete final paragraph by native scrolling.

| Run/state | Measured or observed result |
| --- | --- |
| Run06 AX5 writing | Native note bottom538, toolbar top496; final writing line overlaps the toolbar. |
| Run07 normal/AX5 writing | Outer note bottom437, toolbar top496. AX5 caret is visible; normal final line clips inside the editor. |
| Run08 normal/AX5 writing | Outer note bottom467, toolbar top496; assertions pass while both images still show the last line outside the visible text area. |
| Run09 normal/AX5 writing | Native bottom content margin fixes the normal last line/caret. AX5 still loses its final line and caret. |
| Run10 | Planned DEBUG probe was excluded because the custom Debug configuration omitted the Swift DEBUG condition. Both waits fail; normal remains visible and AX5 remains obstructed in immediate/later images. |
| Run11 | Actual native first responder and selection are485/485. Normal caret bottom457.6667 is visible. AX5 Form cell height grows2672→2858, moving the 300-point editor fromy167 toy320.3333; caret bottom552.3333 crosses toolbar top496. |
| Run12 | Form cell is replaced by ScrollView/VStack. Both native editor viewports stay aty148,height300. Normal settled caret bottom410.6667 and AX5 bottom380 stay above toolbar top496. Immediate/later images visibly show the whole final 一層藍。 and caret. |

The toolbar reference is the hide-keyboard button frame.minY, recorded as496 points. The complete toolbar region is also visible in the original screenshots.

The probe reads the existing UITextView and never changes text, selection, focus, content offset or insets. It records the actual native text-change notification and layout completion between main-runloop turns. The test never scrolls the note to its end.

Run11's probe exists in the AX tree, but the note-field modifier overwrote its identifier. That observation wait failed before Save. Run12 preserves the probe identifier by placing the note accessibility modifiers before its diagnostic background.

Run12 normal test's5-second wait begins before Save. The log records a query at t56.71s, another Other query at t60.46s and timeout diagnostics at t61.00s. The actual retained probe attachment at t74.53s contains text-change/layout-settled and the safe caret geometry. Save/reopen/close complete before the final waiter assertion fails. Its later XCTest caret assertions are unexecuted. Run13 targets the actual Other element with the existing 15-second exact-value bound; it keeps every data and geometry judgment.

## Native search-clear evidence

Run06's all-types audit reports a 20×20-point hit area on the system _UITextFieldClearButton. Run07 keeps that native control and taps four measured points 21 points from its center. Each iteration types 潮汐記憶 first.

| Point | Actual coordinates (pt) | Returned query |
| --- | --- | --- |
| Left | (285.5,92.1667) | 搜尋手記 placeholder; cleared |
| Right | (327.5,92.1667) | 搜尋手記 placeholder; cleared |
| Top | (306.5,71.1667) | 搜尋手記 placeholder; cleared |
| Bottom | (306.5,113.1667) | 搜尋手記 placeholder; cleared |

All four measured taps succeed. The original audit finding remains in run06. Original JSON: run-07/native-first-20-47516523478/normal-attachments/C0CB54B9-8ADF-4356-BC5C-02AD854D5422.json beneath the evidence directory.

## Retained automated accessibility findings

The audit helper invokes all native audit types on active screens, collects every issue and fails its final assertion when the list is nonempty. No filter or pass exception is applied.

Run06 sample library/editor, actual failed-write editor and the AX5 reading/expanded-metadata/editor audits report no issues. Its final normal reading/clear audit findings remain in the original failed result.

Run07 retains these final active-reading findings:

| Screen | Finding | Original attachment |
| --- | --- | --- |
| Normal reading | Type131072, Text clipped; record-note may clip at larger Dynamic Type sizes | normal-attachments/03444DC1-F40C-4B6C-9C99-06878FB8C3EB.txt |
| AX5 reading | Type1, Contrast failed; native navigation UILabel 作品 | large-attachments/B3B8B8E5-8975-4C94-B36A-97F084176A77.txt |

Both are under run-07/native-first-20-47516523478/. Its complete final-reading images remain available beside the original failed audits and exit65. Later focused editor replays invoke no new audit.

Actual VoiceOver operation was not performed. The evidence consists of native automated audits, actual AX trees, system Dynamic Type operations and inspected runtime images.

## Self-iteration history and reproduction

All original run outcomes, including test failures and diagnostic setup errors, are preserved. self-iterations.md explains each source change. The evidence run-history.json records exact source, job timestamps, duration, test invocation results and artifact IDs. run-09 through run-13 also contain fixed FACTS.md files.

The full workflow is project/ci-native.sh. Reading/clear replay is project/ci-final-reading.sh. Editor replay is project/ci-final-editor.sh; its --normal-only argument scopes the final diagnostic rerun. All discover the actually installed Simulator.

The repository gate python3 scripts/check.py completed with exit0; its original output is repository-check-delivery.log. The final authored document/manifest check is recorded at freeze.

## Evidence preservation

The evidence directory is evidence/v08/plain-brief-native-initial/. screenshot-index.json maps exported native PNGs to source, test, capture name and timestamp. The curated screenshots are direct copies with origins.json; no image is regenerated or composited.

The9:41 status bar, Wi-Fi and battery glyphs are standardized with simctl. The app and system keyboard remain actual Simulator captures.

Full original Actions ZIPs are preserved at [native-first-20-evidence](https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence). Runs01–11 were downloaded by the root integrator; run12 and later were saved by this builder before extraction, then uploaded as the same original ZIP. release-assets.json and original-artifact-locations.json map exact asset URLs, IDs, bytes, local source directories and original ZIP paths.

The narrow integration manifest retains source/project/tests, frozen skill, real screenshots, small original logs/JSON/action/audit text, downloads and delivery records. Full xcresults, recordings and binary event snapshots remain in the original ZIPs and expanded raw directories. The already committed earlier branch history is unchanged; integration uses the exact manifest from the final tree.

## Final normal measurement result

Run13 completes the same normal test42 after targeting the actual diagnostic Other element and applying the existing 15-second native-value bound. The app file remains unchanged from c655691. Every selection485/485, first-responder, native caret/toolbar, Save/reopen and complete-text assertion passes; all 13 persisted-data comparisons pass. The test takes 114.717 seconds, and the job takes 742 seconds.

Actual immediate/later/reopened PNGs were inspected. The final sentence is complete above the keyboard, and the later frame shows its insertion caret. The settled native caret bottom410.6667 lies inside the y148–448 viewport and above the hide-keyboard frame top496. Run12 retains the matching AX5 evidence with settled caret bottom380 and the original failed normal waiter result.
