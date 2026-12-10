# Training Atlas 437 — reviewer start

## Product and complete workspace

Training Atlas is a daily workspace for planning workouts, recording training, and reviewing personal measurements. Assess the application through ordinary work with the complete native file below. Choose your own order of use and record your first impressions before consulting the author report.

The candidate is frozen in these locations, relative to `/home/nvidia/ping/productive-ui`:

| Item | Path |
| --- | --- |
| Complete application source | `.artifacts/actual-refinement-437/after/atlas-source` |
| Production frontend | `.artifacts/actual-refinement-437/after/atlas-dist` |
| Local launcher | `.artifacts/actual-refinement-437/review-tools/launch-atlas.py` |
| Portable reconstruction | `docs/reviews/v08/actual-refinement-437/PORTABLE.md` and `prepare-portable.mjs` |
| Complete main receiver | `evidence/v08/actual-refinement-437/natives/50-complete-receiver.atlas` |
| Main author workspace | `evidence/v08/actual-refinement-437/natives/32-main-frozen.atlas` |
| Separate 428 continuation | `evidence/v08/actual-refinement-437/natives/60-author428-preserved.atlas` |

The main receiver contains 404 records, seven media entries, and twelve drafts. The main author workspace contains 403 records. The separate 428 continuation contains 383 records, seven media entries, and twelve drafts. These are separate workspaces; restore each into its own empty data directory. Keep the complete native files together with their existing history and media.

## Start a fresh receiver

Use your own writable review scope, an available port, and an empty state directory. The frozen source and frontend can be read directly:

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.22.1/bin/node \
python3 .artifacts/actual-refinement-437/review-tools/launch-atlas.py \
  --dist .artifacts/actual-refinement-437/after/atlas-dist \
  --backend-root .artifacts/actual-refinement-437/after/atlas-source \
  --state YOUR_OWN_EMPTY_STATE_DIRECTORY \
  --port YOUR_AVAILABLE_PORT
```

Open the local origin printed by the launcher. Enter the access details from `access-private.json` inside your state directory privately. Use the application's restore/import controls to load `50-complete-receiver.atlas`; wait for the complete restore to finish before beginning normal work. Use another empty state directory when inspecting the separate 428 continuation.

The frozen build uses existing local dependencies and exercise media through read-only symlinks. `PORTABLE.md` provides the reconstruction path when those local dependencies are unavailable. `SOURCE-MAP.json` identifies the source overlay.

## Review record

Write your own observations and evidence in your review scope. The author decisions, measured pairs, operation record and preserved first failures are in `RESULT.md`, `COMPOSITION-DECISION.md`, `FIRST-FAILURES.md`, and the corresponding 437 evidence directory. Consult them after your initial product review.

Resource closure is recorded in `evidence/v08/actual-refinement-437/closure.json`, `CLOSURE.json`, `docs/reviews/v08/actual-refinement-437/CLOSURE.md`, and `CLOSURE-A11Y.md`.
