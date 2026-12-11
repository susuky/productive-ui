# Reproduce Atlas 514

## Reconstruct the complete source

Use Node 24.22.1 and the complete frozen Atlas 510 baseline. Keep `apps/web/public/exercise-media` as the existing link to `.artifacts/actual-refinement-325/frozen/atlas-media`; that asset directory is a read-only dependency.

```sh
node docs/reviews/v08/atlas-daily-514/prepare-atlas514.mjs atlas COMPLETE_ATLAS510_SOURCE NEW_SOURCE
```

The helper copies the baseline, preserves the media link, and overlays the four public owners from [SOURCE-MAP.json](SOURCE-MAP.json). Dependencies, generated output, state and caches are excluded from that copy. Provide the normal read-only project dependencies to NEW_SOURCE. Keep build caches and output inside a new owned directory.

From NEW_SOURCE, run the existing TypeScript command `node node_modules/typescript/bin/tsc --noEmit`. Build with the normal Vite configuration at `apps/web/vite.config.ts`. A small build module can import Vite’s `build` and that config, then call `build({...config, configFile:false, cacheDir:OWN_CACHE, build:{...config.build,outDir:OWN_DIST,emptyOutDir:true}})`. Run it with Node’s `--experimental-transform-types` from NEW_SOURCE/apps/web. This preserves the standard public-asset copying, including exercise photos.

The recorded replay compares the entire sorted regular-file list and every file’s direct bytes with frozen 514: 1,476 equal files and the identical existing link target. [Replay receipt](../../../../evidence/v08/atlas-daily-514/SOURCE-REPLAY.json).

## Launch an isolated recipient

Use the unchanged [launcher](../atlas-settings-473/launch-atlas.py), a free owned port, a new empty state directory and a new browser profile:

```sh
NODE_BINARY=/path/to/node24 python3 docs/reviews/v08/atlas-settings-473/launch-atlas.py --dist OWN_DIST --backend-root NEW_SOURCE --state OWN_EMPTY_DATA --port OWN_PORT
```

Read the generated private access code from the owned data directory and enter it in the native sign-in screen. Select English, use a new recipient name, choose Import existing records, open the complete-backup restore entry and select the supplied original native archive. Accept the native restore confirmation. Wait for 409 records, seven files and 11 drafts to finish restoring.

The source, dependency and original media directories stay read-only. Account data, profile, exports and diagnostic captures stay private in the owned task directory.

## Matched operation

1. Before recording anything, capture Today at 1440×900 and 390×844. Wait for the two original exercise photos to load. The original workout is 3/5 and the pending Bench Press set is 40.5 kg × 8.
2. At 390×844, press the native Continue workout button. Wait for the editor and its finite entrance motion to settle. Capture without manual scrolling. Repeat the native return-and-Continue route at 320×844.
3. At 390×844, enter the remaining Bench set as 44 × 9 and press its Log control. Observe the next Row input. Enter Row as 18 × 11 and press Log. Observe the existing Finish position.
4. Press Finish, then Back to Today. Resize to 1440×1000 and perform a normal reload. Capture the single Today record and adjacent progress column.
5. Open that exact record from the visible Today list. At 320×844, reload and capture its complete recorded controls. Open the three-item previous history using the baseline history entry or 514’s adjacent Previous menu. Compare the full history text; close the new menu with Escape.
6. Use Data and settings → Download current backup. Google Chrome opens a native Save dialog. Enter a private destination and click Save; wait for Complete backup saved. This file-picker route does not emit Playwright’s download event.
7. Compare complete native record payloads and media bytes. Preserve the original date and identities; only the two requested set values and completed-session fields change. Compare all complete plan and note draft values after recipient account mapping. Test Rest start/stop and the retained direct Previous button.
8. Close and drain the owned controller, browser contexts, servers, display and reserved ports.

The exact geometry and source pairings are in [MATCHED-PAIRS.json](MATCHED-PAIRS.json). [FIRST-FAILURES.md](FIRST-FAILURES.md) retains the actual driver recoveries. No candidate product source changed after the freeze.
