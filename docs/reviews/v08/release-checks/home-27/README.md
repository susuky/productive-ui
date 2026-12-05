# Home 27: readable note search and an operated formatting menu

[Open the workspace](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after) · [Source freeze](freeze.json) · [Home 26 composition and complete-workspace evidence](../home-26/README.md)

Home 27 changes the note-search placeholder from #68788d to the existing darker green #526246 and updates its asset/cache versions. It keeps Home 26's working composition and all application behavior. The last independent workspace judgment remains the original Home 25 review; the new reviewer operates this separate candidate with its own content.

## Actual before and after

| Observed field | Home 26 | Home 27 |
|---|---:|---:|
| Search placeholder contrast | 4.165 | 6.076 |
| Desktop field | 206 × 44 px | 206 × 44 px |
| Phone field | 264.28125 × 44 px | 264.28125 × 44 px |

The observations used actual computed foreground and background colors at 1440×900 and 390×640. Field text, value, position and dimensions were identical. [Measurements](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/placeholder-before-after.json).

| Desktop before | Desktop after |
|---|---|
| ![Original note search](../../../../../evidence/v08/home-27-followup/before-search-1440x900.png) | ![Readable note search](../../../../../evidence/v08/home-27-followup/after-search-1440x900.png) |

## Existing checks and original failures

The original release Check run [47548864321](https://github.com/susuky/productive-ui/actions/runs/47548864321) caught the 4.17 contrast ratio. Its complete failure log remains in the release record.

After the color repair, the original mobile-formatting probe measured Insert heading as 0×0 inside the closed Document actions disclosure. Diagnostic measurements retain that observation. The app moves those secondary formatting commands into the existing phone menu. The corrected test opens its real native summary before measuring every original control. All five controls remain subject to the same 44×44px and 320px viewport-boundary assertions; none is filtered out. [Original diagnostics](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/quality-with-control-observations.json) · [Entry correction](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/formatting-gate-correction.json) · [Operated control results](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/quality-after-menu-entry.json).

The connected existing checks passed: 21 demo journeys, 12 quality checks, 4 Arena checks, 189 matching case views, and both initial/refined bookshop studies. A later local Chrome capture failed with Page.captureScreenshot before the Margin journeys. Its original log and report are retained. The unchanged Margin, queue, festival and audit-CLI gates subsequently completed with the CI's Playwright Chromium runtime; all four returned exit 0. Margin recorded 10 journeys and 9 audits.

- [First complete-suite attempt](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/complete-existing-tests.log)
- [Corrected menu-entry run and original capture failure](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/complete-existing-tests-after-menu-entry.log)
- [Remaining CI-runtime results](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/remaining-existing-gates.json)

The original Home 26 source snapshot, all failed attempts and reviewer scores remain unchanged. Product source froze before the new independent review; documentation records verification without assigning a new score.
