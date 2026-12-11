# Reproduce Atlas 520

## Complete source

Use the complete frozen Atlas 518 source as the baseline. The public overlay contains exactly the three files listed in [SOURCE-MAP.json](SOURCE-MAP.json). From the project root, run the existing reconstruction helper:

~~~sh
node docs/reviews/v08/atlas-summary-520/prepare-atlas520.mjs atlas /home/nvidia/ping/productive-ui/.artifacts/atlas-meaning-518/source /absolute/new-destination
~~~

The destination must be new. Supply the existing read-only project dependencies through `node_modules`, and keep the original exercise-media symlink target. Normal validation was `tsc --noEmit` from the complete candidate root followed by the existing Vite configuration from `apps/web`, with the cache and dist directed to this candidate's own artifact directory. The actual commands use `/home/nvidia/.nvm/versions/node/v24.22.1/bin/node`; the normal Vite invocation is recorded in `.artifacts/atlas-summary-520/build.mjs`. [Actual build](../../../../evidence/v08/atlas-summary-520/03-BUILD.json) and [complete replay](../../../../evidence/v08/atlas-summary-520/SOURCE-REPLAY.json) retain the observed results.

Frozen source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-summary-520/source`.

Frozen dist: `/home/nvidia/ping/productive-ui/.artifacts/atlas-summary-520/dist`.

## Native matched conditions

Follow [Neutral launch mechanics](NEUTRAL-LAUNCH.md) with isolated empty recipients and owned runtime/profile/state paths. For this exact matched study, use the completed native archive `/home/nvidia/ping/productive-ui/.artifacts/atlas-meaning-518/private/after-after.atlas`. Both recipients restore 409 records, seven media items and 11 drafts.

Open **Workouts**, then the completed Friday session. Capture the existing Bench and Row summaries at 1440×900, 1024×900, 390×844 and 320×844. Use the same native scroll target in both versions. Expand/read/collapse the existing summary using the keyboard, perform a normal reload, return through Back to list and Today, then inspect 320 px history and switch Exercises↔Workouts.

The restored Today page can retain its Recent selection; Workouts is the observed entry used to open Friday. Native comparison uses complete saved values with only the documented owner mapping. No new Log or Finish belongs to this label/layout study.

Open Data and settings → Download current backup. Inspect the actual operating-system Save dialog, enter an owned absolute path, click Save once, and wait for Complete backup saved. Compare the full native record/header/control values and raw media bytes. Existing native chunk IDs are used only for container lookup.

The exact matching frames and dimensions are in [MATCHED-PAIRS.json](MATCHED-PAIRS.json). All original attempts remain recorded in [FIRST-FAILURES.md](FIRST-FAILURES.md). Close owned contexts/process groups and verify the owned display and ports before handing the slot back. [Closure receipt](../../../../evidence/v08/atlas-summary-520/CONTROLLER-CLOSE.json).
