# Atlas refinement 34 — nutrition summary

The phone nutrition summary now reads as one aligned group: all four complete nutrient names stay on one line, all values share a baseline, and every unit stays beside its value. The saved meal moves 30 px upward. Desktop output is unchanged. This delivery changes one CSS file.

## Deliverables and integration

- [Exact source patch](source.patch), [changed path and original precondition](changed-paths.json).
- Complete original: [Nutrition.css before](source-before/apps/web/src/pages/Nutrition.css).
- Complete candidate: [Nutrition.css after](source-after/apps/web/src/pages/Nutrition.css).
- Private source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-34/source`.
- Frozen frontend: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-34/dist-frozen`.
- [Frozen-build record](../../../../evidence/v08/atlas-refinement-34/frozen-build.json), [validation](../../../../evidence/v08/atlas-refinement-34/validation.json).
- [Neutral UI operations](review-operations.md).

The only changed application path is `apps/web/src/pages/Nutrition.css`. Its original 16,497 bytes matched the actual repository at handoff. Integrate this hunk into the current actual tree, preserve concurrent work, build that integrated frontend and publish through the existing frontend path. No backend change, migration, authentication change or API restart is part of this patch. The actual repository, services, databases, sealed Atlas33 source and frozen Atlas33 frontend remain untouched by this builder.

The frozen directory contains 3,165 files, directly compared with the served final build. The private candidate was copied from sealed Atlas33. The unchanged backend ran from its existing private source with new Atlas34 databases, credentials and owned ports.

## Composition decision

The initial four cards had 83.5 px per column at 390 px. Their horizontal padding left too little room for the complete carbohydrate label and the energy value/unit pair. The result placed `碳水化合物` on two lines and `kcal` below its value. The original names, values, units and 24 px numeric type were retained throughout the alternatives.

Two materially different small compositions were rendered in the real app with identical native content and viewport:

| Composition | Real capture | Decision |
| --- | --- | --- |
| A: unframed values between shared rules | [Phone A](../../../../evidence/v08/atlas-refinement-34/candidate-a-phone.png) | Selected. One summary group, aligned values and a quieter transition to the saved meal. |
| B: four compact contained cards | [Phone B](../../../../evidence/v08/atlas-refinement-34/candidate-b-phone.png) | Preserved alternative. Complete labels and inline units fit, but four close borders give each small metric the visual weight of a separate object. |

Both alternatives use the established charcoal surface and olive energy value. The selected treatment removes individual card padding, borders and backgrounds inside the existing phone container query, adds shared rules and aligns the existing value/unit content on a flex baseline. The final minimum track is 4.75 rem so four columns also fit when a desktop browser reserves scrollbar width. The root-relative minimum naturally reflows to two columns with enlarged text.

The development preview styles are retained as [selected composition](../../../../evidence/v08/atlas-refinement-34/composition-selected.css) and [contained alternative](../../../../evidence/v08/atlas-refinement-34/composition-b-refined.css). Preview styles were applied to the original running app for comparison; accepted evidence uses the compiled final bundle.

## Matched evidence

All matched runs used fresh signed-in contexts, the same eight native records and date, settled fonts/data, identical viewport and scroll, and the same route. Phone captures use Chromium mobile emulation with touch. Desktop captures use an ordinary desktop context.

| View | Before | After |
| --- | --- | --- |
| 390 × 844 phone | [Original](../../../../evidence/v08/atlas-refinement-34/matched-before-phone.png) | [Final](../../../../evidence/v08/atlas-refinement-34/matched-after-phone.png) |
| 1440 × 1000 desktop | [Original](../../../../evidence/v08/atlas-refinement-34/matched-before-desktop.png) | [Final](../../../../evidence/v08/atlas-refinement-34/matched-after-desktop.png) |

| Phone measurement | Before | After |
| --- | ---: | ---: |
| Summary height | 112.797 px | 82.797 px |
| Carbohydrate label lines | 2 | 1 |
| Value top positions | 292.391 / 292.391 / 313.188 / 292.391 px | 292.391 px for all four |
| Unit top positions | 335.391 / 305.391 / 326.188 / 305.391 px | 305.391 px for all four |
| Saved-meal title | y=476.188–524.188 | y=446.188–494.188 |
| Complete saved-meal row | y=435.391–595.984 | y=405.391–565.984 |
| Usable viewport bottom | 778.813 px | 778.813 px |

The final complete meal row stays inside the initial usable viewport. The desktop screenshots are byte-identical and the complete desktop measurements are equal. [Full matched measurements](../../../../evidence/v08/atlas-refinement-34/matched-measurements.json), [desktop comparison](../../../../evidence/v08/atlas-refinement-34/desktop-comparison.json).

A separate replay at the same 390 × 844 viewport with an ordinary desktop browser context checks the observed scrollbar boundary: [capture](../../../../evidence/v08/atlas-refinement-34/after-phone-scrollbar.png), [result](../../../../evidence/v08/atlas-refinement-34/scrollbar-boundary-result.json).

