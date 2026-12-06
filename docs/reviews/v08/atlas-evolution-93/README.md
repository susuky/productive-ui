# Training Atlas 93: readable journal entry and native RPE controls

Two CSS changes address the two UI defects frozen by the independent [Atlas 87 review](../atlas-cold-87/phase1-score.md). The candidate was built from the actual Training Atlas source and published to [the running application](https://app.training-atlas.workers.dev/). A new independent reviewer evaluates the frozen distribution separately.

## Matched before and after

The same complete native fixture, browser, root font of 16px, zoom of 1, viewport and route were used for both distributions. The 2× condition doubles every measured element's computed font and numeric line height, including SVG, with native select appearance preserved.

| Observed state | Before | After |
| --- | ---: | ---: |
| 390×844 empty journal action, normal text | 180.92px high; one character per line | 52px high; complete horizontal label |
| 390×844 empty journal action, 2× text | 337.77px high | 64.98px high |
| 390×844 complete journal section, normal text | 245.72px high | 116.80px high |
| 390×844 complete journal section, 2× text | 403.36px high | 130.58px high |
| 1440×960 RPE cell, normal text | 80px | 80px |
| 1440×960 RPE cell, 2× text | 80px; select extends 34.91px past the right edge | 120px; 112px native select fits completely |

[Complete 32-state observations](../../../../evidence/v08/atlas-evolution-93/verification.json) cover two distributions, four viewports, two routes, and normal/2× text. Viewports: 1440×960, 390×844, 320×568 and 390×480. Every candidate state fits the document width.

| State | Before | After |
| --- | --- | --- |
| Phone, normal | [Screenshot](../../../../evidence/v08/atlas-evolution-93/baseline-home-390x844-normal.png) | [Screenshot](../../../../evidence/v08/atlas-evolution-93/candidate-home-390x844-normal.png) |
| Phone, 2× | [Screenshot](../../../../evidence/v08/atlas-evolution-93/baseline-home-390x844-2x.png) | [Screenshot](../../../../evidence/v08/atlas-evolution-93/candidate-home-390x844-2x.png) |
| Desktop RPE, 2× | [Screenshot](../../../../evidence/v08/atlas-evolution-93/baseline-record-1440x960-2x.png) | [Screenshot](../../../../evidence/v08/atlas-evolution-93/candidate-record-1440x960-2x.png) |

## Actual operations

At desktop 2× text, the native RPE selector was changed from 7 to 10, saved and reloaded. The original 7 was then restored, saved and reloaded. At phone 2× text, the full empty-journal action was clicked and opened the native dated journal route. Exact values and navigation outcomes are retained in the 32-state report.

## Implementation

The mobile timeline grid now applies to populated timeline rows and excludes the empty journal action. That action keeps its existing flex layout. The RPE table cell uses `max(5rem, 5em)` so its normal minimum stays unchanged while its width follows enlarged text. See the [two-file patch](source.patch), [frontend manifest](frontend-manifest.json) and [successful actual build](../../../../evidence/v08/atlas-evolution-93/actual-checks.json).

## The skill now detects the original clipping

The rendered audit gained `control-clipped-by-ancestor`, with the clipping ancestor and lost control dimensions. A focused replay on the real old and new distributions reports the old RPE clipping and zero corresponding findings on the candidate; `measureWorkspace` independently changes to `fullyWithinClip: true`.

[Actual RPE regression](../../../../evidence/v08/atlas-evolution-93/audit-regression.json) · [Baseline audit and geometry](../../../../evidence/v08/atlas-evolution-93/audit-baseline.json) · [Candidate audit and geometry](../../../../evidence/v08/atlas-evolution-93/audit-candidate.json) · [Focused replay](verify-audit.py).

The first Python browser adapter passed a null options argument; its original [failed execution](../../../../evidence/v08/atlas-evolution-93/audit-process-python-null-argument.log) is retained. The corrected adapter passes an explicit empty options object; the [completed execution](../../../../evidence/v08/atlas-evolution-93/audit-process.log) passed.

## Published application

The asset-only publication completed at the timestamp in the [deployment record](../../../../evidence/v08/atlas-evolution-93/deployment/deployment.json). Public HTTP returned 200, the current entry loaded, there were zero page errors, and development authentication remained disabled. The existing service process, environment and configuration were preserved. [Public browser observation](../../../../evidence/v08/atlas-evolution-93/deployment/public-browser.json).

All owned validation runtimes and database directories were removed after completion. The frozen review distribution, original fixture, source patch and observed evidence remain available. [Cleanup record](../../../../evidence/v08/atlas-evolution-93/runtime-cleanup-complete.json).
