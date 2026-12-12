# Friday Ladder · first submission

## Entry and decisions

Serve candidate/ over static HTTP and open index.html. The original TASK.md and match.json stay beside index.html, court.css, match.js and the original local paddle.svg. No build, third-party runtime or remote resources are needed.

I drew a pair of side-by-side flip cards and a stacked horizontal score strip at 320 × 480 (frames.mjs, frames.png). The paired design keeps both scorelines at one height and gives each volunteer the same left/right association throughout the match. Each complete flap is a point button. The yellow ball and Serving label move between players, while the game counts remain attached to the corresponding scores. On completion the winner strip occupies the point action. The same player order and colors carry through the game history. Select a name to edit, or use the folder and download actions to hand off the match.

The ordered point IDs are the scoring record. Replaying them recreates games, service and winner on undo, reload and import. Name edits live separately on the player records. The browser saves a match under its local directory and match ID. A valid import of the same fixture replaces that saved match. Download captures the original match fields, player order, current names and remaining rallies.

## Observed checks

I used the installed Playwright and headless Google Chrome with an ephemeral loopback server. Both closed at the end of each run. The final check.mjs run exited 0. Its screenshots and checks.json stay here outside candidate/.

- Initial and populated checks at 1440 × 900, 390 × 640 and 320 × 480. Reviewed scores, service, correction dialog, focus, final state and both 200% text modes. At enlarged sizes the cards can stack and scroll vertically.
- Touch near the edge and keyboard Enter, Space and Escape. Checked opening service and changes at two points, 10–10, 11–10, 11–11, a 13–11 game and both changes of opening server.
- Edited both names, reloaded and reversed a game-winning point. Played a decider, checked disabled scoring, downloaded and compared the entire parsed result against the expected object. Opened that file in a separate fresh browser context, reloaded, undid the match-winning point, changed the winner and checked a second download.
- Also tested a straight-games win, cancellation of an edit, full undo to an empty match, rejection of malformed data and post-win rallies, and a simulated local storage write failure with visible recovery guidance.
- Initial review found an extra ball on the non-server, a label collision at enlarged text and accessible-name mismatches on the score buttons. See initial-desktop.png, initial-scaled.png and initial-checks.json. Corrected the hidden-state styling, allowed the metadata and enlarged cards to reflow, separated the score text from the button label and spaced consecutive ones apart. The final rendered audit returned zero findings on eleven views and axe returned zero violations on the nine standard-size views.

## Scope and timing

I checked this entry in Chrome with simulated phone viewports and touch. No separate human review, physical phone or additional browser engine was used. Browser storage is local to this browser and location. Use a JSON download for transfer.

The coordinator staged the original input, installed guide and run metadata before timing. The builder worked independently, using the guide's rendered audit and text enlargement helpers. Generation telemetry was unavailable and remains null. 1 process-slot rejection(s) before execution. First rejection affected JS creation, recovered with direct WebCodex write_file. Elapsed time includes recovery.

Remote UTC from 2026-12-12T12:07:11.508Z to 2026-12-12T12:16:42.730Z. Observed wall time 571.222 seconds. Soft budget 600 seconds. Overrun 0.000 seconds. Source frozen at the end of this interval.
