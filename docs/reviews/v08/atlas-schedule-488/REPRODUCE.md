# Reproduce Training Atlas 488

Start with complete frozen Atlas 484 using [its public reconstruction instructions](../atlas-entry-484/REPRODUCE.md). That chain includes the earlier full public baseline and the published 473, 480 and 484 layers. The 484 helper replay is [SOURCE-REPLAY.json](../../../../evidence/v08/atlas-entry-484/SOURCE-REPLAY.json).

Apply the three public 488 replacements into a new directory:

~~~sh
node docs/reviews/v08/atlas-schedule-488/prepare-atlas488.mjs \
  atlas /path/to/complete-atlas484-source /path/to/new-atlas488-source
cd /path/to/new-atlas488-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
~~~

The helper excludes dependencies, dist, .git and Python caches. Its actual executed replay matched all 1,476 files to frozen 488. The original TypeScript and normal build also exited 0. The source-layer replay starts from complete 484; earlier baseline reconstruction remains recorded in the linked chain.

Run the public launcher with the reconstructed source, its build, a new state and an available port:

~~~sh
NODE_BINARY=node python3 /path/to/productive-ui/docs/reviews/v08/atlas-settings-473/launch-atlas.py \
  --dist /path/to/new-atlas488-source/apps/web/dist \
  --backend-root /path/to/new-atlas488-source \
  --state /path/to/new-atlas488-state --port 30600
~~~

Through the native UI, restore:

`evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas`

Open **December Base — three calm mornings** and the existing **Saturday — Mixed C** plan. Use its native reschedule dialog to select **19 December 2026**, leaving following-session shifting disabled. Reload. The moved session belongs in Week 3 and is absent from Week 1. Inspect both weeks at 1440, 390 and 320 px. Resume the existing draft and retain its complete 2,264-character note.

For the strict comparison, perform the same import and native action in a separate new 484 state. The final complete record data matches across both sources; the week presentation differs. [Observed comparison](../../../../evidence/v08/atlas-schedule-488/03-native-reschedule-comparison.json) · [Complete data](../../../../evidence/v08/atlas-schedule-488/04-complete-data-preservation.json).

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) lists the three source owners, helper/reports, bounded receipts, twelve pair frames, eight current frames and resumed-draft image. Raw database, account state, native exports and controller/driver records stay outside that list.
