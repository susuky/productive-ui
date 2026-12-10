# Reconstruct Training Atlas 467

Frozen 467 contains three complete replacements over Atlas 463 B v5. The complete application has 1,476 source files: three changed files and 1,473 unchanged files, with no additions or removals. [Exact public replacements](ATLAS467-PUBLIC-SOURCE.json) · [Author source map](../../atlas-polish-467/SOURCE-MAP.json).

## Build the public source

Download the [complete baseline](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz) and [original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz) beside a checkout named productive-ui.

~~~sh
tar -xzf atlas-refinement-369-full.tar.gz
tar -xzf atlas-exercise-catalog.tar.gz -C atlas-refinement-369
node productive-ui/docs/reviews/v08/release-checks/current-refinements-456/prepare-atlas467.mjs \
  atlas-refinement-369/after
cd atlas-refinement-369/after/atlas-source
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
cd ..
NODE_BINARY=node python3 review-tools/launch-atlas.py \
  --dist atlas-source/apps/web/dist --backend-root atlas-source \
  --state ../../atlas467-new-state --port 30122
~~~

Use an available local port and a new state directory. The helper replays the established complete source chain through 447 and 463 B, then copies the three exact public replacements from atlas-polish-467/public-source. It preserves the existing source structure and original font licenses. [463 source chain and original native inputs](ATLAS463-RUN.md).

The author's normal TypeScript check and Vite build passed on the frozen source. The public replacements were directly compared with the frozen source. Execution of this combined public helper remains a release gate recorded separately; the original author's source and build observations remain in [RESULT.md](../../atlas-polish-467/RESULT.md), [SOURCE-MAP.json](../../atlas-polish-467/SOURCE-MAP.json) and [BENCHMARK.md](../../atlas-polish-467/BENCHMARK.md).

## Restore complete work and compare

Restore either 40-original-complete.atlas or 441-original-active.atlas through the original native UI. Both complete inputs are in [the published 463 native handoff](../../../../../evidence/v08/release-checks/current-refinements-456/natives/atlas463/). The recorded branch has 10/10 sets and the active branch has 3/5; each keeps its original full 409-record workspace, seven media files and eleven unfinished drafts. [Nine matched frame associations](../../../../../evidence/v08/atlas-polish-467/frame-source-association.json).

Independent review 471 operated this exact 467 source. Its sealed first-glance score is **8.0/10** and completed product score is **8.2/10**; daily use is Yes and world-class UI/UX is No. The independent recipient retained all 409 records, ten original session-note drafts, the continued original plan draft and seven original media files. [Product review and original attempts](../../actual-cold-471/PRODUCT.md) · [Sealed scores](../../actual-cold-471/SCORES.md) · [Complete native comparison](../../../../../evidence/v08/actual-cold-471/native-comparison.json).
