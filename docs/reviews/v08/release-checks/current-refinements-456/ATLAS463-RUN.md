# Reconstruct Training Atlas 463

Both frozen v5 directions are complete 14-file overlays over Training Atlas 447. Each overlay replaces eight files and adds six files, including two local fonts with their original OFL licenses. The original source file list has no deletions.

## Build from the public source chain

Download the [complete baseline](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz) and [original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz) beside a checkout of this repository.

~~~sh
tar -xzf atlas-refinement-369-full.tar.gz
tar -xzf atlas-exercise-catalog.tar.gz -C atlas-refinement-369
node productive-ui/docs/reviews/v08/release-checks/current-refinements-456/prepare-atlas463.mjs \
  atlas-refinement-369/after b
cd atlas-refinement-369/after/atlas-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
cd ..
NODE_BINARY=node python3 review-tools/launch-atlas.py \
  --dist atlas-source/apps/web/dist --backend-root atlas-source \
  --state ../../atlas463-new-state --port 30122
~~~

Choose `a` instead of `b` to reconstruct the other frozen direction. Use an available port and a new state directory. The helper replays the established 428 and 437 source layers, adds the fifteen 447 replacements, then applies exactly the selected fourteen 463 files. [Exact source map](ATLAS463-PUBLIC-SOURCE.json).

The author's complete B replay compared all **1,476 source files** against frozen B and found no differing bytes. Its ordinary TypeScript check and Vite build both exited **0**. [Original replay receipt](../../../../../evidence/v08/atlas-design-463/minimal-overlay-replay.json). The independently operated product review used frozen B v5.

## Restore the complete workspace

Open the launcher's local URL, enter that isolated runtime's own access details, and use the ordinary native restore UI. The [published native files](../../../../../evidence/v08/release-checks/current-refinements-456/natives/atlas463/) retain these separate branches:

| Native file | Work represented |
| --- | --- |
| `40-original-complete.atlas` | Original 409 records, seven attachments and eleven drafts; 10/10 sets recorded with Review workout. |
| `441-original-active.atlas` | Original complete workspace; 3/5 sets recorded and the next Bench Press set at 40.5 kg × 8. |
| `463-main-after-work.atlas` | Author's rapid correction saved as 40 kg / 7 reps / RPE 8, plus the complete saved plan; 410 records. |
| `463-recipient-after-continuation.atlas` | Author's separately restored workspace after explicit native completion. |
| `463-custom-layout.atlas` and `463-recipient-custom.atlas` | Saved native overview order and its independent restored counterpart. |
| `457-baseline-after-next-set.atlas` and `463-active-after-next-set.atlas` | Exact predecessor and candidate next-set operations. |
| `first-failure-rapid-after.atlas` | Original 40/8/8 rapid-input failure before the correction. |

The [v5 handoff](../../atlas-design-463/HANDOFF-V5.md) identifies each source, native input, operation and final frame. The [first failures](../../atlas-design-463/FIRST-FAILURES-V5.md) and [original archive README](ATLAS463-ARCHIVE-README.md.txt) remain available.

## Independent review

Review 465 sealed first-glance scores of **A 8.0/10** and **B 8.4/10**, selected B, then completed its actual-work assessment at **8.8/10**. Daily use is Yes and world-class UI/UX is No. Its independent 409-record continuation remains associated with its own evidence, while the author's separate saved-plan branch contains 410 records. [First response](../../actual-cold-465/FIRST-RESPONSE.md) · [Product review](../../actual-cold-465/PRODUCT.md) · [Scores](../../actual-cold-465/SCORES.json).
