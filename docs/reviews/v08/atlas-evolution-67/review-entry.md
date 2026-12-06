# Atlas67 fresh review entry

Repository: /home/nvidia/ping/productive-ui

Before frontend:
 /home/nvidia/ping/productive-ui/.artifacts/release-integration-49/atlas/dist-review61

After frontend:
 /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-67/dist-frozen

Complete native fixture:
 /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-67/originals/complete61-source.atlas

Complete author originals:
 /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-67/originals/author-original-complete.json

Native source records and expected61 values:
 /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-67/originals/atlas-native-source-records.json
 /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-67/originals/atlas-expected-final-complete.json
 /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-67/originals/atlas-native-record-relations.json

## Launch empty runtimes

Run from the repository root. Use a fresh workspace name for each launch.

    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-refinement-44/start-review-runtime.py --workspace .artifacts/atlas-evolution-67/review-before-fresh --port 22567 --dist /home/nvidia/ping/productive-ui/.artifacts/release-integration-49/atlas/dist-review61 --empty

    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-refinement-44/start-review-runtime.py --workspace .artifacts/atlas-evolution-67/review-after-fresh --port 22568 --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-67/dist-frozen --empty

Use http://127.0.0.1:22567/ and http://127.0.0.1:22568/. Each runtime writes its own local-development-access.json inside the selected workspace. Read its accessCode into the login password field and use a new synthetic account name.

Open 資料與設定 → 匯入與備份 → 從完整備份還原. Select complete61-source.atlas and confirm. The UI should show 16 restored records.

The original scene has one session, three exercises, three blocks, six set records, and three meal records. The 24 relationship edges connect the blocks and sets to their original session and exercises.

## Replay

The syntax-checked replay assembles the executed browser helpers into one reproducible entry point. It launches its own empty runtime, imports the complete native fixture through the UI, captures ordinary/genuine2× matrices, checks native Undo for the candidate, re-exports the data, and closes its runtime and browser.

    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-67/replay-ui.py --variant before --run-name replay-before-01 --port 22567
    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-67/replay-ui.py --variant after --run-name replay-after-01 --port 22568

## Integration inputs

- source-manifest.json — all 14 exact source paths and before/after locations.
- candidate.patch — unified diff.
- evidence/v08/atlas-evolution-67/source-before/ — source preimages.
- evidence/v08/atlas-evolution-67/source-after/ — candidate afterimages.
- validation.json — final 90-test, typecheck, and build results.

The full implementation report is candidate-report.md. Existing raw execution is in evidence/v08/atlas-evolution-67/commands.jsonl and results.jsonl.
