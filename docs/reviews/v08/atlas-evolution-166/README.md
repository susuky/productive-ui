# Atlas evolution 166 — recording density and usable secondary actions

**The same frozen frontend inputs and complete native workload place the first weight input 95 px earlier at 390×480 with actual doubled text. The compiled Reuse menu remains within all three inspected viewports, and its final action remains reachable.**

This is a frozen implementation result. The independent [cold161 report](../atlas-cold-161/phase1-report.md) remains **86/100 on its named integration157 build**. The four presentation changes here are prepared for combination with the separately documented 167 improvements before actual publication.

## Source and preservation

The candidate preserves concurrent application work observed during this run: the separate sticky command bar, immediate plan access, pending-plan access, independent-hand previous-set values, advanced set fields and reference-only plan creation.

The final comparison uses a 5,625,791-byte snapshot of 482 code inputs, plus four explicit presentation overrides. Both builds use that same snapshot. Existing dependencies and public resources are shared.

| Changed file | Presentation change |
| --- | --- |
| TrainingDate.tsx | A localized complete numeric date for the compact workout header; the existing large date remains available to other surfaces. |
| TrainingComposition.css | Date and existing actions share the first row; the workout title has the next row; the existing sticky controls remain. Constrain the secondary menu to the viewport and permit its labels to wrap. |
| Training.tsx | Visible label/icon spans for the existing Reuse action, preserving its complete accessible name. |
| WorkoutPlanReference.tsx | A visible-label span for compact plan access, preserving the existing accessible name and behavior. |

[Complete source patch](source-current.patch) · [Full pre/postimage locations](source-manifest-current.json) · [Current-source builder](build-current-source.py) · [Matched baseline builder](build-current-baseline.py)

Actual application source was read only during this iteration. The snapshot and frozen compiled builds are retained under `.artifacts/atlas-evolution-166/`.

## Matched recording benchmark

Both builds restored the exact same [original complete native archive](../../../../evidence/v08/atlas-evolution-153/original-whole-149.atlas) through visible import controls into separate empty accounts. The original long session name, all 33 records and both original media files were retained.

The measured coordinate is the first weight input's top edge, in CSS pixels. Each full text and geometry record remains linked below.

| Viewport | Text | Before input y | Candidate input y | Earlier by |
| --- | --- | ---: | ---: | ---: |
| 1440×960 | Normal | 373.56 | 310.19 | 63.38 px |
| 1440×960 | Actual 2× | 554.78 | 481.00 | 73.78 px |
| 390×480 | Normal | 337.27 | 285.27 | 52.00 px |
| 390×480 | Actual 2× | 412.17 | 317.17 | **95.00 px** |
| 320×568 | Actual 2× | 412.17 | 316.77 | 95.41 px |

At 390×480 / 2×, the candidate input ends at y=382.375, above the bottom navigation. The entire underlying session name remains exact and expandable. All ten baseline/candidate captures have zero root horizontal overflow; all actual 2× audits have zero uncovered descendants and zero multiplier mismatches, with root font 16 px and zoom 1.

[Full baseline observations](../../../../evidence/v08/atlas-evolution-166/before-ui-observations.json) · [Candidate observations](../../../../evidence/v08/atlas-evolution-166/current-ui-observations.json) · [Capture helper](capture-current.py) · [Matched baseline helper](capture-before.py)

### Same short phone and complete workload

Before:

![Matched baseline, 390×480 with doubled text](../../../../evidence/v08/atlas-evolution-166/before-record-390x480-text2.png)

Candidate:

![Candidate, 390×480 with doubled text](../../../../evidence/v08/atlas-evolution-166/current-record-390x480-text2.png)

The candidate's [desktop](../../../../evidence/v08/atlas-evolution-166/current-record-1440x960-text1.png) and [320px doubled-text view](../../../../evidence/v08/atlas-evolution-166/current-record-320x568-text2.png) preserve the same full fixture.

