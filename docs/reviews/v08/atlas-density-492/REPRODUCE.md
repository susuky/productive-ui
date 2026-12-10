# Reproduce Training Atlas 492

Reconstruct complete frozen Atlas 488 using [its public reconstruction instructions](../atlas-schedule-488/REPRODUCE.md). Apply the four public replacements into a new source directory:

~~~sh
node docs/reviews/v08/atlas-density-492/prepare-atlas492.mjs \
  atlas /path/to/complete-atlas488-source /path/to/new-atlas492-source
cd /path/to/new-atlas492-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
~~~

The helper excludes node_modules, dist, .git and Python caches. The executed public replay matched all 1,476 complete file bodies to frozen 492. [SOURCE-REPLAY.json](../../../../evidence/v08/atlas-density-492/SOURCE-REPLAY.json).

Start the normal public launcher with the reconstructed source, its build, a new state and an available port:

~~~sh
NODE_BINARY=node python3 /path/to/productive-ui/docs/reviews/v08/atlas-settings-473/launch-atlas.py \
  --dist /path/to/new-atlas492-source/apps/web/dist \
  --backend-root /path/to/new-atlas492-source \
  --state /path/to/new-atlas492-state --port 30600
~~~

Through the native Data and settings UI, restore:

`evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas`

Perform the existing Saturday session's native date move from 5 to 19 December with following-session shifting disabled, then reload. The current week grouping is inherited from frozen 488. Resume the original plan draft and retain its complete 2,264-character note.

Compare the same new 488 and 492 states at 1440 × 900, 390 × 844 and 320 × 568. On Data, keep the completed counts visible, inspect restore and saved-backup disclosures, and open and close Restore details. On Plan, inspect the first exercise, open the note and return to the existing Save action. Today retains the original unfinished 3/5 workout and next Bench Press set at 40.5 kg × 8. [Eight pairs](MATCHED-PAIRS.json).

The recorded enlarged run uses actual Chrome 200%, with a 1440 × 900 / DPR 1 viewport becoming 720 × 450 / DPR 2. Focus, Escape, complete note text and horizontal overflow are recorded in [NATIVE200.json](../../../../evidence/v08/atlas-density-492/NATIVE200.json).

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) lists the exact public source owners, helper/reports, bounded receipts and final images. Raw databases, native exports, account state and capture/controller diagnostics remain excluded.
