# Ordinary122 replay sources

These are exact copies of the implementation, correction and native-proof source files used for ordinary-evolution-122. The original source files, failures, per-stage observations and frozen report remain unchanged.

## Evidence and execution

- The individual native browser helpers were executed to create the recorded evidence in the parent directory.
- `replay-source.py` was executed: all 16 files reconstructed from the original preimages and patch equaled the frozen successor files.
- `replay-proof.cjs` composes the executed helpers into one command. It received a syntax check; this assembled command has not been run end to end.
- The later canonical integration has an executed, separate native replay in `docs/reviews/v08/release-checks/integration-130/canonical/replay122.py`, with its full raw output under `evidence/v08/release-checks/integration-130/canonical122`.
- `driver.cjs` is the original interactive execution harness, archived for provenance. It is not the standalone replay entry point.

## Running the archived helpers

From the repository root, use the existing Node environment with Playwright installed. Serve `docs` at `http://127.0.0.1:19544` (do not stop or replace an existing service there). The source records the exact Chromium executable used on the original workstation in `browser-helpers.cjs`; select an installed Chromium executable in a working copy when reproducing elsewhere.

```sh
python3 evidence/v08/ordinary-evolution-122/replay-source/replay-source.py
node evidence/v08/ordinary-evolution-122/replay-source/replay-proof.cjs .artifacts/ordinary122-proof-replay
```

The browser orchestrator requires a new output directory, uses the original full ordinary117 native files, and visits frozen A/B routes. It creates owned temporary profiles and removes those profiles when finished. Source-patch replay writes its result beside the original evidence; use a working copy if retaining every existing receipt is required.

The original report describes the actual staged execution, failures, native timestamp changes, full text and relationships, true text doubling, and whole-browser offline procedure. These source files add an inspectable replay route; they do not change any score.
