# Atlas note save/reload reproduction — actual-cold-252

Sealed product verdict: 81/100, daily use No, world class No. This reproduction refers to the frozen Atlas dist used in this review.

## Native setup

Use an independent Productive UI backend copy, an empty private data directory and fresh persistent browser profile. Import `evidence/v08/actual-cold-252/native/atlas-after-review.atlas` through Data and settings → Import and backup → Restore from complete backup. The native file contains 91 records and 3 originals.

The historical review ran on private port25134 and browser CDP25137. Those processes are now closed. Historical launch scripts026 and029 referenced real backend source and must first be retargeted to an independent backend copy for future execution.

## Exact record and controls

- Existing workout: **Lower A — leave this plan unfinished**
- Native record kind: `sessions`
- Native record id: `e9367b37-f308-4a03-bfe6-051f4db062db`
- Field: `data.note`
- UI route: `/#/train?session=e9367b37-f308-4a03-bfe6-051f4db062db`
- Open control: accessible label **Workout notes**
- Editor: visible textarea
- Commit control: button accessible name exactly **Save**

The session is unfinished with0 performed sets. Do not log new sets for this reproduction.

## Failure

1. Workouts → named existing workout → Workout notes.
2. Read existing textarea content and append `\nReview 252: save acknowledgement timing.`.
3. Click **Save**.
4. The modal closes. Read visible page text: **Active / Saved locally / 0 sets recorded**.
5. Immediately reload.
6. Wait900ms after reload, reopen Workout notes, read textarea.
7. Appended marker is absent. Later settled observation also finds it absent.

The first attempt used marker `Review 252: next edit after native restore.` and also lost it. Repeating that edit but waiting approximately900ms after Save before reload retained the marker.

## Recorded evidence

- Script034: first immediate-reload failure.
- Script035: waited-save success.
- Script036: second immediate-reload failure, with visible Saved locally captured before reload.
- Script037: later settled observation; failed marker remains absent.
- `atlas-rapid-save-observation.json`: status text and results.
- `fresh-restore-results.json`: chronological observations kept together.
- Screens066,068,069: first failure and waited-save success.

No implementation diagnosis was made. The observed defect is a save acknowledgement that arrives before the new note is durable enough for immediate reload.

## Operational helper linkage

Atlas helper `docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py` launches `scripts/local-server.ts` with cwd `/home/nvidia/ping/training-atlas`. Kanso helper `.artifacts/actual-cold-244/kanso-runtime.mjs` imports `/home/nvidia/ping/kanso/server/index.mjs`. The review configured private state paths under `.artifacts/actual-cold-252`; no real repository writes, Git/config/dependency changes or actual service restart commands were issued.

Future runs require independent backend copies. The recorded product scores are unchanged by this scope correction.
