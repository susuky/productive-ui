# Court Score — table tennis scoreboard for singles

[Open Court Score](https://susuky.github.io/productive-ui/apps/court-score/) · [Try a 10–10 decider](https://susuky.github.io/productive-ui/apps/court-score/#guide) · [Scoring code](score.js) · [Match replay](evidence.md)

Court Score is a free, open-source scorekeeper by [Hao-Ping Lin (susuky)](https://github.com/susuky) for [Productive UI](https://github.com/susuky/productive-ui). Club volunteers can score a best-of-three singles match on a phone, pass the match file to another volunteer and correct the last rally on the second phone. Use a browser with JavaScript. No installation or sign-up is required.

## Score a match

1. Open the board. The [Friday Ladder example](match.json) starts at table 3 with Léo Martins serving to Maya Chen. Tap **New** to enter your players, event, table and first server.
2. Tap the winner’s score after each rally. On a keyboard, focus the card and press Enter or Space. Follow **Serving** for the next rally.
3. Award each game to the first player with at least 11 points and a two-point lead. Service switches every two rallies and every rally from 10–10. The board starts the next game at 0–0 with the other opening server.
4. The first player to win two games wins the match. The board locks both score cards. **Undo** reverses a point across a game or match boundary. Tap a player’s name to correct it. Undo keeps the corrected name.

The line beside **Try 10–10** shows the rally count and who won the last point. Check both before the next volunteer takes over.

## Change phones at match point

Tap **Try 10–10** below the board. This opens a temporary practice match with two games already played. **Back to match** or a reload returns to your regular match. To keep a practice result, use **Save** before leaving.

| Volunteer | Action | What to call |
|---|---|---|
| First phone | Start the [53-rally example](deuce.json) with **Try 10–10** | One game each, 10–10. Léo serves. |
| First phone | Tap Maya once, then **Save** | Match point at 11–10. Maya serves. |
| Next phone | Transfer the downloaded JSON file and use **Open** to select it | Game 3, 11–10. Compare the [54-rally handoff](handoff.json). |
| Next phone | Tap **Undo**, then give Maya two points | Deuce returns, then Maya wins 12–10 and takes the match 2–1. |

**On the same phone**, a regular match resumes in the same browser. Open the app online and let it finish loading on each phone before the venue loses connectivity. Test an offline reload before the first rally. Browser storage keeps the active match. Use **Save** before replacing it with **New** or **Open**, or when the browser reports storage is unavailable.

**On another phone**, send the downloaded file through your usual file transfer method. The file is a snapshot. Continue on the receiving phone and save a fresh copy for the next change of scorer. If **Open** rejects a file, select the original Court Score JSON download.

## Read the file

The [sample](match.json) keeps the event, club, date, table, match ID, player IDs and order, first server and best-of-three format. Each entry in `points` is the winning player's ID in rally order across all games. Undo removes the last ID. Name edits change only the corresponding player name. The board reconstructs the score, service order and completed games from that record. The 2027 date belongs to the fictional example.

## Run locally

From this directory, run the following command with Python 3 and visit `http://127.0.0.1:45688/` on the same machine.

```bash
python3 -m http.server 45688 --bind 127.0.0.1
```

From the repository root, run `node scripts/work-products/court-test.mjs` to replay scoring, transfers and offline checks. No build step is required. For offline use, serve the folder over HTTPS or localhost so the browser can install the [service worker](sw.js). Keep the local font, icon and JSON files beside the HTML.

[Source directory](https://github.com/susuky/productive-ui/tree/main/docs/apps/court-score) · [Original brief](TASK.md) · [MIT license](LICENSE) · [Ubuntu Font Licence](font-license.txt)

This Work edition develops the [first Productive UI Court Score submission](../../arena/candidates/court-score-candidate-1/). The [original anonymous judgments](../../arena/fourth-study.html) remain unchanged.
