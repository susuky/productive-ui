# Atlas120 integration handoff

## Exact source set

Use [source-manifest.json](source-manifest.json) and [source.patch](source.patch). The four destination paths are:

1. apps/web/src/pages/Training.tsx
2. apps/web/src/pages/Training.css
3. apps/web/src/components/SetLogger.tsx
4. apps/web/src/components/SetLogger.css

Each final source is under /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-120/source at the same relative path. Each retained actual-source preimage is under /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-120/preimages. Direct byte equality against the actual source passed at final freeze.

The final compiled frontend is /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-120/dist-frozen.
The initial frozen frontend is /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-120/dist-frozen-initial.
Root owns applying these four files, archival, integration, build/deployment and the next independent review.

## Neutral next-review runtime

The copied neutral launcher is unchanged from reviewer115. It reads the backend source and frontend/media, and creates its own empty DB/auth files in the requested new owned workspace. It contains no builder evaluation.

```bash
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-120/start-thin-runtime.py \
  --workspace .artifacts/NEW_REVIEW/runtime-main \
  --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-120/dist-frozen \
  --source /home/nvidia/ping/training-atlas \
  --port 24232
```

Authentication remains in that workspace's private local-development-access.json. Use the native sign-in and native .atlas import. The canonical original fixture is evidence/v08/atlas-cold-115/native-original.atlas.

## Replay

Run this as the single managed Python driver, with runtime/browser children beneath it. Use a new empty owned workspace:

```bash
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-120/replay-candidate.py \
  --workspace .artifacts/atlas-evolution-120/replay-new \
  --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-120/dist-frozen
```

The replay uses dedicated ports 24233 and 24232. It writes outputs into the new workspace, uses native UI import/authoring/export, compares complete payloads, performs the note keyboard journey, and closes both runtimes/browsers before a new offline browser navigates. It reuses the exact executed measurement, note, payload-comparison, full-UI-readback and offline helpers.

The original prepare/refine/build/freeze scripts retain the actual implementation history. Frozen evidence is the handoff; the standalone replay writes new evidence elsewhere.

## Follow-up reproduction

For the reachable mixed case, import the native followup-native-mixed-fixture.atlas (21 records) through the native restore UI in a separate empty owned account. Open Session A. The first block is the original weight/reps squat; the second is Atlas120 mixed hold, configured weighted_time and retaining its previous reps. At 320×568 non-root 2×, use followup-measure.py to capture these two rows. Native Tab order is weight → time → repetitions → RPE. The tested first mixed row values are 35 / 30 / 12 / 7.

The initial and final scope patch is [followup-scope.patch](followup-scope.patch), with retained before/after native screenshots and [followup-results.json](followup-results.json).

## Validation artifacts

- report.md and results.json: conclusions and evidence links.
- benchmarks.json: full matched primary matrix; original matrix source identified explicitly.
- native-differences.md: every record, stream-header and envelope difference.
- candidate-checks.json / followup-candidate-checks.json in evidence: passing build/typecheck.
- cleanup.json in evidence: browser/process/port closure and actual df-h usage.
- initial-freeze directories: original frozen source, manifest and results.
