# Source/build linkage — Atlas257

## Complete application code

`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-source` contains physical copies of the application code from candidate248, with source folders dereferenced through the existing Productive UI241/239 copies.

The following resolve inside257:

- apps/api
- apps/web/src
- scripts
- packages
- connectors
- workers

The product code change is confined to apps/web/src/components/TodayOverview.tsx. No save implementation changed.

## Explicit read-only links

| Link | Target | Purpose |
|---|---|---|
|atlas-source/node_modules|/home/nvidia/ping/training-atlas/node_modules|Read-only installed dependencies|
|atlas-source/apps/web/public/exercise-media|/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/atlas-dist/exercise-media|Original immutable1.04 GB media library|
|atlas-dist/exercise-media|Same Productive UI248 media library|Serve originals without a duplicate1 GB copy|
|baseline-dist|/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/atlas-dist|Frozen baseline UI|

All server/script application code is owned by Productive UI257. The actual Atlas/Kanso repositories are not runtime source roots.

The three small original public files icon.svg, manifest.webmanifest and reminders-sw.js were missing from supplied248 source and were restored from its frozen distribution. Committed third-party notices required for building were copied from that distribution into atlas-source/docs/third-party-notices.

## Repeatable build

Run the owned operational script:

```bash
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-257/007-build-private-candidate.py
```

It stages the three small original public files, uses Node24.15.0 and installed Vite with `--configLoader native`, writes cache/output under257, and reconnects the shared original exercise-media directory after the build. The exact originally executed version is preserved as007-build-private-candidate.executed.py; asset restoration/rebuild history is in010-restore-original-public-assets.py.

The native loader was verified in the installed Vite implementation: nativeImportConfigFile directly imports the resolved config URL. It avoids the bundled-config temporary output. The wrapper vite-private.config.ts sets:

- cacheDir: .artifacts/actual-refinement-257/vite-cache
- publicDir: .artifacts/actual-refinement-257/public-small
- ATLAS_WEB_OUT_DIR: .artifacts/actual-refinement-257/atlas-dist

No dependency install or dependency-cache write was requested.

## Private runtime

The helper start-private-atlas.py requires the owned backend root and a private state directory. It creates private authentication only in that state, then starts the copied scripts/local-server.ts. All DB/media/backup/export paths are explicit private paths.

Example for a newly assigned unused port:

```bash
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-257/start-private-atlas.py \
  --dist /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-dist \
  --state /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/new-private-review-state \
  --port 25226 \
  --backend-root /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-source
```

The handoff archives contain no private credentials or previous profile/state. Root should allocate the reviewer its own paths and ports. The native input is evidence/v08/actual-refinement-257/native/input-atlas-after-review-252.atlas, imported through Data and settings → Import and backup → Restore from complete backup.

Machine-readable details: evidence/v08/actual-refinement-257/source-build-linkage.json.
