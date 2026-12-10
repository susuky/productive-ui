# Reproduce Training Atlas 484

Reconstruct complete frozen Atlas 480 using [its public chain](../native-finishing-480/REPRODUCE.md). The executed 480 layer replay is [46-native480-helper-replay.json](../../../../evidence/v08/release-checks/current-refinements-456/46-native480-helper-replay.json).

Apply the four public 484 replacements into a new directory:

~~~sh
node docs/reviews/v08/atlas-entry-484/prepare-atlas484.mjs \
  atlas /path/to/complete-atlas480-source /path/to/new-atlas484-source
cd /path/to/new-atlas484-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
~~~

The helper excludes dependencies, dist, .git and Python caches. Its already executed replay matched all 1,476 files to the frozen source. [SOURCE-REPLAY.json](../../../../evidence/v08/atlas-entry-484/SOURCE-REPLAY.json).

Run the public native launcher with explicit source, build, new state and an available port:

~~~sh
NODE_BINARY=node python3 /path/to/productive-ui/docs/reviews/v08/atlas-settings-473/launch-atlas.py \
  --dist /path/to/new-atlas484-source/apps/web/dist \
  --backend-root /path/to/new-atlas484-source \
  --state /path/to/new-atlas484-state --port 30600
~~~

Restore evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas through the native UI. Resume the original Saturday plan draft. Inspect the complete note through its disclosure, change rest/equipment with the note closed, save, reopen, continue the note, save and reload.

The recorded first save retained all 2,264 original characters; the subsequent continuation retained all 2,420 characters. The six matched pairs use the original input before these deliberate edits. The separately named saved-plan and continued-note screenshots show the later actual work. [REPORT.md](REPORT.md) links the native save, zoom and final primary frames.
