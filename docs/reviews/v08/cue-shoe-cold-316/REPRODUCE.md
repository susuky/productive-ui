# Reproducing review 316

## Environment and entry points

Working directory: `/home/nvidia/ping/productive-ui`.

Candidate sources are the complete static applications referenced by the two neutral `REVIEWER-START.md` files under `docs/reviews/v08/cue-shoe-refinement-310/{cue,shoe}`. The review did not modify those files or their inputs.

The observed runtime was Chrome 152.0.7977.82, Playwright 1.65.2, Linux, Xvfb :316, browser language en-US, browser timezone Asia/Taipei. The reviewer-owned app ports are 26280 and 26281, and Chrome CDP ports are 26282 and 26283.

## Exact action record

`evidence/v08/cue-shoe-cold-316/raw-events.jsonl` contains every browser-controller command, every original failure, the launch arguments and PIDs, profile-before-launch observations, native downloads, network failures and process closure observations.

The controller itself is `.artifacts/cue-shoe-cold-316/controller.mjs`. Each command is a JSON line containing an ID and the JavaScript action against the explicitly supplied controller API. It uses Playwright's native locators, keyboard, file inputs, download events and Chrome CDP.

The complete action record includes the unsuccessful selector and timing attempts. Those remain useful for replaying the reviewer session; success of an individual command is separate from the completed user outcome recorded in the report.

## Replay to new profiles and output directories

After the original cleanup has completed and its four ports and Xvfb display are free:

```sh
python3 .artifacts/cue-shoe-cold-316/replay-recorded-actions.py
```

The replay runner creates a timestamped subdirectory under the review's existing artifact and evidence directories. It replaces the review output prefix in the controller and recorded commands, so existing profiles and evidence remain untouched. Every application profile starts empty in that new run. Candidate input/source paths remain read-only.

It feeds the recorded actions in order, records both success and original-style failures, and closes the controller input at the end. The controller then closes its owned Chrome processes, HTTP servers and Xvfb. Browser timing and generated history timestamps may differ in a replay. The sealed first-impression prose and subjective scores remain the original reviewer's observations.

For stepwise reproduction, launch the controller with Node and send selected command JSON lines from `raw-events.jsonl` in their recorded order. Continue after each command's result; inspect a failed action's actual UI state before following its recorded correction.

## Data comparison

The completed review's complete-data and original-media comparisons can be rerun without starting any browser:

```sh
python3 .artifacts/cue-shoe-cold-316/compare-native.py
```

This compares all native JSON values, export bytes, complete source strings, original media payload bytes and native handoff content. It creates no hashes, checksums or fingerprints. Its output is `evidence/v08/cue-shoe-cold-316/complete-native-comparison.json`.

Native transfer checkpoints, original-photo downloads and native customer documents are all retained in the evidence directory. First-run failed observations remain in their original files.
