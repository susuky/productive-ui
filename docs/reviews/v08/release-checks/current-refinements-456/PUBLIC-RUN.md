# Rebuild the current product sources

The public sources are complete, reproducible layers over the existing published application packages. Every source branch, native workspace and review remains separately named in [PUBLIC-SOURCE-LAYERS.json](PUBLIC-SOURCE-LAYERS.json).

## Kanso 433 and 443

Start in a checkout of this repository. The complete [427 source archive](../../../../../evidence/v08/actual-refinement-427/candidate-source.zip) supplies the original application files and assets. The 433 layer contains 19 complete replacements/additions and five explicit removals; the 443 layer supplies the final eleven changed source files.

```sh
python3 docs/reviews/v08/release-checks/current-refinements-456/prepare-kanso.py \
  evidence/v08/actual-refinement-427/candidate-source.zip \
  kanso443-source
cd kanso443-source
npm ci
npm run build
cd ..
node docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  kanso443-source kanso443-source/dist kanso443-new-state 30120
```

Use Node 24, an available pair of ports and a new state directory. The application opens at the printed local URL. To rebuild the exact before source instead, pass `--release 433` and choose a different source directory.

In Settings, import one complete native ZIP from [the four Kanso branches](../../../../../evidence/v08/release-checks/current-refinements-456/natives/kanso443/). Use `76-v4-native-complete.zip` for the matched 38-note images. `80-v4-recipient-continued.zip` is the separate 39-note, 149-version author continuation. The [independent 458 recipient](../../actual-cold-458/PRODUCT.md) has its own 39-note, 154-version branch.

The executed public reconstruction compared all **573 source files** with the actual frozen 443 source: every complete value matched. Its normal TypeScript/Vite build exited **0**. [Reconstruction and build receipt](../../../../../evidence/v08/release-checks/current-refinements-456/12-kanso443-public-reconstruction.json).

## Training Atlas 447 and 457

Download the existing [complete baseline](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz) and [original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz) beside a checkout of this repository:

```sh
tar -xzf atlas-refinement-369-full.tar.gz
tar -xzf atlas-exercise-catalog.tar.gz -C atlas-refinement-369
node productive-ui/docs/reviews/v08/release-checks/current-refinements-456/prepare-atlas.mjs \
  atlas-refinement-369/after 457-a
cd atlas-refinement-369/after/atlas-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
cd ..
NODE_BINARY=node python3 review-tools/launch-atlas.py \
  --dist atlas-source/apps/web/dist --backend-root atlas-source \
  --state ../../atlas457-new-state --port 30122
```

The preparation replays the established 428 and 437 layers, then adds the fifteen complete 447 files. Choose `457-a` or `457-b` for the nine-file design layer, or `447` for its unchanged prior source. Both 457 layers include the original two font files and their two OFL licenses. [Original handoff and matching states](../../atlas-design-457/HANDOFF-V5.md).

Enter the local runtime's own access details and restore the complete native backup through the product UI. The [447 branches](../../../../../evidence/v08/release-checks/current-refinements-456/natives/atlas447/) and [457 inputs and continuations](../../../../../evidence/v08/release-checks/current-refinements-456/natives/atlas457/) retain their independent identities. For matched Today and Plans images, use `40-author-complete.atlas`: 409 records, seven media files and eleven drafts, with 10/10 sets and Review workout. For the active images, use `441-30-main-after-work.atlas`: the same counts with 3/5 sets and Continue workout.

Atlas447's independent 455 review remains **7.7/10**, daily Yes and world-class No. Subsequent 457 directions keep their own visual and operated judgments.
