# Original fixture controls

first-controls.json is the original compact observation from the task designer, made before any submission was inspected. The designer removed its disposable full reports and screenshots. original-control-script.mjs preserves the operation. The separately retained replay repeats the unchanged fixture and evaluator with a new observation identifier; it does not replace the first record. These fixtures received no model implementation and stay outside the 18 first-submission denominator. Winter Supper begins with data only.

Run from the repository root with Playwright and Chrome available:

    node evidence/third-fixture-controls/replay.mjs

New output goes to .artifacts/third-fixture-controls/. The copied replay reports resolve their relative capture files under replay/starter-checks/.
