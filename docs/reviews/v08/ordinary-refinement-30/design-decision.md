# Ordinary refinement 30 — design decision

## Task and preserved strengths

Gear should let a first-time lender record who has an item, then revisit its full return history. Preserve the warm paper, forest ink, recognizable equipment symbols, native loan/return forms, stable IDs, and complete backup format.

Stillwork should make the first conversation easy to enter and a long conversation comfortable to read and answer. Preserve the quiet green and ink palette, serif subject, full messages and replies, document editing, local activity history, and native workspace transfer.

## Matched composition studies

The A/B studies render the same empty account and native input roles at 1440 × 900 and 390 × 844. Both Gear studies show borrower, equipment, and Continue; both Stillwork studies show name, email, subject, message, and Save conversation. They use the supplied product shell, fonts, colors, and field content. The files are `evidence/v08/ordinary-refinement-30/{gear,stillwork}-composition-{A,B}-{1440,390}.png`.

Gear A keeps the split heading and colored intake panel. Gear B places the heading and the two essential inputs on one bounded ledger sheet. Choose B: the form becomes the first object of attention, and equipment can be entered with the borrower before the existing date/note confirmation. A still separates the action from its title and spreads the small task across a wide canvas.

Stillwork A puts the first conversation form in the reader pane while keeping an empty list. Stillwork B gives the native form the whole working surface. Choose B, with the final form centered at a readable measure: an empty list has no selection or context to preserve. Four labeled inputs communicate the task without a second empty message or an explanatory hero. Once a conversation is saved, the existing list/detail model returns.

For an active conversation, continue the same reading principle: keep the original message, saved replies, and reply form in one scrollable sequence. The existing contact header holds Reply and the occasional-action menu. On a phone, Back provides the route to the main navigation, as it already does in Documents. No auxiliary toolbar is added.

## Correctness changes

History counts unique `gearId` values separately from loan records. Stillwork derives visible activity dates from the existing `activity.at` timestamps; it leaves stored IDs, input, and backup fields intact. Relative labels update on the open page and provide an absolute date through a native `time` element and its title.

## Acceptance evidence

Compare the original and candidate with the same native backup, viewport, text scale, scroll, pointer, and focus. Preserve the original review failures. Verify all native exported fields after saving, closing, reopening, importing into an empty profile, and closing/reopening again. Measure every HTML element under the shared true text-only enlargement helper, including the HTML root and preserved native appearance. Inspect reading start, message end, reply/save, long document title/editor, keyboard navigation, actual touch, and existing filters/history/archive/analytics journeys.

## Final adjacent-state adjustments

The phone contact email is available through the existing conversation action menu. History gives its header to the record list and search; the Loans view owns New loan. The first conversation retains in-page input when moving to Documents and back. Archive returns keyboard focus to the visible filter. These changes follow the observed narrow header, duplicate action and actual keyboard/navigation behavior.
