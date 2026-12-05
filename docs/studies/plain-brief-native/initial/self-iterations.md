# First-delivery self-iterations

No independent review was received before this work. Each change below follows this builder's actual native evidence.

## Run 01 — native alternatives
- Commit: b4f6cf5b4031775f8c8199201f1bac6ecc1aff92
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47504009381
- Result: one native composition test passed; two alternative library compositions and their reading views captured.
- Selected Folio after looking at the authentic simulator screenshots. Moved the brand into the native navigation area and aligned prose to the leading edge. See alternatives/decision.md.

## Run 02 — first full workflow
- Commit: 989546374bcf0f2266128ef2e21ea71186c92f2f
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47505353167
- Result: built and launched; three normal tests and the dependent enlarged test failed. Exit 65. Full original result bundles, exported screenshots, logs and summaries retained under evidence/v08/plain-brief-native-initial/run-02/.
- Native input successfully authored the complete mixed CJK/English exhibition, saved it, and corrected the venue with Select All. The actual extracted JSON contains that complete text and the work title/artist as an unfinished draft.
- Work-note input failed because the text editor was below the active keyboard after a long title. The screenshot shows the artist field retaining focus. The write-error test met the same focus obstacle.
- Accessibility audit reported custom principal brand text and text toolbar actions failing Dynamic Type, plus potentially clipped search placeholder and truncated note preview. Every finding was retained; the test explicitly failed on them.
- The enlarged test expected the work that the preceding failed test had not saved; it reopened the persisted exhibition. This is a dependency failure, not evidence of lost exhibition content.

### Changes after run 02
- Native disclosure group preserves editable metadata while allowing the prose workspace to use the screen. Existing records open with metadata collapsed; new records expose it. A keyboard toolbar action moves focus to the note and collapses metadata.
- Native navigation title and symbol toolbar controls replace custom fixed bar text. Search prompt is shorter. Preview strings are bounded excerpts that wrap naturally; their full source remains in the reading screen.
- Accessibility text sizes use a quieter heading role while keeping complete record titles and body text.
- Tests now terminate with the draft still open, resume it, dismiss the sheet by downward drag, reopen and save. The largest system text test authors an additional paragraph, saves and relaunches.
- The second xcodebuild invocation reinstalls the app and may change its data-container URL. Evidence extraction now requests the current container after each invocation; it does not reuse the earlier path.
- Simulator destination now explicitly uses the detected runner's arm64 architecture, avoiding an unnecessary x86_64 build.

## Run 03 — full workflow completed, title scaling finding
- Commit: 3e098b49554431c7a74a226ea6011c34e675f26c
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47507503613
- Result: native library/editor test passed; actual failed-write test passed. The authored journey and system-enlarged journey completed their functional assertions, then failed their final audit assertions.
- Both remaining findings identify the reading screen's record-title Dynamic Type. Switching text roles at the accessibility-size boundary made the size progression discontinuous. The next source uses one native .title role across the entire system range.
- Normal authored workflow ran 218.870 seconds. The largest system-text workflow ran 127.944 seconds. Original screenshots, data and actions are retained, including the completed search, draft recovery and enlarged note edit.
- The gesture in this run did dismiss the sheet in the captured flow. The following test makes the foreground navigation bar explicit and verifies that the editor disappears, strengthening the same action proof.
- Native simulator cold boot/data migration and test setup accounted for about seven minutes before the first test. The workflow keeps a 20-minute job cap, a 19-minute native step, and an always-run evidence upload.
- Additional active search, failed-write and expanded large metadata audit checks are prepared for the final run; all reports remain unfiltered.

