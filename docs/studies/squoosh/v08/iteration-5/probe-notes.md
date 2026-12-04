# Probe notes

The first prototype setup tried a pointer click on the visually covered native checkbox input. Its styled toggle thumb intercepted that synthetic target. The corrected setup focuses the same native input and presses Space, using its ordinary keyboard interaction. No production change was made for this probe correction.

The first CSS draft scoped the smaller preview minimum to an open Edit disclosure. Inspection showed that closing Edit would restore the undersized parent settings viewport and obscure its own reopen control. Before the first verification run, the rule was simplified to all phone windows at most 480 px tall: collapsed settings naturally let the preview expand; open settings retain a useful scrolling region. Normal-height screens use the original rule.

The first complete replay performed both actual short-height downloads and manual-transform preservation. Its final desktop observation incorrectly queried the phone-only multi-panel element. The corrected observer reads the existing desktop settings panel after the responsive transition. The original script and partial results are retained as first-replay.py/json; no product code changed for this correction.
