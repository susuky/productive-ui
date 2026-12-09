# Atlas 384 — replay

## Candidate and data

Frozen candidate: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-384/after`.

Fixed baseline: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-369/after`.

Matched input for both versions: `after/inputs/complete-input-381.atlas` (284 records, five media, nine drafts).

Completed native workspace: `after/native/final-workspace.atlas` (344 records, six media, eleven drafts). It is the same complete file as `evidence/v08/actual-refinement-384/downloads/07-recipient2-restored-full.atlas`.

The original 233-record 369 input and all inherited native files remain in `after/inputs`. The original fixed baseline retains its older Skill. The after candidate carries the complete 374 Skill.

## Start an independent runtime

Use Node 24.15.0 and Python 3. Work from an owned copy of the candidate. Reuse a compatible dependency directory through a read-only link, or install the supplied lockfile in the owned source. Use an unused port allocated to your task and a new runtime path outside the frozen source.

```sh
cd /path/to/owned/after
NODE_BINARY=/path/to/node24 python3 review-tools/launch-atlas.py \
  --dist "$PWD/atlas-dist" \
  --state /path/to/new/reviewer-runtime \
  --backend-root "$PWD/atlas-source" \
  --port 27318
```

The launcher prints the local origin and the newly generated private access-file path. Read that file locally, use accessCode in the password field, and choose a new account name. Open the origin in a fresh browser profile. The recorded browser was CfT159.0.8154.6. The exercise catalog is linked from the existing shared media directory described in `after/PORTABLE.md`.

The launcher handles SIGINT and SIGTERM by closing its own Node server. Close the browser and its profile normally after saving work.

## Independent review sequence

1. Record the empty interface before importing.
2. Open Data and settings → Import and backup → Restore from complete backup. Choose the complete input, inspect the preview, and confirm.
3. Open an existing workout and its full Notes. At 320/root200, focus Barbell Squat More and press Enter. Read and operate each option. Repeat Session More.
4. Type a continuous sentence at the end of the complete Notes text. Ctrl+Z once, then Ctrl+Shift+Z. Compare with a plain textarea in the same Chrome. Exercise a cursor insertion, a paragraph paste, save and reload, then a separate unsaved draft and reload.
5. Read Analysis at 320, use the chart/date keyboard controls and inspect values. Inspect the empty Traditional Chinese Plans entry. Save and reload English, Traditional Chinese and Japanese, including the Health grip form.
6. Observe Workout and Notes in normal, root200 and body200-fixed-root at 1440, 390 and 320. Record actual computed font sizes/line heights and rectangles. Operate native Chrome zoom at 200% and record its actual CSS viewport and DPR.
7. Complete useful training, then export through the native save picker. Close the entire browser, server and display process; record owned PIDs and ports. Start a new browser at about:blank, set offline before the first app navigation, keep the server closed, and complete another useful training entry.
8. Create two genuinely fresh recipients. Each must export an empty native file before restore. Complete useful plan/training/Notes/draft/media work between them, then export and restore the entire result.

The recorded route is preserved in `controller.mjs`, `steps/`, `actions.jsonl` and the named workflow scripts. They describe the actual UI state transitions and data, so inspect the current page before replaying a locator. Do not replay a successful import or a record mutation merely because a later observation timed out.

## Direct full-value comparison

The existing comparer reads every record, full header and original media bytes. Cross-owner differences are explicit in its report.

```sh
python3 docs/reviews/v08/actual-refinement-384/full-values-compare.py \
  left.atlas right.atlas replay-restore /path/to/owned/evidence
```

For the completed run, `restore1-every-value.json` and `restore2-every-value.json` are strict restore comparisons. `original381-to-final-all-fields.json` and `ancestor369-to-final-all-fields.json` list all deliberate additions and every original changed field. Their companion full-retention reports compare each original keyed header entry and retain the complete added values.

## Rebuild

```sh
cd /path/to/owned/after
node build.mjs
```

The script uses the owned `build.config.mts`, `vite-cache`, `atlas-dist`, `atlas-public-small` and Vite's `--configLoader native`. The product change is the plain nine-file `source.patch`; no dependency tree or new data format was introduced.

## Recorded cleanup

The browser/server/Xvfb closure is in `final-all-browsers-servers-xvfb-closed.json`. Runtime removals and disk measurements are in the cleanup reports. The controller's final exit code and output drain are recorded separately. The frozen candidate, native originals, raw failed observations and relevant traces remain.
