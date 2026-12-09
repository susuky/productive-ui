# Kanso Cold Review 410 — Independent Skill Adoption

Status: SEALED AFTER PRODUCT VERDICT, USING THE PRECOMMITTED SKILL RUBRIC  
Assessed: 2026-12-09  
Task: 7d330bf8f1104971889346b1d011b3cd  
Candidate: fixed Productive UI 405, supplied at skills/productive-ui/  
Criteria: [SKILL-EVALUATION-RUBRIC.md](SKILL-EVALUATION-RUBRIC.md)  
Prior product verdict: [PRODUCT-VERDICT.md](PRODUCT-VERDICT.md)

## Decisions

**I would choose Productive UI 405 as my primary Skill for ordinary product UI work, especially improving an existing working application. I would not make it my sole UI/UX Skill.**

| Question | Decision |
| --- | --- |
| Primary UI/UX Skill? | **Yes** |
| Sole UI/UX Skill? | **No** |
| Uninstall all other comparable Skills? | **No** |
| Remove some overlapping defaults from a daily product workspace? | **Yes** — Taste and Hallmark would leave my default Kanso-oriented setup; specialist resources remain available when their job arises. |
| Skill score | **88.0/100** |
| Did this ordinary novice request yield world-class UI/UX? | **No**, under the product standard fixed before seeing it. |
| Would I use the delivered Kanso daily? | **Yes** |

The most useful property of 405 is its coherent definition of finished product work: a person operates real content, completes a meaningful action, resumes it later and retains the underlying work. It joins composition, interaction, persistence and rendered verification around that sequence. I would start with this workflow rather than assemble a daily-product process from several unrelated style instructions.

The remaining gap is visible in the actual Kanso outcome. I accepted it for daily work at 86.7/100; its frozen first impression was 8.0 and its populated visual impression 8.5. Short-screen draft and formatting behavior still required refinement. Those results support a strong default workflow. My sole-Skill gate requires 92/100 and a higher demonstrated craft standard.

## Evidence and independence

The product verdict was written and confirmed before I opened 405 or any comparison repository. I then saved the Skill rubric before reading either source group. Product scores, observations, failures and recoveries remain unchanged.

This assessment uses:

- The actual independently operated Kanso journey already sealed.
- Direct reading of 405's entry, relevant references and its rendered-audit implementation.
- Primary instructions from all nine named official repositories.
- Twelve complete upstream files retained in evidence/v08/kanso-cold-410/skill-sources/, with URLs in SOURCES.json.

This phase evaluated instructions and mechanisms. It did not run a new build for each competing Skill. The 88.0 score is my adoption judgment of 405, and 86.7 remains the score of the delivered Kanso. Author diagnoses, implementation reports and other reviewers' scores were not used as grading answers.

## Weighted Skill score

| Criterion | Weight | Raw /10 | Weighted | Assessment |
| --- | ---: | ---: | ---: | --- |
| Design judgment and visual craft | 25 | 8.5 | 21.25 | Strong object-led direction, meaningful alternatives, matched read/edit frames and explicit external calibration. The observed novice result still stopped at polished daily-product quality. |
| Interaction, real use and continuity | 25 | 9.5 | 23.75 | Exceptionally concrete treatment of complete records, drafts, history, native input, Undo/Redo, submitted values and return paths. This directly fits the user's preservation constraint. |
| Execution and verification | 20 | 9.0 | 18.00 | Clear real-flow replay, original failure retention, native transfer, short-screen/enlargement checks, browser audit, optional independent axe and source-to-result verification. |
| Adaptability and comparative breadth | 15 | 8.5 | 12.75 | Substantial coverage of working apps, brand materials, Apple guidance, Stitch, editable/native diagrams and publication tooling. Several specialists still offer useful concentrated guidance or a distinct operating interface. |
| Instruction efficiency and autonomy | 10 | 8.0 | 8.00 | A small immediate plan and decision-based reference loading suit a novice who delegates design. Some long references accumulate many special-case recipes and repeat preservation/inspection obligations. |
| Adoption and maintenance | 5 | 8.5 | 4.25 | One clear entry and useful scripts; existing project dependencies are reused. Some broad capabilities depend on current upstream services/tools and their contracts, which remain real maintenance work. |
| **Total** | **100** | | **88.00** | **Primary gate passes; sole gate fails.** |

