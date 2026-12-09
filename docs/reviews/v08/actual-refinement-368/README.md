# Atlas 368 — unchanged inspection and recoverable planning

The complete Atlas 358 application now has two focused product corrections and three regression tests. Design instructions are the complete 60-file Skill 359. All 215 original records, four original attachments and five original drafts are retained. Two new pending plans bring the final native workspace to seven drafts.

[Measured results](benchmark.json) · [Actual captures](gallery.html) · [Complete product patch](complete-product-source.patch) · [Portable instructions](PORTABLE.md)

## Product changes and matched observations

Opening a saved plan, reading it and closing it previously persisted a new draft without an edit. The editor now retains its complete opening state, including the entire original pending payload. An unchanged close performs no new write. Editing and returning to the opening values restores the original pending payload, or removes only a newly created draft. The existing write queue and native input undo remain in use.

| Same operation | Complete 358 baseline | Complete 368 candidate |
| --- | --- | --- |
| Open and read three saved plans, then close unchanged | Plan drafts 1 → 4 | Plan drafts 1 → 1 |
| Whole native archive after inspection | Three unwanted drafts reported | All original values and media bytes agree |
| Normal toolbar at 390px and 320px | 51px high | 51px high |
| Both 200% text modes at 390px and 320px | Date/context overlap or clipping | Zero measured date/context overlap and clipping |
| Native undo back to original saved or pending plan | Baseline retained | Complete original native work preserved |

The toolbar now lets the real date and context controls wrap when enlarged text requires it. No extra label, description or normal-size row was added. Plan remains in the existing More menu.

At 1440px body-only enlargement, ten RPE selects change native appearance and line-height during responsive reflow. The actual fonts double, and the unchanged measurement helper reports complete=false. Those original receipts remain in the benchmark for the next refinement.

## Real work, complete cold restart and two empty transfers

Saturday's title, full note, weight and repetitions were changed through ordinary controls. All named inputs, selects and textareas survived close and reload. The full note initially had 2,069 characters.

All owned browser, server and display processes were stopped. Recorded PIDs and assigned ports were rechecked before relaunch. A new browser started at about:blank with offline networking set before its first app navigation. The app response came from the service worker, navigator was offline and an uncached request failed with ERR_INTERNET_DISCONNECTED.

Actual offline work expanded the Saturday note to 2,264 characters. Native undo and redo restored exact complete values. Close, reload and reopen retained every field. After the owned server resumed and ordinary synchronization completed, the entire native export agreed.

The first destination used a new runtime, profile and account. Its native zero export showed zero records, media and drafts before restore. The restored 215 records, four attachments and six drafts agreed completely after explicit owner UUID mapping.

Real work then happened in that destination: Wednesday's title, full 2,208-character note, weight and repetitions changed. Every field survived close and reload. A second new runtime, profile and account again exported zero records, media and drafts. It restored 215 records, four attachments and seven drafts. Both new pending plans were reopened and read in full. Reading them left the final native export unchanged.

All 215 original records, five original drafts and four original media bytes survive. Comparisons use whole values and bytes. Complete inputs, source, build, UI readbacks, archives and original failures are retained.

## Verification

Twenty-two existing plan tests and three focused regressions pass. Typecheck and both builds exit 0; the final build took 10.51 seconds. The new tests cover untouched existing/blank editors, returning a new edit to saved values, and preserving an entire original pending payload when returning to its opening values.

Actual native Chrome 200% reports inner 720×450 in a 1440×900 window, devicePixelRatio 2, visualViewport.scale 1 and root CSS zoom 1. Full notes remained usable. Final owned browser/server/display processes and ports 27060–27079 are closed.

## Retained first observations

An initial navigation preceded server readiness. An import file path was corrected before any file selection or restore. A restore wait first used wording different from the actual completed UI; the completed restore was inspected and continued without importing again. The desktop body-only text measurement remains incomplete. A report read referenced a prior DELIVERY.md that did not exist; the actual prior README and portable instructions were then read. Worker/controller output preserves these observations.

No author score is assigned. Independent 358 review results remain bound to that unchanged source. The neutral entry for this completed candidate is REVIEWER-START.md.
