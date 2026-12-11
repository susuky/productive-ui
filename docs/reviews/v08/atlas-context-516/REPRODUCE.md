# Reproduce Atlas 516

## Source and build

Use the complete immutable Atlas 514 source as the baseline. Run the public helper into a new destination:

```sh
/home/nvidia/.nvm/versions/node/v24.22.1/bin/node \
  docs/reviews/v08/atlas-context-516/prepare-atlas516.mjs \
  atlas /absolute/path/to/complete-atlas514-source \
  /absolute/path/to/new-atlas516-source
```

The helper copies the complete baseline and overlays the two exact public owners from [SOURCE-MAP.json](SOURCE-MAP.json). It retains the existing `apps/web/public/exercise-media` link. In this workspace that link resolves to `.artifacts/actual-refinement-325/frozen/atlas-media`; preserve that directory or the equivalent supplied original asset directory. The actual replay has 1,476 equal regular files, two changed owners and 1,474 unchanged files. [Replay receipt](../../../../evidence/v08/atlas-context-516/SOURCE-REPLAY.json)

Use the existing dependencies read-only and keep cache and dist in the new isolated workspace. Run TypeScript from the new source root:

```sh
/path/to/node24 /absolute/path/to/new-atlas516-source/node_modules/typescript/bin/tsc --noEmit
```

The normal production build uses the existing Vite configuration. The following build module mirrors the executed operation; set its three destination paths to the new isolated workspace and run it with Node 24 from the new source's `apps/web` directory:

```js
import { build } from '/absolute/path/to/new-atlas516-source/node_modules/vite/dist/node/index.js';
import config from '/absolute/path/to/new-atlas516-source/apps/web/vite.config.ts';

await build({
  ...config,
  configFile: false,
  cacheDir: '/absolute/path/to/owned-cache/vite',
  build: {
    ...config.build,
    outDir: '/absolute/path/to/owned-dist',
    emptyOutDir: true
  }
});
```

```sh
/path/to/node24 --experimental-transform-types /absolute/path/to/owned-build.mjs
```

The normal build copies the original exercise-media assets into the output. Both observed 384 × 384 exercise photos load, and their complete built bytes match the baseline. No native record or image is replaced for capture. [Build](../../../../evidence/v08/atlas-context-516/03-BUILD.json) · [Photos and preserved routes](../../../../evidence/v08/atlas-context-516/11-SOURCE-AND-PHOTOS.json)

## Empty native recipients

The existing [launcher](../atlas-settings-473/launch-atlas.py) serves one isolated recipient:

```sh
NODE_BINARY=/path/to/node24 python3 docs/reviews/v08/atlas-settings-473/launch-atlas.py \
  --dist /absolute/path/to/owned-dist \
  --backend-root /absolute/path/to/new-atlas516-source \
  --state /absolute/path/to/own-empty-state \
  --port YOUR_FREE_OWNED_PORT
```

Use a new browser profile and a new username. Read the generated local access code privately from the owned state directory. Use the native language select to choose English, sign in, open Bring your history, then open the complete-backup restore details. Select the authorized original native archive and activate Confirm or resume restore. Observe the completed restore containing 409 records, seven media files and 11 drafts. The native archive is an authorized private input and is outside the public manifest.

Run the baseline with its own immutable dist and a separate empty recipient. Do not reuse the candidate's account state for the baseline.

## Exact native states

1. Before any Log, capture original Today at 1440 × 900 and 390 × 844: original 3/5 progress and next Bench Press 40.5 kg × 8. Wait for the native exercise photos to load.
2. At 390 × 844, Continue workout. Fill and Log Bench Press 41.5 kg × 7, RPE 8.5; then Row 18.5 kg/hand × 9, RPE 8.
3. Finish, Back to Today and normal reload. Capture the existing Today surface at 390 × 844 and 320 × 844. Observe the active session's original date alongside its progress.
4. Open the exact completed record from the visible Today list, reload normally, and inspect the shared Bench and Row headers at 1440 × 900, 390 × 844 and 320 × 844. For narrow views, scroll the Row card into view using the normal scroll surface.
5. Activate the existing Back control and capture its destination at 320 × 844. Separately open that record through Workouts and activate Back; its list return remains.
6. Use Download current backup. In the native OS Save dialog, focus the filename field, select its full contents, enter an owned private path and activate Save. Observe Complete backup saved before comparing the complete archive. If the dialog remains, continue that same pending dialog.
7. For the localized check, restore the completed candidate backup into a separate empty recipient. In Data and settings → Preferences, switch its native display locale to Traditional Chinese and then Japanese. Observe the Today date at 390 px and shared weight headers at 320 px. Compare all 33 native values.

[Matched states](MATCHED-PAIRS.json) enumerate the exact images and source associations. [Native checks](NATIVE-CHECKS.md) specify the complete owner mapping and comparison scope. First failures remain in [FIRST-FAILURES.md](FIRST-FAILURES.md).

## Runtime completion

The actual run used one owned controller, X166 and ports 30680–30689. It closed all three contexts, stopped its owned child groups, exited 0 and drained all output. All ten ports are closed and X166 is absent. [Closure receipt](../../../../evidence/v08/atlas-context-516/CONTROLLER-CLOSE.json)

The frozen source, production dist and complete replay are under `.artifacts/atlas-context-516/`. [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) enumerates every public file and dependency; account state, complete native archives, full records, raw DOM and OS diagnostics remain private.
