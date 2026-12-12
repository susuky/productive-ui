# Canal Works Friday Ladder scorekeeper

## Submission

Serve the candidate directory with a static HTTP server and open index.html. The submission uses native HTML, CSS and JavaScript. Its six files are index.html, court.css, score.js, club.svg, the original match.json and the original TASK.md. Source is frozen as of the finish time below.

## Design

The two scoring surfaces keep the players in file order across games. A court net, thin painted boundaries and custom score figures turn each half into a large point button. The next server gets a yellow bouncing ball and explicit Serving text. A player name opens its correction dialog. The middle Undo point control separates the two game counts, with completed scores aligned underneath. At match end one result strip replaces the scoring controls.

The only mutable match fields are the two names and the ordered list of point winners. Replaying that list supplies the current score, previous games, service and winner for each edit, undo, reload and import. Local storage is scoped to the match and page path. Opening a matching JSON file sets it as the current score in this browser.

## Builder checks

I ran node check.cjs with installed Playwright and headless Google Chrome on a temporary loopback HTTP server. The final run exited successfully and closed Chrome and the server. Checks and screenshots are outside candidate. See checks.txt for assertions, checks.log for sampled layout metrics, handoff.json for a downloaded example, and the PNGs for initial, deuce, deciding game, result, focus, edit and long-name views.

- Checked 1440 × 900, 390 × 640 and 320 × 480 in initial, deciding and final states. No page-wide horizontal overflow in those views.
- Tested B serving first, a change after two points, changes after every rally from 10–10, a 13–11 finish, A opening game two, then B opening game three. Checked 2–1 and 2–0 wins and score lockout.
- Used touch, Tab, Enter and Space, checked focus outlines and dismissed an edit with Escape. Edited both names. Tested a long name and kept scores aligned.
- Undid points across game and match boundaries, after reload and after a download opened in a fresh browser context. Compared exported data to the expected original fields, ordered IDs, corrected names and point list. Undid another match back to the start.
- Screenshot review led to a single, named winner strip and equal figure scaling. An intermediate placement error and ambiguous test locator were corrected before the final pass.

## Scope

The browser checks used Chrome emulation. A physical handset and its file picker were not exercised. Very long player names wrap and may require vertical scrolling. The importer is for this supplied match. The builder checks concern this submission only.

## Timing and assistance

2026-12-12T12:17:24.902Z to 2026-12-12T12:26:38.559Z UTC. Observed work took 553.657 seconds against the 600-second soft budget. Overrun was 0.000 seconds. Remote UTC elapsed wall time from immediately before reading the task and guide through authoring the report, including design, implementation, self-checks and waiting.

Coordinator staged the task input, guide and metadata before timing. One builder used WebCodex ll1 with installed Node, Playwright and Chrome. No other help or external services. No external interruption or rejected command. Ordinary queued jobs and browser test iterations are included in elapsed time. Host generation usage was unavailable and its fields remain null.
