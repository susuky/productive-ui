# Native validation record

## Delivery evidence and source boundaries

The actual authored workflow is preserved in run 06. The reading and native search-clear measurements are preserved in run 07. The final editor-only replay is run 09; run 08 records the preceding successful assertions and remaining visible obstruction. Each source and result stays attached to its original run.

| Scope | Source | CI run | Recorded result |
| --- | --- | --- | --- |
| Complete authored exhibition/work lifecycle, drafts, dismissal, correction, relaunch, search and largest-system-text continuation | 92500f44a15ec04e4386ced1f55ad928d7bffc03 | [47513746594](https://github.com/susuky/productive-ui/actions/runs/47513746594) | All functional assertions completed; all 13 actual JSON comparisons passed. Final normal audit assertion failed on two retained findings. |
| Complete reading tails at normal and AX5; same-note replacement/save; four native clear boundary points | b393af3cfd2c204ef43ab9267cd39c01574e0e73 | [47516523478](https://github.com/susuky/productive-ui/actions/runs/47516523478) | All functional and geometry assertions completed; all 13 JSON comparisons passed. Native clear measurement test passed. Normal and AX5 test40 failed their final audit assertions. |
| Same-note replacement/save after stable-height change | 19566e506adc54ecfba74cd5fbace09d008ba7dc | [47518663567](https://github.com/susuky/productive-ui/actions/runs/47518663567) | Both test42 invocations and all 13 JSON comparisons passed. The actual final writing line remained obstructed in normal and AX5 images. |
| Final editor replay with native bottom content margin | c587b9745f9f004b3834fd29ec28bab86d53cda5 | [47520709455](https://github.com/susuky/productive-ui/actions/runs/47520709455) | Both test42 invocations and all 13 data comparisons passed. Normal final line and caret are visibly complete; AX5 final line and caret remain outside the visible editor area. First delivery remains in progress. |

Source 07 adds ideal vertical sizing to reading prose and aligns the focused native note row after metadata collapse and keyboard-height changes. Source 08 changes one editor height expression: the same TextEditor uses a common 300-point cap, reduced when its actual available container is shorter. Source 09 adds a native TextEditor scrollContent bottom margin, scaled from 24 points relative to body text. Models, file persistence, search and reading code are unchanged from the corresponding earlier evidence.

The final run selects only test42FocusedNativeEditor. It restores the actual run 06 journal, replaces the same complete note through native Select All and text input, captures the real software keyboard, then saves the identical text. It does not recreate the exhibition or repeat the already recorded draft/search lifecycle. The run 07 audit findings remain recorded below.

## Native environment

The original runner.txt, available-devices.json, runtimes.json and selected-device.json record the actual environment.

| Item | Recorded value |
| --- | --- |
| GitHub runner | Standard macos-26, arm64 |
| Runner image | macos26 / 20261130.0538.1 |
| macOS | 26.7.2, build 25G332 |
| Xcode | 26.6, build 17F113 |
| iOS Simulator SDK | 26.5 |
| Actual runtime | iOS 26.5, build 23F77 |
| Actual selected device | iPhone 17 |
| Selected UDID | C231B9E7-0AAD-424B-AE62-E5FDB90E8C57 |
| Captured display | 1206 × 2622 pixels; 402 × 874 logical points |
| Normal system text size | large |
| Enlarged system text size | accessibility-extra-extra-extra-large (AX5) |
| Job limit | 20 minutes, with a 19-minute native step |
| Original CI artifact retention | Three days |

The script selects an available iPhone from the actual output of xcrun simctl list devices available --json. Each run starts a fresh standard hosted runner. Simulator boot, data migration, build and test installation remain included in the recorded elapsed time.

## Authored input and actual operations

The original fictional text is retained in tests/authored-input.json and the XCTest source. The complete workflow starts with an empty journal and uses native controls and typeText.

- Exhibition: 當河流記得城市的名字：光、紙與潮汐的漫長對話 / The River Remembers Our Unfinished City
- Work: 給尚未抵達的人：第三扇窗與一百零八次呼吸 / A Window for Those Still on Their Way
- Artist: 林以澄 / Yi-Cheng Lin
- Corrected venue: 北岸當代藝術館・三樓長廊 / Northbank

The exhibition prose has 490 Unicode characters, including paragraph breaks. The work starts with 417 characters, gains a 40-character draft continuation and a further 28-character paragraph at AX5. The final intended work note has 485 characters.

A normal installation starts empty. The three original sample records are enabled only by the explicit sample-content UI-test argument. The curated first-launch image shows the empty installation; the sample-library image is labeled separately in screenshots/origins.json.

| Native test | Actual actions |
| --- | --- |
| test00NativeSampleComposition | Open the sample library, read a visit, open/close the native editor; audit active library and editor. |
| test10AuthoredOfflineJourney | Type exhibition title/place/prose; save; use native Select All to correct venue; add and save a linked work; replace the work note with a draft continuation; terminate with draft open; relaunch at the selected work; resume draft; drag the native sheet down; confirm editor disappearance; reopen/save; terminate/relaunch; search by work prose; preserve query on return; exercise empty search; clear query and return to the complete work. |
| test20ActualWriteFailureRetainsInput | Type into a separate test journal; attempt a real Foundation write to an existing directory; retain input, show the actual write error and retry that write. |
| test30SystemDynamicType | Launch the persisted selected work after changing the Simulator system text size; inspect reading and expanded metadata; use native Select All to add the AX5 paragraph; capture the actual keyboard; save/relaunch with exact full-note equality. |
| test40FinalReadingAndKeyboard | Restore actual run 06 data; inspect selected reading, prose and its final paragraph; run an unfiltered active reading audit; replace the existing complete note through native Select All; capture keyboard; save the same text; compare frame boundary with toolbar. |
| test41NativeSearchClearBoundary | Enter the actual body keyword; tap four measured points around the native clear icon; record query after each tap; return to the complete selected work. |
| test42FocusedNativeEditor | Restore actual run 06 data; replace the existing 485-character note through native Select All and input; capture keyboard; save the same text; compare note frame with toolbar. |

Each capture attaches the actual accessibility tree. The action attachments retain the entered text, selection operation, save and subsequent navigation. Original UI-test failures and their automatic recordings remain in the raw evidence.

## Saved data

The CI scripts ask simctl for the current app data container after each xcodebuild invocation and copy the actual afterlight-testing.json file. The second invocation can reinstall the app at a new container URL; both current locations are recorded.

tests/assert-library.py directly compares that final JSON with the authored fixture. Its 13 comparisons cover the intended titles, corrected venue, artist, exhibition prose and complete work prose; one linked work; completed-draft removal; cleared query; selected exhibition, selected work and matching parent IDs.

Runs 03, 05, 06, 07, 08 and 09 passed all 13 comparisons. Run 05 reached its complete final data through the enlarged test after the normal test stopped at a native value-snapshot wait. Run 06 separately completed the full normal draft/dismissal/search sequence. These run distinctions remain in their original summaries.

The app uses Foundation local JSON writes. The Simulator kept its default connectivity; application persistence, navigation state and search have no network API in their data path.

## Actual reading and keyboard observations

Run 07 normal reading shows the full mixed-language title and artist, then the prose. Its end capture shows both continuation paragraphs through the final 一層藍。 and the local-save footer. AX5 wraps the title and artist and reaches the same complete final paragraph by scrolling. The original files are mapped in screenshots/origins.json and the complete evidence screenshot-index.json.

The keyboard correction was guided by the actual images:

| Run/state | Recorded geometry and visible result |
| --- | --- |
| Run 06 AX5 replacement | Note frame y272.7, bottom538; keyboard toolbar begins496. The final line/insertion area reaches behind the toolbar. |
| Run 07 normal replacement | Note frame ends437; toolbar begins496. The final line still clips at the TextEditor's own lower edge. |
| Run 07 AX5 replacement | Note frame ends437; toolbar begins496. The final 一層藍。 and insertion caret are fully visible above the toolbar. |
| Run 08 normal and AX5 replacement | Note frame ends467; toolbar begins496. Both functional tests pass. Normal final line and lower caret remain clipped; AX5 ending remains outside the visible editor area. |
| Run 09 normal and AX5 replacement | Normal note frame ends467.3333; AX5 ends467; toolbar begins496. Normal complete final sentence and insertion caret are visible. AX5 still shows only the beginning of the final paragraph; its final line and caret remain outside the viewport. |

The actual run 07 ordinary-size obstruction is retained in run-07/observations.json and its original screenshot. The safe outer frame assertion completed in that run; visual inspection identified the remaining internal text clipping and led to source 08.

## Native search-clear measurements

Run 06's all-types audit reported a 20 × 20-point hit area on the system _UITextFieldClearButton. Run 07 kept that native control and measured actual coordinate taps 21 points from its center. Each test iteration entered 潮汐記憶 before tapping.

| Point | Actual tap coordinates, points | Query after tap | Result |
| --- | --- | --- | --- |
| Left | (285.5, 92.1667) | 搜尋手記 placeholder | Cleared |
| Right | (327.5, 92.1667) | 搜尋手記 placeholder | Cleared |
| Top | (306.5, 71.1667) | 搜尋手記 placeholder | Cleared |
| Bottom | (306.5, 113.1667) | 搜尋手記 placeholder | Cleared |

The raw JSON is run-07/native-first-20-47516523478/normal-attachments/C0CB54B9-8ADF-4356-BC5C-02AD854D5422.json under the evidence directory. It records all icon frames, tap points, returned values and completed waits. The four measured points succeeded. The original audit finding remains preserved with run 06.

## Retained accessibility findings

The relevant tests invoke XCUIAutomation performAccessibilityAudit for all audit types on the chosen active screen, collect every reported issue, and explicitly fail the final assertion when the list is nonempty. There are no issue filters or pass exceptions.

Run 06's normal sample library/editor, actual failed-write editor and AX5 reading/expanded-metadata/editor audits reported no issues. Its authored normal reading and native clear findings remained in the failed normal test.

Run 07 retains two active reading findings:

| Screen | Original finding | Original attachment |
| --- | --- | --- |
| Normal focused final reading | Type 131072, Text clipped; record-note may clip at larger Dynamic Type sizes | normal-attachments/03444DC1-F40C-4B6C-9C99-06878FB8C3EB.txt |
| AX5 focused final reading | Type 1, Contrast failed; native navigation UILabel 作品 | large-attachments/B3B8B8E5-8975-4C94-B36A-97F084176A77.txt |

Both are beneath run-07/native-first-20-47516523478/. The run's final reading-tail images are visibly complete. The findings remain open in this record; run 07 retains exit 65 and both failed test results. Runs 08 and 09 perform only the specified editor replay and invoke no new audit.

Actual VoiceOver operation was not performed. Accessibility evidence consists of the native automated audits, active accessibility trees, system-text-size operations and inspected runtime screenshots.

## Complete self-iteration history

| Run | Outcome and evidence-led next change |
| --- | --- |
| [01](https://github.com/susuky/productive-ui/actions/runs/47504009381) | Native composition test passed; two alternatives captured. Folio selected after actual image inspection. |
| [02](https://github.com/susuky/productive-ui/actions/runs/47505353167) | Built and operated; note focus fell below long metadata/keyboard. Audit findings exposed custom brand/action sizing and clipped UI. Complete exhibition persisted. |
| [03](https://github.com/susuky/productive-ui/actions/runs/47507503613) | Full normal and AX5 functional journeys completed. Final audits reported discontinuous title scaling. All 13 data comparisons passed. Actual keyboard images also exposed insufficient visible writing area. |
| [04](https://github.com/susuky/productive-ui/actions/runs/47509531478) | Immediate venue-value assertion read an incomplete native snapshot. Screenshot and actual draft contain the full correction. Added a bounded exact-value wait. |
| [05](https://github.com/susuky/productive-ui/actions/runs/47511613810) | AX5 journey and its audits passed; all final data comparisons passed. Normal exact-value wait exceeded five seconds after replacement. Keyboard images identified remaining Form position/visible-tail issues. |
| [06](https://github.com/susuky/productive-ui/actions/runs/47513746594) | Full normal lifecycle and AX5 continuation completed; 13 comparisons passed. Normal final audit assertion retained reading clipping and native clear hit-area findings. |
| [07](https://github.com/susuky/productive-ui/actions/runs/47516523478) | Reading tails complete; four actual native clear points succeeded; data and editor/save/geometry assertions completed. Final reading audit assertions failed. AX5 caret visible; normal final line remained clipped inside editor. |
| [08](https://github.com/susuky/productive-ui/actions/runs/47518663567) | CI success in 13m26s. Normal/AX5 editor assertions and data comparisons pass. Actual images still show the last line outside the visible text area; this leads to a native TextEditor bottom content margin. |
| [09](https://github.com/susuky/productive-ui/actions/runs/47520709455) | Both test42 invocations and all 13 data comparisons passed. Normal final line and caret are visibly complete; AX5 final line and caret remain outside the visible editor area. First delivery remains in progress. |

self-iterations.md records corresponding source changes. The evidence run-history.json records exact source commits, CI jobs, timestamps, test invocation counts and original artifact IDs. All failed results remain unchanged.

## Evidence and reproduction

The evidence directory is evidence/v08/plain-brief-native-initial/ at repository root. Its screenshot-index.json maps every exported native PNG to a source, test, attachment name and capture timestamp. The curated copies in screenshots/ are unchanged native images; origins.json maps each to the original.

The 9:41 status bar, battery and Wi-Fi glyph were standardized with simctl. No device-frame composition or generated screenshot is used.

The full authored workflow script is project/ci-native.sh. Run 07 uses project/ci-final-reading.sh. The final editor-only replay uses project/ci-final-editor.sh. All select the actual available Simulator from simctl output.

The original downloaded xcresult bundles and recordings remain in the isolated worktree. raw-evidence-locations.md records their exact directories, artifact IDs, original archive sizes, download URLs and three-day CI expiry. integration-files.txt identifies the exact narrow integration files: source/project/tests, frozen skill, native screenshots, logs, JSON, action/audit text, downloads and freeze records. Large xcresult bundles and recordings stay at their recorded original locations.

## Run 10 diagnostic setup result

Run10 (47523339530), source698b70c6a5210180a7d994d87a530ee83871d964, built successfully but both test42 invocations failed reading the missing probe. The custom Debug configuration omitted the Swift DEBUG condition; the planned probe was excluded. Native geometry files and a layout-settled signal were not produced.

Normal immediate/later images show the complete final line/caret. AX5 immediate/later images place the final line and caret at the keyboard-toolbar height. Original capture names remain unchanged; the after-native-layout image followed the failed observation wait.

The test stopped before save. Eight actual-data comparisons pass, draft removal fails, and four later comparisons are not reached. The complete saved note and edit draft remain. The next replay enables the planned diagnostic compilation condition, using the same test42 and unchanged editor behavior.
