# Neutral fixture setup: Kanso 20 and Training Atlas 21

This page supplies configuration for private fixtures. Keep normal user data separate from test data. The normal URLs are http://127.0.0.1:4310/ for Kanso and http://127.0.0.1:3001/ for Training Atlas.

Keep existing services on 3001, 3015, 4310, 5840, 5944, 5954, and 5964 running.

## Kanso

Frontend build: `/tmp/kanso-v08/dist-iteration20-isolated-release`.

Run:

```text
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs
```

Pass these values through the process environment:

- KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration20-isolated-release
- KANSO_V08_DATA=/tmp/NEW_PRIVATE_REVIEW/kanso
- KANSO_V08_PORT=a free app port
- KANSO_V08_PREVIEW=a different free preview port
- KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json

Capture stdout and stderr in the private directory. Wait for the chosen application URL to respond. The app route is `/`; the supplied note is `/?note=v12-attention` and board is `/?note=v12-canvas`. The named fixture helper and scene file contain setup data.

Create original fictional notes and native board objects through the UI. Download exports to the assigned evidence directory and reopen those actual files.

## Training Atlas

Frontend build: `/tmp/atlas-v08/dist-iteration21-release`.

The complete private backend and seed instructions are in [the Atlas fixture setup](../../../atlas/v08/iteration-21/fixture-setup.md).

## Browser setup and cleanup

Use the installed Python at `/home/nvidia/miniforge3/bin/python` with Playwright Chromium `channel="chrome"`. Use fresh private browser contexts with downloads enabled.

Viewport conditions: 1440×900, 1024×768, 390×640, 320×568, and 390×420. For enlarged text, snapshot every visible element's computed font size and line height before applying twice those values in absolute pixels. Preserve each sample and original screenshot.

Own fixture servers and browser contexts in one orchestration worker. Close all contexts and stop only owned fixture processes when finished. Keep authentication material private.

## Initialize the authored note and board in the new fixture

The files in [fixture-data](../iteration-18/fixture-data/) contain fictional prose, titles, a native board file, and a camera value. They contain no account credentials or browser profile.

1. At 1440×900, create a new document through New note. Set its title from titles.json and paste the complete long-note.txt as paragraphs into the empty editor. The first paragraph appears twice in this supplied text; preserve the file as written.
2. Create a separate new whiteboard through Whiteboards → New whiteboard. Set its title from titles.json.
3. Drop the actual observatory-board.excalidraw file on the native canvas. With Playwright, use a DataTransfer containing a File made from the local file's exact bytes and dispatch a drop on the canvas. This invokes the normal native import handler.
4. Record the new board ID from its URL. For the supplied stored-camera starting condition, load observatory-camera.json and set localStorage key kanso-canvas-view-NEW_BOARD_ID to that JSON value in this new private context. Do this only for the newly created board. Reload the desktop board, then operate the viewport changes and navigation journey normally.
5. Create additional native shapes and text through the visible toolbar for the review's own authored journey. Download and reopen the resulting actual files.

This creates independent note/board IDs and storage from scratch. No prior reviewer account, cookies, IndexedDB, or browser profile is needed.

For the text-enlargement condition, include the HTML root and every rendered element in the baseline, use numeric lineHeight where available, and disable transitions with a test-only stylesheet before sampling. Preserve intermediate samples if responsive rendering replaces nodes.