### Run 03 screenshot inspection after download
- The downward sheet dismissal is visible in normal-attachments/05138E47-A447-40E1-A55B-4CB94814D975.png: the reading screen is active and the sheet is gone.
- The actual final Simulator JSON matches every intended exhibition/work field, both appended paragraphs, the cleared query and selected work. The comparison is recorded in data-fidelity-after-download.json.
- Normal and enlarged keyboard screenshots revealed a separate usability issue in the same tested writing state: a TextEditor extending below the keyboard left the insertion point outside the visible area. The enlarged frame showed only about one and a half lines beneath the metadata/header.
- The writing-state repair keeps the same native TextEditor, hides the metadata/header while it has focus, and gives the editor a bounded height based on the keyboard-safe area. No new test path is introduced for this repair; the existing normal/enlarged captures will show its effect.
## Run 04 — native input snapshot settled after the immediate assertion
- Commit: 01b1f844fd90721b178e44c3138e07708a2bf1d0
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47509531478
- Result: sample library/editor and actual write-error editor passed. The authored journey stopped at the immediate value assertion after native Select All and venue correction; the dependent enlarged journey then reopened the saved exhibition instead of the not-yet-created work. Exit 65.
- The assertion read only the Chinese prefix. The authentic failure screenshot, accessibility tree and extracted draft JSON show the entire intended corrected venue, including / Northbank. The full exhibition prose is also retained. The saved venue remains the original because this test stopped before tapping Save.
- The next source keeps the actual native input and exact full-string comparison. The existing input helpers now wait up to five seconds for that same exact native field value, then assert equality. They do not enter missing suffixes, seed authored data, or skip the comparison.
- The same next source includes the keyboard-safe writing repair identified from run 03 screenshots. Existing authored and enlarged captures exercise it; no additional test path is added.
- The reading-title audit fix was not reached in this run. Original run 04 results remain unchanged and the complete downloaded artifact remains in the isolated worktree.


## Run 05 — enlarged journey passed; replacement input and caret need one more correction
- Commit: f982790d16d4c695025dc22132bae09e294fbe30
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47511613810
- Result: native sample/editor and actual failed-write tests passed. The complete largest-system-text test passed in 114.103 seconds, including reading, expanded metadata and active-editor accessibility audits. The normal authored test stopped at the five-second exact-value wait after native Select All and replacement of the existing work note.
- The extracted normal JSON contains the complete 457-character draft. Final JSON contains the complete 485-character work note, including both appended paragraphs; all 13 direct data comparisons pass. Normal search and the explicit draft gesture sequence were not reached in this run.
- The trace shows one native value query taking about four seconds. The next test version allows 15 seconds for the same exact-value predicate and retains the full equality assertion. If it times out, it also attaches the actual native value before failing.
- Screenshot inspection confirms the new note-writing frame shows the insertion point in ordinary new-entry writing. In replacement editing, the normal Form placed the note frame lower (y=225.7 instead of y=182), allowing its bottom to overlap the keyboard toolbar. The enlarged replacement screenshot still left the final insertion point outside view despite the functional and audit pass.
- The next source keeps the same native TextEditor, uses native body paragraph metrics, removes its Form row's extra vertical inset, and leaves additional space above the keyboard toolbar. Reading typography is unchanged. The existing captures exercise this repair.
- Original run 05 logs, screenshots, automatic recordings, result bundles and data remain unchanged.


## Run 06 — complete functional replay and two retained audit findings
- Commit: 92500f44a15ec04e4386ced1f55ad928d7bffc03
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47513746594
- The complete authored journey reached every input, correction, draft interruption/resumption, sheet gesture, save/relaunch, search and return assertion. The normal sample and failed-write tests passed; the largest-system-text journey passed in 120.204 seconds. All 13 final-data comparisons passed.
- The normal journey failed only its final unfiltered audit assertion. Findings: record-note may be clipped at larger text sizes, and the native searchable field's _UITextFieldClearButton has a reported 20-by-20 hit area.
- The app-owned reading Text now receives its ideal vertical height. The original native clear-button finding remains intact; final verification records actual boundary-coordinate taps and whether each clears the query.
- The actual AX5 keyboard screenshot still showed the Form preserving a lower row position after focus/metadata collapse: note y272.7, bottom538; keyboard toolbar begins at496. Normal new-entry note y167, bottom437. The same native TextEditor row now aligns to the Form's top on note focus and keyboard-safe-height changes.
- Latest verification is limited to the remaining reading/keyboard risk and native clear-boundary measurement. It restores the actual run06 JSON, reads and scrolls to the end, repeats only the existing note's identical replacement to exercise the observed keyboard state, saves the unchanged complete text, and records native search-clear boundary outcomes.
- Run06 remains the completed authored data-flow evidence. The final focused run does not recreate the exhibition/work or repeat the full draft and search lifecycle. Every original result and screenshot remains unchanged.

