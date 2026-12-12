# Court Score verification

## Two phones, one deciding game

On 12 December 2026 we tested the local Work edition with **Try 10–10** and the version 2 offline cache. Playwright drove headless Chromium 159.0.8154.6 in separate touch browser contexts at 390 × 640 and 320 × 480. The static preview used the same /productive-ui/apps/court-score/ path as the [scoreboard](https://susuky.github.io/productive-ui/apps/court-score/).

1. Starting from [match.json](match.json), alternate Maya and Léo ten times each. Léo serves at 10–10. Give Maya two rallies to finish 12–10. Undo the last rally to see 11–10, then restore it. Give Léo eleven points for 0–11. Alternate ten pairs again for game three.
2. The [practice record](deuce.json) uses those 53 rally IDs and the sample players, with a separate match ID and event. Tap **Try 10–10** below the board to load it. A tap for Maya makes it 11–10, with Maya serving at match point.
3. Use **Save** and transfer the file. We used **Open** in a fresh browser context, then saved again. The [download at 11–10](handoff.json) and the re-export had the same player order, names, fields and all 54 rally IDs. **Undo** returned exactly the 53-rally practice record, with Léo serving.
4. Give Maya two points. The final games are 12–10, 0–11 and 12–10. Both cards lock. On the first phone, **Back to match** restored the previous 0–1 score and its complete record.
5. We repeated the regular match with a name correction. After an offline reload, **Undo** returned to 11–10 with the corrected name intact. A separate offline practice run returned to the saved regular match on reload.

The three tested layouts (including 1440 × 900 desktop) had no page-wide horizontal scrolling during practice at 100%, 125% and 150% root text size. On desktop we started a new match at table 7, scored by Enter and Space and reloaded at 2–0.

[How to score and transfer](README.md) · [Scoring logic](score.js) · [Try on your phone](https://susuky.github.io/productive-ui/apps/court-score/#guide)

## Earlier Work edition checks

The maintained [browser check](https://github.com/susuky/productive-ui/blob/main/scripts/work-products/court-test.mjs) operates the real static application at 1440 × 900, 390 × 640 and 320 × 480.

| Journey | Observed result |
|---|---|
| 10–10, 11–10, 12–10 | Deuce, Game point, then Game 2 at 0–0; next server follows the rally count and alternating opener |
| One game won, 10–0 | Match point, then Match complete and both point controls disabled |
| Rename, win, reload, Undo | Name correction remains; the winning rally is removed |
| Save and open on a fresh browser | Full match fields, IDs and ordered points preserved; Undo and continued scoring work |
| Offline reload | Current score and complete undo history return |
| 100–100 | Both three-digit values remain within their full scoring targets |
| New match | New player names, event, table and first server persist after reload |
| Whole-card touch | Tapping the lower card edge awards the same point as its central numeral |
| Enlarged text | No page-wide horizontal overflow in the tested normal and two enlarged-text settings |

Automated accessibility and rendered-interface checks reported no remaining findings in the three tested views. The initial small secondary type and mismatched accessible action names were corrected; their first outputs are preserved with the iteration evidence.

Independent public-product review is recorded separately in [Work research](https://github.com/susuky/productive-ui/tree/main/research/work-continuity/). Original Arena submissions and judgments retain their original scores.
