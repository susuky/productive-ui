# Adjacent ordinary operations — candidate V2

Both runs started from the same original eight-tool fixture in fresh profiles. Full original results are under baseline-operations-run1/ and candidate-v2-operations-run1/. The actual runner is operations-v1.mjs.

| Ordinary phone task | V4 | Candidate V2 |
|---|---|---|
| Direct reserved-tool handoff | Passed; Q04 borrowed, Q05 retained; focus returned to T04 row | Passed with the same full native record result and row focus |
| Direct return | Passed; real return history added, Q05 retained | Passed with the same full native record result and row focus |
| Add next reservation | Passed; appended after Q05; two open dialogs; focus returned to lend | Passed; appended after Q05; one open dialog; focus returned to reserve |
| Cancel and Undo | Full tools/drafts restored; close detail once before reaching Undo | Full tools/drafts restored; Undo available in the active detail; zero extra close actions |
| Existing-loan field middle insertion | Not available as a direct correction | Original B棟 5樓 → B棟 updated 5樓 → one Undo to original → Redo to full insertion → Save/Reload retained exact text |

Baseline: four passing scenarios, no page errors. Candidate: five passing scenarios, no page errors. The complete downloaded records were compared; no localStorage state was injected.

Native phone images inspected: ordinary handoff form, cancellation/recovery in both versions, and candidate's active detail with Undo. The long field input remains in the native editor and exports.

## Input pairing observation

I reused the original pressure-washer long note in the ladder correction and cart-handoff test. Its equipment references do not match those two tools. The original input and those outputs are retained verbatim. The public demo starts from source/fixture.json, whose notes remain paired with the original eight tools; it does not load the task-run exports. The recorded input-preservation checks compare exactly what was entered.
