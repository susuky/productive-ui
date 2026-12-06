# MANRI photo-final-v2 — M1 delta handoff

**M1 is resolved.** The repeated photo/plan context strip before the inquiry fields has been removed. The genuine reference-photo preview, saved-photo choices, plan control, summary, complete draft, and native data format remain available.

The v2 source was frozen at **2026-12-06T06:16:00.362Z**. The targeted replay passed **32/32 checks** with zero page errors.

## Source and integration

All paths are relative to `/home/nvidia/ping/productive-ui`.

| Role | Path |
|---|---|
| Preserved v1 baseline | `.artifacts/ordinary-refinement-44/candidate/photo/` |
| Complete v2 candidate | `.artifacts/ordinary-refinement-44/photo-final-v2/` |
| New frozen publication | `docs/studies/plain-brief-photography/refinement-2/` |
| Canonical publication | `docs/studies/plain-brief-photography/` |
| Exact delta patch | `docs/reviews/v08/ordinary-refinement-44/photo-final-v2/changes.patch` |
| Freeze and result metadata | `docs/reviews/v08/ordinary-refinement-44/photo-final-v2/source-freeze.json` |
| Full evidence | `evidence/v08/ordinary-refinement-44/photo-final-v2/` |

The patch labels use refinement-2. It is a delta from the preserved v1 candidate. Root can copy the complete v2 candidate to refinement-2 and canonical, preserving refinement-1 and the earlier source-freeze/result files.

The four changed files are `index.html`, `app.js`, `style.css`, and `credits.html`. The redundant `plan-context` DOM, rendering code, and CSS were removed. The existing summary photo now obtains its image source directly from the selected photo. Asset queries advance to `refinement1v2` so the canonical update loads the matching HTML, JavaScript, and CSS.

## Measured change

The same complete 15-field native draft was imported through the visible UI into both v1 and v2. These are actual first-control positions with the page scrolled to the top:

| Viewport and text | v1 service control y | v2 service control y | Vertical space recovered |
|---|---:|---:|---:|
| Desktop 1440 × 1000, normal | 596.02 px | 455.02 px | 141.00 px |
| Desktop 1440 × 1000, true 200% | 866.11 px | 655.19 px | 210.92 px |
| Phone 390 × 844, normal | 469.64 px | 348.64 px | 121.00 px |
| Phone 390 × 844, true 200% | 909.59 px | 679.80 px | 229.80 px |

Control widths remain 362.33 px on normal desktop, 748.66 px on enlarged desktop, and 343.22 px on the phone at both text sizes. Document width equals viewport width in all eight before/after captures.

At 390 px / 200%, the first service control is now visible within the initial 844 px viewport. Full before/after screenshots, element geometry, and original/enlarged font and line-height measurements accompany `matched-layout.json`. The text procedure includes the HTML element and native form controls; the recorded font and numeric line-height mismatch counts are zero.

The key visual files are:

- `before-desktop.jpg` and `after-desktop.jpg`
- `before-desktop-text200.jpg` and `after-desktop-text200.jpg`
- `before-phone390.jpg` and `after-phone390.jpg`
- `before-phone390-text200.jpg` and `after-phone390-text200.jpg`

## Selection and complete-data replay

The full cold-review native file is retained as `original-native-14.json`. The shared fixture for this delta is `shared-native-15.json`, which includes the structured date added in v1 and all original long-form content.

Both before and after exports compared all **15 native leaf fields** with the shared fixture. Only `updatedAt` and `savedAt` differed. The exact values and presence/type comparisons are in `before-same-input-all-fields-diff.json` and `after-same-input-all-fields-diff.json`; both complete native exports are retained beside them.

The actual operated branches were:

1. Select portrait, family, and brand through the comparison controls. Export each result and compare every native field.
2. Remove the first selected reference and confirm the existing real preview changes to the remaining photo.
3. Remove all references and confirm the real preview clears.
4. Open a portrait photo from the gallery and use that direction; then repeat with a family photo. Confirm each photo and corresponding plan are selected while all other native draft fields remain intact.
5. Restore the original two brand references in their original order and the original brand plan. Compare the entire native record again; only timestamps differ.
6. At 390 px / 200%, use the native textarea and keyboard to append a multilingual paragraph to the complete original notes, save, reload, and export.

The original notes contain **1760 characters**. The saved and reopened result contains **1819 characters**, exactly the complete original string plus the authored addition. The final all-field comparison differs only at `notes`, `updatedAt`, and `savedAt`. Blank paragraphs, reference IDs/order, date/month, plan, quantities, purpose, name, and contact fields remain intact.

Complete branch exports and comparisons are in `selection-branches-full.json` and the individual `service-*-native.json` / `photo-*-native.json` files. The full authored strings are in `authored-notes-full.json`. The final native record is `after-authored-reopened-native.json`, with its complete comparison in `after-authored-reopened-all-fields-diff.json`.

## First operation failure retained

The first gallery click used an unscoped photo selector that matched both the hero and gallery buttons for the same portrait. Playwright reported a strict-mode violation before clicking. The correction scoped the actual gallery operation to `#gallery`; candidate source did not change.

The original error is in `failures.jsonl`; the first state is captured in `first-gallery-selector-ambiguity.jpg` and its JSON explanation. The executed scripts are `.artifacts/ordinary-refinement-44/photo-v2-validate.mjs` followed by `photo-v2-validate-resume.mjs`. They are the recorded session modules used with the owned worker. `validation-result.json` and `checks.json` contain the final 32/32 results.

## Version and cleanup

This delta resolves the M1 item left open in the preserved v1 report. It does not change the original cold-review scores, second-stage skill verdict, v1 source-freeze, or earlier 50/50 replay result. The v2 candidate is ready for the new independent review.

The two v2 contexts, Chrome instance, and static server were closed. The worker received EOF, its output was drained, and it completed with exit code 0. `runtime-cleanup.json` records the context/browser/server state.
