# Court Score — table tennis scoreboard for best-of-three singles

[Open the scoreboard](https://susuky.github.io/productive-ui/apps/court-score/) · [Try 10–10](https://susuky.github.io/productive-ui/apps/court-score/#deuce) · [Hand off a match](https://susuky.github.io/productive-ui/apps/court-score/#handoff)

Score a club match on your phone and pass the next volunteer a file they can keep scoring from. Court Score tracks service, game scores and every rally. It runs in a browser without an account, installation or build step. The format is fixed to singles, best of three, games to 11 with a two-point lead.

## Try a change of volunteer at deuce

1. Open **Try 10–10** on the board. The [practice input](deuce.json) starts with 20 rallies at Table 3. Léo Martins served first and serves at 10–10. Your active match stays separate.
2. Tap Maya Chen’s score once. At 11–10, Maya serves on game point. Tap Maya again. Look for **12–10** under Game 1 and **0–0** in Game 2, with Maya serving first.
3. Tap **Save** and send the downloaded JSON file to another phone. Compare with the [22-rally export](handoff.json) or download that file to try the receiving side directly.
4. Open Court Score on the receiving phone. Choose **Open**, select the file and check Table 3, 22 rallies and Maya serving. Tap **Undo**. Game 1 reopens at 11–10. Tap Léo and the score changes to 11–11 with Léo serving.
5. On the first phone, choose **Back to match** to leave practice. Reloading the practice link starts the drill again at 10–10. **New** and **Open** switch to an active match.

The export above came from those two taps on the 20-rally input. The final two entries are `"A", "A"`. After the alternate call the last pair is `"A", "B"`.

## Run a real match

- On first use the [Friday Ladder sample](match.json) opens at 0–0. Choose **New** for your players, event, table and first server.
- Tap the rally winner’s card. Enter or Space also scores on a focused card. The **Serving** marker switches every two rallies and after every rally from 10–10. The opening server alternates between games.
- At 11 or more with a two-point lead, the winner takes the game. The next game starts automatically. Two wins lock the cards and mark the winner.
- Tap a name to correct it. **Undo** takes back the last rally, including a game or match winner. Corrections to names stay in place.
- Your browser remembers the active match locally. Open the page online first on both phones. After the service worker finishes caching over HTTPS or localhost, the board and practice files can reopen offline. Test a reload before leaving coverage.
- **Save** before switching matches or devices. Send the latest file and use **Open** on the receiving phone. Compare the table, game scores, rally count, last scorer and server. Continue on that phone. The two copies are independent.

The scoring reference is [ITTF Statutes 2026, sections 2.11.1, 2.13.3 and 2.13.6](https://documents.ittf.sport/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=43). Court Score uses ordinary singles service rotation. For doubles, other match lengths or expedite play, choose a scorer with those settings.

## Read a match file

The [starting match](match.json) fixes the player order, IDs and first server. Each rally appends its winner’s player ID to `points` in order across games. Undo removes the last ID. Opening a file rebuilds scores, service and undo history from that list. Scoring and name edits preserve every other supplied field. See [score.js](score.js) for the replay and file handling.

## Run locally

In this folder, start a static server with Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [the local board](http://127.0.0.1:8080/) or [the local drill](http://127.0.0.1:8080/#deuce). For a second independent browser, use a private window. Follow the steps above with the file saved from the first window.

## Source and credits

Court Score is part of [Productive UI](https://susuky.github.io/productive-ui/work/) by [Hao-Ping Lin (susuky)](https://github.com/susuky). [Source directory](https://github.com/susuky/productive-ui/tree/main/docs/apps/court-score) · [Original brief](TASK.md) · [Original checks](evidence.md) · [MIT license](LICENSE) · [Ubuntu Font Licence](font-license.txt)

The Work edition develops the [first Court Score submission](../../arena/candidates/court-score-candidate-1/). The [original anonymous judgments](../../arena/fourth-study.html) remain unchanged. The full Productive UI checkout includes the repository check `node scripts/work-products/court-test.mjs`.
