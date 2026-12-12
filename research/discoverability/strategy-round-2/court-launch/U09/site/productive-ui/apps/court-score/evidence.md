# Court Score verification

The maintained [browser check](../../../scripts/work-products/court-test.mjs) operates the real static application at 1440 × 900, 390 × 640 and 320 × 480.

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

Automated accessibility and rendered-interface checks reported no remaining findings in the three final tested views. The initial small secondary type and mismatched accessible action names were corrected; their first outputs are preserved with the iteration evidence.

Independent public-product review is recorded separately in [Work research](../../../research/work-continuity/). Original Arena submissions and judgments retain their original scores.
