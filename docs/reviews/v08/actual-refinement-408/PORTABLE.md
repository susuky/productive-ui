# Training Atlas 408 — portable source and replay

Rebuild the frozen 408 application from the existing complete baseline, shared catalogue, and published source layers. This packet adds small preparation/build/launcher files and relative links; the original 408 product source and recorded results remain frozen.

## 1. Reuse the complete baseline and catalogue

Use the same two downloads referenced by [396's portable entry](../actual-refinement-396/PORTABLE.md):

- [Complete baseline 369 source and replay archive](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz)
- [Shared original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz)

The catalogue contains the original 1,329 JPEG and 1,329 GIF files. Keep the complete baseline package and extract the catalogue into the extracted `atlas-refinement-369` directory. The resulting layout is:

| Relative path from your working directory | Contents |
| --- | --- |
| `productive-ui/` | This repository, including the source layers linked below |
| `atlas-refinement-369/after/atlas-source/` | Complete baseline application source |
| `atlas-refinement-369/after/atlas-public-small/` | The baseline's small public assets used by the owned build configuration |
| `atlas-refinement-369/atlas-media/` | Shared original catalogue |
| `atlas-runtime-408/` | A new runtime created by the launch command below |

These commands assume the repository and the two existing archive files are in the same working directory:

~~~sh
tar -xzf atlas-refinement-369-full.tar.gz
tar -xzf atlas-exercise-catalog.tar.gz -C atlas-refinement-369
~~~

Keep an existing owned extraction when it is already available. No new complete archive or catalogue copy is part of this packet.

## 2. Apply the complete source layers in order

Each layer contains complete changed files. Copy their contents into the owned `after/atlas-source`, preserving the relative paths. The order matters where later layers replace the same file.

| Layer | Complete changed files | Recorded delta |
| --- | --- | --- |
| 369 | Complete baseline archive above | Baseline |
| 384 | [Nine source files](../release-checks/completed-reviews-386/materials/atlas/source/) | [384 patch](../actual-refinement-384/source.patch) |
| 396 | [Six source files](../actual-refinement-396/source/) | [396 patch](../actual-refinement-396/source.patch) |
| 404 | [Ten source files](../actual-refinement-404/candidate/) | [404 patch](../actual-refinement-404/source.patch) |
| 408 | [Three source files](candidate/) | [408 patch](source.patch) |

The [preparation script](prepare-portable.mjs) performs those ordinary source-file copies and installs the small build/launcher helpers in the owned extraction:

~~~sh
node productive-ui/docs/reviews/v08/actual-refinement-408/prepare-portable.mjs atlas-refinement-369/after
~~~

It copies only the four changed-source layers and three helper files. The complete source tree, dependency tree, catalogue, archives, and browser profiles are not duplicated by that script.

The script installs:

- The existing [owned build configuration](../release-checks/completed-reviews-386/materials/atlas/build.config.mts) as `after/build.config.mts`.
- The small [408 portable build helper](build-portable.mjs) as `after/build.mjs`.
- The [408 relative-path launcher](launch-portable.py) as `after/review-tools/launch-atlas.py`.

The build helper follows the [existing published build script](../release-checks/completed-reviews-386/materials/atlas/build.mjs), with its final catalogue link pointing from `after/atlas-dist/exercise-media` to `../../atlas-media`. That resolves directly to the catalogue location in step 1.

The launcher follows the [existing published runtime launcher](../release-checks/completed-reviews-386/materials/atlas/launch-atlas.py). It resolves the three supplied directory paths before starting the backend in its own source directory, so the command below can use relative arguments. Its account creation and normal shutdown behavior are unchanged.

The complete original helper files read while preparing this recipe are also retained as small ordinary files: [build](portable-inputs/build.mjs), [configuration](portable-inputs/build.config.mts), and [launcher](portable-inputs/launch-atlas.py).

## 3. Install dependencies and build your owned copy

The recorded runtime uses Node 24.15.0, Python 3, and a POSIX shell. Use the supplied npm lockfile, or reuse a compatible existing dependency directory in the owned source.

From the working directory used above:

~~~sh
cd atlas-refinement-369/after/atlas-source
npm ci
cd ..
node build.mjs
~~~

The build configuration reads the owned source, small public assets, and cache paths. It writes `after/atlas-dist`. The build helper connects that distribution to the existing shared catalogue.

For a TypeScript check of the assembled source:

~~~sh
node atlas-source/node_modules/typescript/bin/tsc --noEmit --project atlas-source/tsconfig.json
~~~

## 4. Start an empty local runtime and import the complete original work

From the owned `atlas-refinement-369/after` directory, choose an available local port and a new state directory:

~~~sh
NODE_BINARY=node python3 review-tools/launch-atlas.py \
  --dist atlas-dist \
  --state ../../atlas-runtime-408 \
  --backend-root atlas-source \
  --port 27880
~~~

Open the printed local origin in a fresh browser profile. The launcher prints the path of its new private access file. Choose a local account name and use that file's `accessCode` as the password.

Import the [complete original starting workspace](../../../../evidence/v08/atlas-cold-393/final-recipient-b.atlas) through **Data and settings → Restore from complete backup → Choose complete backup**. This is the 660,958-byte input already linked by 396: **365 records, 6 media asset records, and 12 drafts**.

The recorded 408 run reused the [same complete original input retained with 401](../../../../evidence/v08/atlas-cold-401/native/original-complete-input.atlas). Its full pre-edit export and all subsequent outputs are available below.

| Complete 408 output | Bytes | Records | Media | Plan drafts | Session-note drafts |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Candidate before editing](../../../../evidence/v08/actual-refinement-408/native/candidate-before-complete.atlas) | 660,958 | 365 | 6 | 3 | 9 |
| [Reference first failure](../../../../evidence/v08/actual-refinement-408/native/baseline-first-failure-complete.atlas) | 661,122 | 365 | 6 | 3 | 9 |
| [Candidate after explicit save](../../../../evidence/v08/actual-refinement-408/native/candidate-after-save-complete.atlas) | 661,322 | 366 | 6 | 2 | 9 |
| [Cold offline final workspace](../../../../evidence/v08/actual-refinement-408/native/cold-final-complete.atlas) | 661,322 | 366 | 6 | 2 | 9 |

