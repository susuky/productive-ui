# Reproduce Atlas 495

## Complete public source

Reconstruct complete Atlas 492 using its [public source instructions](../atlas-density-492/REPRODUCE.md). The earlier [463 baseline chain](../release-checks/current-refinements-456/ATLAS463-RUN.md) has an executed [complete public reconstruction](../../../../evidence/v08/release-checks/current-refinements-456/41-atlas-public-chain.json); later overlays retain their own exact receipts.

From the repository root:

```sh
node docs/reviews/v08/atlas-navigation-495/prepare-atlas495.mjs atlas COMPLETE_ATLAS492_SOURCE NEW_ATLAS495_SOURCE
```

This copies the full baseline into a new destination, excludes dependencies/build/git/bytecode directories, and applies the six public owners listed in [SOURCE-MAP.json](SOURCE-MAP.json). The [executed helper receipt](../../../../evidence/v08/atlas-navigation-495/SOURCE-REPLAY.json) records exit 0 and all 1,476 complete file bodies equal. The [normal typecheck and build](../../../../evidence/v08/atlas-navigation-495/01-builds.json) each exited 0.

## Matched native state

Use the existing native launcher and ordinary navigation described in [NATIVE-CHECKS.md](NATIVE-CHECKS.md). Restore the complete original 441 input into separate empty recipients. Make the same December 5→19 schedule change without shifting following sessions, then reload normally.

Capture Program at 1440/320 px, Calendar at 390/320 px and the complete long plan note at 390/320 px with scroll position 600. [MATCHED-PAIRS.json](MATCHED-PAIRS.json) names all twelve actual frames. The [complete data receipt](../../../../evidence/v08/atlas-navigation-495/04-complete-data-preservation.json) retains 409 originals: 408 complete record values are unchanged, the remaining plan changes only the intended schedule date, and the original program plus all 26 original plan-version values remain exact. Both matched complete datasets are equal.

Use the existing overflow for Program notes, Edit/Delete program and Calendar Replace/Skip. The first menu-state driver failure and original Save conflict remain in [FIRST-FAILURES.md](FIRST-FAILURES.md). The original continued text was fully retained at the conflict, and the final native action receipt identifies the subsequent Save as new/reload result.

## Publication

Publish only the exact manifest paths, including the six owners, source recipe/helper, selected frames and safe aggregate receipts. Keep authentication, private native recipient state, raw text and database captures outside the package. Original review 493 remains attributed to Atlas 492.
