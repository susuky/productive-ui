# Kanso refinement 40 — isolated operation packet

## Candidate

- Source: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/source-final`
- Build: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/dist-final`
- Before source: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/source-before`
- Before build: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/dist-integrated-actual`
- Precise one-file patch: [kanso-refinement40.patch](kanso-refinement40.patch)
- Original complete workspace: [kanso-workspace-before.zip](../../../../evidence/v08/kanso-refinement-40/original-review/kanso-workspace-before.zip)
- Original complete native canvas: [kanso-canvas-before.excalidraw](../../../../evidence/v08/kanso-refinement-40/original-review/kanso-canvas-before.excalidraw)

## Start a private empty workspace

Choose unused loopback ports and a new private data directory. Ports 20404/20405 were released after this run.

~~~bash
KANSO_REVIEW_SOURCE=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/source-final \
KANSO_V08_DIST=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/dist-final \
KANSO_V08_DATA=/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/independent-review-data \
KANSO_V08_PORT=20404 \
KANSO_V08_PREVIEW=20405 \
node docs/reviews/v08/kanso-refinement-40/empty-fixture.mjs
~~~

Wait for `KANSO_REFINEMENT_40` and open the printed URL in a fresh private browser context. Settings → Import files accepts the original complete ZIP. The empty fixture starts with zero notes and the original import creates 17 notes.

## Native journeys

1. Import the ZIP through Settings. Reload.
2. Use native search (Ctrl+K) to open `採樣路線｜Sampling map｜観測地図 38`.
3. Immediately open the canvas file/actions menu and download `白板 .excalidraw`. Keep that first download.
4. After the scene settles, download again. Compare every field, preserving source-origin differences explicitly.
5. Create a canvas and give it the preparation title `匯入驗收｜Round-trip｜再読込 38`. Its native file menu imports the exact original .excalidraw into this prepared note. Reload and export.
6. Import from a nonempty canvas. The existing content is preserved and the original new-note import flow opens another canvas.
7. At desktop 1440 × 900 and phone 390 × 844 / 390 × 420, use Fit. Apply [text-enlargement.mjs](text-enlargement.mjs) to observe actual 2× HTML text.
8. Select Station B and use Focus. Select the annotation and activate Focus with Enter. Use native two-finger pan to read the long line. Keep native exports before and after viewing.
9. In another fresh browser context, author the original annotation in a new native text object and immediately export. It should use the loaded font's 608 × 75 geometry. Keep first, settled and reloaded files.
10. Open the original long document and child through native search. Full strings and original relations are in [original-inputs.json](../../../../evidence/v08/kanso-refinement-40/original-review/original-inputs.json).

The first candidate and all its failures are retained in `.artifacts/kanso-refinement-40/source-candidate-01`, `dist-candidate-01`, and `evidence/v08/kanso-refinement-40/candidate01`. The final report separates that candidate's cold-authoring regression from the passing final behavior.

## Comparison and source integration

Run the complete saved-file comparison from productive-ui:

~~~bash
python3 docs/reviews/v08/kanso-refinement-40/compare-native.py
~~~

The script compares native fields, every original workspace record, full strings/relations, all common ZIP bytes and recorded typography observations. It retains every raw normalization.

The actual Kanso integration is one file. The final candidate's CanvasEditor is the exact reviewed file; the patch is relative to the preserved before source. The apply check against the actual repository passed, and actual source remained unchanged throughout this task.

## Finish

Close your browser contexts, then send SIGTERM to only the fixture process you started. The launcher closes its database and services. Drain the final process output and exit status.
