# Home 22 — visible recovery actions

Home 21’s floating storage-failure notice covered the Inbox Send action at 320×568. Home 22 places the notice above the actual action only when their vertical regions overlap. Editor Save retains its existing position. The implementation adds no permanent feedback row.

At 390×420 with all text doubled, the secondary sender email made the Send control extend below the viewport. The short-viewport layout now keeps the sender name and collapses that secondary line. The complete action is visible.

Eight actual UI cases cover Editor and Inbox at 320×568 / 390×420, normal and exactly doubled text. Each enters a draft, receives a real storage-denial response, retries by clicking the action, and verifies the complete draft remains. All eight actions are fully within the viewport and hit-test correctly; the notice overlaps none of them. The four enlarged cases retain 756 raw HTMLElement samples, including HTML root and numeric line-height.

The first verification attempt compared five native SELECT/OPTION line-heights reported as normal with a numeric assertion. Their font sizes were all exactly doubled. The original output and script are retained in attempt-1; the corrected measurement represents nonnumeric line-height as null and retains every numeric comparison. This measurement correction changed no product code.

[Final results](../../../../../evidence/v08/home-repairs-22/final/results.json) · [Runnable UI check](../../../../../evidence/v08/home-repairs-22/verify-feedback.py) · [Before/after source](source.patch) · [Freeze](freeze.json)

The original H21 independent verdict is retained. This repair has no self-assigned score.
