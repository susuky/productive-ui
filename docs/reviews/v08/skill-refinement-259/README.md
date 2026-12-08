# Skill refinement259

The complete candidate combines a reusable working-record recipe with a finished registration-desk example. Start with [HANDOFF](HANDOFF.md), [installed Skill](installed-skill/productive-ui/SKILL.md), or the [running example source](final-source/index.html).

## Same original records, before and after

These are untouched native captures. Both sides use the original two-course, two-person state, including the complete note, cancellation reason and original timestamps.

| View | Before | Selected direction |
|---|---|---|
| 1440px roster | ![Original 1440 roster](images/before-1440-roster.jpg) | ![Selected 1440 roster](images/after-1440-roster.jpg) |
| 1440px editor | ![Original 1440 editor](images/before-1440-editor.jpg) | ![Selected 1440 editor](images/after-1440-editor.jpg) |
| 390px roster | ![Original 390 roster](images/before-390-roster.jpg) | ![Selected 390 roster](images/after-390-roster.jpg) |
| 390px editor | ![Original 390 editor](images/before-390-editor.jpg) | ![Selected 390 editor](images/after-390-editor.jpg) |
| 320px roster | ![Original 320 roster](images/before-320-roster.jpg) | ![Selected 320 roster](images/after-320-roster.jpg) |
| 320px editor | ![Original 320 editor](images/before-320-editor.jpg) | ![Selected 320 editor](images/after-320-editor.jpg) |

## Two initial working grammars

| Direction | Populated roster | Open editor |
|---|---|---|
| Registration ledger | ![Ledger roster](images/ledger-1440-roster.jpg) | ![Ledger editor](images/ledger-1440-editor.jpg) |
| Attendance ticket | ![Initial ticket roster](images/ticket-first-1440-roster.jpg) | ![Initial ticket editor](images/ticket-first-1440-editor.jpg) |

The selected direction carries the date/count relationship into real records and editable fields. Compact desktop course navigation brings the roster forward. All original information and native controls remain in the working flow.

## Reuse

Serve the final-source directory through a static HTTP server. The app opens empty on a new origin and uses local browser storage. Enter the two complete records from [ordinary inputs](ordinary-inputs.json) through its normal controls. The [original completed native state](original-native-state.json) supports matched review captures; it is separate from the delivered app.

The [package patch](package.patch) applies the three Skill changes to the frozen249 source. The [example patch](example.patch) describes the three changed example files against the preserved original app. [Source map](source-map.json) identifies every overlay, preimage and complete delivered source.
