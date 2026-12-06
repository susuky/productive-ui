# Training Atlas: neutral UI operations

This packet supplies a local application, complete synthetic records, and navigation instructions for a fresh review. Read this file independently of the builder report.

## Start an owned runtime

Source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-36/source`

Frontend: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-36/dist-frozen`

The launcher copies the source, frontend, and synthetic SQLite fixture into a new private workspace. Choose an available owned port and a new workspace path:

```sh
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-36/start-review-runtime.py --workspace /home/nvidia/ping/productive-ui/.artifacts/your-atlas-review --port 19214
```

The terminal process becomes the local server. Its complete output is in the new workspace's private runtime.log. The local access code is in its private local-development-access.json; read it into the browser automation process without publishing its value. Sign in with account `daily.cold.35`. The service binds only 127.0.0.1. Close the process and browser when finished.

By default the complete original fixture is used. To use the verified final fixture, add `--fixture /home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-36/fixtures/verified-final.sqlite`. To start empty, use `--empty` and choose a new synthetic login.

## Authored content

The fixture has date 2026-12-06 and locale Traditional Chinese. Its complete author input is `evidence/v08/atlas-refinement-36/original-inputs.json`. Its complete native rows are `original-complete-native-records.json` in the same directory.

The saved session is 雨後力量 · Session 35, with two exercises and five live sets. The complete text includes Chinese, English, Japanese, and the ATLAS-END-35 marker. The saved meal includes the complete note ending MEAL-END-35. Use the provided whole strings when replaying authoring.

The initial synthetic fixture already contains a saved workout and meal. For an authoring journey, use a separately owned empty fixture and the complete inputs, including corrections. Inspect native data through the application's normal data-export entry.

## UI entry points

- Today is the initial tab. Open its workout action or title.
- Training is in the main navigation. Its history includes the saved session. The existing workout toolbar exposes notes/settings and More. Set rows expose their record/edit controls. The exercise picker supports typed search.
- Nutrition is in the main navigation. Use date arrows and date options to reach 2026-12-06. Open the saved meal and choose its edit action. The editor includes notes, Save, Close, and More.
- Settings → Data contains the native Create backup and Download controls.
- Test a fresh sign-in using a new browser context with empty local storage and IndexedDB.

Use actual pointer, keyboard, save, close, and reopen interactions. Capture observed results and native exports. Keep your own observations and all failed probes in your own evidence directory.

## Viewports and text

Use desktop 1440 × 900 and phone 390 × 844. For the short meal editor use 390 × 420 with actual text enlargement. For matched fixture-date views, the browser clock may be fixed to 2026-12-06; leave the native authored dates unchanged.

The existing helper is `/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/text-enlargement.mjs`. Install its exports into the page, call `await enlargeText(2)`, and capture `await observeEnlargedText(label)` after rendering settles. Include every connected HTMLElement, HTML, numeric line-height, and native appearance in the observation. If reopening creates new elements, restore and capture a fresh complete original set before enlarging again. The helper's `restoreText()` returns the original text sizes.

The existing workspace meter is `skills/productive-ui/scripts/measure-workspace.mjs`. Supply the actual target selectors and save the full observations alongside screenshots.

The installed Playwright runtime is `/home/nvidia/ping/markword/.venv/bin/python`.
