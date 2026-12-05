# Neutral fixture setup: Atlas 18 and Kanso 17

This page contains configuration only. Use a fresh private directory and fresh browser contexts. Do not use the production Kanso workspace at port 4310 as test data. Keep the existing services, including docs on 5840, running.

Use one orchestration worker to own the two fixture servers and browser. The available Python is `/home/nvidia/miniforge3/bin/python`; it has Playwright and Pillow. Launch Chromium with `channel="chrome"`. Close the contexts and terminate both owned server children at the end.

## Atlas

Final frontend: `/tmp/atlas-v08/dist-iteration18-final`.
Backend working directory: `/home/nvidia/ping/training-atlas`.
Command: `node --experimental-transform-types scripts/local-server.ts`.

Set these process environment variables:

- HOST=127.0.0.1
- PORT=a freshly chosen free port
- LOCAL_DB=/tmp/NEW_PRIVATE_REVIEW/atlas.sqlite
- LOCAL_WEB_DIR=/tmp/atlas-v08/dist-iteration18-final
- LOCAL_DEV_AUTH_ENABLED=true
- DEV_AUTH_SECRET=a locally generated random test secret
- CODEX_ENABLED=false

Write stdout/stderr to a private log. Wait for the local root URL to respond. Then run:

```text
ATLAS_TEST_URL=http://127.0.0.1:CHOSEN_PORT
/home/nvidia/miniforge3/bin/python /home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py /tmp/NEW_PRIVATE_REVIEW/atlas
```

Pass ATLAS_TEST_URL through the subprocess environment. The helper prints the private `setup.json` path. Read that file privately. Use its storage-state path and fixed clock value to initialize the browser; the keys are `state` and `at`, and its app URL is `baseUrl`. Enable service workers for offline use. Keep credentials and state files in the private directory.

## Kanso

Final frontend: `/tmp/kanso-v08/dist-iteration17-final`.
Command: `node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs`.

Set these process environment variables:

- KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration17-final
- KANSO_V08_DATA=/tmp/NEW_PRIVATE_REVIEW/kanso
- KANSO_V08_PORT=a freshly chosen free app port
- KANSO_V08_PREVIEW=a different free preview port
- KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json

Write stdout/stderr to a private log and wait for the app URL to respond. The normal app is `/`; the supplied long note is `/?note=v12-attention` and the board is `/?note=v12-canvas`. The scene JSON is fixture data. The helper and that scene file may be read for neutral setup.

## Review conditions

Use desktop 1440 x 900, phone 390 x 640, narrow 320 x 568, short 390 x 420, and actual doubled computed text and line height. Use visible controls, your own plausible content, and inspect actual downloaded files. Store evidence in your own assigned evidence scope. Keep all authentication material private.

## Other existing previews

Squoosh: http://127.0.0.1:5954/

Architecture diagram: http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/

Keep these existing servers running. Use a new private browser context for each product.
