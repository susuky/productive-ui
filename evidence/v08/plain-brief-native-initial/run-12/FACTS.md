# Run 12 fixed result

Source: c655691e7c93825db2e4c522d21146b5393e3cbf
CI: https://github.com/susuky/productive-ui/actions/runs/47528458923
Job: 2026-12-05T14:04:39Z → 2026-12-05T14:18:35Z, 836 seconds
Original CI conclusion: failure. Native build succeeded; normal test42 failed; AX5 test42 passed.

## Actual product result

The same native TextEditor is now hosted by ScrollView/VStack. Both normal and AX5 viewport origins stay at y148 with height300. The former Form ListCollectionViewCell is absent from the recorded ancestor chain.

| State | Native font | Immediate caret bottom | Settled caret bottom | Toolbar top | Selection |
| --- | ---: | ---: | ---: | ---: | --- |
| Normal | 17 pt | 424 pt | 410.6667 pt | 496 pt | 485/485 |
| AX5 | 53 pt | 388.3333 pt | 380 pt | 496 pt | 485/485 |

Both native images show the final 一層藍。 and the entire insertion caret above the toolbar. The app itself performs the native text layout and scrolling; the test never scrolls the editor to its end. First responder remains TextEditorTextView.

Both tests perform native Select All, replace the complete 485-character note, save, reopen, verify the full value, close and verify the complete reading text. All 13 actual persisted-data comparisons pass.

## Exact test result boundary

Normal test42 failed after 95.826 seconds at the final assertion of its 5-second diagnostic waiter. The wait executes before Save; its assertion executes after Save/reopen/close. With continueAfterFailure=false, the subsequent normal caret assertions were not reached.

The retained normal probe attachment already contains text-change/layout-settled, firstResponder=true, selection485/485 and caretWithinClippedViewport=true. Its native geometry file and actual images are retained separately. The original failed result is not relabeled.

The normal XCTest log records the probe query at t56.71s, a second Other-element query at t60.46s, and the timeout diagnostic at t61.00s. The later actual JSON attachment is read at t74.53s; Save starts at t76.45s. These are observed query timings.

AX5 test42 passed after 66.627 seconds, including the waiter and actual caret/toolbar assertions. No accessibility audit was invoked by this focused replay.

## Original evidence

observations.json maps the six inspected immediate/later/reopened PNGs, action attachments and native JSON. Complete original xcresults and recordings remain in native-first-20-47528458923/.

Original Actions artifact 15936268251 is 158,707,960 bytes. Its original outer ZIP was saved before extraction and uploaded unchanged to:

https://github.com/susuky/productive-ui/releases/download/native-first-20-evidence/run-12-artifact-15936268251.zip

The exact local original ZIP path and successful release-upload receipt are in artifact-record.json.
