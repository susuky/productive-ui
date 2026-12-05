# Run 13 fixed result

Source: 7abc4c06010a85ba3bcadf8c54f7e1c8448a583f

CI: https://github.com/susuky/productive-ui/actions/runs/47530492472

Job: 2026-12-05T14:25:59Z → 2026-12-05T14:38:21Z, 742 seconds.

Build and normal test42 passed. XCTest reports one passed test, no failures, no skipped or expected-failure tests. Test duration is 114.717 seconds. All 13 actual persisted-data comparisons pass.

## Exact change and scope

The app source is unchanged from c655691e7c93825db2e4c522d21146b5393e3cbf. The test targets the diagnostic's actual Other element and uses the existing 15-second exact-value waiting bound. The workflow invokes only normal test42 with --normal-only. Run12's AX5 result remains the enlarged evidence; its original failed normal waiter result stays unchanged.

The same native Select All and 485-character replacement, Save/reopen/close, full-value comparisons, first-responder check, selection485/485 and caret/toolbar assertions all execute and pass. The test never scrolls to the note's end.

## Actual geometry and inspected images

The native TextEditorTextView remains first responder at the collapsed document-end selection485/485. Its viewport is y148, height300. The settled caret is y386.6667, height24, bottom410.6667, inside that viewport and above the hide-keyboard button reference top496.

The immediate and later native PNGs show the complete final sentence. The later capture shows the insertion caret at the end. The reopened capture shows the retained note beginning with the keyboard dismissed. observations.json records all three exact original PNG paths and native text-change records.

## Original downloads

Artifact 15937775754 is 58,846,480 bytes. The complete original ZIP was saved before extraction, then uploaded unchanged:

https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-13-artifact-15937775754.zip

artifact-record.json contains its exact original local ZIP path and successful release-upload receipt. The actual Simulator app ZIP is 752,153 bytes.

No new accessibility audit or VoiceOver operation was performed by this focused replay.
