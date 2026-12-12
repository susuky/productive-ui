# Fourth bakery adapter v5

The first `bakery-pickup-candidate-3` observation remains 2 passed, 3 failed and 7 unassessed. It was published in `f528568d2` before this repair. Its action record fills the two-bun field and then downloads without activating the adjacent pickup submit. Independent operation in `evidence/fourth-repro-review` reproduced the unchanged draft and the correct two-bun result after submission.

The adapter now submits the identified quantity field's own visible native form when it has one submit action. Existing dialog confirmation remains available for the other layouts. All twelve outcome definitions and complete-order comparisons are unchanged. No submission source was edited.

Independent review also demonstrated an empty Collected filter with CR-103 present only in the Undo action. Result IDs now come from the original `#orders` list retained by all six submissions. Empty-result wording is still read from the visible page because one output places that message beside the list.

Finally, a 3,100 ms pickup toast covered an order in the matched desktop and phone captures. Every bakery active capture now dismisses available notices and uses the same 4,000 ms settling interval before positioning the active order. The original captures remain available. All six frozen submissions are rerun under `bakery-pickup-v5` before anonymous judging.

The full cumulative adapter changes since the frozen fixture commit are in [fourth-common-adapters.patch](fourth-common-adapters.patch). Original attempts, later reports and configured inputs are listed in the [fourth study](../../docs/arena/fourth-study.json). Independent observations are retained in [the reproduction review](../fourth-repro-review/).