Primary gates: total ≥85; design, interaction and execution each ≥8; a concrete reason to prefer it first for ordinary product work. All pass.

Sole gates: total ≥92; design ≥9; equal-or-better coverage of meaningful competing jobs; supporting actual quality. The score, craft result and retained specialist value prevent a Yes.

## Why I would start with 405

### It defines the product through the work that must survive

The entry asks the agent to identify the person, goal, working object, next decision, completed result, device and surviving work. For this brief, that quickly identifies the actual obligation: an editor must continue complete notes and unfinished work through the redesign.

The interaction and frontend chapters make this executable. They describe how late saves relate to submitted values, how a newer draft stays pending, how a saved correction and its inverse remain scoped, and how a complete native workspace is resumed after transfer. They ask the agent to inspect actual output and original media. These are valuable implementation decisions for an existing work-notes application.

My Kanso journey demonstrated the relevant outcomes: the full delivered 38-note/147-version/25-attachment/one-draft workspace remained in the final export, while new work, draft resumption, history restore and trash undo succeeded. That is the strongest observed reason to trust this as my default workflow.

Sources: [Skill entry](../../../../skills/productive-ui/SKILL.md), [interaction](../../../../skills/productive-ui/references/interaction.md), [frontend engineering](../../../../skills/productive-ui/references/frontend-engineering.md); sealed product evidence in DATA-OBSERVATIONS.json and PRODUCT-VERDICT.md.

### Its visual process asks for a decision an agent can actually make

405 requires materially different compositions with the same complete content and active task. It names changes that count: dominant object, reading order, type character and navigation/content relationship. It also asks the agent to inspect the real correction state early.

This is more useful for Kanso than an abstract request to be premium or a prescribed marketing-page arrangement. A writing product can earn its identity through the document and its active controls. The art-direction reference gives a method for transferring a visible relationship from a strong source, and the quality-frontier reference explicitly separates task preference from visual preference.

The weak point appears at acceptance. The instructions already contain the right aspiration and calibration procedure. The novice output nevertheless received 8.0/8.5 for the two frozen impressions. Improving that transfer into the finished frame is the next valuable work; another broad list of style adjectives would add little.

Sources: [art direction](../../../../skills/productive-ui/references/art-direction.md), [quality frontier](../../../../skills/productive-ui/references/quality-frontier.md), [reference examples](../../../../skills/productive-ui/references/reference-examples.md).

### It treats verification as part of design

The measurement reference distinguishes a fitting rectangle, pointer reachability and actual painted visibility. It explicitly preserves the initial screenshot when a capture catches an unsettled state, and asks the agent to scroll and operate a deliberately scrollable panel before judging reachability. That matches a real issue from this review: the short draft's Save button was initially below the viewport but reachable with normal internal scrolling.

I read audit-page.mjs itself. It launches the project's Playwright, waits for fonts, supports text enlargement and an operated click state, records page errors, optionally runs axe, and emits JSON or SARIF with different outcomes for findings and failed execution. Its existence is concrete execution support.

The native Save-dialog incident also shows why the real outcome matters. The first headless download-event waits failed; headed X410 observation found the File System Access dialog, after which complete workspace and original attachment files were saved. The product failure record retained both attempts and the final classification.

Sources: [measurement](../../../../skills/productive-ui/references/measure.md), [audit-page implementation](../../../../skills/productive-ui/scripts/audit-page.mjs); product evidence 45–51 and operations.jsonl.

## Comparison with the nine original repositories

These decisions are for my general product-design toolkit with Kanso-like daily work as the main use. “Keep” means useful independent guidance; “optional” means enabled for the corresponding job. No installed package was changed during this review.

