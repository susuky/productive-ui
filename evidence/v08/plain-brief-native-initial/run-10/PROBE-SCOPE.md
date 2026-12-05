# Existing editor geometry diagnostic

Source: 698b70c6a5210180a7d994d87a530ee83871d964
CI: https://github.com/susuky/productive-ui/actions/runs/47523339530

This run keeps the existing native TextEditor behavior and repeats test42 at normal and AX5 system text sizes. It restores the actual run06 journal and replaces its existing 485-character note through native Select All and typeText.

## Native measurement

A DEBUG-only UIViewRepresentable is instantiated by the test's --native-editor-probe launch argument. It observes the UITextView supplied by UIKit's text editing notifications when its UTF16 text count matches this fixture's expected length.

The notification snapshot records the actual first-responder state, selection offsets and document end, caret in text-view and window coordinates, bounds, internal content offset/size/insets, system text category and clipping ancestor frames.

The second snapshot follows one main-queue turn, window.layoutIfNeeded(), and another main-queue turn. The probe exposes that actual snapshot as its accessibility value and writes all snapshots to native-editor-geometry.json in the app's Documents directory. The CI script copies the normal and AX5 records from the actual current app data containers.

The probe reads the current text, selection, content offset and insets. It performs no assignment to those editor properties.

## Captures in the same operation

The original final-editor-keyboard capture follows typeText and the exact native-value expectation. The added final-editor-after-native-layout capture follows an expectation for the new text-change event's layout-settled value. That expectation has a five-second bound; it observes an actual event rather than sleeping for an arbitrary duration.

The native editor value is compared before and after save, and the existing 13 final-data comparisons remain. Screenshot inspection and the actual caret geometry determine the visibility result.

Run09's fixed facts and original screenshots remain unchanged.
