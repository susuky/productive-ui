# Replay Training Atlas 408

All paths below are inside `/home/nvidia/ping/productive-ui`.

## Frozen source and frontend

The candidate frontend is `.artifacts/actual-refinement-408/atlas-dist`. The reference frontend is `.artifacts/actual-refinement-404/atlas-dist`.

The complete candidate source consists of:

1. `.artifacts/actual-refinement-396/after/atlas-source`
2. `docs/reviews/v08/actual-refinement-404/candidate/`
3. `docs/reviews/v08/actual-refinement-408/candidate/`

Later layers replace matching source paths. The 408 layer contains three complete changed files. Its adjacent `source.patch` applies relative to the frozen404 layer.

The archived build reads those source layers directly and reuses public assets from the existing396 distribution. It creates its own compiled frontend without copying the complete source tree or public asset collection.

The commands used for the validated build were:

```bash
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node --experimental-transform-types docs/reviews/v08/actual-refinement-408/build.mjs
```

```bash
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node docs/reviews/v08/actual-refinement-408/check-types.mjs
```

The product reviewer launches the existing frozen frontend. A later implementation uses its own output directory when rebuilding.

## Launch an isolated local instance

Use the existing launcher, an assigned frontend port, and a new state directory in the reviewer's own scope. The backend uses the following port.

```bash
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/markword/.venv/bin/python .artifacts/actual-refinement-396/after/review-tools/launch-atlas.py --dist /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-408/atlas-dist --state /home/nvidia/ping/productive-ui/.artifacts/REVIEWER/runtime-main --backend-root /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-396/after/atlas-source --port ASSIGNED_PORT
```

For the reference, use the same launcher and base with the404 frontend, a different state directory, and a different assigned port pair.

Choose a local account name. The password is the new state's `accessCode` in `access-private.json`. Read that field in memory; keep the other private field out of output.

Use separate persistent browser contexts and new profiles for separate accounts and origins. Different localhost ports in the same context share host cookies.

## Browser and complete native input

Reuse the installed tools:

- Playwright: `/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs`
- Chromium: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`
- Xvfb and xdotool for a separately assigned display and actual native browser controls.

Complete original input:

`evidence/v08/atlas-cold-401/native/original-complete-input.atlas`

It contains 365 records, 6 original media asset records, and 12 unfinished drafts. Import the entire file through Data and settings → Restore from complete backup → Choose complete backup, then confirm the native import and wait for all records, media, and drafts.

Complete backup export uses the native save dialog. Retain the entire output file. Original attachment downloads use the existing download action.

For a cold offline return, close the complete owned browser and stop its server. Reopen the same profile with network disabled before the first navigation.

## Isolation and closeout

Formal Training Atlas and Kanso repositories, candidate396, frozen404, and frozen408 remain read-only during product review. Use assigned ports, display, runtime/profile paths, and evidence scope. Reuse dependencies, assets, and browser binaries.

Use one managed controller. Close owned browsers, servers, and X normally. Drain the controller through completed/exit0 with no unread output. Remove closed rebuildable runtime/profile directories after retaining unique evidence and complete native outputs.
