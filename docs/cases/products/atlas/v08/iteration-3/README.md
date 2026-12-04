# Training Atlas — exact nightly reading

The original independent review opened a displayed nightly HRV of71.3 ms and received an empty generic HRV measurement view. This was reproduced before changing source.

The nightly summary now retains the actual source metric and exact record when a single underlying row supplies the value. The detail link opens that record. An existing explicitly selected date range remains active and Back returns to the same night/date/window. Aggregated multiple readings keep the metric route. Numeric calculation and input records are unchanged. The shared measurement vocabulary presents 夜間 HRV instead of the internal night_hrv code.

Before/after hrv-journey.json and screenshots replay the same synthetic12/3 data through the actual visible 量測明細 control. The after state displays the original71.312 ms reading, keeps12/3 in its date range and returns to the71.3 ms summary. Zero page errors. hrv-reading-journey.py is the actual replay. replay-notes.md records two corrected harness selectors, including the preserved first capture.

Typecheck, wellness unit/integration regression, and preview/main builds passed. The broader body subset reported26/29 passes. An isolated source copy restored every pre-iteration3 changed file and reproduced the identical three failing tests: grouping-condition labels, timestamp string normalization and an expected rolling-chart class. Both raw outputs are preserved as body-regression.txt and body-regression-baseline.txt. No test expectations were changed.

The separate preference-completion-probe.json in the parent v08 directory observes Saving while a write is pending and, after the actual visible completion, an immediate reload and a new normal device retaining the chosen layout. The first reviewer’s earlier pending/reload observation remains unchanged; that first run did not capture its pre-reload save state.

implementation.patch contains five incremental files against the privately retained exact baseline. Existing app changes are preserved. The live main and preview static builds were updated with the normal build commands; no database or authentication rule changed.
