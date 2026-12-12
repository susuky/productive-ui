# Canal Works Friday Ladder

## Design

The score itself is the point button. A pair of bound score books on one blue frame gives each volunteer the same left-to-right reading order for names, games won, current points and previous games. The yellow paddle tab follows the server and changes into a trophy tab at match end. Corrections live on each player’s name, outside the point history. I drew the paddle and canal mark and ten score numerals for the club. The first design pass and review are in design.md.

## Implementation

Serve candidate/ by static HTTP. Open index.html. The app uses score.css, score.js, club.svg, CanalScore.woff2, the installed UbuntuSans.ttf copied unchanged with Ubuntu-LICENSE.txt, and the supplied match.json. TASK.md is unchanged. No build or external service is required.

The browser stores the match under its match ID. Every point, undo and import derives games, service and the winner from the ordered IDs. Opening a valid JSON file for this fixture replaces the in-browser score and names. A wrong match, invalid player ID or history past a win is rejected. Import and export are manual. The browser’s storage and file picker are local to the device.

## Observations

I ran local Chrome via the installed Playwright and temporary loopback HTTP servers. They were closed after use. The checks, screenshots and original digit drawing script are outside candidate/.

- preview.cjs exercised the opening state, 10–10 in game three, completion and a longer player name. I reviewed screenshots and removed unused space beneath the scores after a win.
- check.cjs used touch, Tab, Enter and Space. I observed a visible focus state, service changes after two points and at deuce, game one ending 11–13, game two ending 11–0, game three ending 0–11, and disabled scoring at match end.
- I undid a game-ending rally after renaming and reloading. In a new browser context I opened the downloaded match, undid the winning point, reloaded, undid again, scored and exported again. The JSON matched the expected metadata, order, names and remaining point IDs. Invalid point IDs left the match unchanged. The successful interaction run recorded no page or browser console errors.
- checked-1440.png, checked-390.png and checked-320.png show the final three-game result. Chrome reported document sizes of 1440 × 900, 390 × 640 and 320 × 480. A separate 320 × 480 trial in narrow.cjs showed 102–101 and a long unbroken name without widening the page. Long names wrap and can increase page height.
- These are my own Chrome checks using simulated touch. Physical devices and other browser engines were outside the observed run.

## Timing and assistance

The coordinator staged the original task, installed guide and run metadata before the start. I read the assigned frontend-design guide, designed, built and checked this submission independently. The coordinator also reported a shared execution-slot issue during the run. A remote command hit the process limit and succeeded on a later retry. A preview observation attempt returned INVALID_ARGUMENT. The first interaction script had a shadowed variable, fixed in the test script before the passing run. All elapsed waits and retries are included. No external workers or services were used.

Remote UTC from 2026-12-12T11:56:53.688Z to 2026-12-12T12:06:23.516Z. Observed elapsed time 569.828 seconds against the 600 second target. Overrun 0 seconds. Generation duration, token and cost fields remain null.
