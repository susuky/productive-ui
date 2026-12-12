# Maple Hall supper seating plan

Completed and frozen after the final Chrome run. The entry is `candidate/index.html`. New runtime files are `index.html`, `style.css`, `plan.js`, `window.svg`, `hearth.svg` and `garden.svg` in `candidate/`. The supplied `TASK.md` and `supper.json` are unchanged.

The three table pictures are original local SVGs. Select a person to choose a seat or swap, or start with an empty place to choose a guest. Dashed choices explain the applicable restriction when activated. Undo uses a local stack of previous placements. Opening a changed plan also allows undo. Downloads include the supper records with the edited places, keeping list order and notes.

## Checks

Node 24.15.0 and Playwright ran headless Chrome 152.0.7977.82 on a temporary loopback static server. Browser and server closed on each run. The final run passed.

- Mouse at 1440 × 900 and touchscreen input at 390 × 640 and 320 × 480. Checked the page and picker widths, moved guests, seated from either direction, tried blocked actions, swapped, unseated and reloaded before undo.
- Keyboard Tab, Enter, Space and Escape. Checked visible focus and focus return, plus the two Ari Lee groups and occupied-seat rejection.
- Checked both sides of aisle swaps, a valid aisle swap, no empty aisle places, a completely seated guest list, and repeated undo.
- Parsed the actual downloaded JSON and compared the entire structure with the expected original records plus changed places. Opened it through the file chooser in a separate fresh mobile context, edited, reloaded, undid and compared the subsequent export. Malformed JSON, duplicate places, invalid aisle assignments and altered party data left the active plan intact.

The first test timed out because Playwright treated aria-disabled as inert on a control that should explain its restriction. Replaced the disabled semantics with interactive reason controls, then reran the checks. Small-screen spacing was tuned after screenshot review.

No known unresolved functional defects. The phone view stacks the tables vertically. On short screens the guest chooser scrolls internally with its actions in view. Visual review used the requested Chrome viewports and emulated touch.

## Supporting files

`design.md` contains the pre-build design pass, `scenes.cjs` drew the SVGs, and `check.cjs` runs the browser checks. Each of 1440, 390 and 320 has a base PNG plus -picker, -blocked, -pickguest, -openplace and -longnote PNGs. `keyboard.png` shows keyboard focus.

## Timing

WebCodex ll1 runner UTC wall clock, first date -u read before opening the task or guide. Started 2026-12-12T10:47:58.005Z and finished 2026-12-12T10:57:09.890Z. Elapsed 551.885 seconds. Elapsed remote wall time through the final report and run record, including reading, design, implementation, checks, fixes and tool waits. Soft budget of 600 seconds. Coordinator staged the supplied inputs, assigned guide and metadata before timing. Independent implementation and self-checks, no implementation assistance. No interruptions. Host generation time, token counts and cost were unavailable and remain null.
