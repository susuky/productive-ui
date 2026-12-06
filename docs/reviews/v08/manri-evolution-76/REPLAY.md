# Reproduce MANRI evolution76

The complete scripts are in [replay](replay/). Run from the existing Productive UI repository with its frozen5 baseline and the complete authored evidence present. The portable product ZIP is independent of this test environment: extract it and open `manri-refinement-6/index.html`.

## One command

```sh
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/manri-evolution-76/replay/run.py
```

This finite runner stages the provided scripts into the owned task folder, rebuilds the two compositions and frozen6, operates the complete native journey, runs all four responsive sizes and isolated share cases, then packages and opens the actual ZIP offline. It closes each browser and removes its temporary profiles. It preserves frozen5 and canonical photography. Evidence from a rerun replaces evolution76 replay outputs; use a separate copy of the task's evidence folders if retaining multiple runs.

The configured Python has Playwright installed. The browser executable is `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`; Node is `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`. Product URLs use the existing docs preview on **127.0.0.1:19544**. The runner does not start or stop that shared preview.

## Step-by-step commands

```sh
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/compose.py
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/composition-replay.py
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/implement.py
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/finalize-mailto.py
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/functional-replay.py
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/responsive-replay.py
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/platform-replay.py
/home/nvidia/ping/markword/.venv/bin/python .artifacts/manri-evolution-76/package-final-replay.py --package-only
```

The one-command runner recreates the owned frozen6 directory from frozen5 before these stages, avoiding repeated CSS or cache-version edits. Running `package-final-replay.py` without `--package-only` also reruns the complete final native journey. The recorded final run used that mode once, then resumed only the package step after correcting an image-loading observation assumption.

## Scripts and outcomes

| Script | Work performed |
|---|---|
| compose.py | Creates two small actual compositions, referencing frozen5 media, using full original data. |
| composition-replay.py | Visually captures frozen5 and both compositions, imports the entire fixture through a native chooser, checks all ten form values and records inquiry/gallery/plan geometry. |
| implement.py | Creates frozen6 from the selected composition, adds complete delivery behavior, local brand direction and offline cache changes. |
| finalize-mailto.py | Uses a literal recipient @ separator; updates the cache query/version; retains the original full handoff attempt. |
| browser_helpers.py | Launches owned persistent profiles, opens native choosers/downloads, captures screenshots and measures every nonroot element at genuine 2× size. |
| functional-replay.py | Full middle edit and native Undo/Redo, malformed/wrong-schema import, valid import Undo, clipboard, mailto, EML parsing, three whole-browser offline opens, complete fresh native transfer. |
| responsive-replay.py | 1440×1000, 390×844, 320×844 and 390×480; normal and doubled text, dynamic replacement, edit, Undo, contact/date controls, gallery/photo/handoff/service states. |
| platform-replay.py | Visible authoring of all fields and ordered references, photo navigation, four isolated Web Share API boundary cases with full payload/native comparisons. |
| package-final-replay.py | Syntax and repository checks, source diff, full preimage/product ZIPs, extracted file:// offline import/edit/save/whole-browser reopening, final screenshots. |

## Complete inputs and comparisons

The task retains the complete original multilingual inputs under `evidence/v08/manri-evolution-76/`:

- `photography-authored-original.json`
- `photography-followup-original.txt`
- `photography-transfer-followup-export.json`

The scripts never shorten these values. Complete exports, clipboard text, email body/attachment, isolated share text/files, middle-edit states and every native comparison remain in that evidence directory. The final transfer comparison contains all 14 source and restored values, including the two natural receiving-save timestamps.

The share cases replace only the platform API boundary in separate test contexts. Application data enters through visible UI and real choosers; the tests do not write draft state through storage or an application API. Actual mailto activation, native EML/JSON downloads and clipboard operations are exercised in the ordinary browser.

## Evidence anchors

- `functional-complete.json`
- `native-middle-undo-redo.json`
- `native-import-normal-and-abnormal.json`
- `actual-mailto-handoff.json`
- `actual-email-file-comparison.json`
- `native-fresh-transfer-comparison.json`
- `responsive-matrix-complete.json` and all `*-fonts.json`
- `isolated-share-contract-results.json`
- `portable-package-replay.json`
- `source-and-package-inventory.json`
- `package-failed-attempt1.json` and its original script
- `execution-attempts.json`
- `cleanup.json`

All finite commands must finish and their output must be drained. When the shared runner rejects a request before providing a process ID, no command has started. An unknown execution result is followed through the same job/process instead of launching a duplicate.
