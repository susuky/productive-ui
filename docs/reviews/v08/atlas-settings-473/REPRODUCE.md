# Reproduce Training Atlas 473

## Complete source

First reconstruct Atlas 463 B using [ATLAS463-RUN.md](../release-checks/current-refinements-456/ATLAS463-RUN.md). Its published baseline and original exercise catalogue provide the complete application source.

The helper in this directory copies that complete source and applies the public Atlas 467 and Atlas 473 replacements:

~~~sh
node docs/reviews/v08/atlas-settings-473/prepare-atlas473.mjs \
  /path/to/atlas463-b/atlas-source /path/to/new-atlas473-source
cd /path/to/new-atlas473-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
~~~

The author's public-helper replay produced all 1,476 source files and compared every file directly with the frozen candidate. No file differed. [Complete source map](SOURCE-MAP.json).

The six changed native owners have full before/after files in baseline-source/ and public-source/. The application uses its existing data, persistence, backup and restore handlers.

## Independent native runtime

Run the included launcher from any working directory with paths to the built application and a new state directory:

~~~sh
NODE_BINARY=node python3 /path/to/productive-ui/docs/reviews/v08/atlas-settings-473/launch-atlas.py \
  --dist /path/to/new-atlas473-source/apps/web/dist \
  --backend-root /path/to/new-atlas473-source \
  --state /path/to/new-atlas473-state --port 30444
~~~

Use an available port. Read only this new runtime's access-private.json for its sign-in details. Keep its authentication and state files private.

Restore either complete original input named in [REVIEWER-START.md](REVIEWER-START.md) through the normal UI. Both retain 409 records, seven attachments and eleven unfinished drafts. The public source helper imports no fixture or browser storage.

The author used actual headed Chrome at 200% after clearing Playwright device metrics. The recorded 1440 × 900 / DPR 1 viewport became 720 × 450 / DPR 2. Native save pickers remained enabled for both complete exports.

## Evidence

[RESULT.md](RESULT.md) reports the operated outcomes and links to safe receipts. [FIRST-FAILURES.md](FIRST-FAILURES.md) records the initial measurement and picker attempts. [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) names the selected public files; [PRIVATE-EXCLUSIONS.json](PRIVATE-EXCLUSIONS.json) enumerates the remaining files.
