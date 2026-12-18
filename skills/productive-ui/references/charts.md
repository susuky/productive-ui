# Charts: make a useful comparison visible

## Choose the representation from the decision

Write the question in ordinary language before drawing a chart. Identify the measurement: total, instantaneous sample, duration, event, distribution, estimate, or derived ratio. The representation must preserve that meaning.

| The person needs to know… | First representation to investigate | What must remain explicit |
|---|---|---|
| How much activity happened each day? | Aligned vertical bars | Zero baseline, daily total, missing days, selected day |
| Is a measurement unusual for this person? | Observation marks against a personal reference interval | Units, interval definition, enough underlying history, missingness |
| When did states change and how long did they last? | Segmented time lane or hypnogram | Actual start/end, gaps, state order, total duration |
| Which categories contribute most? | Sorted bars or aligned small multiples | Common baseline, denominator, meaningful ordering |
| Does a continuous signal rise or fall? | Line with honest gaps | Sample times, scale, interpolation policy |
| How do sessions or conditions differ? | Adjacent distributions or paired marks | Comparable samples, units, spread, selection |
| Where does the selected value sit? | Dot or bullet on a labeled range | Current value, reference/target, unit, direction |
| Which events overlap? | Aligned interval lanes | Shared time axis, exact overlap and available action |
| How are quantities related? | Scatter or linked small multiples | Units, sample identity, observations rather than causal claims |

Prefer a line when continuity carries meaning. Daily totals, sleep stages and independent observations deserve their own structure. Avoid smoothing that implies measurements between samples. Treat reference ranges as product data with a defined method; do not invent a physiological threshold or clinical interpretation.

For a substantial redesign, render two encodings with the same data. Ask a concrete reading question in both: identify the selected day, compare it with a neighbor, find the missing interval, or locate an overlap. Choose the one that makes the answer easiest to see at the supported size. Preserve the chosen dataset and question in evidence.

## Compose a reading instrument

Place the selected value, unit and date together. Make the plot large enough for the relationships it exists to reveal; give its marks more contrast than its grid. Use direct labels or a compact legend at the point of comparison. Express an important interval through aligned geometry, then label it. Use a small multiple when several series have different scales.

Match visual emphasis to the user's question. A giant single number earns its size when the decision is about that number. A comparison task needs the comparison at the same visual level. Surrounding cards should not consume more space than the useful chart.

Keep the active range and relevant actions in the existing toolbar. Expose provenance or calculation detail at the existing detail entry when it helps a decision; respect the product's preference for a clean default surface. Use plain units and dates as primary UI, with no implementation notes. On a phone, show the important relationship before secondary summaries. Give the chart a useful short-screen height, readable labels and a touch path.

Keep SVG text at its actual reading size as the plot narrows. A 15-unit label in a 640-unit viewBox displayed at 335 CSS px is only 7.85 CSS px. For a responsive working plot, derive the viewBox and mark positions from the rendered width and height; then a 14px label remains 14 CSS px. Let relative text sizing enlarge labels with the page. Allocate the axis margins and plot height to those real labels, and retain the same measured values and selection when resizing.

## Own one consistent data scope

Define the selected metric, range, timezone, aggregation, record identity and selected date in one state owner. Derive the plotted marks, main value, detail destination, accessible values and export from that scope. A click must update the whole selected observation, including the date used by related detail links.

Distinguish zero, missing, loading and unavailable. A missing day stays visible as a gap or an explicit empty selection. Keep a selected guide or mark visible after hover ends. A period anchor is the period's end; a selected observation has its own date.

Use zero for ordinary magnitude bars. For nonzero continuous scales, label endpoints clearly and keep paired plots comparable. Do not apply two unrelated axes merely to fit more data into one picture. When comparing proportions, preserve the same denominator. Weight aggregates deliberately; test a mean against known source records rather than averaging averages by default.

Keep event timestamps and display timezone consistent across midnight. Duration is elapsed time; it is not a subtraction of ambiguous displayed clock strings. Check first/last included records and an interval crossing a day boundary.

## Make inspection work with pointer, touch and keyboard

A meaningful mark can be selected or read with a keyboard, through a visible list, or through an accessible data view appropriate to the task. Touch reveals the same observation as hover. Keep details within the viewport and preserve the range and selection when returning from a record.

For interval inspection, retain the shared time axis while opening a detail. For multiple series, distinguish hidden from absent data. For zoom/pan, expose a clear reset in the chart's existing control group. Provide a useful focus indicator without duplicating every plot label in the visible UI.

## Verify the decision, data and result

Use a fixture containing a zero, a missing value, an outlier and a boundary record. Check known values through the plot, summary, detail and export. Resize an already selected chart; change range; open detail and return. Confirm that each step retains the expected record identity.

Record matched before/after viewports, data, range and initial state. Measure the relevant gain: fewer lookups to compare two observations, accurate overlap detection, the complete plot available in the first frame, or repeated task completion time. Keep chart-reading correctness and visual preference visible in the review. A bar-vs-line decision is accepted by the question it helps answer, not by a fashionable style.
## Dark-Mode Telemetry & Biometric Cockpits

- **Surface & accent restraint**: Build dark telemetry dashboards on 3 stepped dark neutrals separated by `1px` low-opacity hairlines rather than drop shadows or neon glows. Reserve saturated color strictly for semantic data series (readiness rings, zone bars, stage bands).
- **Decision context in KPI matrices**: Pair every raw physiological or operational metric (`tabular-nums` + crisp unit) with its personal/rolling baseline delta (e.g., `vs 7d`) rather than only a timestamp, and collapse unlogged empty slots so dashes (`—`) never dilute populated readouts.
- **Stage & distribution legibility**: In hypnograms and multi-band timelines, ensure clear luminance separation between adjacent tiers, right-align exact duration/percentage breakdowns, and label every threshold ratio (never leave bare `0 / 3` without a unit or meaning).
