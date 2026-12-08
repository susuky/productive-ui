# V1 observations — before iteration

First working render and all v1 source are preserved. No product source will be edited in place.

## Observed task results

The original UI run completed all 14 scripted scenarios without page errors. The complete long name and original multiline note (including leading blank lines) survived lending and reload. Reservation order, return/handoff, historical records after tool editing, two concurrent unfinished forms, undo, offline saving, whole-browser/server shutdown and an already-offline restart all completed. Full native JSON exported offline, passed through a visibly empty workspace, restored byte-for-byte, and accepted the next edit while the other drafts remained intact.

Evidence: v1-run1/results.json and actual numbered downloads 01–11.

## Actual problems found by inspection

1. On 390×480 at 200% text, the fixed header and footer consume almost the entire editor. The input is visibly covered in text-2x-root.png. The control meter records name-field reachability of 20% (root mode) and 0% (fixed-root mode), despite zero ordinary audit findings. This is a failed usable-editing result. The harness's “passed” label only means the measurement procedure ran; it is not acceptance.
2. The phone keyboard-close assertion is too loose: it searched outerHTML for a data-select substring, and the captured active element is BODY. It can therefore pass without proving focus recovery. A stricter settled-focus replay is required; the original output is retained.
3. Search placeholder contrast is 4.42:1 against 4.5 required. Both default-size audits report it. The audit also flags the visually hidden skip link as a 1×1 target; inspect its keyboard-visible state rather than shrinking or removing that route.
4. The default desktop leaves the last tools below the frame. The separate “工具台帳 / 8件” row repeats context and a count already present in the header/filter. The phone begins tool data at about 266 px. Moving the existing New Tool action into the header would recover that row.
5. The common lend/return action requires opening the tool's detail before its form, including a nested detail dialog on phone. A small direct action beside each tool can remove that step while preserving full detail entry.
6. Available/reserved tools repeat the same status beneath the location and in the status column. Remove the duplicate; preserve the actual location and next borrower.

## Chosen iteration

Keep the warm paper, green tag/selected state and aligned ledger. Recover the redundant heading row, make a domain action directly reachable on each record, and give the editor a bounded scrollable form body between header and footer. Short action labels will retain their full meaning at 200% text. Repair measured placeholder contrast. Replay adjacent borrow, reserve, history, draft, undo, offline and transfer tasks after the structural changes.

Native text Undo/Redo and settled focus will be checked before declaring the iteration finished.
