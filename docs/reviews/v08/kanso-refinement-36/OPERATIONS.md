# Kanso — independent UI operation packet

## Task

Use this application for ordinary writing, organizing, navigation and visual note work. Choose your own realistic short and long inputs and judge the product through its visible interface. Use a separate browser profile and synthetic workspace. Save, reload and reopen work as part of normal use.

## Frozen entry

- Source: /home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/source-frozen
- Frontend: /home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/dist-candidate-02
- Fixture launcher: /home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-refinement-36/neutral-fixture.mjs
- Working directory: /home/nvidia/ping/productive-ui

The launcher uses the frozen server source and frontend. A new fixture contains 14 synthetic notes across four notebooks, including documents, a canvas and a reading database.

## Start a private workspace

Choose two unused loopback ports and a new private data directory. The following ports were released after the setup smoke run; check availability when starting your own task.

~~~bash
KANSO_REVIEW_SOURCE=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/source-frozen \
KANSO_V08_DIST=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/dist-candidate-02 \
KANSO_V08_DATA=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/independent-review-data \
KANSO_V08_PORT=20010 \
KANSO_V08_PREVIEW=20011 \
KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json \
node /home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-refinement-36/neutral-fixture.mjs
~~~

Wait for KANSO_V12_FIXTURE in stdout, then open http://127.0.0.1:20010 in your new private browser profile. The fixture opens directly without an account sign-in. Its files stay under the selected private data directory.

## Visible controls

- The kanso brand opens the workspace index.
- The navigation column and workspace search open existing notes.
- New note and its adjacent type selector create documents, canvases and databases.
- A note’s existing action menu exposes organization and export controls.
- Canvas tools, selection, editing, zoom, pan, Fit, Undo and Redo use the existing native controls and standard keyboard/touch input.
- Settings contains native workspace import/export. Canvas file actions expose native .excalidraw import/export through file choosers/downloads.

Use complete native files when transferring work. Keep your original inputs, screenshots, downloads and observations in your own scope.

## Finish

Close your browser contexts. Send SIGTERM to the fixture process you started; the launcher closes its database and services. Read the final process output and exit status. Keep other tasks’ processes running.
