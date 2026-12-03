# Charts: make the decision legible

## Identify the question

Write the question the chart should answer in plain language.
Choose the chart and controls from that question.

| Question | Useful starting point |
|---|---|
| How did a value change over time? | Line or area chart with a readable time axis |
| Which categories are larger? | Sorted bars with comparable baselines |
| How does a value compare with a target? | Value plus explicit target and gap |
| Where are events clustered? | Timeline, heatmap, or spatial view matching the data |
| How uncertain is the estimate? | Interval, distribution, or clearly explained range |
| How are observations distributed? | Histogram with explicit bins or a compact distribution plot |
| How do two measurements relate? | Scatter plot with units and identified observations |

Keep decoration subordinate to comparison.
Use the simplest chart that preserves the relevant relationships.

## Show enough context to interpret the value

Include units, time range, aggregation, and meaningful labels.
Identify the source and update time where freshness or provenance affects the decision.
Show the active filters near the chart or in its existing toolbar.

Keep zero, missing, unavailable, and not-yet-loaded values distinct.
Represent gaps in a time series honestly.
Use a visible indication when a value is estimated.
Explain whether a daily value is a total, mean, maximum, or other aggregate.

Place thresholds where users can compare against them.
Give threshold labels a unit and scope.
Expose the relevant time zone when it could change interpretation.

## Choose scales deliberately

Use comparable scales for charts intended for direct comparison.
Use a zero baseline for ordinary magnitude bar comparisons.
When a nonzero line-chart range makes small changes useful to inspect, keep the scale clear.
Explain log scales and other transformations in the nearby context.

Avoid dual axes unless the relationship is necessary and the series are unambiguous.
Keep color assignments consistent across views.
Use labels, line patterns, shapes, or direct annotations in addition to color where needed.

## Make the chart usable

Expose the meaningful value on keyboard focus or through an accessible table or summary.
Keep hover details inside the viewport.
Allow touch users to inspect the same data.
Make selected ranges and filters visible.

When clicking a chart selects an observation, update the primary value, date, source, and related detail destinations together. Keep a marker or guide visible after the pointer leaves. Support touch and keyboard selection.

Label a period anchor as the period's end; show the selected observation's date with its value. When the selected day is missing, show that absence and keep related actions on the selected day.

When clicking a chart opens detail, preserve the chart's range and selection on return.
When a legend toggles a series, distinguish hidden from absent data.
For zoom and pan, provide a clear reset route.

## Test data meaning

Check a known record against the plotted value.
Try the smallest supported data set, a missing interval, a zero, and a large value.
Check time-zone boundaries when the data uses dates.
Verify filters change the graph, related totals, accessible table, and export from the same selected data.
Check the denominator of percentages and averages. An average of daily averages requires a deliberate weighting choice; show the aggregation that matches the question.
Keep event time and display time zone explicit at date boundaries. Test the first and last included record.

Compare each chart with the question it serves.
Remove charts that repeat a number without adding comparison, distribution, or trend.
Merge duplicated filters into the existing chart toolbar.

## Evaluate the result

Use the same data, time window, series, viewport, and scale when comparing versions.
Report changes such as:
"The unit and selected period stay visible while the chart scrolls."
"Missing observations appear as gaps, and the tooltip identifies the last update."

Use actual output for any numerical claim.
For a designed example, label the data and scenario where the comparison is presented.
