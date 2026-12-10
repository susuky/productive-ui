# Learning 469 result

The controller now returns the current URL, actual interactive role/name data and native disclosure state in its existing failure response. In two original Atlas cases, this removed both separately authored observation commands: recovery fell from **4 commands to 2**, while the same useful results and neighboring actions still passed.

## Measured replay

| Measure | Original capture/catch | Improved capture/catch |
|---|---:|---:|
| Original reproduced failures | 2 | 2 |
| Separate post-failure observation commands | 2 | 0 |
| All post-failure recovery commands | 4 | 2 |
| Commands including the original failures and valid neighbor | 7 | 5 |
| Useful continuation and neighboring operation | Passed | Passed |

The measured segment excludes setup, repository/syntax checks and closure. Both original 30000 ms failing instructions remain. Each mode uses the unchanged final Atlas 463 B source/build and the same full original native files: 410 records for mobile navigation, 409 for layout adjustment.

### Mobile navigation

The original step30 performs six desktop route clicks, then requests button “More” at 320 × 568. Both modes reproduce the timeout. The original controller requires another observation command to expose “More features.” The improved response already contains `button "More features": More` and the current overview URL. The existing context then opens Plans successfully.

### Native disclosure

The original step21 enters overview layout editing and requests “Move later” while its native details are closed. Both modes reproduce the timeout. The original mode runs an observation module; the improved response already includes `Adjust Today’s log` with `open: false`. Both continue through the original disclosure, move the Timeline later, finish and reload into the same saved custom order.

### Valid neighbor

Both modes also complete desktop Plans → Today, then move the Timeline earlier, finish and reload. The final order returns to workout, timeline, strength, training-trend. The failure observer performs read-only inspection; application source and ordinary controls remain the existing owners.

## Why this change was selected

The complete supplied execution records contained 89 step invocations across 74 authored modules and 11 controller-caught failures. Seven were harness failures. Five of those assumed a wrong role, name, route or menu state across both tasks. Five later modules carried the corresponding diagnostic work.

The largest historical product repair chain was Kanso native Undo/Redo caret restoration. Its final metadata correction is already working and remains intact. The chosen change addresses a repeated recovery cost in the controller that will still be used when another unfamiliar control fails. It adds no new audit, retry loop, timeout policy or dependency.

## Delivered scope

Original 461/463 controllers, steps, first failures, applications and fixed candidates remain unchanged. The 469 continuation preserves an exact original controller preimage privately and uses the existing capture/catch structure. Public source includes the scoped baseline, improved controller, original-module adapters, continuation modules, count script and replay summarizer.

The original records are two complete controller executions dated 2026-12-10. Counts describe that execution coverage. Frequencies of user prompts and Skill invocations are outside that stream's schema and are not inferred.

## Validation and closure

Fifteen changed/new JavaScript files passed syntax checks. `python3 scripts/check.py` passed before and after execution. Both managed controllers completed with exit code 0 and drained output. Port 30469 is closed, X469 is absent, the browser is disconnected, and no observed owned descendant remains. Recorded disk use stayed at 77%.

See [FINDINGS.md](FINDINGS.md), [FIRST-FAILURES.md](FIRST-FAILURES.md), [REPRODUCE.md](REPRODUCE.md), [SKILL-EVALUATION.md](SKILL-EVALUATION.md), [execution-counts.json](../../../../evidence/v08/learning-cold-469/execution-counts.json), [replay-results.json](../../../../evidence/v08/learning-cold-469/replay-results.json) and [validation.json](../../../../evidence/v08/learning-cold-469/validation.json).
