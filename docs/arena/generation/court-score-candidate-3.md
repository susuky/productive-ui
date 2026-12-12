# Canal Works • Friday Ladder

The static entry is `candidate/index.html`. Serve `candidate/` over HTTP. It loads `court.css`, `match.js` and the original `match.json`. The supplied `TASK.md` and `match.json` stayed intact. All drawing, type and interactions are local.

## Design

I compared a pair of mechanical flip cards with two stacked table halves in Chrome using a populated 320 × 480 game. The side-by-side cards keep the players aligned with a two-number result, leave two broad scoring targets and keep the same tap locations through a serve change. A pencil by each name opens a native edit dialog. Each name matches its own card surface. The contrasting service badge carries a moving-ball symbol and text. An enlarged phone layout stacks the cards to keep two-digit scores together.

The chronological point list is the score history. On opening, adding or undoing a rally, replay derives completed games, current points, next service and the winner. Names are edited separately. Each edit persists the current match in localStorage. Open accepts a matching JSON file and replaces the displayed match. Download writes the entire current match including its ordered point IDs.

## Observations

- `frames.mjs`, `flip.png` and `rows.png` record the initial comparison. `inspect.mjs` exercises the board and name editor in local headless Chrome. The first screenshots and findings remain here alongside the corrected pass. The original 200% text run split two-digit readouts vertically and axe reported mismatched control names. Reflow, unbroken numbers and accessible names derived from visible labels resolved those findings.
- The second pass captured the opening and an active game at 320 × 480, 390 × 640 and 1440 × 900. All six fit the corresponding viewport. The bundled interface audit returned no findings on the second pass. Axe returned no violations on sampled opening, active, edit and complete screens. A repeat in `wide.mjs` checked both 200% text settings at all three sizes. The numbers stayed on one line per player. The enlarged desktop digits nearly fill their cards and the narrow phone uses vertical scrolling at 200%.
- `journey.mjs` and `journey.json` cover keyboard focus and scoring, edge taps, changing server, deuce, a 12–10 close, editing both names, reloading, undo across games, a two-game win and a three-game win. The completed match locked both scoring buttons. I compared actual downloaded JSON to the full expected object, opened it via the file chooser in a clean browser context, reloaded it, reversed the final point, credited the other player and compared the new download again.
- Invalid JSON left the current score intact. A simulated localStorage write failure followed by Retry save and reload preserved all new points. The scripts close their browser and loopback HTTP server in finally blocks.

## Scope

One scheduled singles match. Transfer uses the volunteer's explicit JSON handoff. Tests used Chrome with simulated touch and separate contexts on this host. No physical-device run, external review or other project evaluation was performed. The only checks here are the builder's own. Host token and cost usage were unavailable.

## Timing

Remote UTC 2026-12-12T12:27:22.321Z to 2026-12-12T12:36:53.346Z. Observed wall time 571.025 seconds. Soft budget 600 seconds. Overrun 0 seconds.

One builder measured elapsed UTC wall time from the first timestamp written before reading TASK.md or SKILL.md through preparation of this report and freeze. Includes design, coding, local Chrome checks, repairs and tool waits. No deductions.

Coordinator staged original input, installed candidate guide and metadata before timing, and supplied the assigned paths, model, tool and budget constraints. No other design, coding or review assistance.

Some WebCodex calls queued and required job or process follow-up. They are included in elapsed time. No paused work or process-slot rejection in this run.
