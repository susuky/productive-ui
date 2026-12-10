# Recovery findings from executions 461 and 463

## Counted scope and decision

Two complete closed controller executions contain 89 numbered-step invocations across 74 different authored modules. Eleven invocations reached the controller's failure handler: four product failures and seven harness failures. Forty-two explicitly logged child completions all returned exit code 0. Several semantic product checks failed inside otherwise completed steps, so child exit codes are a separate count.

No exact identical controller step request was repeated. Atlas invoked six module names multiple times with different version/input arguments, yielding 15 calls beyond its 33 unique modules. Those repeated names include normal builds, imports and matched frames; they are not automatically recovery waste.

The largest historical product repair chain was Kanso insertion Undo/Redo caret restoration. The repeated workflow cost selected here is a different, still applicable boundary: the agent assumes a control role/name or current UI state, gets a timeout, and issues another command to discover the state the browser already had.

## Enumerated role/name/state failures

Line numbers below address the complete retained controller stream; the sanitized execution ledger retains each corresponding event.

| Case | Failure event | Wrong assumption | Subsequent observation | Corrective continuation |
|---|---|---|---|---|
| Kanso 22 | 2026-12-10, line 88 | Move was named “移動筆記” | Step23 combined correction and observation | Step23 used the visible “移至…” action |
| Kanso 24 | 2026-12-10, line 94 | Destination “閱讀與方法” had button role | Step25, line 97, exposed the dialog's actual role | Step26 used option and completed native Move before a separate import-path error |
| Atlas 12 | 2026-12-10 08:08:08.922 UTC, line 88 | Clicking Back had already committed the Today route before reload | Step15 line 97 read the live page; step16 line 100 read the first failure | Step17 awaited the actual route in the same context; it did not log the set again |
| Atlas 21 | 2026-12-10 08:16:36.194 UTC, line 147 | Move later was exposed before opening its native details | Step24 line 152 read closed details and summaries | Step25 opened the existing Timeline adjustment details and completed the move |
| Atlas 30 | 2026-12-10 08:27:18.528 UTC, line 184 | The button's accessible name matched painted “More” | Step31 line 187 read the actual “More features” name | Step32 continued to Plans in the same account |

These are five caught failures across both executions. Five additional invoked modules carried the relevant post-failure diagnosis: Kanso25 and Atlas15/16/24/31. Atlas31 also centered an already correct numeric screenshot and wrote the first-failure index, so it is not counted as pure diagnostic time. There are five corrective continuation invocations: Kanso23/26 and Atlas17/25/32. These categories describe duties within invocations and are not added to the 89-command total.

## Other observed costs

- Kanso26 imported a non-existent root audit module after the successful Move. Step28 used the existing frozen audit owner. A new audit or generalized dependency preflight would duplicate existing capabilities.
- Kanso27 searched the native window before its title settled. Step34 observed the same window and step35 retried after the retained title-settle step. This one-off environment timing case stays separate from accessible-role diagnosis.
- Kanso04/13/18 caught the same native insertion/caret family. Step11 returned a failed caret probe without throwing, and step17 repeated the failing keyboard behavior. The record from step05 through step21 comprises 17 follow-up invocations, including mixed toolbar/source work; four attempted corrections rebuilt in steps11/13/18/20. Final step20 restores the stable native block cursor, and step21 verifies continuation after reload. That existing app repair is retained.
- Kanso28 caught the hidden Insert trigger after Escape; step30 observed the owner and step32 repaired the existing toolbar's focus selector. Its successful checkbox work remains a neighboring validation task.
- Atlas10's first completed command reported wrong 40/8/8 after entering 40/7/8. Atlas17 returned a pending row below the visible area. Atlas13 reported contrast findings. Their v3/v5/v4 product repairs are already present in the fixed application. This report does not recategorize them as controller exceptions.

## Improvement and maintenance cost

The existing Atlas capture already records screenshots, URL, body text and input fields. Its failure response omits that state and does not expose the computed accessible names of buttons, links or summaries. The selected 469 continuation adds URL and the browser's interactive role/name snapshot to that same catch. Full snapshots and the existing detailed captures stay private. Original 463 source and historical outputs remain unchanged.

The controlled replay uses the original complete native inputs for Atlas21 and Atlas30, the unchanged final 463 app, and the original failed modules. It measures whether the diagnostic command can be omitted while the same useful continuation and valid neighbor still succeed. It measures commands, not human minutes or a general reduction in all project failures.

Sources: [Kanso first failures](../kanso-refinement-461/FIRST-FAILURES.md), [Atlas first failures](../atlas-design-463/FIRST-FAILURES-V5.md), the numbered modules in both directories, and the generated [execution ledger](../../../../evidence/v08/learning-cold-469/execution-counts.json).
