# Reproduce Kanso 497

## Complete public source

First reconstruct the complete frozen Kanso 490 source using its [public reproduction instructions](../kanso-reading-490/REPRODUCE.md). That chain retains the published complete 427 baseline and exact subsequent source overlays.

From the repository root, apply the single public owner into a new destination:

```sh
node docs/reviews/v08/kanso-list-497/prepare-kanso497.mjs kanso COMPLETE_KANSO490_SOURCE NEW_KANSO497_SOURCE
```

The helper copies the complete baseline while excluding dependencies, dist, git metadata and Python bytecode, then applies the exact owner in [SOURCE-MAP.json](SOURCE-MAP.json). Its [executed replay](../../../../evidence/v08/kanso-list-497/SOURCE-REPLAY.json) exited 0 and compared all 573 complete source files successfully. The [normal build](../../../../evidence/v08/kanso-list-497/01-build.json) also exited 0.

## Same complete native workspace

Use the existing native launcher described in [NATIVE-CHECKS.md](NATIVE-CHECKS.md). Create separate empty states for 490 and 497, then import `evidence/v08/kanso-overview-472/input-complete-workspace.zip` through Settings → Import files.

At 1440 × 900, open the original workshop note, then click All notes. Keep the original open beside the narrow list. Use ordinary wheel input to reach the end. Compare every original note identity and its full list order, and measure the metadata bottom against the actual row separator. The [receipt](../../../../evidence/v08/kanso-list-497/03-matched-list.json) records 38 notes reached in both states, zero horizontal overflow, original order equality and 35→0 overlapping rows.

The original note's complete 1,594-character body is compared at 1440 and 390 px in [PRIMARY-ORIGINAL.json](../../../../evidence/v08/kanso-list-497/PRIMARY-ORIGINAL.json). The [initial-to-current comparison](PRIMARY-COMPARISON.json) identifies the original 433 frame and the exact current 497 frame.

## Evidence and history

[MATCHED-PAIRS.json](MATCHED-PAIRS.json) identifies the two strict list-state pairs. [FIRST-FAILURES.md](FIRST-FAILURES.md) retains the original product defect and author driver correction. The independent [493 review](../daily-products-cold-493/KANSO-AFTER-USE.md) continues to assess frozen 490.

Publish only the exact paths in PUBLIC-MANIFEST.json. Private recipient state, complete text captures, traversal diagnostics and authentication remain outside that list.
