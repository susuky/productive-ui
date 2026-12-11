# Reproduce Atlas 506

## Complete source and existing media dependency

Use the complete frozen Atlas 503 source at `.artifacts/atlas-title-503/source`. Its existing public asset link is:

```text
apps/web/public/exercise-media
  -> .artifacts/actual-refinement-325/frozen/atlas-media
```

The referent is the same read-only media collection used by the predecessor. Provide that collection at the existing link target, or provide the complete baseline with its public media directory already resolved. It is a build dependency; the original native archive remains a separate private input.

From the productive-ui repository, with Node 24:

```sh
node docs/reviews/v08/atlas-entry-506/prepare-atlas506.mjs atlas .artifacts/atlas-title-503/source .artifacts/atlas-entry-506/new-public-replay
```

Use a new destination. The helper copies the complete baseline, preserves its public-media link, and overlays the one full CSS owner listed in SOURCE-MAP.json. Dependencies, build output, local state and Python caches are excluded. The helper checks that the inherited media referent is a directory before copying.

The executed reconstruction at `.artifacts/atlas-entry-506/public-replay` matched all 1,476 regular source files and the inherited asset-link target. The initial predecessor regular-file replay omitted that link; the final 506 helper carries it forward.

## Normal build

Install the baseline's locked dependencies in the isolated copy, then use its existing Vite configuration and package build command:

```sh
npm ci
npm run build -- --outDir /absolute/path/to/new-atlas506-dist
```

This uses `apps/web/vite.config.ts`, including the existing public-directory copy, notices and offline-manifest steps. In the authorized workspace run, Node 24 called the same Vite configuration through its build API with an owned cache and output directory, while the dependency directory remained read-only. The final output is `.artifacts/atlas-entry-506/dist`. Its selected Bench and Row photo files match the predecessor's complete bytes.

## Native comparison

Launch separate 503 and 506 builds with new empty private data directories and browser profiles. Use the existing native restore interface to import the supplied original `441-original-active.atlas`. Restore completion shows 409 records, seven files and 11 drafts.

1. Set the viewport to **390 × 844**.
2. Open Today. The original workout shows **3/5**, **Continue workout**, and **Bench Press 40.5 kg × 8**. Let the visible native exercise photo load.
3. Click **Continue workout**, wait for the workout editor and then 350ms. Perform no scroll, focus or field action between the click and capture.
4. Compare the title's rendered glyph top with the sticky header bottom, and the native hit at the title's top. Both the complete title and pending Log should be visible in 506.
5. Reload both candidates normally at 3/5 and compare all 37 complete native control values.
6. Log the third Bench set once on each side. Progress becomes 4/5, the Bench card uses its recorded summary, and the next Row Log stays visible. Compare all 35 post-Log values.

The final pairs and source associations are in MATCHED-PAIRS.json. Primary Today images are newly captured from 506 before logging; their retained initial comparison is 447. The strict mobile entry comparison is 503 → 506.
