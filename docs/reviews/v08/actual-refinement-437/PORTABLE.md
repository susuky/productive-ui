# Training Atlas 437 — complete source and reconstruction

The frozen application source is `.artifacts/actual-refinement-437/after/atlas-source`; the production frontend is `.artifacts/actual-refinement-437/after/atlas-dist`. The local launcher is `.artifacts/actual-refinement-437/review-tools/launch-atlas.py`. `SOURCE-MAP.json` lists the complete changed files relative to the read-only 428 source.

## Run the complete candidate locally

From `/home/nvidia/ping/productive-ui`, choose a new owned state directory and an available port:

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.22.1/bin/node \
python3 .artifacts/actual-refinement-437/review-tools/launch-atlas.py \
  --dist .artifacts/actual-refinement-437/after/atlas-dist \
  --backend-root .artifacts/actual-refinement-437/after/atlas-source \
  --state YOUR_EMPTY_STATE_DIRECTORY \
  --port YOUR_PORT
```

The launcher creates local access details in `access-private.json` inside that state directory. Enter them privately in the application. Restore a complete `.atlas` file through the application's import/restore controls. Use a separate empty directory for each named branch.

## Reconstruct from the published complete baseline

- [Complete baseline source](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz)
- [Original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz)

Place both downloads beside a checkout of productive-ui:

```sh
tar -xzf atlas-refinement-369-full.tar.gz
tar -xzf atlas-exercise-catalog.tar.gz -C atlas-refinement-369
node productive-ui/docs/reviews/v08/actual-refinement-437/prepare-portable.mjs atlas-refinement-369/after
cd atlas-refinement-369/after/atlas-source
npm ci
cd ..
node build.mjs
node atlas-source/node_modules/typescript/bin/tsc --noEmit --project atlas-source/tsconfig.json
```

Use Node 24 and Python 3. The preparation runs the preserved 428 reconstruction, including its earlier complete layers, then copies the full 437 source files from `candidate/` and the launcher from `review-tools/`. The existing lockfile supplies the application's dependencies. Run `review-tools/launch-atlas.py` from the reconstructed `after` directory with `--dist atlas-dist`, `--backend-root atlas-source`, a new state directory, and an available port.

## Complete work

The complete main input and the separate author's branch are retained under `evidence/v08/actual-refinement-437/inputs/`. The original main input has 392 records, seven media entries and twelve drafts. The original author branch has 383 records, seven media entries and twelve drafts, including its 1901-character pending Cedar note.

`natives/32-main-frozen.atlas` is the final main workspace UI export; `natives/31-main-final.atlas` is the complete source restored into the fresh receiver. `natives/50-complete-receiver.atlas` contains the receiver continuation. `natives/60-author428-preserved.atlas` preserves the separate author workspace. `REVIEWER-START.md` points to the final receiver and its operating context. Full values, byte comparisons of original media, actual restore screens, and the OS save dialogs remain with the corresponding evidence. The branches have separate state directories and were never merged.
