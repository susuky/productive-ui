# Training Atlas 414 — complete reconstruction

Use the complete existing source archive, original exercise catalogue and ordinary source overlays. The final 414 source was assembled, installed, built, typechecked, launched and used with a complete native import in an independent portable directory.

## Existing downloads and layout

- [Complete baseline source](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz)
- [Original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz)

Place these beside a checkout of productive-ui:

~~~sh
tar -xzf atlas-refinement-369-full.tar.gz
tar -xzf atlas-exercise-catalog.tar.gz -C atlas-refinement-369
node productive-ui/docs/reviews/v08/actual-refinement-414/prepare-portable.mjs atlas-refinement-369/after
cd atlas-refinement-369/after/atlas-source
npm ci
cd ..
node build.mjs
node atlas-source/node_modules/typescript/bin/tsc --noEmit --project atlas-source/tsconfig.json
~~~

Node 24.15.0 and Python 3 were used in the recorded replay. The preparation script calls the existing 408 preparation, which applies the 384, 396, 404 and 408 complete changed-file layers to the baseline. It then applies 414 candidate-shared and candidate, in that order, and copies their public asset into atlas-public-small. Dependencies remain pinned by the supplied lockfile.

The resulting tree contains:

- after/atlas-source — complete application source.
- after/atlas-dist — built application.
- after/atlas-public-small — small runtime assets, including the new equipment photograph.
- atlas-media — the original 1,329 JPEG and 1,329 GIF catalogue files.
- after/atlas-dist/exercise-media — relative link to ../../atlas-media.

The [asset provenance](ASSET-PROVENANCE.md) records the new photograph's generation and use.

## Start a genuinely empty runtime

From atlas-refinement-369/after:

~~~sh
NODE_BINARY=node python3 review-tools/launch-atlas.py \
  --dist atlas-dist \
  --state ../../atlas-runtime-414 \
  --backend-root atlas-source \
  --port 28036
~~~

Choose an available local port and your own state directory. The launcher writes a private access file in that directory. Use its accessCode privately with a local account name in the application's normal entry.

To import full work, open Data and settings → Restore from complete backup → Select complete backup → Confirm or resume restore.

Two complete native files are retained:

| Native work | Records | Media entries | Plan drafts | Session-note drafts | Bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Original 412 continued work](../../../../evidence/v08/atlas-cold-412/native/atlas412-complete-recipient-continued.atlas) | 379 | 7 | 3 | 10 | 673,914 |
| [414 actual continued work](../../../../evidence/v08/actual-refinement-414/natives/42-complete-final.atlas) | 383 | 7 | 2 | 10 | 678,579 |

The original input was imported through the portable runtime's native UI. The complete original 1,256-character Plan draft was opened in both reference and reconstructed candidate. The final output comes from the author's actual continued native workspace, including a saved 1,442-character Plan note and a saved reading period.

## Executed evidence

[Portable preparation and production build](../../../../evidence/v08/actual-refinement-414/35-portable-preparation-and-build.json) records final preparation, selected build, independent portable build and full portable TypeScript check, all exit 0. Fresh baseline extraction and npm installation are recorded in evidence 14.

The [matched Plan comparison](../../../../evidence/v08/actual-refinement-414/41-final-matched-plan-comparison.json) uses the same full input and complete note in the baseline and independent portable runtime. The [home and asset observation](../../../../evidence/v08/actual-refinement-414/44-matched-home-and-assets.json) records actual loaded catalogue images and fonts. The [Journal operation](../../../../evidence/v08/actual-refinement-414/45-final-journal-native-controls.json) records all eight view selections and native date focus at 320px with 200% text.

[Full native value comparison](../../../../evidence/v08/actual-refinement-414/43-complete-native-values.json) retains original and final full values, explicit changes, all remaining drafts and direct original payload-byte comparisons. Its media metadata counterpart is in the Journal evidence linked above.

The first driver process failed on a stale file-chooser label while the portable application was already running. That failed process and its actions remain recorded. The resumed controller reused the actual saved profiles and state, selected the observed native file input, completed import and continued the same work. This is an executed recovery, with the initial failure retained.

## Product assessment

[REVIEWER-START.md](REVIEWER-START.md) is the neutral cold reviewer entry. [REPORT.md](REPORT.md) contains the author's changes and measured comparisons. Earlier 408/412 and initial 417 verdicts remain attached to their original products; this reconstruction supplies no new independent score.
