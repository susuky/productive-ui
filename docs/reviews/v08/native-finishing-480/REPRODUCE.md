# Reproduce frozen native finishing 480

## Reconstruct the complete sources

Run the helpers from a checkout containing the exact files in [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json). Use new source and state destinations.

### Atlas

Follow [ATLAS463-RUN.md](../release-checks/current-refinements-456/ATLAS463-RUN.md) to extract the public complete baseline and original exercise catalogue and reconstruct **463 B**. Apply the existing 467/473 layers, then the four 480 replacements:

~~~sh
node docs/reviews/v08/atlas-settings-473/prepare-atlas473.mjs \
  /path/to/atlas463-b/atlas-source /path/to/new-atlas473-source
node docs/reviews/v08/native-finishing-480/prepare-native480.mjs \
  atlas /path/to/new-atlas473-source /path/to/new-atlas480-source
cd /path/to/new-atlas480-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
~~~

The release's [executed full public-chain receipt](../../../../evidence/v08/release-checks/current-refinements-456/41-atlas-public-chain.json) records the baseline reconstruction through 463 B and 473. The 480 source map records all 1,476 frozen source files and the four replacements.

Start the built native app using the public launcher, Node 24 and an available local port:

~~~sh
NODE_BINARY=node python3 /path/to/productive-ui/docs/reviews/v08/atlas-settings-473/launch-atlas.py \
  --dist /path/to/new-atlas480-source/apps/web/dist \
  --backend-root /path/to/new-atlas480-source \
  --state /path/to/new-atlas480-state --port 30600
~~~

Use the new runtime's own login details. Through the native restore UI, import evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas. The complete input has 409 records, seven media and eleven drafts. Today opens with 3/5 sets recorded. Resume the existing Saturday plan draft for the complete 2,264-character note and original four exercises.

### Kanso

Reconstruct the complete published 427 → 433 → 443 → 461 → 466 → 472 chain, then apply the three 480 replacements:

~~~sh
python3 docs/reviews/v08/kanso-overview-472/prepare-kanso472.py \
  evidence/v08/actual-refinement-427/candidate-source.zip \
  /path/to/new-kanso472-source
node docs/reviews/v08/native-finishing-480/prepare-native480.mjs \
  kanso /path/to/new-kanso472-source /path/to/new-kanso480-source
cd /path/to/new-kanso480-source
npm ci
npm run build -- --outDir /path/to/kanso480-dist
~~~

Use the existing public native launcher with the new source, build, state and an available local port:

~~~sh
node /path/to/productive-ui/docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /path/to/new-kanso480-source /path/to/kanso480-dist \
  /path/to/new-kanso480-state 30602
~~~

Through Settings → Import files, import evidence/v08/kanso-overview-472/input-complete-workspace.zip. Open the complete original note at /?note=248070a7-c870-4b91-ae22-f84eb4868485&locale=zh-TW. The input has 38 notes, 148 version records, 26 media files and the unfinished capture.

## Overlay behavior and recorded evidence

prepare-native480.mjs copies the complete supplied baseline into a new directory and replaces exactly SOURCE-MAP.json's publicOwners. It excludes node_modules, dist, .git, __pycache__ and .pyc files. Install the existing declared dependencies and use the normal project builds in the new source directory.

The release controller executed both 480 overlay helpers into new isolated destinations. Atlas matched all 1,476 complete source files and Kanso all 573; both helpers exited 0. The [executed replay](../../../../evidence/v08/release-checks/current-refinements-456/46-native480-helper-replay.json) retains the exact baseline, candidate and reconstructed paths. The frozen sources retain their already successful normal builds.

[MATCHED-PAIRS.json](MATCHED-PAIRS.json) maps all 20 pairs to their exact before/after source and complete input. The four initial-to-final pairs use Atlas 447 and Kanso 433 on the before side. The other sixteen use Atlas 473 or Kanso 472. Compare at each recorded viewport, then operate the existing actions and complete native export. [REPORT.md](REPORT.md) links the already executed native Chrome 200%, 320 px text enlargement and complete-preservation results.
