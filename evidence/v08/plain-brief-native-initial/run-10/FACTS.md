# Run 10 fixed facts

Source: 698b70c6a5210180a7d994d87a530ee83871d964
CI: https://github.com/susuky/productive-ui/actions/runs/47523339530
Job: 145684285898, 918 seconds, failure, native exit65.
Artifact: 15934337863, 196,989,554 bytes, expiry 2026-12-08T13:22:40Z.

The native build succeeded. Normal test42 ran 93.635 seconds; AX5 ran70.555 seconds. Both stopped before save while reading a missing probe element.

## Actual cause

The custom project Debug configuration did not define SWIFT_ACTIVE_COMPILATION_CONDITIONS=DEBUG. The planned #if DEBUG native probe was excluded from the binary. Neither normal-editor-geometry.json nor large-editor-geometry.json was produced.

The original capture named final-editor-after-native-layout follows a failed five-second observation wait. No actual layout-settled signal was obtained in this run. Its original name is preserved.

Normal immediate and later images show the complete final line/caret above the toolbar. AX5 immediate and later images show the final 一層藍。 and caret entering the keyboard-toolbar height. Their exact paths are in observations.json.

The first eight persisted-data comparisons pass; the ninth, completed-draft removal, fails because the test stopped before save. The remaining four comparisons were not reached. The complete saved note remains and the edit draft remains.

## Next change

Define the standard Swift DEBUG condition in the project Debug configuration and repeat the same diagnostic test42. Editor height, insets, focus and scroll behavior remain the same.
