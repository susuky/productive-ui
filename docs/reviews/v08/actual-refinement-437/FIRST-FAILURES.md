# Preserved first failures — 437

All original failure JSON, paired page captures, states and controller messages remain in `evidence/v08/actual-refinement-437/`. The entries below distinguish the observed problem from the subsequent operation. No failed attempt was replaced by a successful screenshot.

| First evidence | Observed condition | Subsequent result |
| --- | --- | --- |
| `first-failure-1796864562574.json` (03) | The candidate navigation reached the draft before the complete restore finished. | The same pending import completed with 392 records, seven media and twelve drafts before the A/B comparison. |
| `first-failure-1796864570948.json` (04) | The B step depended on a capture helper not initialized by the failed A step. | Both actual compositions were captured after the complete state and helper existed. |
| `first-failure-1796865855972.json` (09) | Add 2 exercises was outside the 390 × 400 picker viewport; normal scroll could not reach it. | The picker now has one scrolling content body and a reachable completion footer. Step 10 clicked the actual action. |
| `first-failure-1796866139328.json` (11) | The harness looked for Use plan; the visible action was Start workout. | The saved plan had already reopened correctly. The next step used the visible action and started its workout. |
| `first-failure-1796866266703.json` (13), `first-failure-1796866874716.json` (17) | A test assumed one Undo would revert an entire decimal replacement. | Steps 14, 15 and 18 retained and inspected the actual native multi-step history; final values were restored and saved. The trial SetLogger behavior change was reverted. |
| `first-failure-1796867110332.json` (19) | An immediate count saw zero Cedar buttons before the workout list finished loading. | Step 21 waited for and opened the existing Cedar session. |
| `first-failure-1796867717657.json` (23) | A temporary note replacement was only partly reverted by one native Undo. | Step 24 continued the same native Undo stack, used Redo/Undo, and compared complete exports. No record payload, draft or media difference remained. |
| `first-failure-1796868407474.json` (25) | The source workout was already saved, so Save changes was absent. | Step 27 made an explicit own-workout rep change, saved, and completed both route-feedback replays. It later restored the original rep value. |
| `first-failure-1796868789194.json` (27) | After the recipient note Save, reload waited for networkidle for 30 seconds. | The continuation remained saved. Step 29 observed the same browser and captured the native desktop. |
| `first-failure-1796869107686.json` (28) | The first Edit click still waited for that pending navigation; this attempt had not executed a Save or export. | Closing the native Chrome translation/password prompts and stopping the pending load made the same page ready. Step 28 then reopened the complete saved note and exported once. |

## Product findings also retained outside thrown failures

- The first Save with unchanged content created an identical plan version. Both historical versions remain in `30-main-complete.atlas` and the final native. `24-unchanged-save-full-comparison.json` records the corrected unchanged and edit/revert flows: 403 record payloads preserved, zero changed/missing/added records, equal drafts and equal original media.
- The first library audit reported search-placeholder contrast 4.48 and two accessible-name mismatches. The Health overview inherited a strong-text override producing contrast around 1.9. Final library and Health region audits report zero findings after those corrections; the earlier results remain.
- The first SetLogger stylesheet adjustment was overridden by TrainingBench specificity. The earlier matched frames and computed 12 px text remain. `checks/30-set-frozen-summary.json` records the final winning rules, actual 14 px paint and the matching source session.
- The first route-toast typecheck failed because an optional object spread widened the toast value type. The assignment was made explicit; `typecheck-frozen.log` exits 0. The original build/type log remains.
- `frames/19-health-final-1440.png` and `frames/19-library-final-390.png` retain temporary cross-page Save feedback. The original expiry was 6,500 ms. `25-routine-save-toast-lifecycle.json` records the final opt-in route dismissal and the actual destination reachability. Error and recovery notifications retain their existing behavior.

The receiver recovery did not repeat note insertion or the restore. It read back the full saved 2,521-character note, compared the original values, and saved the complete native through the application's OS save dialog. The original media was also downloaded and opened through the actual UI.

## Final set accessible-name follow-up

The original serious label-content-name-mismatch results in `checks/30-set-frozen-summary.json` are retained. The authorized correction includes the actual visible text and units in the existing controls' names. `checks/32-set-a11y-final-summary.json` reports zero rendered/axe findings for all four requested states and the operated state. The original implementation report is retained in `a11y-before/RESULT.md`. An initial process-status assertion happened while the existing build and typecheck were finishing; the same processes subsequently exited 0 and were not restarted. The first Node step was sent before its input iterator was ready; a read-only status response confirmed no children/pages before the step was sent to the ready worker.

The first accessible-name attempt is preserved in `checks/31-set-a11y-summary.json` and `first-failure-1796870444585.json`. The three previous-value names passed, while adjacent DOM text without separators kept the completed count and 1RM summary mismatched. The actual apply operation also exposed the existing number-plus-Save pattern. Semantic spaces and the complete visible action text resolved all five final checks in `checks/32-set-a11y-final-summary.json`. No first report or frame was overwritten.
