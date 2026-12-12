# Observing night · build 3

Serve candidate/ with a static HTTP server and open index.html. All seven local illustrations were composed procedurally for this exercise, with a generator in tests/draw-plates.cjs. They illustrate sample objects and have no coordinate or timing data. The original night.json and TASK.md are unchanged.

I compared a full eyepiece alongside the ordered queue with a compact horizontal log above the list, rendered on desktop and phone. I kept the large eyepiece and used a shorter journal on phones. Stable catalog IDs appear on each choice and on the active note. Changing the result leaves the object in place for corrections. The Up next button takes the observer to the first planned target across the full array. Move controls also use the full order while searching. Saved data is local to the browser and path. Download night and Open transfer the entire JSON document.

## Checks

Ran from candidate/ using the preinstalled Playwright and Chrome 152.0.7977.82 on temporary loopback servers. The test runners closed browsers and servers on completion.

- node tests/flow.mjs passed on 1440×900, 390×640 and 320×480. Enter and Space at desktop, emulated touch including inner-edge taps on both phones. Verified both duplicate names, catalog search, empty search and clear, filtered movement from fifth to first, global next, multiline notes, skipped and observed reversals after reload, completion and reopening. Compared downloaded JSON against the complete expected object, including untouched neighbors. Opened the actual download in separate clean mobile contexts, rejected a bad file, cancelled a replacement, continued, reloaded and exported again.
- node tests/edit.mjs passed keyboard focus transfer, native note undo and redo, simulated storage write failure and retry with persistence. Chrome grouped simulated keystrokes separately on the first trial, so the test now inserts one text operation.
- node tests/audit.mjs ran axe and the assigned rendered audit in the active skipped state at all three sizes. First pass flagged mismatched labels. I corrected the accessible names and changed status controls to wrap as units at enlarged text. Final axe violations and automated audit findings were zero. Rendered audit also returned zero findings for both 200% text modes. Inspected initial, active and enlarged screenshots.

The phone checks used emulation. Physical keyboards on phones, other browser engines, simultaneous edits in multiple tabs and offline restart were not exercised. The app uses the browser's latest local save and a deliberate file handoff. No external services, dependency changes or interruptions.

Time from 2026-12-12T08:57:55+00:00 to 2026-12-12T09:07:42.094300+00:00 was 587.09 seconds, including reading, implementation, checks and waits. Model gpt-6.3-astra, max. Token counts and cost unavailable.