## Run 07 — complete reading tail and enlarged caret; normal replacement still clips its last line
- Commit: b393af3cfd2c204ef43ab9267cd39c01574e0e73
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47516523478
- Result: 15m06s, exit 65. Normal focused reading/editor test and AX5 focused reading/editor test reached their save and geometry assertions, then failed their final audit assertions. The native clear-boundary measurement test passed.
- The complete normal and AX5 reading-tail screenshots show the final paragraph through 一層藍。 and the local saved footer. The normal audit still reports record-note text clipping; AX5 reports contrast on the native navigation UILabel 作品. Both findings remain open in the record.
- All four actual native-clear taps succeeded at offsets left/right/top/bottom 21 points from the icon center. The original run06 hit-area audit remains preserved.
- Both recorded TextEditor frames end at y437; the keyboard toolbar begins at y496. AX5's final typed line and insertion point are visibly inside that area. The normal screenshot still clips the final line at the TextEditor's own bottom, despite the safe outer geometry.
- The final writer adjustment keeps this same native TextEditor at a common 300-point height before and after focus on the observed device, capped by available container height. This removes the ordinary-size 300-to-270 height transition. No model, persistence, reading or search change is made.
- The next run selects only test42FocusedNativeEditor at normal and AX5 sizes: the existing complete note is replaced through native Select All, captured with the actual keyboard and saved unchanged. Run07 remains the reading and clear-boundary evidence; its audit results are not rerun or relabeled.

## Run 08 — editor assertions pass; the actual final line still needs a native content inset
- Commit: 19566e506adc54ecfba74cd5fbace09d008ba7dc
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47518663567
- Result: CI success in 13m26s; test42 passed at normal size in 61.375 seconds and at AX5 in 55.299 seconds. All 13 final-data comparisons passed. No accessibility audit was invoked.
- Both TextEditor frames end at y467 above the toolbar at496. The actual normal screenshot still clips the final line and lower caret at the editor's own edge. AX5 shows only the start of the final paragraph at that edge; its ending is outside the visible area.
- Keeping the outer height stable did not resolve this visual problem. The successful test results and obstructed images are retained unchanged.
- The next source adds the official native TextEditor scrollContent bottom margin, scaled from 24 points relative to body text. The same test42 is repeated at normal and AX5. No reading, search, model or persistence change is made.

## Run 09 — normal caret visible; AX5 obstruction remains

- Commit: c587b9745f9f004b3834fd29ec28bab86d53cda5
- GitHub Actions: https://github.com/susuky/productive-ui/actions/runs/47520709455
- Result: CI success in 13m47s; normal test42 passed in 69.659 seconds and AX5 in 49.283 seconds. All 13 persisted-data comparisons passed. No new audit was invoked.
- The actual normal keyboard screenshot shows the complete final sentence and insertion caret. The AX5 screenshot still stops at the beginning of the final paragraph; the final line and caret remain outside the visible area.
- The complete run facts, source-owner excerpt and test42 operation are fixed under evidence/v08/plain-brief-native-initial/run-09/. This run does not complete first delivery.
- Next step measures the existing native UITextView focus, selection, caret/window geometry and internal scroll state at text change and after actual layout completion. The same test42 captures both moments; neither the probe nor test scrolls to the end.

