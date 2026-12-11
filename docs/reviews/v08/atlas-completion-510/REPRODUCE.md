# Reproduce Atlas 510

## Frozen inputs and outputs

- Baseline: complete frozen Atlas 506 source at `.artifacts/atlas-entry-506/source`; its production output is `.artifacts/atlas-entry-506/dist`.
- Candidate: `.artifacts/atlas-completion-510/source` and `.artifacts/atlas-completion-510/dist`.
- Executed reconstructed source: `.artifacts/atlas-completion-510/public-replay`.
- [SOURCE-MAP.json](SOURCE-MAP.json) names the single changed owner and its public copy.
- [PREPARED.json](PREPARED.json) records the exact one-occurrence replacement.

The baseline's existing `apps/web/public/exercise-media` link resolves to `.artifacts/actual-refinement-325/frozen/atlas-media`. Keep that link and its read-only referent with the complete source. The normal Vite public-asset copy supplies the exercise photos. The helper checks the referent and preserves the link while copying the regular source files.

## Reconstruct and build in a new owned directory

Run from the repository root with Node 24. Set `TASK510_WORK` to a new isolated directory. The helper copies the complete baseline, excluding dependencies, build output and runtime caches, and overlays the one public owner.

```sh
TASK510_NODE=/home/nvidia/.nvm/versions/node/v24.22.1/bin/node
TASK510_WORK="$PWD/.artifacts/atlas-completion-510/rebuild-example"
"$TASK510_NODE" docs/reviews/v08/atlas-completion-510/prepare-atlas510.mjs atlas "$PWD/.artifacts/atlas-entry-506/source" "$TASK510_WORK/source"
ln -s /home/nvidia/ping/training-atlas/node_modules "$TASK510_WORK/source/node_modules"
```

Use the existing dependencies read-only. Run the normal `tsc --noEmit` from the reconstructed source. Run Vite with the source's existing `apps/web/vite.config.ts`, an owned cache directory and a new owned output directory. This is the equivalent build module used by the executed candidate:

```js
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [sourceArg, outputArg] = process.argv.slice(2);
const source = path.resolve(sourceArg), output = path.resolve(outputArg);
const {build} = await import(pathToFileURL(path.join(source, 'node_modules/vite/dist/node/index.js')));
const {default: config} = await import(pathToFileURL(path.join(source, 'apps/web/vite.config.ts')));
await build({
  ...config,
  configFile: false,
  cacheDir: path.join(path.dirname(output), 'cache/vite'),
  build: {...config.build, outDir: output, emptyOutDir: true}
});
```

Save that module outside the reconstructed source and run it with `node --experimental-transform-types`, passing the source and owned output paths, from `source/apps/web`. The executed [build receipt](../../../../evidence/v08/atlas-completion-510/04-BUILD.json) records typecheck/build exit 0 and direct-byte equality of both original photos.

## Independent native recipient

Use the existing [local launcher](../atlas-settings-473/launch-atlas.py) with the chosen dist, complete backend source, a new owned state directory and an unused owned port. Set `NODE_BINARY` to Node 24. Its access code stays in that recipient's private `access-private.json`.

Use a fresh Chrome profile. Choose English, enter a new recipient name and its local access code, and sign in. Open Import existing records, expand restore and select the original authorized 441 native archive. Confirm or resume restore. The actual completed import reports 409 records, seven files and 11 drafts. The native archive and its full values remain private.

## Matched operation

1. Open Today at 390 × 844. The original active workout shows 3/5; Bench Press's next set is 40.5kg × 8.
2. Choose Recent through the existing log control. Continue workout, use Back to Today and reload. Verify Recent and the unfinished native values remain.
3. Continue that same workout. Log the last Bench Press set, then the last Dumbbell Incline Row set.
4. Select Finish workout and wait for its native saved state.
5. Use Back to Today, then perform a normal reload.
6. Inspect the existing log. In 506 it retains Recent; selecting Today is one extra action. In 510 the completed record is directly available.
7. Open the exact record from the visible log and reload. Compare the complete saved session data and all five complete set payloads with their reopened values.

The selected log frames use the same 390 × 844 viewport and 110.0625px log position. They show the state before any optional filter correction. Original dates and record identities are retained. The hero continues using the same separate active session.

The baseline's first driver animation wait was released by reloading its already completed editor; operation resumed at step 5. Both final comparison frames then followed the normal Today reload above. [FIRST-FAILURES.md](FIRST-FAILURES.md) preserves that sequence. Observe the useful page state and finite entrance motion with a bounded wait; keep product motion intact.

## Boundary and source evidence

[Completion scope](../../../../evidence/v08/atlas-completion-510/09-COMPLETION-SCOPE.json) executes the exact completion-method body with original current-day and historical completed rows. It records one preference write for current-day overview and zero for the historical or other-return cases. The native incomplete-return check runs on both versions.

[Complete replay](../../../../evidence/v08/atlas-completion-510/SOURCE-REPLAY.json) compares full regular-file lists and direct file bytes: 1,476 files, one changed owner, 1,475 unchanged files and the original media-link target. [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) is the exact publication scope.
