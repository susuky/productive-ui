# Atlas225 qualified normal replay

Use `native-replay-qualified.py` for the next normal run. It loads
`replay_ui-qualified.py` directly and keeps all three original normal-1 files
unchanged. Both use the same built before/candidate source snapshots and full
native fixture documented in EXECUTION.md.

```bash
/home/nvidia/ping/markword/.venv/bin/python /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225/native-replay-qualified.py before --attempt normal-2 --port 24586
```

```bash
/home/nvidia/ping/markword/.venv/bin/python /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225/native-replay-qualified.py candidate --attempt normal-2 --port 24587
```

## Why the helper changed

The first before run observed the completion message and left through the
normal Training link. The measured first-message-to-navigation interval was
439.699951171875 milliseconds. Reading the first restored exercise then hit
a Playwright locator timeout on the exact Technique notes label. The full
normal-1 log/report remains under `evidence/v08/atlas-draft-225/before-normal-1`.
That run did not complete the product baseline.

Both frozen AdvancedSetFields source files are identical. The10 input/select
controls in ADVANCED_LABELS have matching explicit aria-labels. Technique notes
is the single textarea within each `.advanced-set-fields` and has a wrapping
label, without an explicit aria-label. The qualified helper reads that exact
textarea with `input_value()`; no application code, fixture values or expected
draft fields are changed. The complete mapping is recorded in
`evidence/v08/atlas-draft-225/qualified-selector-review.json`.

The qualified entry also distinguishes an incomplete harness execution from a
genuine observed baseline defect. `baselineFailureObserved` requires a completed
normal workflow and a failed actual original-draft or original-media value check.
It captures the live page on a future fatal failure so a locator error can be
diagnosed from the recorded DOM values. Candidate qualification still requires
all complete stages and all value/byte checks to pass.

## Current execution boundaries

The application candidate remains the three BackupBundles state-publication
changes. The full native replay still performs immediate normal navigation,
whole-browser/server cold restart, offline continuation of the existing draft,
Undo/Redo, first save, next version, and complete pending/committed empty-account
restores. The before source can finish local hydration before an automated
navigation; record the actual result of each normal run.

No timing probe is currently scheduled. If root later needs the separately
labelled causal probe, its current entry is `timing-probe-isolated.py` and
its defaults are24610/24611, as recorded in EXECUTION-PORTS.md.
