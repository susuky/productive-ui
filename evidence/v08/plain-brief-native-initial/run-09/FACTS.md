# Run 09 fixed facts

Facts fixed UTC: 2026-12-05T13:04:10.792477+00:00
Tested source: c587b9745f9f004b3834fd29ec28bab86d53cda5
CI: https://github.com/susuky/productive-ui/actions/runs/47520709455
Job: 145676218465. Duration: 827 seconds. Exit: 0.
Artifact: 15933926296; original archive size 108,522,477 bytes; expiry 2026-12-08T12:51:17Z.

This fixes the original run 09 evidence. First delivery remains in progress.

## Result

Normal test42 passed in 69.659 seconds; AX5 test42 passed in 49.283 seconds. All 13 direct comparisons against the persisted native journal passed. No new accessibility audit ran.

The normal keyboard screenshot shows the complete final sentence and insertion caret. AX5 still shows only the beginning of the final paragraph; its final line and caret are outside the visible editor area. The outer frames end at y467.3333 and y467, above toolbar y496. Internal caret geometry was not collected by this source.

## Exact owner and operation

The app owner is WritingSheet in docs/studies/plain-brief-native/initial/source/AfterlightApp.swift (struct at line 481, native TextEditor at line 527 in this source). The fixed excerpt is source-owner-at-run09.swift.txt.

The complete test42, native-selection helper and exact-value helper are fixed in test42-at-run09.swift.txt. The test uses native Select All and typeText for the same 485-character note, captures the keyboard after its exact-value wait, measures the outer field frame, saves and compares the full result.

## Original screenshots

- normal-attachments/1E8D6ECF-C8FA-4466-8269-6D2967410711.png — keyboard; complete final line and caret visible.
- large-attachments/A04B419B-B9AA-4122-BE6B-DEE8EB204044.png — AX5 keyboard; final line and caret outside the viewport.
- normal-attachments/13F7CA89-5788-412B-8263-4B3FDB4B21D4.png — test end after save.
- large-attachments/8EDAC81A-BCD0-4C4F-AE22-B53C6FABF0D9.png — AX5 test end after save.

These paths are beneath native-first-20-47520709455/. The original screenshots, result summaries, logs, action text and xcresult are unchanged.

## Next diagnostic scope

Observe the existing native UITextView without changing its text, selection or content offset. Record firstResponder, UTF16 selection/end offsets, caret rect converted to the window, bounds, content offset and insets. Capture immediate and actual-layout-settled views within the same test42 operation. No forced end scroll or additional product journey is part of that measurement.