The extra record is the explicitly saved Plan version. Its former draft has been published; the other Plan and session-note drafts remain complete. [Every original record, draft, and payload comparison](../../../../evidence/v08/actual-refinement-408/raw/full-native-comparisons.json) is retained.

## 5. Replay meaningful work and retain its complete output

Use the full original input to repeat the work described in the [408 report](REPORT.md):

1. Resume the complete Wednesday Plan draft, continue its long note through native keyboard typing, and use native Undo/Redo. Explicitly save the new version, return, reload, and read the complete note.
2. Open the original image. Operate Fit, 100%, pan, zoom, original download, close, and Escape focus return at phone and desktop widths. Record direct text enlargement and actual browser zoom separately.
3. Export the complete native workspace through the application's native save dialog.
4. Close the entire browser and stop the launcher normally. Reopen the same profile with network disabled before navigating to the local origin, keep the server stopped, and read the saved Plan and original image again.
5. Retain the complete resulting native output and any first failure.

The [404 report](../actual-refinement-404/REPORT.md) contains the preceding broader journeys and two genuinely empty-recipient continuations. The [408 report](REPORT.md) identifies the focused changed-workflow validation and its complete native results.

## Verification provenance

| Step | Recorded status and source |
| --- | --- |
| 408 source overlay production build | Completed once against the complete existing 396 source plus 404/408 overlays. [Build record](../../../../evidence/v08/actual-refinement-408/raw/build-results.json). |
| 408 source TypeScript check | Completed: 1,049 files, zero diagnostics. [Recorded check](../../../../evidence/v08/actual-refinement-408/raw/typecheck-1.log). |
| Matched native Plan editing, explicit save, reload, and viewer operations | Completed in the isolated 408 runtime. [Full report](REPORT.md). |
| Cold browser return with server stopped and network disabled before navigation | Completed. [Cold outcome](../../../../evidence/v08/actual-refinement-408/raw/cold-complete-outcome.json). |
| Full original/final native data comparison | Completed for all four retained 408 outputs. [Full comparisons](../../../../evidence/v08/actual-refinement-408/raw/full-native-comparisons.json). |
| Fresh extraction of the two release archives and execution of this preparation script | Prepared in this file-only follow-up; not executed here. |
| Fresh dependency installation, build, TypeScript check, and runtime using these relative-path helpers | Prepared; not executed here. |
| Repeating the native/zoom/offline work from that fresh portable reconstruction | Remains the next execution step after its build. |

The two small portable helper adjustments are operational path changes. They have been read against the copied original helper files; a fresh portable build/run has no new pass result attached to it.

[Local relative-link checks](PORTABLE-LINKS.md) record the completed-source targets used by this packet. The [408 source freeze](SOURCE-FROZEN.md), [recorded runtime replay](REPLAY.md), original results, and [normal closeout](CLEANUP.md) remain unchanged.

## Publisher handoff

Keep the relative repository layout when publishing this packet. Include this document, `prepare-portable.mjs`, `build-portable.mjs`, `launch-portable.py`, the small `portable-inputs` copies, and the existing source/native/evidence paths linked above. Reuse the existing baseline and catalogue release assets.

The preparation script is the reviewable copy step for an owned extraction. The build and launch commands above are ready for the publisher's next allocated execution slot. Record a subsequent portable rebuild's actual output and workflow results separately from the sealed 408 run.
