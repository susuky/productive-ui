import shutil,json,html
G=D275/'gallery';G.mkdir(exist_ok=True)
shutil.copy2(E275/'native-transfer-before/transfer-before.png',G/'mobile-list-transfer-before.png')
shutil.copy2(E275/'native-transfer-after/transfer-before.png',G/'mobile-list-transfer-after.png')
(D275/'mobile-transfer.html').write_text('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Stillwork mobile-list Transfer — native before / after</title><style>body{margin:0;background:#f5f3ed;color:#243a2c;font:16px/1.6 system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:24px}h1{font-size:2rem;line-height:1.2}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}figure{margin:0;min-width:0}img{max-width:100%;height:auto;border:1px solid #d0d7cb}figcaption{font-weight:650;margin-bottom:10px}p{max-width:75ch}a{color:#24563c}@media(max-width:600px){.pair{grid-template-columns:1fr}main{padding:16px}}</style></head><body><main><h1>Transfer stays in the phone work row</h1><p>Same native 390 × 844 document list and complete imported workspace. Before: Transfer was inside a display:none heading. After: its 44 × 44 control sits beside search and New. No additional row. The original cleanup, draft retention and native export checks now complete.</p><div class="pair"><figure><figcaption>Before</figcaption><a href="gallery/mobile-list-transfer-before.png"><img src="gallery/mobile-list-transfer-before.png" alt="Original phone document list with no reachable Transfer entry"></a></figure><figure><figcaption>After</figcaption><a href="gallery/mobile-list-transfer-after.png"><img src="gallery/mobile-list-transfer-after.png" alt="Phone document list with Transfer in the existing search and New row"></a></figure></div><p><a href="NATIVE-CORRECTION.md">Source and executed checks</a> · <a href="RESULTS.md">Release evidence</a></p></main></body></html>''')
(D275/'NATIVE-CORRECTION.md').write_text('''# Native editor test alignment and mobile Transfer correction

The original Check workflow run 48051820963 failed eleven editor scenarios after formatted editing became the default. `#note-body` is the explicit Markdown-source mode; formatted content is now editable by default. Tests now use the visible Markdown source command where exact Markdown assertions are required, the Documents picker for document selection, and the current Outline menu. The complete saved content, drafts, Undo/Redo, failed-storage state, native exports, reload and mobile flow assertions remain. A new native default-formatted-edit test exercises ordinary keyboard input, Save and reload at 1440 and 390.

## Actual product failure exposed by the unchanged user flow

The qualified local suite passed 24 of 25 editor/inbox tests and exposed a separate real defect. On the 390px document list, the Transfer summary was inside `.heading-actions`, whose containing `.workspace-heading` had `display:none`. Its actual dimensions were 0 × 0. The captured original failure remains in `evidence/v08/release-checks/integration-275/native-transfer-before/`.

`placeTransfer()` now uses the existing `.notes-list-head` on a phone document list. The native control is 44 × 44 and shares search/New. The exact failed landing-to-workspace cleanup flow now completes; the imported pending document remains intact. [Unaltered native comparison](mobile-transfer.html).

The responsive regression checks also require a visible, reachable 44px Transfer entry before opening phone documents at 320, 390-short and other existing viewport cases.

## Executed source and verification

The isolated working snapshot came from `1bb4df9d9263f8ec6f36f4594baeaf681fcc54e9`, with only these recorded source overlays:

- `scripts/verify-demo.mjs` — current visible interactions, complete preserved assertions, default formatted editing coverage and phone-list Transfer regression.
- `docs/demo/demo.js` — place Transfer in the existing phone list work row.
- `docs/demo/index.html` — request the updated JavaScript version.

The existing complete `npm test` command exited 0 in that isolated snapshot: demo, quality, arena, product case viewer, studies, margin design, queue journeys and festival. Demo passed 25/25, quality 14/14 and arena 4/4; subsequent verifiers also completed. Its original full log and exact overlays are under `evidence/v08/release-checks/integration-275/native-suite-qualified-3/` and the adjacent `.log` file. The final added responsive assertion is exercised separately under `native-responsive-final/` and by the committed CI workflow.

The initial setup failure, omitted-static-asset diagnostic, original hidden-Transfer failure and corrected native executions remain preserved. Source snapshot reports copied before a stopped chain reached a verifier are historical source artifacts; only the actual executed command log and its completed native measurements establish that attempt's outcome.

The formal Training Atlas and Kanso applications were not modified by this correction.
''')
p=D275/'RESULTS.md';s=p.read_text();s+='\n## Native workflow correction\n\nThe full existing native suite now completes in an isolated exact-source snapshot. Current editor tests operate the default formatted document and the visible Markdown source, Documents and Outline controls. The original flow also exposed and fixed an inaccessible Transfer entry on the phone document list; its 44px control now shares the existing search/New row. [Native before / after](mobile-transfer.html) · [Full source and execution record](NATIVE-CORRECTION.md). Original failed CI runs and native attempts remain retained.\n';p.write_text(s)
print('NATIVE_PUBLIC_MATERIAL_READY')