## Run 10 — diagnostic code excluded by missing Debug compilation condition

- Source: 698b70c6a5210180a7d994d87a530ee83871d964; CI https://github.com/susuky/productive-ui/actions/runs/47523339530.
- The native build succeeded. Both test42 invocations stopped when reading the missing probe, before save. The custom Debug build settings omitted the Swift DEBUG condition, so the planned #if DEBUG probe was not compiled. This was an author configuration error.
- Normal immediate/later images show a complete final line and caret. AX5 immediate/later images show the final line entering the keyboard-toolbar region. No native geometry files or layout-settled signal were produced.
- The saved full note remains; the edit draft remains because save was not reached. Eight data comparisons pass, draft removal fails, and four later comparisons are not reached.
- The next source defines DEBUG in the existing project Debug configuration. The same test42 repeats; editor layout, focus, selection, content offset and insets are unchanged.

## Run 11 — native geometry identifies Form row sizing; probe identifier overwritten

- Source143873362301dfa1107a471d987a1826a7b6536c; CI https://github.com/susuky/productive-ui/actions/runs/47525316444; duration15m06s, native exit65.
- Native geometry is present at both system text sizes. First responder and collapsed selection at485 are correct. Normal caret bottom457.6667 is inside its viewport.
- At AX5, the Form cell grows2672→2858 points. The fixed300-point TextEditor moves fromy167 toy320.3333 after layout; caret bottom552.3333 enters the toolbar beginningy496. Both actual keyboard images show this obstruction.
- The diagnostic Other element exists in the original AX tree, but the later note-field accessibility modifiers overwrite its identifier and label. Both tests time out querying its intended identifier before save. The saved full note and draft remain; eight comparisons pass, draft removal fails and four later checks are not reached.
- Source12 moves the same TextEditor and unchanged metadata controls into a ScrollView/VStack, removing the measured Form cell owner. It retains the body font, bounded300-point editor height and native content inset. The diagnostic background follows the note-field accessibility modifiers, preserving its own identifier.
- The same test42 preserves immediate and actual-layout captures, saves, reopens and closes the unchanged full note, then asserts native selection and caret bounds against the actual keyboard toolbar. No new product journey or audit replay is added.

## Run12: remove the measured Form cell owner

Source c655691e7c93825db2e4c522d21146b5393e3cbf replaces WritingSheet's Form with a ScrollView/VStack around the same native inputs. It keeps Dynamic Type, the 300-point editor bound, native content margin and existing focus/toolbar behavior. The diagnostic modifier order retains its own AX identifier.

CI 47528458923 builds successfully. AX5 test42 passes in66.627 seconds. Normal completes native replacement, Save/reopen/close and exact text comparisons, then fails the final assertion of its 5-second diagnostic waiter in95.826 seconds. All13 persisted-data comparisons pass.

Both actual native viewports stay aty148,height300. Settled caret bottoms are410.6667normal and380AX5, above toolbar top496. All four immediate/later keyboard images show the whole final 一層藍。 and caret. Both reopened editor captures were also inspected.

The original native geometry, query timings, failed normal test, passed AX5 test and complete original ZIP are fixed in run-12/FACTS.md and observations.json. This is the completed product correction.

## Run13: target only the observed normal diagnostic query

The normal log spends its 5-second observation bound querying Any and then Other. Source 7abc4c06010a85ba3bcadf8c54f7e1c8448a583f queries the actual Other element directly and applies the existing 15-second exact-value bound. Every485/485 selection, first-responder, caret/toolbar and Save/reopen judgment remains.

Only normal test42 is invoked. The product App file is unchanged from c655691. CI 47530492472 succeeds. Normal test42 passes all assertions in 114.717 seconds; all 13 data comparisons pass. Immediate/later/reopened images were inspected; the final line and later caret remain visible. The original run12 normal failure is preserved.
