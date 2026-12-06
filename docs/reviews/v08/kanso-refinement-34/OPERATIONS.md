# Kanso — neutral UI-only operations packet

## Frozen entry

Frontend: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/dist-candidate-02`

Server source: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/source`

Open the loopback app URL printed by the fixture. The loopback fixture opens directly and does not need a production account.

## Start a fresh fixture

Use a new private data directory and two unused loopback ports. The example uses 19640/19641; the builder's smoke process on those ports has exited.

```bash
env \
  KANSO_REVIEW_SOURCE=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/source \
  KANSO_V08_DIST=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/dist-candidate-02 \
  KANSO_V08_DATA=/home/nvidia/ping/productive-ui/.artifacts/YOUR_NEW_REVIEW/kanso-data \
  KANSO_V08_PORT=19640 \
  KANSO_V08_PREVIEW=19641 \
  KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json \
  node /home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-refinement-34/neutral-fixture.mjs
```

The launcher creates the standard synthetic notebook/document/canvas/database records in that new directory. Keep its returned process handle so it can be closed and its final output drained. Keep browser profiles and downloads in your own task directories.

## UI review task

Declare your own rubric, thresholds and complete original inputs before opening the UI. Record desktop and phone first reactions. Author your own long and short multilingual documents and canvas content through visible controls. Operate daily writing, navigation, saving/reloading, interruption, fresh-session continuity, keyboard and touch interactions, and native file export/import. Compare complete meaningful native fields and relationships.

Use 1440×900, 1024×768, 390×844, 320×568 and 390×420 at normal and enlarged text. For enlarged text, capture HTML and every HTMLElement, apply exactly twice the original computed font size and each originally numeric line height, and record original/requested/actual values. Observe actual rerenders. Keep native appearance unchanged and report nonnumeric line heights as they are.

Use the visible file chooser for imports and real browser download events for exports. Author product work through UI controls. Retain complete files, original screenshots and failed attempts. Seal the independent product judgment before reading source, earlier reviews or builder results.

## Visible controls

The home index opens documents and canvases. The new-note type chooser offers document, canvas and database entries. The document header and tab menus contain note/tab actions. Canvas controls include object creation, note insertion, drawing tools, camera actions and the native file menu. Settings contains workspace import/export.

Use a separate fresh browser profile or context for continuity checks. Stop only your own fixture/browser processes after saving the complete review artifacts.
