# Skill evolution 342

The installed Skill now prepares a complete local design workflow for the four specialist areas retained in [review 336](../novice-product-cold-336/report.md): critique and refinement, brand materials, publication diagrams, and Apple platform review. It also carries the concrete local-state export and read-only interaction lessons observed in [Kanso review 339](../kanso-cold-339/REVIEW.md).

The [before package](before/SKILL.md) is the exact shipping 330 package at repository revision `ab774e1919169538bfc2fc0d9e7e9d687f42d1ff`. The [after package](after/SKILL.md) contains 60 files. Nine files changed, including one new script. Core instructions grew from 14,907 to 15,238 bytes. Complete source differences are in [changes.patch](changes.patch) and the [source record](../../../../evidence/v08/skill-evolution-342/source-change-record.json).

## What changed

| Decision | Delivered capability | Source |
|---|---|---|
| Critique, polish, simplify, normalize, adapt, or create a distinctive direction | Direct natural-language workflows, shared project context, concrete critique relationships, and the existing live/source-edit tools | [Review](after/references/review.md) |
| Explore a public brand's material | Search the current 50-direction Hallmark catalogue; acquire one complete reference, preview, exact token CSS and MIT license into the project | [Brand production](after/references/brand-production.md), [catalogue tool](after/scripts/design-catalog.py) |
| Continue an Apple review across sessions or offline | Save complete selected official articles with source URLs, API metadata and original read times; explicit offline reading; four review perspectives and native/cross-platform implementation boundaries | [Apple workflow](after/references/apple-guidance.md), [lookup tool](after/scripts/apple-guidance.py) |
| Produce and later revise a publication diagram | One command prepares the current type catalogue, selected type guides, named-profile guidance, four import guides and maintained check/render/export/import tools | [Publication workflow](after/references/publication-diagrams.md), [preparation tool](after/scripts/diagram-workspace.py) |
| Preserve visible local work | Export and restore while the latest change is still waiting to synchronize, then compare with the synchronized result; opening/focusing existing work leaves stored values and history unchanged | [Frontend engineering](after/references/frontend-engineering.md), [core](after/SKILL.md) |
| Finish customer delivery | Open the artifact as its recipient and compose the first useful frame around the result they came to inspect or use | [Core](after/SKILL.md), [review](after/references/review.md) |

The focused references hold the specialist detail. The ordinary task remains the entry point; the agent chooses the relevant material and implementation.

## Executed checks

### Complete Apple sources, online and offline

The actual official accessibility, layout, typography, color and iOS design articles were read and saved locally. Their complete article lengths were 26,101, 27,122, 75,062, 41,642 and 4,630 characters. Each offline read returned the same complete article and original read time. All five reads retained the Flutter implementation route. Offline execution attempted zero network calls. A missing selected local article returned an explicit failed read with exit 1.

The complete articles remain in the project's working source cache. Public evidence records their official URLs, times and exact comparison outcomes: [Apple local proof](../../../../evidence/v08/skill-evolution-342/apple-local-review-proof.json). The runnable procedure is [verify-apple-local.py](verify-apple-local.py).

### Maintained brand material

The live catalogue returned 50 directions. The actual `ceramics gallery` query selected Atelier, Darkroom and Kiln with their matched terms. Acquiring Atelier produced the complete `theme.md`, original preview image, token CSS, source record and full MIT license. The original preview was opened and visually inspected.

See [search output](../../../../evidence/v08/skill-evolution-342/brand-themes-search.json) and [acquisition output](../../../../evidence/v08/skill-evolution-342/brand-theme-acquire.json). The catalogue and selected materials come from the [official Hallmark repository](https://github.com/Nutlope/hallmark); the project acquisition carries its license alongside the material. The Skill retains the existing [MIT notice](after/data/HALLMARK-MIT-LICENSE.txt).

### Editable publication and real exports

The preparation command retrieved the current 54-type catalogue and 23 files needed for selected swimlane and sequence work, including the maintained tools and licenses. A named green-and-paper publication profile and complete five-node/four-edge model were authored for the actual workflow exercise.

The complete draw.io node values and directed edges were read back through the prepared upstream importer. The source then changed from scanning a roll to checking every frame. Both versions retained complete native values and generated real SVG, PNG and PDF files. The PDF's actual text was read with `pdftotext`; the final PDF was also rasterized and visually inspected alongside the actual PNG export.

The first checker response reported one real finding: bare title/description IDs. Those responses remain. The source now uses `workflow-title` and `workflow-description`; the final checker reports **0 problems**. Complete model and draw.io values stayed unchanged during that repair. The first local repair-run syntax error and its original script text also remain separately recorded.

| Material | Evidence |
|---|---|
| Retrieved types, tools, source URLs and file sizes | [diagram-prepare.json](../../../../evidence/v08/skill-evolution-342/diagram-prepare.json) |
| Native import and first two export runs | [workflow-proof.json](../../../../evidence/v08/skill-evolution-342/diagram/workflow-proof.json) |
| First checker finding | [before-check.json](../../../../evidence/v08/skill-evolution-342/diagram/before-check.json) |
| Final check and opened export outcomes | [final-proof.json](../../../../evidence/v08/skill-evolution-342/diagram/final-proof.json) |
| Complete editable model | [model.json](../../../../evidence/v08/skill-evolution-342/diagram/final/model.json) |
| Native source | [workflow.drawio](../../../../evidence/v08/skill-evolution-342/diagram/final/workflow.drawio) |
| Final HTML | [workflow.html](../../../../evidence/v08/skill-evolution-342/diagram/final/workflow.html) |
| Actual exports | [SVG](../../../../evidence/v08/skill-evolution-342/diagram/final/workflow.svg), [PNG](../../../../evidence/v08/skill-evolution-342/diagram/final/workflow.png), [PDF](../../../../evidence/v08/skill-evolution-342/diagram/final/workflow.pdf) |

Runners: [operate-diagram-workflow.py](operate-diagram-workflow.py) and [finish-diagram-publication.py](finish-diagram-publication.py). The executed project dependency was Python Playwright 1.65.2 with the existing matching Chromium. The source/tool dependency is [Diagram Design](https://github.com/cathrynlavery/diagram-design).

## Attribution and next product use

Root implemented this package change and performed the tool/workflow checks above. Review 336 supplied the four adoption objections. Review 339 supplied the observed pending-sync export and read/focus history failures. Root's inspection of the 340 customer artifact supplied the recipient-first composition observation; [340 records that contribution](../novice-refinement-340/root-recipient-refinement.md).

338 and 340 were built before this package was frozen. The subsequent Kanso 344 repair was assigned the frozen 342 after-package as its sole UI design Skill. Its actual product operation and later independent judgment are recorded in that separate cohort. Earlier frozen source and sealed scores remain unchanged.
