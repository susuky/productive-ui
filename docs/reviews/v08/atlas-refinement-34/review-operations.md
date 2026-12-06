# Training Atlas — UI operations

## Review environment

Use an isolated instance with a separate database, private development credentials and an owned port. The builder's runtime databases contain synthetic records and remain available as copy sources. Create a new copy; keep the originals intact.

- Candidate frontend: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-34/dist-frozen`.
- Reference frontend: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/dist-frozen`.
- Existing backend source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/backend-candidate`.
- Synthetic fixture database: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-34/runtime/atlas.sqlite`.
- Launcher example: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-34/start-runtime.py`. Supply your own database path, frontend path, port and development access code.
- Synthetic account in the copied fixture: `river.cedar.33`.
- The fixture date is `2026-12-06`. Open `/#/nutrition?date=2026-12-06&from=2026-12-06` after signing in.
- Full fixture: [native rows](../../../../evidence/v08/atlas-refinement-34/native-before-complete-records.json), [authored inputs](../../../../evidence/v08/atlas-refinement-34/fixture-inputs.json).

The instance uses `LOCAL_DB`, `LOCAL_WEB_DIR`, `LOCAL_DEV_AUTH_ENABLED=true` and a private `DEV_AUTH_SECRET`. Keep production services, authentication and databases intact. Ports 19210 and 19211 are released at builder handoff.

## UI work

Read the nutrition diary at 390 × 844 and 1440 × 1000. Identify all daily nutrient names, values and units, then open the saved meal. Use the existing date-options control to change the intake scope and return to food. Inspect the full meal title and return to the diary.

At 390 × 500, enlarge text to 2× using the installed Productive UI `text-enlargement.mjs` helper. Capture all connected HTMLElements, including the HTML root, numeric line heights and native appearance. Read both nutrient rows using ordinary scrolling, operate date options and open the saved meal. Preserve the observation after a rerender before taking a fresh enlargement snapshot. Record the actual visible controls and any browser errors.

Use a fresh browser context for each reference/candidate run, the same fixture and route, settled fonts/data, and identical viewport and scroll. The phone captures use Chromium mobile emulation with touch; desktop uses the ordinary desktop context.
