# Training Atlas: the selected day follows through

## Current deployed evolution 67

Four daily destinations, complete session and meal writing, native date reflow and truthful save state. [Current matched views and deployment](products/atlas/v08/iteration-67/README.md).

## Earlier study

[Open the matched comparison](index.html?case=atlas&view=phone&mode=compare)

## The existing product

Training Atlas already had a strong navy-and-lime visual language and a completed redesign. That work was committed as `0fe96212bd4aa18a52be62a695f461294683ff43` before this refinement.

The selected task was to inspect a night HRV reading, open the corresponding sleep or measurement detail, and return to the same point in the trend.

## What changed

The selected day drives the main value, source, and detail destinations. A persistent selected point and vertical line show where the value came from. The period picker names the full displayed range; the summary names the chosen day.

The value, range controls, and chart share one panel. Mobile date labels remain visible. Sleep, measurement, and training links share one row. The dashed baseline retains its numeric label.

The colors, navigation, metric type hierarchy, and source detail remain consistent with the existing application.

## The review loop

1. The original chart allowed inspection while the summary and detail destinations still represented the latest day.
2. The first correction connected the selected day to the detail links. Opening the real destination showed that its `to` parameter still widened the requested date into a range.
3. The destination now receives a custom one-day range. A separate return URL retains the original display range and selected day.
4. Natural-size review found the selected day, value, and source repeated above the chart while the dashed baseline had lost its explanation. The final chart keeps the baseline label; the main summary provides the selected reading.
5. Independent touch review found that browser Back and a direct reload lost the chosen day. The selection had remained local while only the app return link carried it. Selection now replaces the current route state, and the existing app navigation stack preserves the departing route. Dragging keeps one history entry.
6. The new regression starts without a selected parameter, performs a real tap or click, and checks reload, browser Back/Forward, page return, and phone-header return. Nine metric/viewport combinations and three additional range scenarios passed.

## Matched conditions

The public account is a synthetic Alex fixture with 359 records across 30 days. The two versions use identical 30-day values for HRV, resting heart rate, and recovery. The capture performs the same November 16 selection action within November 7–December 4. The before screenshot exposes the original behavior: the headline value remains on the latest day.

| Coverage | Result |
|---|---|
| Viewports | 1440 × 1000, 390 × 844, 320 × 568 |
| Metric/viewport combinations | 9 passed |
| Ranges | 7 days, 28 days, 90 days, custom |
| Selection | Touch, pointer, keyboard, missing data |
| Sleep destination | Only November 16 |
| Return and reload | Original November 7–December 4 range and November 16 selection through native Back/Forward, app return, and reload |
| Rendered audit | 0 findings, 0 manual paint cases in 9 metric views |
| Existing trend regressions / new date regression | Passed |
| TypeScript / production build | Passed |

- [Workflow observations](products/atlas/workflow-results.json)
- [Rendered audit](products/atlas/interface-audit.json)
- [Source patch](products/atlas/change.patch)

## Revisions

- Before: `0fe96212bd4aa18a52be62a695f461294683ff43`
- Date selection and destinations: `ee38bd220f35be878dc8a2999cd4d0cf1d6d91fb`
- Baseline/readout refinement: `d124c0f1debb115daafaa2f5f406f466640510a1`
- Final selection/history refinement: `ae3f0a7a24a96f4c64aae1634811806fd1c63a8a`
- Source availability: private application checkout; the UI patch, synthetic fixture evidence, and independent review are published with this case.

The application revision identifiers name the reviewed checkouts. The patch and synthetic browser observations are published with this case.

## Lesson for the skill

Chart selection is application state. The visible value, source, links, destination page, and return route must agree on it. The chart and interaction references now make that relationship explicit; the review reference requires opening the real destination.

## Application

The final reviewed web build is applied to the existing application. Its assets and page entry are live; the API health endpoint returns HTTP 200. The API, coach, and WebCodex services continued running.
