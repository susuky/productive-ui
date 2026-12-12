# Canal Works scorekeeper

## Plan before implementation

The primary object is a volunteer's tabletop flip scoreboard. Colours are canal green #063F39, rubber green #0F5750, enamel #FFFEF6, fog #EFF2ED, service orange #FFAC55 and ink #132F2B. Nimbus Sans Narrow Bold gives the numbers height on a short screen. Nimbus Sans and local sans alternatives carry the club name, players and controls.

Considered a stacked phone arrangement with horizontal counters and a separate table of games. Changed to the same two-player orientation at every size. Side-by-side leaves let both thumbs stay in place as the phone changes hands. Align the names, points, buttons and the two games-won counters by player, with the current game and undo on the central axis. Place completed scores below the board as they happen.

    Club and paddle                         Open   Download
    Friday Ladder and date                         Table 3
    Maya Chen            Game 1 of 3           Léo Martins
    Point leaf            Games won             Point leaf
                              0 0                   Serving
    +1 point                Undo                  +1 point

A generic sports dashboard would give each player an independent coloured tile. Use one hinged green unit, cream score leaves, warm games counters, a paddle cut with canal waves and a serving flag attached to the current player's side. The entire point leaf is tappable. Only the changed number moves. Keep the board together when space is tight.

## Delivered

The static page in `candidate/index.html` loads `scoreboard.css`, `scorekeeper.js` and the provided `match.json`. The original `TASK.md` and supplied data remain in place. The crest and control artwork are inline SVG. No build or remote requests are needed beyond the static host. The match is saved in browser storage for this URL directory. Each replay computes the score, completed games and service from the ordered IDs. Undo pops one ID. Edits only update the chosen name.

## Checks and critique

I ran Node, Playwright and local Google Chrome with a temporary loopback HTTP server. Each script closes its browser and server. Initial screenshots showed that the narrow face sat high against the clips. I lowered the digits and game counters, gave double digits more side clearance and adjusted completed-score spacing on narrow screens.

- `inspect.cjs` and `verify.cjs` exercised the first pass. `check.cjs` tested the revised UI at 1440 × 900, 390 × 640 and 320 × 480. The scoreboard and scoring controls fit those viewports and measured page widths matched viewport widths. The `see*.png` images capture initial, deuce, later-game and final states.
- Checked focus, keyboard scoring, button and touch input, alternating service before and after 10–10, a 13–11 first game, 2–1 and 2–0 match outcomes, a disabled score after the win, game and match undo, name edits, cancellation, longer names and reload.
- Compared downloaded JSON to the original supplied fields with corrected names and the exact expected point order. Opened the export in a clean mobile browser context, resumed scoring, reloaded and tested undo. An invalid file left the score intact.
- `history.cjs` opened a completed 60-rally match, reloaded, undid all points across both game boundaries and checked 19–18, 18–18 and the empty game with the corrected name preserved on reload.

These were local Chrome checks with emulated mobile sizes and touch. A full result list can extend below the fold. Imported files belong to the supplied match. A valid import replaces the current copy.

## Timing

Coordinator staging preceded the timed run. One independent builder read the task and installed frontend-design guide and performed design, implementation, review and reporting. The runner UTC interval includes command waits. No pause or host rejection occurred. A local invocation of the extra history check failed before launch due to a scripting variable collision. The corrected invocation passed.

2026-12-12T12:37:49.288Z to 2026-12-12T12:47:28.904Z UTC, 579.616 seconds elapsed. Soft budget 600 seconds. Overrun 0 seconds. Generation usage was unavailable.
