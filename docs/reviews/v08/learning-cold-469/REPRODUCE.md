# Reproduce learning 469

The complete reproduction runs against the existing final Atlas 463 B source/build and original private native files retained in this project. Keep those applications and historical steps unchanged. Obtain an explicit free runtime slot before execution.

## Files and inputs

- Controller before: `controller-before.mjs`; improved controller: `controller.mjs`.
- Original failed code is imported directly by steps02 and05 from Atlas463 steps30 and21.
- Mobile input: `.artifacts/atlas-design-463/natives/recipient-main-after-continuation.atlas` (410 records).
- Layout input: `.artifacts/atlas-design-463/natives/b-custom-complete-custom-layout-before.atlas` (409 records).
- Owned runtime: port30469 and display :469. Read/write runtime state stays under `.artifacts/learning-cold-469/<mode>`; all detailed execution output stays under `evidence/v08/learning-cold-469/private/<mode>`.

The retained original modes already contain their evidence. A new reproduction should use new owned mode names and corresponding report inputs so it does not overwrite these records.

## Before sequence

Start the scoped baseline with `LEARNING469_MODE=before`. Send one JSON command at a time and wait for its actual outcome:

~~~json
{"action":"step","file":"01-bootstrap.mjs"}
{"action":"step","file":"02-original-navigation.mjs"}
{"action":"step","file":"03-observe-navigation.mjs"}
{"action":"step","file":"04-resume-navigation.mjs","moreName":"More features"}
{"action":"step","file":"05-original-layout.mjs"}
{"action":"step","file":"06-observe-layout.mjs"}
{"action":"step","file":"07-resume-layout.mjs","adjustName":"Adjust Today’s log"}
{"action":"step","file":"08-valid-neighbor.mjs"}
{"action":"step","file":"09-prepare-close.mjs"}
{"action":"close"}
~~~

The two original failed modules intentionally reach their original 30000 ms timeout. Read the separate observations before choosing the continuation. After the closed receipt, send EOF and drain the managed process to completed/exit0/has_more=false.

## After sequence

Start the improved controller with `LEARNING469_MODE=after` after the before process and its resources are closed. Use the same sequence, omitting steps03 and06. Read the actual failure response: the mobile response must contain More features, and the layout response must contain Adjust Today’s log with open=false. Continue in the same contexts.

Run step10-final-checks before step09-prepare-close. The closing wrapper writes resource receipts, generates the public replay summary and then returns the ordinary controller-closed event. Send EOF and drain it.

## Counting

Run `node docs/reviews/v08/learning-cold-469/count-records.mjs` against the two retained complete historical streams to regenerate the execution ledger. The summarizer counts only paired task modules02–08 for the measured comparison. Setup, checking and closing commands remain in the event record and are excluded from that metric.

The existing checks passed: `python3 scripts/check.py` before/after, syntax checks of all15 JavaScript files, both original recoveries and both useful neighboring actions.
