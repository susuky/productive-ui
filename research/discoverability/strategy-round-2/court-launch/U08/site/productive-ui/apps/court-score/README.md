# Court Score — table tennis scoreboard for singles

Court Score is a free, open-source ping pong scorekeeper for club volunteers. Run a best-of-three singles match in a phone browser. The board shows the next server, scores each game and lets the next volunteer undo a rally after switching phones. No sign-in, installation or build step.

[Open the scoreboard](https://susuky.github.io/productive-ui/apps/court-score/) · [Try the deciding game at 10–10](https://susuky.github.io/productive-ui/apps/court-score/?practice=deuce) · [Run locally](#run-locally)

## Try two rallies

[<img src="deuce.jpg" width="265" alt="Game 3 tied 10–10, Léo serving. Maya won 11–8 and Léo won 11–9.">](https://susuky.github.io/productive-ui/apps/court-score/?practice=deuce)

Select **Try 10–10** to start from [59 recorded rallies](practice.json). Practice uses a separate example. Reload resets it to deuce. **Exit practice** returns to the match saved in this browser.

| What to do | What to check |
| --- | --- |
| Start at 10–10 in Game 3 | Each player has won one game. Léo serves. |
| Tap Maya’s blue score card once | 11–10, match point. Maya serves next. |
| Tap Maya again | 12–10. Maya wins 2–1 and both score cards lock. |
| Choose **Undo** | 11–10 returns, including the correct server. |

## Score a club match

1. Select **New**. Enter both names, the event, table and first server, then select **Start match**. The [Friday Ladder example](match.json) opens at 0–0 on a fresh visit.
2. Tap the rally winner’s card, including the area around the number. On a keyboard, Tab to a card and use Enter or Space. Replay a let without adding a point.
3. Follow **Serving**. Change server every two points, then every point from 10–10. Win a game by reaching at least 11 with a two-point lead. The next game starts at 0–0 and the opening server alternates. The first player to win two games wins the match.
4. Players switch ends between games and when either player reaches five in game three. The cards stay with the players’ names. Tap a name to correct it. **Undo** crosses game and match boundaries and keeps the corrected names.

The board uses a fixed singles format. For doubles rotation or a best-of-five fixture, choose a scorer with those settings. See [ITTF Laws of Table Tennis, sections 2.11–2.13](https://documents.ittf.sport/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=43) for game, match and service rules.

## Pass a match to another phone

1. On the first phone, choose **Save** at 11–10 in the drill above. Send the downloaded JSON file to the next volunteer using a file-sharing method you both use.
2. On the receiving phone, launch Court Score. Save any current match first. Select **Open** and pick the transferred file. Both **New** and **Open** set the active match, including when selected in practice.
3. Check Table 3, 11–10 and Maya serving. **Undo** returns to 10–10 with Léo serving. Give Léo two points to finish 10–12. Continue on the receiving phone. Each file is a snapshot, so sending the app link alone opens a separate board.

The app keeps the active match in this browser’s local storage. Files contain player names and the full rally history. For an offline venue, first open the board online on each phone, let the service worker cache the files, then test a reload in airplane mode. Use **Save** before clearing browser data or switching matches.

## Run locally

From this folder with Python 3, serve the files over HTTP.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local scoreboard](http://127.0.0.1:8000/) or [local practice](http://127.0.0.1:8000/?practice=deuce) on the same computer. For a phone, serve this folder from a static HTTPS host. Use a JavaScript-enabled browser. Offline reopening requires service worker support on HTTPS or localhost.

## Files and replay

[score.js](score.js) rebuilds scores, finished games and service from the ordered player IDs in `points`. The two examples use the same format. `matchId`, `club`, `event`, `date`, `table`, `bestOf`, player IDs and player order, and `firstServer` travel with the file. Awarding a point appends the winner’s ID. Undo removes the final ID. Editing changes only a player’s name.

See the [original brief](TASK.md), [browser checks](evidence.md), [MIT license](LICENSE) and [Ubuntu Font Licence](font-license.txt). The Work edition grew from the [original Productive UI submission](../../arena/candidates/court-score-candidate-1/) and its [anonymous judgments](../../arena/fourth-study.html).
