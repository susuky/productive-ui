# Reproducible Atlas and Kanso candidates

This publication retains the complete Atlas325, Kanso328 and Kanso335 implementations, their original native inputs, before/after observations and first failures. Independent Atlas334 and film-lab336 reports retain their original sealed judgments.

## What was operated

| Candidate | Actual result | Independent judgment |
|---|---|---|
| Atlas325 | Complete original108records,3original files and unfinished plan; new work, pending-note persistence, whole-browser/server cold return and two genuinely empty restores. | [Atlas334](../../actual-cold-334/JUDGMENT-SEALED.md):90/100, daily useYes, first-view wowYes, world-classNo. |
| Kanso328 | Complete14notes,26versions,10attachments and original draft; full offline historical content, real new documents, native corrections and two empty restores. | Original builder observations remain separate from subsequent independent review. |
| Kanso335 | Three source files changed; search accessible name, editable level1title semantics and actual160CSS-pixel search repaired. The558other source files match328. | The separate fresh review339 is evaluating this frozen candidate. |
| Film lab329 | Shared phone/laptop work, originals, payments and customer delivery. | [Review336](../../novice-product-cold-336/report.md):84/100, daily useYes, first-view wowNo, world-classNo; primary SkillYes, uninstall all nineNo. |

## Download the actual candidates

| Download | Contents |
|---|---|
| [Atlas325 source and built app](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/actual-refinement-325/atlas325-source-dist.tar.gz) | Original source, dist, public assets, launcher, original build configuration and a portable build configuration;7,891,680bytes. |
| [Complete Atlas static exercise media](https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz) | All2,658original static files;1,041,328,346uncompressed bytes. Extract alongside the source bundle to resolve its original relative links. |
| [Atlas original native work](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/actual-refinement-325/inputs/atlas-original.atlas) | The complete original native archive, including the original attached media and unfinished work. |
| [Kanso335 source and built app](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/actual-refinement-335/kanso335-source-dist.tar.gz) | Complete source, dist, launcher and portable build configuration;49,717,976bytes. |
| [Kanso original native workspace](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/actual-refinement-335/frozen-input/kanso-original-workspace.zip) | Complete original notes, notebooks, versions, attachments, relations, aliases, CRDT content and unfinished capture. |
| [Kanso328 source and built app](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/actual-refinement-328/kanso328-source-dist.tar.gz) | Exact preceding candidate used by335's source and native-continuity comparison. |
| [Kanso335 completed full-page browser trace](https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/after-semantics-full-page-trace.zip) | Actual UI actions and snapshots;212,834,319bytes. |

The original [Kanso328 final native-operation browser trace](https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/final-native-work.zip) retains its original filename. It is a Playwright trace archive. The actual [continued native workspace](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/actual-refinement-335/frozen-input/kanso328-complete-workspace.zip) is the complete importable ZIP.

## Start Atlas in a separate directory

The delivered archive includes the built frontend. Install the source package's dependencies in your own extracted directory, then launch with a separate runtime directory. The tested runtime is Node24.15.0 with Python3.

~~~sh
mkdir atlas325
tar -xzf atlas325-source-dist.tar.gz -C atlas325
tar -xzf atlas-static-media-325.tar.gz -C atlas325
cd atlas325/atlas-source
npm ci
cd ..
NODE_BINARY=node python3 review-tools/launch-atlas.py \
  --backend-root "$PWD/atlas-source" \
  --dist "$PWD/atlas-dist" \
  --state "$PWD/runtime" \
  --port 26700
~~~

Open http://127.0.0.1:26700. The launcher places local access information in the supplied runtime directory. Use the app's native Import and backup interface to restore the original .atlas file.

To rebuild this extracted copy:

~~~sh
cd atlas-source
node node_modules/vite/bin/vite.js build \
  --config ../vite-owned.config.mts --configLoader native
~~~

The portable configuration places its root, output and cache inside the extracted directory. Formal applications and their running data were kept read-only during this work.

## Start Kanso

Extract the Kanso335 bundle into a separate directory and install dependencies inside its kanso-source directory. Follow the explicit environment variables and launcher arguments in [the neutral entry](../../actual-refinement-335/REVIEWER-START.md), replacing its example paths and ports with those of the extracted copy. Import the complete ZIP through Settings → Import file.

The public335 archive is a direct byte-for-byte copy of the frozen archive used by the independent reviewer. Its original inputs and the continued328native workspace are both published.

## Before/after and complete evidence

- [Atlas325 comparison](../../actual-refinement-325/COMPARISON.html), [handoff](../../actual-refinement-325/HANDOFF.md), [evidence index](../../actual-refinement-325/EVIDENCE-INDEX.md).
- [Atlas334 independent evidence](../../actual-cold-334/EVIDENCE-INDEX.md), including the first Chrome152 failures and the separate159runtime comparison.
- [Kanso328 before/after](../../actual-refinement-328/BEFORE-AFTER.md), [full report](../../actual-refinement-328/REPORT.md), [native evidence](../../actual-refinement-328/EVIDENCE-INDEX.md).
- [Kanso335 before/after](../../actual-refinement-335/BEFORE-AFTER.md), [full report](../../actual-refinement-335/REPORT.md), [complete evidence](../../actual-refinement-335/EVIDENCE-INDEX.md).
- [Film-lab336 product and Skill adoption](../../novice-product-cold-336/report.md), [original judgments](../../novice-product-cold-336/phase1-sealed-score.json), [native evidence and corrected text-enlargement method](../../novice-product-cold-336/evidence-index.md), [published native downloads and replay](../../novice-product-cold-336/PUBLIC-MATERIALS.md).

Source, data and method qualifications remain attached to each observation. No sealed scores were changed. The baseline328trace's session values are masked in its public copy; the original byte stream is retained privately. The public record lists the exact operation and preserves every business-data and UI observation. Official third-party research snapshots remain in the research workspace; their original URLs and Git revisions are public.
