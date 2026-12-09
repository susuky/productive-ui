# Training Atlas396 — public source and replay

Start with the [complete baseline369 archive](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz) and the [shared original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz). The catalogue contains the original1,329JPEG and1,329GIF files. Extract it inside the extracted atlas-refinement-369 directory so its atlas-media directory resolves the existing application links.

## Apply the published source

Use your own extracted copy. The source progression is369 →384 →396:

1. Overlay the [nine complete384 source files](../release-checks/completed-reviews-386/materials/atlas/source/) into `after/atlas-source`, preserving paths. The [384 patch](../actual-refinement-384/source.patch) records that exact change.
2. Overlay the [six complete396 source files](source/) into the same `after/atlas-source`. The [396 patch](source.patch) records the change against384.
3. Use the published [owned build configuration](../release-checks/completed-reviews-386/materials/atlas/build.config.mts), [build script](../release-checks/completed-reviews-386/materials/atlas/build.mjs) and [runtime launcher](../release-checks/completed-reviews-386/materials/atlas/launch-atlas.py) in the extracted `after` directory and its `review-tools` directory. These paths are relative to that owned copy.

Install the supplied lockfile in your owned source or use compatible installed dependencies. The recorded runtime is Node24.15.0 and Python3. From `after`, run `node build.mjs`; the owned configuration builds `atlas-dist` and the script connects its exercise-media path to the shared catalogue. [Full dependency, build and runtime instructions](../actual-refinement-384/REPLAY.md).

## Start the current work

From the owned `after` directory:

~~~sh
NODE_BINARY=/path/to/node24 python3 review-tools/launch-atlas.py \
  --dist "$PWD/atlas-dist" \
  --state /path/to/new/atlas-runtime \
  --backend-root "$PWD/atlas-source" \
  --port 27820
~~~

Open the printed local origin in a fresh browser profile. The launcher creates a local access file in your chosen state directory; use its accessCode with a new local account name.

Import the [complete396 starting workspace](../../../../evidence/v08/atlas-cold-393/final-recipient-b.atlas) through **Data and settings → Import and backup → Restore from complete backup**. This is the unchanged660,958-byte input with365records,6attachments and12drafts. The [396 work report](README.md) links its full final native outputs, matching screenshots and the actual editing, cold-offline and recipient operations.

## Exact reviewed source

[Independent401 judgment](../atlas-cold-401/product-verdict-sealed.md):90.62/100, daily useYes, world-classNo. This judgment belongs to396. The later404and408 work retain their own source and results.

The source and catalogue downloads above reuse the existing complete public baseline;396 publishes its six changed source files and full original/final work without another copy of the catalogue.
