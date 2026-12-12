# Crumb pickups

The illustrated yellow counter sheet keeps each product’s outstanding total independent of the order view. The time, ID and customer identify each ticket. Pick up opens a quantity dialog, the pencil edits ordered units, and Collect all or Collect rest completes the ticket. A single local undo restores collected units and preserves later corrections. Opening a saved batch resets undo and prompts before replacing existing saved orders.

## Files

The static page uses candidate/index.html, app.js, counter.css, rye.svg, bun.svg and tart.svg. Original orders.json and TASK.md are unchanged. HTTP loads orders.json on first use. Direct file opening uses an embedded copy of that starter batch. No build or network dependencies.

## Observations

- preview.cjs and checks.cjs ran against temporary loopback HTTP in installed Chrome at 1440 × 900, 390 × 640 and 320 × 480. All three passed the repeated pickup, line correction, invalid quantity, whole order, undo after reload, combined search and filter, daily totals and full JSON round-trip checks. A clean browser context continued the imported batch. Data comparisons included notes, line order, IDs and metadata.
- Tested Tab focus from the line edit button, Enter to open and submit, and Escape to close. A first focus check used programmatic focus after mouse interaction. Switching that check to an actual Tab keystroke exercised keyboard focus on desktop.
- Screenshot review caught a wrapped completion label and a toast over the lower line at 320 px. Adjusted spacing and rechecked. No page-wide horizontal overflow at the three requested sizes. Initial, partial and refusal screenshots stay outside candidate.
- touch.cjs also exercised direct file opening, touch at 320 × 480, reversed pre-existing orders, a multiline note, a partial pickup and persisted undo. Browser and temporary server closed.

## Scope

Chrome emulation only. Physical touch hardware and other engines were not tested. Direct-file startup uses the supplied fixture snapshot. Undo remembers one pickup per browser, excluded from the JSON handoff. The coordinator prepared the task, guide and metadata. No further assistance or interruptions.

## Timing

Remote UTC from 2026-12-12T11:46:24.584Z to 2026-12-12T11:56:01.513Z, 576.929 seconds elapsed including tool waits and reporting. Host generation time, tokens and cost were unavailable.
