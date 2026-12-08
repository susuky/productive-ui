# Material refinement 249 — handoff

The generated material preview now starts with the supplied working content, selects its complete record, and edits that same record through a native dialog. The cold242 pickup preview shows all three original records and the complete selected detail in both 390×844 and 320×640 first frames. The contrasting existing234 pottery intent uses its selected course as the leading object.

## Integrate

The frozen overlay contains exactly four source files under [overlay/skills/productive-ui](../../../../evidence/v08/material-refinement-249/overlay/skills/productive-ui):

| File | Change |
|---|---|
| `scripts/material-system.py` | Record-led preview, real selection and page-scoped editing, localized controls, optional labels, component-state dialog, preserved design rationale |
| `assets/production.css` | Preview-specific composition, viewport-bounded gutters and text-relative collection reflow; existing shared rules remain intact |
| `references/brand-production.md` | Small concrete label contract, preview behavior, and composition guidance |
| `references/design-systems.md` | Applying semantic labels and exercising a second complete record |

The [source patch](source.patch) is relative to the frozen current canonical package. The baseline already contains ROOT245's workspace layout binding and selected-record metadata contrast fix. The catalog density and print-query fixes are inherited in the frozen package; this overlay does not modify the catalog.

The source is final, including the 16em collection reflow requested during native-image review. Root owns canonical integration and Git operations. No actual product app was edited. The pre-container source remains in [overlay-before-container](../../../../evidence/v08/material-refinement-249/overlay-before-container) and [source-before-container.patch](source-before-container.patch).

## Behavior and contract

The existing input keys and generated filenames remain available. Existing example objects are used unchanged at entry, including complete title, metadata, value and supplied state meaning. A record selected with a pointer or keyboard updates the actual detail. On a phone, selection moves to that detail; the adjacent Records control returns to the selected row.

Edit preview opens the selected record's four fields. Cancel leaves its values intact. Apply to preview updates the same row and detail, keeps other records unchanged and reports “已更新本頁預覽.” Edits stay in the current page until reload restores the authored examples. The authored product action remains in the intent and DESIGN.md for application wiring.

Optional labels name the existing fields; they add no new record structure:

```json
"labels": {
  "title": "取書人 · 書名",
  "meta": "取書日期 · 聯絡資訊",
  "value": "金額",
  "state": "取書狀態"
}
```

The old input needs no labels. Controls and default field labels follow English, Chinese, Japanese or Korean language codes, with English as the fallback. The course example uses the same keys with 課程名稱, 課程時間 · 人數, 課程費用 and 課程狀態.

The product name appears once in the header. Task explanation and composition reasoning live in DESIGN.md. Components, in that same header, opens the generic state/validation demonstration. Split retains collection/detail, stack uses one sequence, and feature leads with the selected actual object.

## Matched original content

The original cold242 split/stack intents and authored refinement fixture are frozen in [reproduction/inputs](../../../../evidence/v08/material-refinement-249/reproduction/inputs). The original three combined record objects preserve:

| Record | Original metadata | Original value | State |
|---|---|---|---|
| 林以安 · 沿著河，慢慢走 | 12/08 今日 · 0912345678 | NT$360 | 待取書 |
| 張祐寧 · 把日子摺成一頁 | 12/09 明日 · 0988123456 | NT$380 | 待取書 |
| 陳瑋庭 · 城市植物散步筆記 | 12/06 · 已完成取書 | NT$420 | 已取書 |

The second intent is existing234's pottery course preview: 手捏杯, 拉坯入門 and 釉色實驗 with their original durations, group sizes, fees and state meanings. Both products were regenerated through the frozen baseline and final candidate. The labeled variants add labels only. [Input sources](../../../../evidence/v08/material-refinement-249/input-sources.json) records the original paths.

## Native before/after

All first frames use the same supplied records, zero scroll, device scale 1, settled fonts and the stated viewport.