## Compiled menu and plan operation

The original cold161 menu's off-left failure is preserved in that review. The more recent concurrent command-bar arrangement changes its anchor; in the matched baseline here, the phone menu instead extends below the viewport. These are separately observed builds.

| Actual 2× menu | Before bottom | Candidate bottom | Viewport height |
| --- | ---: | ---: | ---: |
| 1440×960 | 877.03 | 613.64 | 960 |
| 390×480 | 596.77 | 352.41 | 480 |
| 320×568 | 658.36 | 396.00 | 568 |

The candidate's menu x/right coordinates are 17/359 at 390px and 17/289 at 320px. All visible control boxes stay within the menu's horizontal bounds. Native scrolling reaches the last Delete action within the viewport; Escape closes the menu in all three cases. Every actual 2× menu audit records zero mismatches and uncovered descendants.

[Baseline raw menu observations](../../../../evidence/v08/atlas-evolution-166/before-toolbar-observations.json) · [Candidate native menu verification](../../../../evidence/v08/atlas-evolution-166/current-toolbar-verification.json) · [Executed candidate verifier](verify-toolbar.py)

The existing plan button was clicked in the compiled candidate. Selecting the complete Wednesday plan displayed its prescriptions and sustained original note; closing it retained the workout weight at 42.5. The [actual plan screenshot](../../../../evidence/v08/atlas-evolution-166/current-plan-390x480-text2.png) and its [full font audit](../../../../evidence/v08/atlas-evolution-166/current-plan-390x480-text2-font-audit.json) are retained.

![Compiled 320px menu with doubled text](../../../../evidence/v08/atlas-evolution-166/current-reuse-320x568-text2.png)

## Complete native data

The candidate's actual native backup download is [current-complete-after-toolbar.atlas](../../../../evidence/v08/atlas-evolution-166/current-complete-after-toolbar.atlas), 67,336 bytes.

The recursive [complete differences](../../../../evidence/v08/atlas-evolution-166/current-complete-after-toolbar-full-differences.json) retain every original value. The record stream differs only in the destination account's ownerId/userId: 34 explicit identity paths across the header and 33 records. Record IDs, array order, revisions, timestamps, relations, notes and numeric values otherwise remain equal. Both original images are byte-equal, at 11,259 and 20,448 bytes. Existing native bundle metadata differences are listed in full.

[Native verification](../../../../evidence/v08/atlas-evolution-166/current-complete-after-toolbar-verification.json)

## Retained unsuccessful candidates and harness corrections

The first compact-date candidate gained 33px but still left a separate action row. Its screenshots, measurements and source remain. A CSS prototype demonstrated an in-bounds menu; it is labeled as a prototype and is distinct from the compiled evidence above.

A later candidate picked up concurrent actual source changes before the small source snapshot was introduced. Its desktop recording position regressed. That build and its original measurements remain as `dist-final` / `final-*`; they were not promoted. The accepted frozen candidate is `dist-current`, compared with `dist-current-before`.

The baseline runtime's first navigation preceded readiness and returned connection refused. Its isolated APP_ORIGIN was then corrected from the candidate port to its own port. A desktop attempt to locate the mobile More button timed out; the visible desktop Data and settings link supplied the successful import route. Those corrections changed the harness and its isolated runtime setup.

No page error was observed in the completed candidate operations. Root visually opened the candidate desktop, both short phone recording views, the 390px and 320px menus, and the matched 390px baseline.

## Cleanup and handoff

Owned browser contexts, Chrome and the two isolated runtimes were closed. Their disposable database/media/runtime directories were removed after native evidence was retained; shared server 19544 remains available. [Cleanup record](../../../../evidence/v08/atlas-evolution-166/cleanup.json)

Combine the four frozen presentation files with the later 167 changes while preserving current actual source, then build and verify that exact merged frontend. The independent review remains attached to its original build.
