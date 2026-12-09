# Kanso406 portable application

Rebuild the fixed novice-builder406 product from the [complete public400 source](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/reviews/v08/skill-cold-400/candidate-source.zip) and [portable-product.patch](portable-product.patch). The patch applies the five actual product files; the public base already contains the relative Vite cache path. The original [six-file candidate.patch](candidate.patch) also records the author's machine-specific cache path and remains unchanged as provenance.

## Build and run

Use Node24.15.0, npm, Python3 and patch. In a new directory, download the400 archive, this directory's portable-product.patch and the [400 relative launcher](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/reviews/v08/skill-cold-400/run-portable.mjs). Then:

```bash
python3 -m zipfile -e candidate-source.zip .
patch --batch -p1 -d candidate/source < portable-product.patch
cd candidate/source
npm ci
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
node node_modules/vite/bin/vite.js build --configLoader native --outDir ../dist
cd ../..
node run-portable.mjs 27610 ./runtime
```

The launcher uses candidate/source and candidate/dist relative to its own directory and starts an empty, unseeded workspace. Use a new runtime directory and browser profile for an independent recipient; keep both to continue daily work.

## Complete workspaces

Use Settings → Import files to load either full native file:

- [Original complete input](../../../../evidence/v08/skill-cold-400/natives/before-whole-cold-return.zip):860894bytes.
- [Final complete406 workspace](../../../../evidence/v08/novice-builder-406-fresh/natives/final-complete-workspace.zip):900101bytes, including38notes,147versions,25attachments and the original complete capture draft.

To prepare an offline return in the same profile, choose Settings → Offline download → Complete workspace → Download and wait for the downloaded state. Stop the launcher with Ctrl+C.

## Actual portable replay

The separate [portable replay](../../../../evidence/v08/actual-refinement-409/41-portable406-replay.json) unpacked the public400 archive, applied the portable patch, ran npm ci, TypeScript and production build with exit0, served HTTP200, and closed normally. All five resulting product files equal the frozen406 source. The only publication difference is the already-relative Vite cache directory.

The [initial unexecuted guide](PORTABLE-initial-unexecuted.md) is retained. Source inspection found its cache-path conflict before publication; the corrected procedure above was then executed. The original frozen source, distribution, native work and independent review input remain unchanged.