| Native view | Before | Final |
|---|---|---|
| Pickup 1440×1000 | [Original](../../../../evidence/v08/material-refinement-249/replay-2/before-pickup-1440-first.jpg) | [Candidate](../../../../evidence/v08/material-refinement-249/replay-2/candidate-pickup-1440-first.jpg) |
| Pickup 390×844 | [Original](../../../../evidence/v08/material-refinement-249/replay-2/before-pickup-390-first.jpg) | [Candidate](../../../../evidence/v08/material-refinement-249/replay-2/candidate-pickup-390-first.jpg) |
| Pickup 320×640 | [Original](../../../../evidence/v08/material-refinement-249/replay-2/before-pickup-320-first.jpg) | [Candidate](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pickup-320-normal-first.jpg) |
| Courses 1440×1000 | [Original](../../../../evidence/v08/material-refinement-249/replay-2/before-pottery-1440-first.jpg) | [Candidate](../../../../evidence/v08/material-refinement-249/replay-2/candidate-pottery-1440-first.jpg) |
| Courses 390×844 | [Original](../../../../evidence/v08/material-refinement-249/replay-2/before-pottery-390-first.jpg) | [Candidate](../../../../evidence/v08/material-refinement-249/replay-2/candidate-pottery-390-first.jpg) |
| Courses 320×640 | [Original](../../../../evidence/v08/material-refinement-249/replay-2/before-pottery-320-first.jpg) | [Candidate](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pottery-320-normal-first.jpg) |

The pickup geometry from native DOM bounds is:

| Viewport | First record top, before → after | Detail top, before → after | Original records fully within clipping bounds, before → after |
|---|---:|---:|---:|
| 1440×1000 | 357.61 → 157.78 px | 303.83 → 104.00 px | 3 → 3 |
| 390×844 | 482.91 → 130.09 px | 759.33 → 397.69 px | 3 → 3 |
| 320×640 | 535.41 → 130.09 px | 820.31 → 397.69 px | 1 → 3 |

The final selected pickup detail ends at y620.61 in the 390 frame and y615.02 in the 320 frame. All supplied names, metadata and amounts remain visible. The course feature detail begins at y84 on both phones. The 320 course frame shows the complete selected course and two complete collection rows; the third continues below.

These are clipped geometry and native appearance observations. The first-render and replay JSON preserve the meter's 25-point reachability and explicit visualCoverage: not-measured fields.

## Interaction and enlargement results

[Completed checks](../../../../evidence/v08/material-refinement-249/completed-checks.json) joins the completed observations without removing the original failed runs:

- The earlier full replay contains 14 matched baseline observations and 14 candidate journeys: native 1440/390/320, then both root-included and fixed-root 2× text at 390 and 320.
- All three supplied records followed keyboard selection with exact title, metadata, value and state. Cancel, edit/apply, neighboring selection, return and reload produced their expected page-scoped results.
- The earlier full replay contains 36 candidate interface/axe audits: zero findings, zero axe violations and zero page errors. Eight painted-background cases were retained for manual review, with the settled-paint follow-up recorded separately.
- Each of six required editor controls was reached by actual scrolling in all eight candidate enlarged contexts. Their measured bounds fit the clipping region and all 25 sampled pointer points were reachable. Original/requested/actual fonts, line heights and native appearance are retained before and after interaction.
- The two authored-label contracts and stack contract pass in [replay-3-contracts](../../../../evidence/v08/material-refinement-249/replay-3-contracts/summary.json).
- Empty records, numeric zero metadata/value, custom state meaning and the no-intent CLI pass in [contract-checks.json](../../../../evidence/v08/material-refinement-249/contract-checks.json).
- The candidate package passes the existing structural/link checker, Python syntax and generated JavaScript syntax checks. See [source-checks.json](../../../../evidence/v08/material-refinement-249/source-checks.json).

The final [container reflow replay](../../../../evidence/v08/material-refinement-249/container-refinement/completed-summary.json) adds 20 matched observations, all passed: ordinary 320px and both 2× modes at 390px/320px for the two products. Its ten final journeys include 20 interface/axe audits with zero findings, zero axe violations and zero page errors. Ordinary 320px record geometry and density are unchanged. At 320px in both 2× modes, each original pickup title moves from three lines to two and both 10-digit phone numbers move from two lines to one. Value/state occupy a horizontal row below title/metadata. [Full observations and personally inspected native images](container-refinement-observations.md) document this final change.

