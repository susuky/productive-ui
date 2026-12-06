# MANRI — evolution 69

[Open refinement 5](../../../studies/plain-brief-photography/refinement-5/) · [Visual comparison](index.html) · [Offline ZIP](manri-refinement-5-offline.zip) · [Frozen refinement 4](../../../studies/plain-brief-photography/refinement-4/)

**The first frame now presents everyday photography; enlarged text keeps the first action visible; scrolling the service comparison retains its row headings.** The full photography inquiry from review 62 survives actual clipboard, download, empty-profile import and whole-browser offline reopening.

The original [94/100 independent verdict](../ordinary-cold-62/photography-ui-verdict-sealed.md) remains frozen. This implementation report records observed geometry, behavior and a visual choice.

## Visual decision

The existing serif title, paper-colored canvas, quiet rules, warm action color and image-to-inquiry relationship were worth preserving. I inspected the existing licensed photographs before rendering two directions at 1440 × 1000:

| Direction | Actual composition | Decision |
|---|---|---|
| [Family first](images/family-alternative.jpg) | A complete landscape breakfast scene balances the two-line title. A small studio photograph connects home and work. | Chosen: an immediately readable human relationship and a wider, calmer photographic field match the site's everyday-life promise. |
| [Craft first](images/craft-alternative.jpg) | A complete portrait-format pottery photograph dominates the right edge, with a second studio photograph under the title. | Retained as an alternative. Its narrow image and repeated maker subject make the first view feel more specialized and leave a weaker relationship across the center. |

The final gallery starts with breakfast, hands at work and the studio environment, followed by the second family photograph and both portraits. All six original photo IDs and creator credits remain. The hero keeps the complete 1400 × 933 source image at every measured size. No location was added to a photograph's attribution.

![Selected desktop composition](images/after-home.jpg)

![Selected portfolio sequence](images/after-portfolio.jpg)

## Matched observations

The final run is **attempt4**, finished at 11:09:16 UTC on 6 December 2026. Both versions imported the same complete native file through the real file chooser. These measurements use that same filled-draft state, settled fonts and viewport.

| Observation | Refinement 4 | Refinement 5 |
|---|---:|---:|
|390 × 480, actual 2× title font / numeric line height |51.2 /76.8 px |51.2 /76.8 px |
| Title width / height |163.61 /307.19 px |343.22 /153.59 px |
| Painted title lines | 把日 / 子， / 慢慢留 / 下。 | 把日子， / 慢慢留下。 |
| Hero action top → bottom |779.30 →881.30 px |388.59 →451.59 px |
| Complete hero image in first frame | Image bottom516.13 px |133.19 ×88.75 px; bottom464.47 px |
|390 × 480, normal-text action top → bottom |278.95 →326.95 px |222.38 →270.38 px |
|320 × 800, actual 2× table width / horizontal scroll |560 /278 px |560 /278 px |
| Row headings retained at far-right plan |0 of 7 |7 of 7 |
| Label width / remaining plan area | Labels outside scrolling region |126 /155.63 px |
| Far-right brand column width |156.81 px |144.69 px, entirely beside retained labels |
| Real brand-plan selection | brand; five-person quotation | brand; five-person quotation |
| Inquiry summary → footer clearance, short and enlarged states |64 px |64 px |

The compact hero uses the title's intrinsic max-content width. At ordinary text size the title and photograph share a row; once actual enlarged text needs more width, the title spans the row and the photograph shares the next row with the existing action. The descriptive text follows. No text-size reduction, page zoom or root-font breakpoint supplies this change.

The [per-glyph geometry and occlusion record](../../../../evidence/v08/manri-evolution-69/attempt4/after-390x480-text2x-home-metrics.json) includes every title glyph, action/image bounds, the actual footer and every fixed/sticky element. The after CTA has **0 px²** footer intersection, no intersecting fixed/sticky overlay and five successful painted hit points. Its real click reached the portfolio.

The table keeps its semantic table and original three plans. Only the heading column becomes sticky at narrow widths. Its4.5em width fits each four-character row name at actual doubled text while leaving a complete brand column. The raw wheel movement and all seven row/brand rectangles are in the [full report](../../../../evidence/v08/manri-evolution-69/attempt4/report.json).

## The photographic relationship also works after filtering

Actual adjacent-state use found that opening the hero after selecting the brand filter displayed 00 / 02 and disabled both navigation controls. The hero viewer now navigates the complete collection while the gallery retains its chosen filter. The replay opens the family hero, advances to the correct hands image and closes back to the brand-filtered portfolio.

Using the hero direction selects family and attaches family-breakfast without replacing the two existing brand references. The replay restores the original native inquiry afterward. The filtered brand viewer still moves from brand-hands to brand-studio, preserves their credits and returns the correct brand service.

