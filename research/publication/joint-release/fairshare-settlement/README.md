# Fairshare · settle a shared restaurant bill

[Open Fairshare](https://susuky.github.io/productive-ui/apps/fairshare/) · [Original brief](../../../../docs/apps/fairshare/README.md) · [Original app](https://github.com/susuky/productive-ui/tree/a3afca9e65c8eda0488deda2aeec96130f10bf1b/docs/apps/fairshare) · [Editable handoff](../../../../docs/apps/fairshare/paid.json) · [Replay](../../../../scripts/work-products/fair-test.mjs)

**Question.** Jo paid $30 and Kai paid $10.50 for Sunday noodles. The itemized split tells them what each person consumed. Can they send the group exact repayment instructions and still correct their receipt?

## First observation

The [original run](baseline.json) records the sample, opening Ash, removing Jo, reloading and undoing, in that order. The export contained only the cost split. In all four windows, [Ash was open](320x480-inspect.png) before the edit. Removing the preceding diner opened [Kai’s breakdown](before-remove.png) and reloading kept Kai open. The item shares moved with each person, but the open row kept its old index. The [same correction](after-remove.png) now keeps Ash open with a share of $25.70.

## Design choice

[Splitwise](https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts) illustrates settling balances directly. [Tricount](https://help.tricount.com/en/articles/tricount-faqs) separates restaurant expenses from repayments. Fairshare keeps the original meal totals and itemized CSV, then uses each restaurant payment to calculate what that diner owes or receives.

| Populated prototype with Jo open | Desktop | 320 × 480 | Complete payer, recipient and amount visible on the short phone |
| --- | --- | --- | ---: |
| Balances inside each diner | [View](inline-1440.png) | [View](inline-320.png) | 0 of 2 |
| Repayment slip above the breakdown | [View](ticket-1440.png) | [View](ticket-320.png) | 2 of 2 |

The final [slip](320x480-plan.png) uses the word “pays” to make the direction explicit. [Enter payments](320x480-edit.png) or inspect the [390px result](390x844-plan.png) and [desktop result](../../../../docs/apps/fairshare/preview.jpg).

## Replay and corrections

Chromium 159.0.8154.6 on localhost, 15 December 2026 UTC. The [journey](observation.json) has 24 observations each at 1440 × 900, 390 × 844, 320 × 568 and 320 × 480. Phones used emulated touch. Read the transfer lines, edit the cake, change the discount, repair a one-cent mismatch, undo, reload offline and restore JSON in a fresh context. The [second receipt](tw.png) has two creditors. [Adjacent actions](neighbors.json) cover diner edits and a simulated full local store followed by JSON recovery and a successful retry.

One native Undo initially [removed a single digit](first-undo.json). A [controlled comparison](undo.json) showed that replacing the live text nodes split a single typing action into five. Updating the same nodes preserved Undo and Redo. At 200% text the [first amount field](first-input-200.png) clipped decimals despite zero page overflow. The [wider field](input-200.png) sits below the diner and action. [Keyboard and touch](keys.json) include pasting into a separate blank field and tapping the inner edge of Rest at both text settings.

From the repository root, run

```sh
export BROWSER_CHANNEL=chromium WORK_PRODUCTS_OUTPUT_DIR=.artifacts/fairshare-replay
node scripts/work-products/fair-test.mjs
python3 scripts/work-products/check-bill.py "$WORK_PRODUCTS_OUTPUT_DIR/paid.csv"
```

The browser test also uses 390 × 610. The sample with and without payments downloads the same CSV. The paid JSON preserves the restaurant payments and Undo.
