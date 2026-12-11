# Reproduce Atlas 503

## Reconstruct the complete source

Use Node 24 and the complete frozen Atlas 500 source as the baseline. Run from the productive-ui repository:

```sh
node docs/reviews/v08/atlas-title-503/prepare-atlas503.mjs atlas .artifacts/native-finishing-480/public-replay500 .artifacts/atlas-title-503/new-public-replay
```

Use a new destination. The helper copies the complete baseline, excluding dependencies, generated output, local state and Python caches, then overlays the three full public owners listed in SOURCE-MAP.json. The executed reconstruction at `.artifacts/atlas-title-503/public-replay` matched every one of the 1,476 candidate files using direct bytes. The tested build is `.artifacts/atlas-title-503/dist`.

The exact alternative patch recipe is PREPARED.json. `apply-prepared.py` applies it to an isolated baseline copy.

## Restore and use the same original workspace

Launch the app against a new empty local data directory, sign in with that instance's own access code, and use **Import existing records**. Open the restore disclosure, select the original supplied Atlas archive, and choose **Confirm or resume restore**. Completion shows 409 records, seven files and 11 drafts.

The private test input is the existing `441-original-active.atlas` from the release-checks native input collection. Browser helper `native-workspace.mjs` and the controller drivers remain local operational material outside the public manifest.

1. Open Today at 1440 × 900 and 390 × 844. Expect 3/5 recorded, Continue workout, and Bench Press 40.5 kg × 8.
2. At desktop width, continue the workout and Log the third Bench Press set once. Resize to 390 × 844. Candidate 503 shows the recorded summary and the next Row Log control.
3. Open and close **3 recorded** at 390px and 320px. Compare the complete title, 44px ellipsis target, expanded inputs and document overflow. In baseline 500, the 320px pointer is blocked by estimated 1RM; keyboard activation preserves that comparison state.
4. In a separate fresh recipient, set 390 × 844 before the Bench Log. Record the third Bench set and inspect the next Row Log without manual scrolling or collapsing.
5. Reload both candidates at 4/5, compare the complete 35 native control values, Log the remaining Row set, Finish at 5/5, reload and open Today.
6. The remaining ten-set session is still active. Its candidate primary action says **Finish workout** and opens that same remaining active session. The just-finished five-set session stays completed.
7. For the rest branch, start the native Row Rest timer before its last Log. The timer stays active and its card stays expanded.

The screenshot paths and conditions are explicit in MATCHED-PAIRS.json and PRIMARY-COMPARISON.json. The original 447 Today frames provide the initial-to-current comparison; strict workout-flow pairs use frozen 500 and 503.
