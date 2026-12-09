# Replaying the recorded work

## Material map

- `before/candidate`: complete 356 source, dist and owned build configuration.
- `route-a/candidate`: selected source, dist and owned build configuration.
- `route-b/candidate`: built alternative using the same original input.
- `skill-used`: the complete 60-file design source used for this task.
- `original-native-input.zip`: the original full native input.
- `evidence/private/*.zip`: every native export made during the recorded work.
- `evidence/controller-requests.jsonl`, `controller-results.jsonl`: complete commands and observed outcomes.
- `evidence/collector-first-failures.jsonl`: original unsuccessful observations.
- `tools/read-native-ui.mjs`: reads every note and every native version through UI, downloads each native attachment and compares the complete bytes.
- `tools/compare-native.py`: full native values and archive member comparison.
- `tools/verify-original-preserved.py`: compares the original input against a workspace containing additional new notes; retains the full differences and identifies additions owned by new note IDs.
- `tools/test-document-undo.mjs`: native Yjs undo/redo persistence cases.
- `tools/controller.mjs`: persistent browser controller.
- `tools/controller-first-session.mjs`: the controller version used by the initial long-running session.

## Build and serve

Run from an owned copy with its dependencies available:

```bash
node tools/build-review.mjs route-a
DATA_DIR=/path/to/owned/data node tools/review-runtime.mjs route-a 27054
```

The build configuration keeps Vite's cache and output in the selected candidate directory. The runtime receives an explicit data directory and starts with seed disabled.

## Native comparisons

```bash
KANSO_REVIEW_EVIDENCE=/path/to/owned/evidence python3 tools/compare-native.py original-native-input.zip /path/to/ui-export.zip comparison
```

The evidence directory requires a `private` subdirectory. Export timestamps, source-origin bookkeeping and attachment physical paths are recorded as transport mappings. All other values are compared in full; attachment bytes, document binaries, version binaries and draft files are read directly.

For the final workspace with two additional authored notes:

```bash
KANSO_REVIEW_EVIDENCE=/path/to/owned/evidence python3 tools/verify-original-preserved.py original-native-input.zip frozen/native/final-native-output.zip original-preservation
```

## Browser controller

Provide the browser dependencies and owned profile directory explicitly:

```bash
KANSO_REVIEW_ROOT=/path/to/copy KANSO_REVIEW_EVIDENCE=/path/to/evidence KANSO_PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs KANSO_CHROME=/path/to/chrome KANSO_DISPLAY=:365 node tools/controller.mjs profile-name 27054
```

It accepts one JSON object per stdin line with a `code` string. The code receives `page`, `context`, `cdp`, `snap`, `save`, `metric`, `fs`, `path`, `own`, `ev`, `events` and `execFileSync`. The original complete executed request log preserves the exact UI sequences and IDs.

Send `{"close":true}` to close its browser and Xvfb normally. Server processes are separate and must also exit normally.

For a cold offline run, first prepare the full workspace through the UI, close all owned browsers and servers, confirm their PIDs and ports are gone, then launch the controller with `--offline`. The controller sets both context offline and CDP network offline before its initial about:blank page is navigated. Do not start the server until after the offline reading, edit, reload and export observations.
