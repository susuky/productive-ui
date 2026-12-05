# Run 11 fixed facts

Source: 143873362301dfa1107a471d987a1826a7b6536c
CI: https://github.com/susuky/productive-ui/actions/runs/47525316444
Job: 145690499870, 906 seconds, failure, native exit65.
Artifact: 15934489450, 164,321,290 bytes, expiry 2026-12-08T13:44:29Z.

The native probe compiled and wrote both original geometry JSON files. Normal test42 ran105.075 seconds and AX5 ran66.213 seconds. Both stopped at the layout-observation assertion before save.

## Actual native geometry

Both text sizes report firstResponder=true, collapsed selection at UTF16 offset485 and document end485. The owner is TextEditorTextView.

| State | Native editor window frame | Native caret window rect | Form cell height |
| --- | --- | --- | ---: |
| Normal notification | y167, height300.3333 | y433.6667, height24 | 330 |
| Normal after layout | y167, height300 | y433.6667, height24 | 337 |
| AX5 notification | y167, height300 | y938, height64 | 2672 |
| AX5 after layout | y320.3333, height300 | y488.3333, height64 | 2858 |

Normal font size is17 points; AX5 is53. AX5 content offset changes from2799.6667 to3096 while its content height changes3642 to3336. After layout the caret is inside its own moved native viewport, but its bottom552.3333 lies below the keyboard-toolbar top496.

The corresponding active AX tree reports the AX5 note field at y320.3 with only217.7 visible points and the actual hide-keyboard button at y496. The immediate and later native screenshots visibly retain the toolbar obstruction.

The observed oversized Form cell and changed editor origin led to removing that Form row from the writing layout. The same native TextEditor, input controls, system font and content inset remain.

## Observation channel failure

The probe is present in the original accessibility tree as an Other element with its JSON value. TextEditor accessibility modifiers applied after its background overwrite the probe's identifier as note-field and label as 心得. The test queries native-editor-geometry-probe, so its wait times out despite both actual native layout snapshots existing.

The original geometry files, tree, failed wait and original captures remain unchanged. The next source changes the modifier order so the diagnostic background keeps its own identifier.

## Preserved data and next replay

The saved complete485-character note remains. The draft remains because save was not reached. Eight comparisons pass, draft-removal fails, and four later comparisons are not reached.

The next test42 repeats the affected normal/AX5 native replacement and actual keyboard captures, then save/reopen/close with full text equality. It checks actual first-responder/selection/caret geometry against the observed toolbar after these adjacent data operations.
