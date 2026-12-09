# Atlas candidate 338 — reviewer entry

Frozen candidate:
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-338/frozen`

Original input: `frozen/inputs/atlas-original.atlas` — 108 records, three original attachments and one plan draft. Original attachment files are also in `frozen/inputs/originals/`.

## Start an owned review copy

Copy `frozen/` into a reviewer-owned directory. Keep runtime, profile, cache and output files in that copy or another reviewer-owned directory. Use a port assigned to the reviewer.

The local `atlas-source/node_modules` link uses the installed, read-only `/home/nvidia/ping/training-atlas/node_modules`. The portable source package excludes dependencies. On another machine, install from `atlas-source/package-lock.json` into the owned review copy.

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node python3 "$ATLAS_REVIEW_ROOT/review-tools/launch-atlas.py" --backend-root "$ATLAS_REVIEW_ROOT/atlas-source" --dist "$ATLAS_REVIEW_ROOT/atlas-dist" --state "$ATLAS_REVIEW_STATE" --port "$ATLAS_REVIEW_PORT"
```

Open the printed origin in a new browser profile. The launcher creates a local sign-in code in `$ATLAS_REVIEW_STATE/access-private.json`. Enter a new account name and that code through the product UI. Restore the original `.atlas` file through Data and settings. The input includes its original language preference.

The existing browser used for this candidate is Chrome for Testing 159.0.8154.6 at `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`; its location was supplied by the root task. Use a reviewer-owned profile. Optional `review-tools/controller.mjs` accepts a profile directory and `--offline`.

## Static exercise media

The local frozen copy links to the complete unmodified 325 `atlas-media` directory. The portable package expects it at `$ATLAS_REVIEW_ROOT/atlas-media/`.

Download: https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz

The media archive has an `atlas-media/` top-level directory: extract it directly into the candidate root. It contains 2,658 original files, 1,041,328,346 uncompressed bytes. Source and dist retain relative `exercise-media` links. The three user attachments remain inside the native input archive.

## Build

`atlas-dist` is ready to run. An optional rebuild uses `node build.mjs` in an owned extracted copy. It uses Vite `--configLoader native`, owned cache/output paths and restores the relative media link. See package `PORTABLE.md` for dependency and optional browser-tool setup.

This entry contains setup and input locations only. Record reviewer findings independently.
