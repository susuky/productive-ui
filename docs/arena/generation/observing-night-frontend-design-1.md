# Observing night

## Entry and implementation

Serve the candidate directory over static HTTP and open `index.html`. The runtime uses native HTML, `night.css`, `night.js`, the original `night.json` and a hand-drawn local `ridge.svg`. There is no build step. The SVG depicts a fictional hilltop observatory.

The queue shows original array positions, catalog IDs, names and results. Earlier and later buttons operate on the full array, including while filtering. Make next inserts a planned target at the first planned position. Up next always opens that first planned object. Recording a result leaves the object in place and selected for note editing and correction. Return to planned works on either recorded result. A desktop detail pane becomes a tap-open dialog on smaller screens.

The application saves the full object to localStorage on each edit. Download JSON serializes that object regardless of the visible search results. Open JSON presents the incoming session for confirmation before replacement. One night is active per browser origin and app directory. Hand off by downloading and opening the file on the next device.

## Operations and results

Ran `node --check night.js`, `node test.cjs` and `node inspect.cjs`. The tests use the installed Node Playwright with headless Chrome 152.0.7977.82 and a temporary loopback HTTP server. The inspection script can regenerate the six temporary before/after selection screenshots. I visually reviewed the initial and selected views at each requested size. Browser and server handles closed after testing.

The final test run exited successfully at 1440 × 900, 390 × 640 and 320 × 480. The phone sizes used mobile emulation with touch. Each run compared the untouched download with the supplied object, searched both duplicate nickname pairs and a compact catalog ID, moved NGC 884 earlier through a filter and back, and tested Make next. The desktop exercised Enter and Space reordering and keyboard-only result recording and correction. The phone tests tapped controls, including a second promotion after the queue had been completed and targets reopened.

I recorded different results on the two Double Clusters, entered a multiline note with Unicode, whitespace and punctuation on NGC 884, checked the note on NGC 869, reloaded, and reversed both results. I then skipped M 45, promoted and observed NGC 884, and checked that the next target was NGC 869. The export taken with only M 43 visible matched the expected full seven-target object, including synthetic, all session fields, order, notes and statuses. In a separate browser context, malformed JSON and a cancelled import left the original night intact. Opening the edited file and reloading yielded the same complete object. Completing all remaining targets and returning M 45 to planned restored the expected next target. Page width equalled viewport width at all tested sizes.

The first extended mobile test attempted to promote an already observed M 43. I corrected the test to return that object to planned before moving it, then reran all sizes successfully.

## Limits

Handoff was exercised with isolated browser contexts and the downloaded JSON. Physical phones, on-screen keyboards and other browser engines were outside these checks. Storage is local and edits in separate devices are transferred explicitly by file.

## Timing

The initial tool operation sampled the host UTC clock at whole-second resolution. The interval includes task-ID lookup and clarification after a failed prefixed ID attempt, command waits, implementation, visual inspection, correction, reruns, cleanup and writing this report. The ending timestamp is the runner UTC clock sampled immediately after writing this report body, rounded down to a whole second. Elapsed time is the difference of these UTC timestamps with no deductions. Generation usage fields are unchanged.

From 2026-12-12T08:16:15+00:00 to 2026-12-12T08:25:46+00:00, the observed elapsed time was 571 seconds.