| Official repository | Concrete strength in the primary source | Comparison with 405 | My adoption choice |
| --- | --- | --- | --- |
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md) | Focused search/retrieve for a web capability, explicit browser-support policy, and a scoped legacy-scan route with false-positive review. | 405 points to current platform sources and native primitives. The concentrated maintained compatibility workflow remains useful for API/layout decisions. | **Keep** as a technical companion. |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md) | Service-specific generation/edit/variant flows, v1/v2 discovery and timeout observation; its [React workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-components/SKILL.md) provides explicit retrieval, token extraction and component validation. | 405 already has a specific Stitch bridge and local capture route. The original is useful when Stitch is the central workspace. Some mandatory refresh/validation permission checkpoints and architecture prescriptions add friction to an autonomous existing-product task. | **Optional**, for repeated Stitch-centric work. |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills/blob/main/skills/better-interface/SKILL.md) | A cross-domain evidence review with escalation triggers; [better-ui](https://github.com/jakubkrehel/skills/blob/main/skills/better-ui/SKILL.md) supplies precise optical, radius, icon and overlay recipes while respecting deliberate project conventions. | 405 is a better single end-to-end starting process for this brief. I still value the concentrated final-detail and review vocabulary when the product is already reliable. | **Keep** for focused refinement/review. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) | A strongly directed company-site production kit: content and material rules, dealt compositions, browser checks and finish gates. | The house rules prescribe section heights, image treatments and required moments. Those are a particular website production system; Kanso benefits more from 405's working-object and continuity process. | **Remove from my default product-app setup**; enable for a site deliberately using that system. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable/blob/main/skill/SKILL.src.md) | Distinct Persuade/Operate/Read/Experience modes plus focused commands for critique, bolder/quieter, polish, adaptation and live selection. [Operate guidance](https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md) emphasizes restrained familiar controls and task-centered typography. | 405 can already use the maintained source checker as a standalone dependency. I would keep the concentrated design-command and critique entry points for a second perspective, especially after a sound but visually ordinary result. | **Keep**, invoked deliberately alongside the primary workflow. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) | Searchable domain/stack guidance, narrowly formed queries, design-system generation, density/variance/motion dials and DTCG/CSS token output. | 405 supplies a smaller task-led material catalog and deeper continuation/recovery process. The larger structured lookup remains useful when choosing unfamiliar styles or stack details. | **Optional** lookup specialist. |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md) | Material/theme selection, a signature tied to the visitor's job, rendered linting and a fresh-context finish review. Its entry limits automatic use on existing designs. | 405 already retrieves Hallmark's material references, previews, tokens, photos and licenses. For daily app refinement I prefer 405's autonomous starting process and fewer brand-page prescriptions. | **Remove from my default Kanso-oriented setup**; retain its materials through the 405 route. |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md) | Publication types, brand profiles, specific connector geometry, native-format extraction and export helpers with a rendered inspection path. | 405's publication route retrieves these references and tools; its own native-diagram route emphasizes retaining original editable records and model meaning. A separate instruction package is optional when that prepared route serves the job. | **Optional** for a publication-heavy practice; no automatic second installation for ordinary diagrams. |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md) | Packaged HIG reading, platform/framework translation, source-classified values, a craft lens, heritage material and focused native review modes. | 405 has current HIG lookup, article caching and concrete native replay actions. The original's bundled editorial organization and Apple-specific review practice remain useful for sustained native work. | **Optional; keep for an Apple-heavy product mix**. |

### What the comparison changes

The nine repositories are not nine identical substitutes. Three types of value remain visible:

1. A current technical knowledge source, particularly Modern Web Guidance.
2. Concentrated judgment for already-good interfaces, particularly Jakub's focused domains and Impeccable's mode/command vocabulary.
3. Specific service or publication/native workflows, enabled when that work is central.

I would reduce overlapping default activation rather than place all nine instructions into every task. My daily starting configuration would be Productive UI, with the technical and concentrated review companions available. The ordinary user still supplies one request; the agent chooses the useful specialist.

The installed-Skill count also needs to follow the actual mechanics. 405's documented routes can acquire Hallmark materials, invoke Impeccable's CLI, prepare Diagram Design tools and use connected Stitch APIs without installing those additional Skill entry points. I credited that breadth in the score. Those external resources still have their own versions, licenses, dependencies and maintenance contracts.

Candidate sources for these integration decisions: [brand production](../../../../skills/productive-ui/references/brand-production.md), [maintained source auditing](../../../../skills/productive-ui/references/source-auditing.md), [publication diagrams](../../../../skills/productive-ui/references/publication-diagrams.md), [Stitch workflow](../../../../skills/productive-ui/references/stitch-workflow.md), [Apple guidance](../../../../skills/productive-ui/references/apple-guidance.md).

## What the novice Kanso result establishes for this decision

The user's stated need was ordinary: make a daily work-notes app better looking and easier to use, take the design decisions, and retain the complete work.

I independently accepted the delivered application for daily use. It supports the actual work: find existing content, write and format, navigate away, reload, resume an unfinished draft, open/download original attachments, inspect/restore history and recover a trashed note. Its final native export retained all delivered existing records and original media.

Its score stayed below the precommitted world-class bar:

| Product measure | Frozen result | Required world-class gate |
| --- | ---: | ---: |
| First impression | 8.0/10 | ≥9.0 |
| Separate populated impression | 8.5/10 | Supports the same craft judgment |
| Visual craft category | 8.5/10 | ≥9.0 |
| Weighted total | 86.65/100 | ≥90 |
| Daily use | Yes | Yes |

The current result is attractive, coherent and useful. Its short-screen draft Save initially needed internal scrolling, the mobile format panel covered the visible passage, and search-date language was inconsistent. These are specific improvements to make in the next version.

The frozen first score came from the empty initial profile required by the neutral setup. The populated score independently remained below 9.0. Neither score was revised after seeing source material.

## What would change my adoption decision

### Execute the existing final craft comparison more decisively

405 already instructs the agent to inspect an external anchor, preserve blind first impressions and change the strongest reason to prefer the alternative. I would make that existing step decisive in the next ordinary novice run: compare the same complete passage in the entry, active editing and short-screen states, identify the particular visual relationship that loses, and improve that relationship.

A new rubric, more generic adjectives or another long checklist would not be my next investment. The observed gap is between an already strong instruction and the finished frame it produced.

### Make the most frequent small-screen correction feel effortless

Keep the draft's completion action visible while its content scrolls. Let the format controls open while the selected passage stays in view. Unify dates through the same locale-aware presentation. 405 already gives the relevant principles in its interaction, frontend and measurement chapters; the next build should demonstrate them in these exact states.

### Preserve the short entry route as the references grow

The current entry's three-action plan and decision-based reading are good. Long technical references contain many useful cases, but an ordinary editor task benefits from a short route to the one relevant recipe. Keep examples discoverable by the observed symptom and move back to implementation as soon as the decision is settled.

For a future sole-Skill Yes, I would need the higher craft result and an equal-or-better reason to stop using the concentrated companion workflows I still value. My current score is 88.0, below the gate I fixed before reading 405.

## Source record

Candidate materials directly inspected:

- SKILL.md
- references/refinement.md
- references/art-direction.md
- references/interaction.md
- references/frontend-engineering.md
- references/measure.md
- scripts/audit-page.mjs
- references/source-auditing.md
- references/brand-production.md
- references/apple-guidance.md
- references/stitch-workflow.md
- references/diagrams.md
- references/publication-diagrams.md
- references/diagram-import.md, through its native review, semantic preservation and delivery sections
- references/quality-frontier.md
- references/reference-examples.md
- references/live-design.md, through picker/source acceptance, Svelte variants and edit feedback
- The scripts directory inventory

Official source snapshots retained:

- modern-web-guidance.md
- stitch-generate.md
- stitch-react.md
- jakub-interface.md
- jakub-ui.md
- taste.md
- impeccable.md
- impeccable-operate.md
- pro-max.md
- hallmark.md
- diagram.md
- apple.md
- SOURCES.json, recording their exact upstream paths and read date

Several raw web URLs returned retrieval errors; the same official files were read through the GitHub connector or their canonical blob pages. All twelve preserved files contain the actual upstream text. No competitor outcome score was inferred from repository stars, promotional claims or another review.

**Final seal: Productive UI 405 earns primary Yes, sole No and 88.0/100 under the separate precommitted Skill rubric. The product remains daily Yes, world-class No and 86.7/100, with frozen first impression 8.0 and populated impression 8.5.**
