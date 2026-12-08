# First execution and the next preserved candidate

## Raw first execution

- baseline-run1: exit 0, five passed scenarios and one observed correction-availability result, no page errors.
- candidate-v1-run1: exit 1, four passed scenarios and a fifth-scenario geometry assertion failure, no page errors.
- Source and runner are frozen in evidence/source/candidate-v1 and evidence/runners/compare-v1.mjs. All original screenshots and results remain in place.

Both versions retained the full original eight tools, the two full neighboring drafts, and native continuous-typing Undo/Redo. The phone comparison directly observed two open dialogs and return focus on 登記歸還 in baseline, versus one open dialog and return focus on 續填預約 in candidate V1. Back, Escape and reload retained the full reservation draft.

## Geometry failure diagnosis

The V1 comparison used the ledger's viewport coordinate without normalizing desktop scroll. Its first desktop value was 176 px and after-save value 154 px. The after-save native screenshot also shows the entire masthead shifted upward by 22 px, while toolbar height remained exactly 45 px. Phone screenshots and measurements used scroll position zero and reported an unchanged ledger position of 209.1875 px.

compare-v2.mjs records viewport position, document position and scrollY, preserves the actual after-save reading position, then captures the matched comparison at scrollY zero. This corrects the measurement target. It does not relax the unchanged-ledger assertion.

## Candidate V2 visual change

The actual after-save desktop screenshot displayed the same success text and Undo twice: in the search row and in the selected tool's green heading. Candidate V2 retains that local feedback/Undo inside phone detail dialogs and uses the search-row version on desktop. The desktop detail heading again shows the tool's current status.

The candidate V1 application source and its first render remain frozen. Candidate V2 changes only this duplicate desktop feedback and its service-worker cache name. Its remaining workflows will be checked by the continued ordinary-operation runner.