The six earlier feedback paint cases clear after existing animations settle. The two hovered component buttons retain a manual paint flag for their existing brightness filter; their native images have been personally inspected. [Settled-paint summary](../../../../evidence/v08/material-refinement-249/settled-paint/summary.json) preserves all eight follow-ups.

Native enlarged examples:

- [Pickup first frame at 320, fixed-root 2×](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pickup-320-2x-fixed-root-first.jpg)
- [Pickup selected at 320, fixed-root 2×](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pickup-320-2x-fixed-root-selected.jpg)
- [Course edit at 320, root-included 2×](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pottery-320-2x-root-editor-controls.jpg)
- [Authored pickup labels](../../../../evidence/v08/material-refinement-249/replay-3-contracts/pickup-labeled-semantic-editor.jpg)
- [Authored course labels](../../../../evidence/v08/material-refinement-249/replay-3-contracts/pottery-labeled-semantic-editor.jpg)

## Retained failures and resulting repair

The original first render, two interaction replays, their runners and source states are retained. Read [first render](first-render-observations.md), [replay 1](replay-1-observations.md) and [replay 2](replay-2-observations.md).

The consequential visible failure was at 320 with root-included 2× text: enlarged rem gutters cropped the native NT$1,200 value and five-character course state. The final preview bounds spacing by viewport width while keeping text at its requested enlarged size. Compare the exact [first failure](../../../../evidence/v08/material-refinement-249/replay-1/candidate-pottery-320-2x-root-editor-controls.jpg) and [repaired native frame](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pottery-320-2x-root-editor-controls.jpg). The first axe/geometry pass had not identified those painted value crops.

Root's subsequent native-image review identified phone wrapping in the narrow enlarged collection. The final text-relative container rule gives title/metadata the full record width at the enlarged size. Compare [pre-container native frame](../../../../evidence/v08/material-refinement-249/container-refinement/pre-container-pickup-320-2x-fixed-root-first.jpg) and [final native frame](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pickup-320-2x-fixed-root-first.jpg).

The retained runner corrections concern the meter's sampleCount property, selection of an open dialog rather than its closed neighbor, and native combobox names. The actual ARIA snapshot confirmed the authored state name; the final probe uses exact accessible role/name. A DESIGN.md newline formatting issue and numeric zero metadata rendering were also corrected.

No self-score or revised cold242 verdict is included.

## Reproduce

The [reproduction folder](../../../../evidence/v08/material-refinement-249/reproduction) contains before/candidate packages, original inputs, generated sites and the exact runners. Node runners use the repository's installed Playwright and axe through createRequire; no copied dependencies or installation is required.

From the repository root, restore an isolated worker when needed:

```sh
mkdir -p .artifacts/material-refinement-249
cp -R evidence/v08/material-refinement-249/reproduction/packages/before .artifacts/material-refinement-249/before
cp -R evidence/v08/material-refinement-249/reproduction/packages/candidate .artifacts/material-refinement-249/candidate
cp -R evidence/v08/material-refinement-249/reproduction/inputs .artifacts/material-refinement-249/inputs
cp -R evidence/v08/material-refinement-249/reproduction/site .artifacts/material-refinement-249/site
python3 docs/reviews/v08/material-refinement-249/runners/00-generate.py
python3 -m http.server 25070 --bind 127.0.0.1 --directory .artifacts/material-refinement-249/site
```

With that server running, the full replay accepts a new output-directory name:

```sh
node docs/reviews/v08/material-refinement-249/runners/02-replay.mjs replay-new
```

For only the optional-label/stack contracts, append `contracts` to the replay command. Runners 03, 04 and 05 reproduce the edge contracts, settled-paint follow-up and final container comparison; run their archived copies in a separate replay directory or change their output folder first so the original evidence remains intact. The empty/zero/default and pre-container pages are included in the archived generated site.

## Worker state

Durable task: `1fbef4e1750f44c7982f0f4cb0652ed5`. Own preview only: port 25070, process `b35b6bcc0780490080b5fa14cf5a5e87`. Preview path: `http://127.0.0.1:25070/candidate/pickup/material-preview.html`. The worker occupies 1.8 MiB; evidence occupies 22.9 MiB. Disk use is 65.7%. Protected services and source areas were left untouched.