## Complete original data and native portability

The test imports [photography-native-import-continued.json](../../../../evidence/v08/manri-evolution-69/photography-native-import-continued.json), the latest complete review 62 inquiry. Its 1,282-character note includes the complete multilingual original, the revised middle sentence, the offline addition and the entire transfer follow-up. The [external original](../../../../evidence/v08/manri-evolution-69/photography-external-original.json), [earlier native source](../../../../evidence/v08/manri-evolution-69/photography-native-source.json) and [follow-up](../../../../evidence/v08/manri-evolution-69/photography-transfer-followup-original.txt) are retained.

All 14 native top-level fields are compared: schema; ten form fields; ordered references; updatedAt; savedAt. A complete recursive native comparison has 16 scalar/list-length rows, including both reference IDs. Every comparison records the complete expected and actual values and all differences.

The final replay made 146 complete comparisons across both versions. It checked actual clipboard equality with the full generated inquiry, real native downloads, import Undo, invalid and malformed imports, visible reference images/titles, and source/transfer full-browser reopening. Participant boundaries were operated through the form: portrait and brand 1/2, brand 5, and family 1/2/5/6/7. The summary and actual clipboard agree on included base prices or a quotation.

The final after transfer download and offline re-export differ only at:

| Field | Source download UTC | Offline restored download UTC |
|---|---|---|
| savedAt |2026-12-06T11:09:14.374Z |2026-12-06T11:09:15.925Z |
| updatedAt |2026-12-06T11:09:14.374Z |2026-12-06T11:09:15.925Z |

Reload and offline reopening preserve all 14 fields exactly before a subsequent explicit download renews those two timestamps. No browser storage or database record was injected.

## Verification and retained observations

- 1440 × 1000, 320 × 800 and 390 × 480 were operated with the full inquiry. The 390 × 480 and320 × 800 enlarged states double every computed descendant font and numeric line height, keep HTML at 16 px / zoom 1 and retain native control appearance. Normal computed line heights remain normal. Full per-element measurements are retained before and after rerenders.
- Save and Copy were actually clicked at 390 × 480 normal/2× and320 × 800 at2×. Their centers remain reachable; the full notes and long customer name survive.
- Four source/transfer offline first navigations returned HTTP 200 from their service worker after ordinary HTTP-cache clearing and complete browser closure. An outside-scope network probe failed in each offline context.
- All eight affected-surface runs have zero auditInterface findings and zero axe violations: desktop hero/inquiry, doubled-text service comparison and short doubled-text inquiry, in both versions. JavaScript syntax checks pass. The eight replay browser instances closed completely.
- Existing adjacent import feedback and the 64 px mobile footer clearance remain. At 390 × 480 with 2× text, the invalid-import message starts at 420.69 px and extends below the viewport; it stays inside the open menu and is readable by scrolling. This existing state is recorded in both versions.
- [Harness history](../../../../evidence/v08/manri-evolution-69/harness-events.json) retains the blur-triggered save observed in attempt1, a stale development service-worker render and the temporary inline-spacing audit issue. Earlier runs and both alternatives remain available.

## Offline folder and delivery files

[Download the ZIP](manri-refinement-5-offline.zip), extract it and open manri-refinement-5/index.html. The [actual extracted-folder test](../../../../evidence/v08/manri-evolution-69/zip-offline1-report.json) started offline before its first file-URL navigation, loaded the local font and images, imported the complete inquiry through the file chooser, copied the actual text, downloaded native JSON and retained the full record after browser closure/reopening.

Changed application files for canonical integration are precisely index.html, style.css, app.js, sw.js and assets/ATTRIBUTION.json. The last file updates only the three affected crop descriptions; the creators, sources, licenses and image files remain intact. Frozen runtime source is in refinement-5/. The [source patch](../../../../evidence/v08/manri-evolution-69/implementation.diff), [before source](../../../../evidence/v08/manri-evolution-69/source-before/) and [after source](../../../../evidence/v08/manri-evolution-69/source-after/) accompany it.

Run from the repository root with docs/ served at port 19544:

```sh
/home/nvidia/ping/markword/.venv/bin/python -u docs/reviews/v08/manri-evolution-69/replay.py --run-label replay-new
/home/nvidia/ping/markword/.venv/bin/python -u docs/reviews/v08/manri-evolution-69/package-offline.py --run-label zip-offline-new
python3 scripts/check.py
```

Use a new label for each replay. [replay.py](replay.py), [text2x.js](text2x.js) and [hero-metrics.js](hero-metrics.js) contain the actual method. [Repository check](../../../../evidence/v08/manri-evolution-69/repository-check.json) and [owned cleanup](../../../../evidence/v08/manri-evolution-69/cleanup.json) record the final delivery checks.
