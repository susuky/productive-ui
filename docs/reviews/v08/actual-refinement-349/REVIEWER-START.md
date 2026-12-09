# Atlas candidate 349 — reviewer entry

Frozen source, built app and tools:
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-349/frozen`

Portable archive:
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-349/atlas-refinement-349-portable.tar.gz`

## Input

Use `inputs/atlas-complete.atlas`: 153 records, three original attachments and three unfinished drafts. The complete earlier 138-record native input is `inputs/atlas-before-349.atlas`; the original 108-record input is `inputs/atlas-original.atlas`. Original files are also in `inputs/originals/`.

## Run an owned copy

Copy the frozen directory into a reviewer-owned directory. Keep all runtime, profile, build and cache files there. Set `ATLAS_REVIEW_ROOT`, `ATLAS_REVIEW_STATE` and the assigned `ATLAS_REVIEW_PORT` to owned locations.

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node python3 "$ATLAS_REVIEW_ROOT/review-tools/launch-atlas.py" --backend-root "$ATLAS_REVIEW_ROOT/atlas-source" --dist "$ATLAS_REVIEW_ROOT/atlas-dist" --state "$ATLAS_REVIEW_STATE" --port "$ATLAS_REVIEW_PORT"
```

Open the origin in a fresh browser profile. Enter a new account name and the local sign-in code from `$ATLAS_REVIEW_STATE/access-private.json` through the product UI. Restore the complete native input from Data and settings. Its original language preference is included.

The local dependency link points to the installed, read-only `/home/nvidia/ping/training-atlas/node_modules`. The portable archive excludes dependencies. On another machine install the source lockfile into the owned copy.

The existing Chrome for Testing is 159.0.8154.6 at `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`. Optional `review-tools/controller.mjs` accepts an owned profile and `--offline`; set `REVIEW_TOOLS_NODE_MODULES=/home/nvidia/ping/productive-ui/node_modules`. Its actions and events are saved under `REVIEW_EVIDENCE_DIR`.

## Static media and build

The local copy links to the unchanged 325 static exercise-media directory. Portable use: download https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz and extract it into the candidate root. Its top-level `atlas-media/` contains all 2,658 files (1,041,328,346 uncompressed bytes). The three user attachments remain inside the native input.

The built app is ready. An optional owned rebuild is `node build.mjs`, using Vite `--configLoader native`, owned output/cache and the relative exercise-media link. See `PORTABLE.md` for setup.

This entry supplies setup and complete native input. Record findings independently.