## True 2× text and actual controls

At 390 × 500, Productive UI's existing enlargement helper captured every connected HTMLElement, including the HTML root, before doubling original computed font sizes and numeric line heights. Native appearance was retained. Initial and fresh post-rerender snapshots are complete, with zero font, numeric line-height or appearance mismatches.

- Initial diary: 202 connected elements.
- Date-scope selection rerender: 111 original elements disconnected and 111 new elements added. This full observation was saved before taking a fresh complete 202-element snapshot.
- Meal-dialog opening: 2 original elements disconnected and 92 new elements added. This observation was saved before taking a fresh complete 292-element snapshot.
- [Full observation index](../../../../evidence/v08/atlas-refinement-34/text2-observation-index.json), including links by filename to each complete per-element record in the evidence directory.

The enlarged summary uses two columns. In the short viewport, the fixed header and navigation leave a usable band from y=104 to y=375. The 293.188 px summary is read with ordinary scrolling. Both pairs were inspected at separate scroll positions; all four values and all four units returned 25/25 reachable sample points. The original whole-block view is also retained.

- [Upper nutrient pair](../../../../evidence/v08/atlas-refinement-34/text2-summary-upper-pair.png), [upper-pair measurements](../../../../evidence/v08/atlas-refinement-34/text2-summary-upper-visibility.json).
- [Lower nutrient pair](../../../../evidence/v08/atlas-refinement-34/text2-summary-lower-pair.png), [lower-pair measurements](../../../../evidence/v08/atlas-refinement-34/text2-summary-lower-visibility.json).
- [Original short initial frame](../../../../evidence/v08/atlas-refinement-34/text2-short-initial.png), [whole-summary observation](../../../../evidence/v08/atlas-refinement-34/text2-summary-visible.png).

The existing date-options control was opened and its intake selector changed to combined and back to food. The saved meal was opened and its original full title inspected. At 2× text, the date selector was 100% reachable, its selection rerender was recorded, and the meal opened successfully. The enlarged meal button spans 376.38 px; its automatically centered full-box sample was 56% reachable between fixed UI. Actual opening succeeded and the full native meal remained intact. [Interaction result](../../../../evidence/v08/atlas-refinement-34/targeted-interaction-result.json), [date control](../../../../evidence/v08/atlas-refinement-34/text2-date-control.json), [meal control](../../../../evidence/v08/atlas-refinement-34/text2-meal-control.json), [opened meal](../../../../evidence/v08/atlas-refinement-34/phone-meal-open.png).

## Complete native equality

The fixture is the existing synthetic `river.cedar.33` account with eight records: an exercise, session, training block, three sets, food and meal. Its complete native records were first compared with the original Atlas33 fixture, then read again after the actual actions and reload.

Before and after retain all eight native IDs and every complete data and metadata field, including owners, revisions, timestamps and relationships. No record changed. Values remain 580 kcal, 27 g protein, 78 g carbohydrate and 18 g fat.

[Full before records](../../../../evidence/v08/atlas-refinement-34/native-before-complete-records.json), [full after records](../../../../evidence/v08/atlas-refinement-34/native-after-complete-records.json), [comparison](../../../../evidence/v08/atlas-refinement-34/native-comparison.json). Native rows were read through the existing IndexedDB record store; no persistence code or data model was changed.

## Verification and retained probes

The final frontend build passed: [build log](../../../../evidence/v08/atlas-refinement-34/build.log). CSS compilation is the relevant source check for this one-file change. Browser errors are empty. No new backend test matrix was run for this presentation change.

Two failed browser probes are preserved in the [full failure record](../../../../evidence/v08/atlas-refinement-34/failed-probes.json) and [interaction transcript](../../../../evidence/v08/atlas-refinement-34/interaction-transcript.jsonl):

1. The first compiled layout exposed the existing 5 rem minimum's one-pixel threshold when a scrollbar reduced the container to 343 px. It produced three columns. The minimum was corrected to 4.75 rem, rebuilt, and replayed in that same browser condition. The failed screenshot and measurements remain under `failed-built-track-first-probe.*`; the initial build log is retained.
2. The initial short-text measurement attempted to measure the offscreen meal as a visible workspace and threw. The original helper and failed capture remain. The evidence helper now records that offscreen result explicitly, and actual scrolling/controls were then exercised using the same live enlargement snapshot.

A read-only source search also included a nonexistent path; its original ll1 exit and output are retained. It made no source mutation. All alternative previews, original captures and the existing Atlas33 artifacts remain available.

## Runtime handover

Owned Atlas34 ports 19210 and 19211 are released at completion. Both synthetic databases, the launchers and private credentials remain under `.artifacts/atlas-refinement-34/`; credential values are excluded from public evidence. The ll1 task is `2f30ceca20ce4544bc8fe88b8f886834`.

The repository skill/link check passed with exit 0. Its log preserves the existing historical captured-link notices: [repository check](../../../../evidence/v08/atlas-refinement-34/repository-check.log).
