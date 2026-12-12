# Court Score

A table tennis scorekeeper that keeps the next server, game points and match points visible. Tap either score card after a rally, undo a mistake and pass the complete match to another phone.

[Open Court Score](https://susuky.github.io/productive-ui/apps/court-score/) · [Example match](match.json) · [Original brief](TASK.md) · [Checks](evidence.md)

## Keep a match moving

- **New** starts a best-of-three match with two player names, an event, table number and first server.
- Tap anywhere on a player's score card to award a point. Enter and Space activate a focused card.
- **Undo** reverses the last rally, including a game-winning or match-winning point. Name corrections remain.
- Select a player's name to correct it without changing the score.
- **Save** downloads a JSON match. **Open** restores the names, points and full undo history on another device.
- Save a match before starting a new one when you want a portable copy.

The first game ends at 11 or more with a two-point lead. Service changes after two rallies, then after every rally from 10–10. The first server alternates between games. Winning two games locks point entry until Undo or a new match.

The browser remembers the active match. After the first successful visit, the interface and example are available offline.

## Transfer format

The example keeps its original fields, IDs and player order. Rally winners are stored in the `points` array across all games. Undo removes its last ID. Import preserves the other fields; editing only changes player names and rally history.

## Run locally

Serve this folder with any static HTTP server. No build step, account or API is required.

From the Repository root, run the maintained checks:

```bash
node scripts/work-products/court-test.mjs
```

The Work edition develops the [first Productive UI Court Score submission](../../arena/candidates/court-score-candidate-1/). The [original anonymous judgments](../../arena/fourth-study.html) remain unchanged. This edition adds explicit deciding-point states, readable transfer actions on phones, new matches and offline reopening.

Code: [MIT](LICENSE). Ubuntu Sans: [Ubuntu Font Licence](font-license.txt).
