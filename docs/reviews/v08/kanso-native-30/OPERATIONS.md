# Kanso UI-only operating packet

## Assignment

Use the actual frozen application to make your own daily-use and product-quality judgment. Before opening the interface, write your own criteria and complete original multilingual inputs. Record your first desktop and phone reactions, then use the product through visible controls.

Write realistic long titles and complete paragraphs as well as short titles. Exercise navigation, continuing an interrupted task, saving and reloading, fresh browser sessions, and actual native export/import. For canvas work, operate selection, movement, editing, Undo/Redo, keyboard and touch input, and camera gestures. Compare complete native fields, IDs, and relationships after import.

Use 1440 × 900, 1024 × 768, 390 × 844, 320 × 568, and 390 × 420 at normal and enlarged text. For enlarged text, capture HTML and every HTMLElement before applying exactly twice each original computed font size and each originally numeric line height. Record original/requested/actual values and observe again after rerenders. Preserve native appearance and report nonnumeric line heights as observed.

Keep all original inputs, downloads, screenshots, unsuccessful attempts, and subsequent corrections. Operate the frozen frontend without rebuilding it. Seal the UI judgment before inspecting frontend implementation or other review material.

## Frozen frontend

`/home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/dist-candidate-04`

Root may provide the corresponding merged deployment entry. Use the precise frontend path supplied for the review.

## Independent fixture

Create a new private directory and use unused loopback ports. **19120 / 19121** are example ports; use your own available pair if they are occupied. The following bootstrap creates synthetic documents, notebooks, links, a canvas, and a reading list in the supplied private data directory.

From `/home/nvidia/ping/productive-ui`:

```sh
env \
  KANSO_V08_DIST=/home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/dist-candidate-04 \
  KANSO_V08_DATA=/home/nvidia/ping/productive-ui/.artifacts/REVIEWER_ID/kanso-private-data \
  KANSO_V08_PORT=19120 \
  KANSO_V08_PREVIEW=19121 \
  KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json \
  node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs
```

Replace `REVIEWER_ID` with your own task directory. The data directory must be new. Open `http://127.0.0.1:19120` in your own fresh browser profile. The loopback fixture opens without an account form.

The bootstrap script may be inspected as needed to launch it. Author all subsequent review work through the visible application controls. Keep runtime data and browser profiles private, and save public observations in your own assigned evidence directory.

At completion, drain downloads and close only your own browser contexts and fixture process. Preserve the frozen frontend.
