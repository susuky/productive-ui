# Northbank loan desk

All runs used the installed Node, Playwright and Chromium. The harness served the site at a nested /branch/desk/ path on 127.0.0.1 with other origins blocked. Every browser run closed its browser and HTTP server in a finally block. No new packages, external assets or development references were needed.

## First observations and corrections

- The initial launch with an absolute working-directory parameter failed before starting a process with "Path is outside the permitted workspace or targets private metadata". Running in the assigned project and changing into this run succeeded. The first workspace read was 2026-12-14T10:40:19.154Z.
- The original app was opened before editing and used for a keyboard checkout to M-007 of T-003. original.log, original.png and legacy.json preserve that baseline. The original source and data remain under site/original. The active application keeps northbank: plus location.pathname.
- The 320 px status selector initially wrapped the count below Open. See first-320-filter-wrap.png. Letting the search field use the remaining width and shortening its narrow-screen hint keeps the selector on one line in home-320.png.
- The first desktop test correctly rejected a due date of December 13. Native validation focused the month segment, and the test's next ten ArrowUp presses changed the month instead of the day. See keyboard-1.log and keyboard-first.png. The test now moves right to the day segment first. The December 23 correction and checkout passed in keyboard-2.log and keyboard-final.log.
- Three tools on the 320 px review initially required scrolling to view the entire note. See initial-320-review.png and preview.log. Moving Add tools to the header and aligning each tool with its ID in the narrow review brought the full review into 317 available pixels. See review-320.png and preview-final.log.
- The final keyboard, touch, and two-tab runs used keyboard presses or taps for controls. The supplementary extra.cjs test used Playwright date fill for the mobile dates, followed by a touch on submit. Desktop dates were edited with the keyboard.
- The first phone test and the full rerun passed. JSON and CSV downloads are retained with the transfer filenames. check_csv.py parsed the downloaded CSV with quoted multiline fields and compared all columns with each exported workspace. The three comparisons are in csv.log.

All queued/running process output was drained from the matching process. No distinct queue interval was observed. No outside intervention or interrupted product work occurred.
