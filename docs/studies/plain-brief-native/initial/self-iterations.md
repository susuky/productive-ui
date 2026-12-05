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
