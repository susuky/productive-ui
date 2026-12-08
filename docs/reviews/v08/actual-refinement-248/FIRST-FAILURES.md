# Preserved first failures and focused continuations

## Reproduced product defect

Kanso baseline239, exact full Chrome/server cold root reopen:
`evidence/v08/actual-refinement-248/kanso-before-cold2/result.json`.
Stored reading value0 at actualscroll874, then reopen top0. Candidate same case at `kanso-candidate-cold2/result.json` retains874 and the same paragraph y.

## Harness corrections kept visible

- Kanso initial thin-source build missed the existing read-only server type path. Added a symlink in the owned source only; subsequent build (including TypeScript) passed. Durable first process `8a1b6586c3344ab98a9196f45f5817b9`.
- Atlas isolated TypeScript config initially resolved node types relative to the wrapper directory. Explicit candidate typeRoots corrected that scope; subsequent isolated TypeScript checks passed. Durable first process `7ecc8f33dd81434b9e4ab15b40801fae`.
- Kanso original import uses new attachment storage filenames, and materializes default fields omitted from one original note. The first comparison treated those filenames/missing defaults as data changes. `kanso-before-1/comparison-qualified.json` compares original authored fields and attachment identity/name/mime plus direct bytes; all original payloads and captured draft retained.
- The first short cold script clicked the first search result, which was a different short note containing “螺絲起子”. Retained at `kanso-before-cold/`. Corrected selector chooses the River title. Exact failure/fix evidence is `*-cold2/`.
- Atlas initial cold continuation waited for a visible desktop sidebar at phone width; the sidebar was correctly hidden. The app had loaded. First failure PNG/report retained in `atlas-before-1/` and `atlas-candidate-1/`. Corrected attached-shell wait and visible Today navigation.
- Atlas baseline continuation then attempted desktop-only backup navigation at phone width. Retained in `atlas-before-continuation/`. The focused `atlas-before-tail/` reopened the same owned profile offline at desktop width and completed export, originals, reconnect, Finish, native restore and next edit. Final candidate `atlas-candidate-2/` completed the corrected complete flow in one run.
- Kanso active2× toolbar first used a summary selector for the More Formatting button. Retained at `kanso-candidate-text/`. Both text modes and menu operations then passed in `kanso-candidate-text2/`; its final export attempted the desktop Settings entry at phone width. The same profile’s desktop export at `kanso-candidate-text-tail/` proved all native values and bytes unchanged.
- The first derived final Atlas preservation report omitted existing Finish’s `recordedAt` from expected authored fields. Both unchanged saveSession branches explicitly write it. The qualified report retains the complete original diff and includes this existing write.
- The first 1RM trace assertion compared raw6-decimal99.310345 directly with displayed2-decimal99.31. The first trace remains `atlas-1rm-trace-first.json`; the final trace records both exact raw value and display rounding.
- First desktop candidate grid distributed the history height between the plan, table and tools, creating unnecessary gaps. Original PNGs remain in `atlas-candidate-1/`. A wrapper groups existing entry content; the affected full native pass and viewport captures were rerun at `atlas-candidate-2/`.

No first-failure PNG or native report was overwritten. Private runtime profiles were removed after their evidence and export/restore checks completed.
