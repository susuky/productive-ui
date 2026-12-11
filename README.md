# Productive UI

**A design engineer for your coding agent.**

Describe what people need. Productive UI chooses a visual direction, builds the working interface, uses it, and improves the product before handoff.

For Codex, Claude Code, Cursor and other agents that support Skills.

[Explore sixteen working projects](https://susuky.github.io/productive-ui/work/) · [繁體中文](README.zh-TW.md) · [Install](https://susuky.github.io/productive-ui/install/) · [Before / after](https://susuky.github.io/productive-ui/cases/)

## Install

Use Node.js **22.20 or later** with the [Skills CLI](https://github.com/vercel-labs/skills):

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

[![Training Atlas — active Today; source atlas-journal-522](docs/cases/products/training-atlas/v08/iteration-522/after-today-1440.png)](https://susuky.github.io/productive-ui/cases/training-atlas/)

The install branch contains the shipping Skill and its license. Working examples, original reviews and [release verification](docs/reviews/v08/release-checks/review-502-followup/README.md) live here.

Then give your agent an ordinary request:

> Use $productive-ui to build a coffee tasting journal. I want to remember beans, flavors and recipes, find a cup worth repeating, and use it comfortably on my phone. Choose the design.

> Use $productive-ui to make this daily tool better looking and easier to use. Keep my existing data and operations.

> This product is already good. Use $productive-ui to find the next worthwhile improvement, implement it, and verify that my work survives.

## From direction to daily use

Productive UI connects the decisions a design engineer makes across the whole product:

| Moment | What the agent does |
| --- | --- |
| The first impression | Builds distinct compositions, chooses typography, color, imagery and spatial hierarchy, then compares actual rendered screens. |
| The ordinary task | Implements the complete flow, keeps primary work visible, and tests editing, undo, history, handoff and original files with real content. |
| The next improvement | Uses the product, identifies the most consequential friction, repairs it and repeats the same task on desktop and phone. |

<details>
<summary>Shipping Skill and executed verification</summary>

<!-- selected-source-496 -->
The shipping [68-file Skill 496](docs/reviews/v08/skill-replay-496/REPORT.md) contains **799,148 bytes**. [Independent source reviewer 498](docs/reviews/v08/final-skill-cold-498/REVIEW.md) chooses installation, primary use, sole standing design instructions and removal of all nine overlapping entries, retaining official engines, services and licensed materials. The reviewer fully read 44 of 68 files, including all 35 references and eight implementations; its [exact scope](evidence/v08/final-skill-cold-498/READ-SCOPE.json) and [original sole/remove-nine No response](docs/reviews/v08/final-skill-cold-498/FIRST-RESPONSE.md) remain public. One capture helper changes from 494 and 67 files remain identical. The [actual offline presentation replay](evidence/v08/skill-replay-496/ACTUAL-REPLAY.json) retains the 390 × 568 viewport and source scroll, reduces geometry differences from 11 to 0, and verifies offline at the unchanged 0.001 CSS px criterion. The [earlier 491 assessment](docs/reviews/v08/skill-cold-491/REVIEW.md) remains attributed to frozen 489.

The executed work retains its source versions: [469 actual workflow learning](docs/reviews/v08/learning-cold-469/RESULT.md) belongs to 468; [477 specialty tasks](docs/reviews/v08/specialties-cold-477/AUTHORING-REPORT.md) to 476; [the intact official launcher and engine 4.13.1](docs/reviews/v08/skill-toolkit-481/REPORT.md) to 481; [backdrop and motion observation](docs/reviews/v08/skill-observations-486/REPORT.md) to 486; and [the current official Stitch field correction](docs/reviews/v08/skill-stitch-contract-489/REPORT.md) to 489. The two independent 486 source decisions remain visible: [482 chose sole standing use](docs/reviews/v08/kanso-cold-482/SKILL.md), while [483 retained the Stitch entry](docs/reviews/v08/atlas-cold-483/SKILL.md) for the field-name finding.

The earlier [60-file package 453](docs/reviews/v08/skill-refinement-453/PUBLIC-PACKAGE.md) contains 743,908 bytes of task-specific guidance and working tools for visual direction, brand material, native editing, interaction, accessibility, motion, charts, editable diagrams, Apple platforms and frontend implementation. Its [executed results](docs/reviews/v08/skill-refinement-453/RESULT.md) include native material generation, maintained live refinement, complete downloads, motion controls and a photographed production page.

</details>

## From a brief to something you can use

| Product | Try it | Follow the design |
| --- | --- | --- |
| [Frame Studio / 留白](https://susuky.github.io/productive-ui/studies/frame-studio/) | Bring artwork, choose materials and prepare a complete framing quote. | [Ordinary brief](docs/reviews/v08/novice-builder-201/README.md) · [Refinement](docs/reviews/v08/interface-refinement-319/README.md) |
| [MANRI / 慢日](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | Send original references and continue a photography inquiry. | [Two visual directions](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | Run a show, correct its running order and hand over the complete work. | [Actual before/after](docs/reviews/v08/cue-shoe-refinement-346/README.md) |
| [Shoe Bench / 履修所](https://susuky.github.io/productive-ui/apps/shoe-bench/) | Receive original photos, record payments and complete pickup. | [Actual before/after](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[Explore all sixteen working projects](https://susuky.github.io/productive-ui/work/) · [Browse the before/after catalogue](https://susuky.github.io/productive-ui/cases/)

## Improve the product through use

**[Training Atlas](https://susuky.github.io/productive-ui/cases/training-atlas/):** Journal carries the same per-hand meaning as the saved workout. Compact weight × reps notation retains every value and RPE in the existing layout. Independent native review 523 operated frozen Atlas 522 before reading the Skill or alternative instructions. Desktop first impression / willingness to try are 8.8 / 9.0; phone 8.6 / 9.0. Daily usability is 9.2 / Yes and world-class finished quality for the tested workout/history/backup experience is 9.0 / Yes, with zero material product defects observed. Two actual sets, Finish, normal reload, the original five saved sets and one native export succeed; per-hand units remain explicit. All original identities, unaffected full records, media and ordered drafts are preserved under the observed recipient mapping. [Source and complete work](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-journal-522/REPORT.md).

**[Kanso](https://susuky.github.io/productive-ui/cases/kanso/):** The original collection keeps its type hierarchy while a bounded prefix column and the existing language formatter finish two text details. Independent native review 521 operated frozen Kanso 512. Before the main journey, desktop first impression / willingness to try were 9.0 / 9.2 and phone 9.1 / 9.3. Daily use is 9.3 / Yes; world-class finished-product quality is 9.1 / Yes, with zero material product findings. Native search, one real edit, autosave, reload, tab reopening, keyboard focus/scroll return and complete native export succeeded. All original notes, versions, attachments and the capture draft remain preserved. [Source and complete work](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-wrap-512/REPORT.md).

| Kanso · writing | Kanso · collection |
| --- | --- |
| [![Kanso writing; source kanso-wrap-512](docs/cases/products/kanso/v08/iteration-512/after-writing-1440.png)](https://susuky.github.io/productive-ui/cases/kanso/) | [![Kanso collection; source kanso-wrap-512](docs/cases/products/kanso/v08/iteration-512/after-overview-1440.png)](https://susuky.github.io/productive-ui/cases/kanso/) |

<details>
<summary>Earlier complete product improvements</summary>

[Independent actual-use review 505](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-daily-cold-505/REPORT.md): Atlas 503 scored 8.4 desktop/phone first impression, 8.7 willingness to try and 8.8 daily usability; Kanso 504 scored 8.3 desktop / 8.2 phone first impression, 8.5 willingness to try and 8.6 daily usability. Both world-class verdicts are No. For shipping Skill 496, primary workflow, sole standing UI/UX workflow and removal of the nine standing alternatives are all Yes. The no-design-background world-class acceptance, allowing autonomous multiple-round iteration, is No. The review combines selected official-source reading with actual native use of both products; it executes no new autonomous generation session or matched competitor builds.

[Independent combined review 521](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-acceptance-cold-521/REPORT.md): Independent review 521 operated Atlas 520 and Kanso 512 before reading shipping Skill 496 and nine official alternatives. It chooses Yes for primary workflow, sole standing UI/UX Skill and removal of the nine standing instruction packages, retaining official tools, services and selected specialist recipes on demand. It also answers Yes to non-designers obtaining world-class data-rich web products through multiple autonomous rounds, explicitly as a capability/adoption assessment. Atlas 520 receives daily 8.9 / Yes and finished-product 8.7 / No for the Journal per-hand-unit finding; Kanso 512 receives daily 9.3 / Yes and finished-product 9.1 / Yes with zero material findings. Two native product journeys and exports were executed. Fresh AFK/novice generations, matched competitor builds, no-Skill controls and human preference trials are all zero. All original viewport scores remain unchanged.

[Independent Atlas review 507 — atlas-entry-506](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-final-cold-507/REPORT.md): Independent cold runtime review 507 of Atlas 506 scored desktop/phone first impression 8.5, final willingness to try 9, daily usability 9 and world-class dimension 9, with world-class Yes for this demonstrated native workflow. The original two remaining sets, completion and dates persisted across phone reload, reopening and a fresh desktop context; 320px had no horizontal overflow. A low-severity completion-to-Today filter handoff remains open. This review evaluates the frozen product and does not execute or grade autonomous Skill generation or matched competitor builds.

[Independent Kanso review 509 — kanso-collection-508](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-final-cold-509/REPORT.md): Independent cold product review 509 of Kanso 508 scored desktop first impression 8.0, phone first impression 8.5, willingness to try 8.5, daily usability 8.5 and world-class finish 8.0; willingness and daily use are Yes, world-class No. It records two minor finish gaps: a separator isolated on its own line at 1024×768 and inconsistent native-search date localization. The complete original 38 note identities, titles, order and positions survive; 37 records are unchanged and one receives the explicit reviewer addition while retaining all 20 original content blocks. Reload and native export preserve the original draft, all 25 attachment bodies and all 148 original versions; one new version corresponds to the actual edit. This review operates the frozen product; it does not execute autonomous Skill generation or matched competitor builds.

[Independent Atlas review 511 — atlas-completion-510](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-product-cold-511/REPORT.md): Frozen Atlas 510: first impression 8.1, willingness to try 8.5, daily use 8.3 and world-class 8.0 / No. Initial desktop first/try remain 8.2/8.6 and phone 8.0/8.5. The reviewer completed two native sets, Finish, Today, reload and reopening; all 409 record identities, the original date, three completed set payloads and seven media payloads were retained, with the actual new 44×9 and 18×11 values saved. Three findings concern the sparse completed Today layout, repeated narrow-screen labels/history text and access to session completion during recording.

[Independent Atlas review 515 — atlas-daily-514](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-final-cold-515/REPORT.md): Frozen Atlas 514: first impression 8.5 desktop / 8.0 phone; willingness to try 9.0 / 8.5. Daily use 8.5 / Yes; world-class quality 8.0 / No. The original-data journey and export preserve 409 identities, 406 unaffected full record values after the explicit new-account owner mapping, the three already-completed sets, seven media payloads and 11 drafts. The remaining observations concern the date of the next active workout, returning to the originating Today view and the visible per-hand unit in completed tables.

[Independent Atlas review 517 — atlas-context-516](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-native-cold-517/REPORT.md): Frozen Atlas 516: first impression 8.2 desktop / 7.8 phone; willingness to try 8.4 / 8.1. Daily use 8.6 / Yes; world-class quality 8.0 / No. The full phone journey and native export preserve 409 identities, 406 unaffected complete records after the explicit recipient owner mapping, the three already-completed sets, seven complete media payloads and 11 drafts. Remaining observations concern estimated 1RM meaning across screens, tablet record retrieval and the Today note strip.

[Independent Atlas review 519 — atlas-meaning-518](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-product-cold-519/REPORT.md): Frozen Atlas 518: first impression 8.5 desktop / 8.8 phone; willingness to try 9.0 / 9.2. Daily use 9.1 / Yes; world-class finished-product quality 9.0 / Yes. No material findings. The reviewer independently logged 43.5×7/RPE8.5 and per-hand 19×9/RPE7.5, finished, returned, reloaded, reopened and exported. All 409 identities, 406 unaffected complete records, three original completed sets, seven complete media payloads/metadata and eleven ordered drafts remain intact after the exact recipient owner mapping.

[Independent actual-use review 502](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-daily-cold-502/REPORT.md) assessed Atlas 500 and Kanso 497 before these repairs. Atlas: first 8.6, try 8.4, daily 7.6, world-class 7.8 / No. Kanso: first 8.8, try 8.8, daily 8.5, world-class 8.4 / No. The original grades and native-operation evidence remain unchanged.

### Earlier complete improvements

**[Training Atlas 428](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-428/REPORT.md):** four complete exercise cards now fit the same desktop workspace. Session search grows from **32.3px to 911.6px** on desktop, and matching records appear earlier on phones. The complete **383 records, seven original media files and twelve unfinished drafts** remain available through actual continuation. [Matched measurements](docs/reviews/v08/actual-refinement-428/REPORT.md) · [Run the candidate](docs/reviews/v08/actual-refinement-428/REVIEWER-START.md).

**[Kanso 443](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-refinement-443/RESULT.md):** nine native before/after pairs retain the same complete 38-note workspace across 1440, 390 and 320px. Compact headers and native block controls keep reading and editing connected. The final author recipient contains **39 notes and 149 versions**; the **36 earliest original notes, 144 original versions and 26 original media files** remain unchanged. [Source and complete work](docs/reviews/v08/ordinary-refinement-443/RESULT.md) · [Independent review 458: 8.7/10, daily Yes](docs/reviews/v08/actual-cold-458/PRODUCT.md).

**[Kanso 427](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-427/RESULT.md):** the daily journey connects the note list, reading, writing, saved work and return. At 390×400, the history reading area grows from **125.8px to 239.8px**; the phone overview fits five complete entries instead of four. Native editing, history, document search and return to the previous reading position are operated with full work. The receiving workspace contains **43 notes, 165 versions, 25 attachments and the original unfinished draft**. [Source, build and complete work](docs/reviews/v08/actual-refinement-427/REVIEWER-START.md).

**Cue Desk 423:** all ten complete show titles fit the desktop running order, and returning from a cue restores its place in the list. Native correction, save, transfer and continuation retain **10 shows, 34 cues, 139 history records and three original drafts**. [Changes and original attempts](docs/reviews/v08/actual-refinement-423/AUTHOR-REPORT.md).

**Kanso 419 — one ordinary request:** an independent builder used frozen Skill 416, chose between two rendered compositions and built the Index reading/editing experience. Its [independent 426 review](docs/reviews/v08/kanso-novice-cold-426/PRODUCT.md) assigns **8.4/10**, adopts it for daily work and withholds world-class judgment. The subsequent 427 changes address its note-list, empty-state and save-feedback findings. [Original task and complete output](docs/reviews/v08/novice-builder-419/REVIEWER-START.md).

[Earlier complete products and original outcomes](docs/reviews/v08/README.md).

</details>

## Independent reviews

[Independent Atlas review 523 — atlas-journal-522](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-final-cold-523/REPORT.md): Independent native review 523 operated frozen Atlas 522 before reading the Skill or alternative instructions. Desktop first impression / willingness to try are 8.8 / 9.0; phone 8.6 / 9.0. Daily usability is 9.2 / Yes and world-class finished quality for the tested workout/history/backup experience is 9.0 / Yes, with zero material product defects observed. Two actual sets, Finish, normal reload, the original five saved sets and one native export succeed; per-hand units remain explicit. All original identities, unaffected full records, media and ordered drafts are preserved under the observed recipient mapping.

[Independent Kanso review 521 — kanso-wrap-512](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-acceptance-cold-521/REPORT.md): Independent native review 521 operated frozen Kanso 512. Before the main journey, desktop first impression / willingness to try were 9.0 / 9.2 and phone 9.1 / 9.3. Daily use is 9.3 / Yes; world-class finished-product quality is 9.1 / Yes, with zero material product findings. Native search, one real edit, autosave, reload, tab reopening, keyboard focus/scroll return and complete native export succeeded. All original notes, versions, attachments and the capture draft remain preserved.

[Independent actual-use review 523](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-final-cold-523/REPORT.md): Fresh review 523 operated frozen Atlas 522 before reading shipping Skill 496 and the nine official alternative sources. Atlas receives daily 9.2 / Yes and finished quality 9.0 / Yes for the tested workout/history/backup experience, with zero material product defects observed. The reviewer chooses Yes for primary workflow, sole standing Skill, removal of nine standing instruction groups while retaining official capabilities on demand, and non-designers achieving world-class results through autonomous multiple-round iteration; Skill workflow suitability is 9.1 / 10. These are capability/adoption judgments. This review executes one Atlas native journey and export; Kanso runtime actions, fresh AFK/novice generations, matched competitor builds, no-Skill controls and human preference trials are zero. Original per-viewport scores remain unchanged.

Reviewers seal their own criteria and first impressions, operate complete work, and retain their original failures and scores. Product judgments precede Skill/source assessment.

<details>
<summary>Earlier independent reviews and original outcomes</summary>

| Exact reviewed product | Original score | Daily use | World-class judgment |
| --- | ---: | --- | --- |
| [Kanso 497 · review 498 · three images](docs/reviews/v08/final-skill-cold-498/KANSO-497-FIRST-VISUAL.md) | Image-only: visual 8; try 8; daily intent 8; world-class dimension 7 | Image-only intent 8 | No |
| [Kanso 490 · review 493](docs/reviews/v08/daily-products-cold-493/KANSO-AFTER-USE.md) | Visual 7.7; try 8.0; daily 7.9; world-class dimension 7.5 | Yes | No |
| [Atlas 492 · review 493](docs/reviews/v08/daily-products-cold-493/ATLAS-AFTER-USE.md) | Visual 8.0; try 8.2; daily 8.2; world-class dimension 7.8 | Yes | No |
| [Kanso 485 · review 487](docs/reviews/v08/final-native-cold-487/KANSO-PRODUCT.md) | Visual 8.4; workflow 8.6; daily 8.6; world-class dimension 8.1 | Yes | Not yet |
| [Atlas 488 · review 487](docs/reviews/v08/final-native-cold-487/ATLAS-PRODUCT.md) | Visual 8.1; workflow 8.5; daily 8.4; world-class dimension 8.0 | Yes | Not yet |
| [Atlas 480 · review 483](docs/reviews/v08/atlas-cold-483/PRODUCT.md) | Craft 8.3; try 8.5; repeated use 8.1 | Repeated-use inclination 8.1 | No |
| [Kanso 480 · review 482](docs/reviews/v08/kanso-cold-482/PRODUCT.md) | 8.6/10 | Yes | No |
| [Atlas 473 · review 478](docs/reviews/v08/atlas-cold-478/PRODUCT.md) | 8.0/10 | Yes | No |
| [Atlas 467 · review 471](docs/reviews/v08/actual-cold-471/PRODUCT.md) | 8.2/10 | Yes | No |
| [Kanso 466 · review 470](docs/reviews/v08/actual-cold-470/PRODUCT.md) | 8.2/10 | Yes | No |
| [Atlas 463 B · review 465](docs/reviews/v08/actual-cold-465/PRODUCT.md) | 8.8/10 | Yes | No |
| [Kanso 461 · review 464](docs/reviews/v08/actual-cold-464/PRODUCT.md) | 8.2/10 | Yes | No |
| [Atlas 457 A · review 460](docs/reviews/v08/actual-cold-460/PRODUCT.md) | 7.8/10 | Yes | No |
| [Kanso 443 · review 458](docs/reviews/v08/actual-cold-458/PRODUCT.md) | 8.7/10 | Yes | No |
| [Atlas 447 · review 455](docs/reviews/v08/actual-cold-455/PRODUCT-RESULT.md) | 7.7/10 | Yes | No |
| [Kanso 433 · review 439](docs/reviews/v08/ordinary-cold-439/PRODUCT.md) | 8.04/10 | Yes at normal laptop scale | No |
| [Atlas 437 · review 441](docs/reviews/v08/atlas-cold-441/PRODUCT.md) | 8.30/10 | Yes for the core training workflow | No |
| [Kanso 438 · review 442](docs/reviews/v08/kanso-cold-442/PRODUCT.md) | 85.62/100 | Yes | No |
| [Atlas 428 · review 430](docs/reviews/v08/atlas-cold-430/PRODUCT.md) | 8.87/10 | Yes | No |
| [Kanso 427 · review 431](docs/reviews/v08/kanso-cold-431/PRODUCT.md) | 89.7/100 | Yes | Not yet |
| [Kanso 419 · review 426](docs/reviews/v08/kanso-novice-cold-426/PRODUCT.md) | 8.4/10 | Yes | No |
| [Atlas 414 · review 422](docs/reviews/v08/atlas-cold-422/PRODUCT-VERDICT.md) | 85/100 | Yes | No |
| [Atlas 408 · review 412](docs/reviews/v08/atlas-cold-412/03-product-verdict-sealed.md) | 88.5/100 | Yes | No |
| [Kanso 415 · review 420](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md) | 8.715/10 | Yes | No |
| [Cue 411 · review 418](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md) | 8.73/10 | Yes | No |

The [466 first response](docs/reviews/v08/actual-cold-470/FIRST-GLANCE.md) and [467 first response](docs/reviews/v08/actual-cold-471/FIRST-GLANCE.md) remain **8.0/10**. Their completed product judgments are **8.2/10**. The earlier [463 directions](docs/reviews/v08/actual-cold-465/FIRST-RESPONSE.md) retain **A 8.0 / B 8.4**, followed by **B 8.8/10** in actual work. [461's original 8.0 first response and 8.2 product score](docs/reviews/v08/actual-cold-464/PRODUCT.md) remain unchanged; its [toolbar timing addendum](docs/reviews/v08/actual-cold-464/TOOLBAR-TIMING-ADDENDUM.md) preserves the original immediate screenshot and states that a settled 400 ms condition was not measured.

The later source decisions retain their exact package scope. Reviewers [470](docs/reviews/v08/actual-cold-470/SKILL-COMPARISON.md) and [471](docs/reviews/v08/actual-cold-471/SKILL-DECISION.md) choose frozen **468** for installation and primary use, and answer **No** to sole standing use across the full current nine-project scope and blanket removal of all nine registrations. Their identified specialty routes include Chrome Extensions, selected Jakub workbenches and autonomous methods, and authored Apple heritage/copy material. For exact **453**, [464](docs/reviews/v08/actual-cold-464/SKILL-DECISION.md) retains Jakub upskill; [465](docs/reviews/v08/actual-cold-465/SKILL-AND-CONTRACTS.md) chooses sole standing design instructions with the maintained engines, services and materials retained.

The [independent workflow-learning task 469](docs/reviews/v08/learning-cold-469/RESULT.md) operated frozen **468**. Recovery commands changed **4 → 2**, extra observations **2 → 0**, and the measured segment **7 → 5 commands**. Both original failures reproduced before and after (**2 → 2**); the change reduced recovery work. Valid continuation and the neighboring task also passed. The original replay and its [adoption judgment](docs/reviews/v08/learning-cold-469/SKILL-EVALUATION.md) keep their 468 attribution.

The [457 A/B first visual review](docs/reviews/v08/actual-cold-460/FIRST-RESPONSE.md) remains **A 7.6 / B 7.3**. The subsequent **7.8/10** product judgment applies to the operated A v5 source. Its first rapid numeric-edit failure and complete native continuation remain in the [original report](docs/reviews/v08/actual-cold-460/PRODUCT.md). The later [460 source assessment](docs/reviews/v08/actual-cold-460/SOURCE.md) chooses exact Skill 453 for installation, primary use and sole standing design instructions, with all nine overlapping standing packages removed and maintained engines retained.

The earlier [60-file Skill 429](docs/reviews/v08/skill-refinement-429/PUBLIC-PACKAGE.md) directs visual comparison toward the weakest recurring part of the daily journey. Maintained Taste, UI UX Pro Max and Hallmark tool routes were actually executed; their original results and first failures are in the [validation record](docs/reviews/v08/skill-refinement-429/VALIDATION.md).

The [independent 459 assessment](docs/reviews/v08/source-cold-459/REVIEW.md) gives exact 453 a sealed source-first **9.07/10**: install Yes, primary Yes and sole standing design-engineer Skill Yes, with all nine overlapping instruction packages selected for uninstall. Maintained engines, services, data and production references remain explicit project dependencies. The reviewer then used an ordinary print-studio brief to create, repair, export and edit a complete offline handoff, including a changed next job. Its [execution decision](docs/reviews/v08/source-cold-459/RUNTIME-DECISION.json) accepts the professional handoff and autonomous continuation; the observed portfolio receives no world-class label. The first source score stays unchanged.

The [439 source assessment](docs/reviews/v08/ordinary-cold-439/SKILL-REVIEW.md) evaluates frozen 429 at **8.77/10** (8.765 weighted): install Yes, primary Yes, sole No. It retains Modern Web Guidance and selected Jakub review tools beside the primary Skill. The [450 source assessment](docs/reviews/v08/source-cold-450/REVIEW.md) evaluates the complete 60-file candidate 445 at **85/100**: primary Yes, all-nine replacement No, with three Yes, two No and four Conditional decisions. Its evidence is source inspection. [Version-specific review ledger](docs/reviews/v08/release-checks/current-refinements-456/README.md).

The [independent 430 source assessment](docs/reviews/v08/atlas-cold-430/SOURCE.md) gives exact 429 **8.8/10**: install Yes, primary Yes, and **sole standing design Skill Yes for ordinary daily-use products**, replacing all nine named standing packages. Maintained upstream tools and references remain callable through its routes. The reviewer supports ordinary non-designers and autonomous further improvement; its separately sealed Atlas product score remains 8.87/10, world-class No.

The earlier [fixed 60-file Skill 416](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) brings visual composition earlier and reduces the three main workflow texts by **33.1%**. Its [independent source assessment](docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-VERDICT.md) is **8.70/10: install Yes, primary Yes, sole replacement of all nine No**. The ordinary-brief 419 output has its own exact source and evaluation record.

[Complete review register](docs/reviews/v08/README.md) · [Comparison method](https://susuky.github.io/productive-ui/compare/) · [Earlier release notes and judgments](https://github.com/susuky/productive-ui/blob/6f944d746259e372a84dd3e524f0833070272821/README.md).

</details>


## Work with existing sources

Start from a running app, a screenshot, existing brand material or a native diagram. The Skill includes [live interface selection](docs/studies/live-selection/README.md), [editable diagram workflows](docs/studies/source-import/README.md), [rendered accessibility measurement](skills/productive-ui/references/measure.md) and [Apple platform routes](skills/productive-ui/references/apple-guidance.md).

## Discoverability

The public site has readable initial HTML, canonical and social metadata, structured data, a sitemap and traceable evidence. [Public observations](docs/discoverability/README.md).

This work produced the separate [AI Discoverability repository](https://github.com/susuky/ai-discoverability) for traditional SEO, GEO and LLMO. Its [readable product-study case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/product-studies-436) records readable initial HTML, current evidence navigation and observed public responses. Google rank one for the unquoted query productive-ui remains an unmet target in the retained observation.

## Contribute

Bring a concrete task, the current product and the improvement you observed. Keep before/after conditions comparable and preserve the original outcomes.

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
