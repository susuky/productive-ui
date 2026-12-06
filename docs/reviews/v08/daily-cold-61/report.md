# Daily use review: Kanso, Training Atlas, and productive-ui

**Reviewer:** independent cold reviewer `daily-cold-61`  
**Review date:** 6 December 2026  
**UI verdict seal:** 2026-12-06 10:19:25.864 UTC

## Decisions

| Question | Decision | Reason |
| --- | --- | --- |
| Would I use Kanso every day? | **Yes — 88/100** | Writing, finding related notes, continuing offline, and moving a complete workspace to a new installation worked with my real, long material. The navigation and tag controls still demand more interpretation than I want from a writing tool. |
| Is Kanso world class? | **No** | Long names lose useful context in the navigation, and the initial short-screen writing view spends too much space on title and metadata. |
| Would I use Training Atlas every day? | **Yes — 86/100** | The training and nutrition records remained complete through edits, offline work, backup, restoration, and a full browser restart. Recording sets is readable and structured. |
| Is Training Atlas world class? | **No** | Saving has several visible scopes, substantial notes remain in small form textareas, and the nutrition date field visibly clips at enlarged text on a short phone. |
| Would I make productive-ui my default design-engineer skill? | **Yes** | Its documented workflow connects product decisions, visual direction, implementation, actual use, and subsequent improvement. That is the right default for working applications. |
| Would I uninstall all nine alternatives? | **No** | Several contain independently maintained platform knowledge, specialist authoring tools, or larger production catalogs that I would still use for specific jobs. |
| Would I expect an engineer with no design background, using this skill alone, to produce world-class UI/UX reliably? | **No** | I would expect a substantial improvement in task completeness and design discipline. The remaining quality gap is visible in ordinary working states in both reviewed applications. |
| Can the skill drive autonomous product evolution? | **Conditional Yes** | The current instructions define a useful improvement loop within an authorized build or improvement task. The quality of the next chosen hypothesis and its observed result determine whether that loop succeeds. |

The two application scores were sealed before I read productive-ui, implementation material, previous reviews, or the nine alternatives. This report retains those scores and judgments. The authoritative originals are [Kanso's sealed verdict](kanso-ui-verdict-sealed.md), [Training Atlas's sealed verdict](atlas-ui-verdict-sealed.md), and the [machine-readable seal](ui-verdicts-sealed.json). My [first impressions](first-impressions-sealed.md) were recorded before the full journeys.

## What I actually did

I wanted two ordinary tools: somewhere to write daily notes and organize related reading, and somewhere to record a workout and meals. Before opening either UI, I wrote a complete multilingual corpus about a neighborhood book exchange, a strength session, and three meals. I retained the [external original](../../../../evidence/v08/daily-cold-61/author-original-complete.json).

The three original note bodies contained 1,519, 1,341, and 936 characters. The session note contained 675 characters; the three meal notes contained 388, 397, and 379. These included Chinese, English, and Japanese, long titles, multiple paragraphs, and deliberately revisable text in the middle. I entered the material through UI controls. I kept the complete text during narrow-screen and enlarged-text work.

For Kanso, I created a notebook and three related notes, corrected a middle paragraph, used native Undo, saved and reopened, searched for related material, added tags, and made an internal note link. I downloaded the full workspace through the product's offline UI, returned while offline, continued writing, and saved after reconnecting. I exported the workspace through the native export UI and imported it into another truly empty runtime and profile.

For Atlas, I recorded a 50-minute session with three exercises and two sets each, edited a set, revised the middle of the session note, used Undo, and reopened the session. I created breakfast, lunch, and dinner with full nutrition fields and notes, then edited lunch and breakfast. I returned to nutrition while offline and continued a note. I created and downloaded a native backup, restored it into an empty runtime under a different local account, and reopened the records.

I closed the entire browser for both source and imported environments, reopened them, and inspected the complete note/session/meal fields again. I also inspected the native exports to compare all stored fields and relationships. Desktop width was 1,440 px, narrow width 320 px, and the short-phone viewport was 390 × 480 px.

### Text enlargement method

The final checks fixed the HTML root, doubled the computed font size of every body descendant, and doubled every numeric computed line height using a temporary stylesheet. Elements whose computed line height was `normal` retained that value, recorded in the measurements. Native control appearance was retained. This was text enlargement through CSS, not page zoom.

Kanso's final stable checks covered 1,059 elements at desktop and 1,083 at each small viewport; all final computed comparisons matched the intended scaling. Atlas's stable meal checks covered 628, 280, and 633 elements, and its two training checks covered 874 each. I continued actual middle-text editing and Undo under enlarged text.

The earlier Kanso helper was affected by editor rerendering and attribute replacement. Its failed measurements remain in the evidence. I replaced the temporary measurement selector with structural CSS paths, waited for stable rendering, and retained both immediate and stable measurements. The final audit is [here](../../../../evidence/v08/daily-cold-61/final-text-enlargement-audit.json); the final complete-text edit and Undo result is [here](../../../../evidence/v08/daily-cold-61/kanso-final-text2x-middle-edit-undo-complete.json).

## Application judgments

### Kanso: I would adopt it

| Criterion | Score |
| --- | ---: |
| Visual quality | 17/20 |
| Orientation and clarity | 17/20 |
| Daily task loop | 18/20 |
| Long content and accessibility | 16/20 |
| Continuity and data trust | 20/20 |
| **Total** | **88/100** |

The writing surface has a quiet hierarchy, useful whitespace, and an appropriate reading density. I could keep substantial notes rather than compressing my work into a demonstration-sized sample. Search snippets helped identify related material. Notebook organization and the imported internal link both remained usable after restoration.

![Kanso at desktop width](../../../../evidence/v08/daily-cold-61/kanso-15-desktop-1440.png)

The main deductions concern recurring interpretation and context. The permanent navigation exposes tasks, graph, whiteboard, and material concepts alongside a simple writing task. That creates a broader initial decision space than I need. Tag editing is reached through a note's more-actions menu and presents a comma-separated text field. I would prefer a more obvious collection interaction when assigning several tags.

Long notebook and tab labels become difficult to distinguish under doubled text because their containers retain a narrow allocation. At 320 px, the tag line also loses useful visible content. In the short initial view, the long title and metadata occupy a large share of the viewport before the body becomes the main working area. Actual middle-paragraph editing remained possible and comfortable once positioned in the body.

![Kanso with doubled text at 320 px](../../../../evidence/v08/daily-cold-61/kanso-39-narrow-final-text2x.png)

There was no confirmed breadcrumb navigation defect. I investigated a potentially misleading observation and found that the note title and URL switched correctly; the extra visible text belonged to a neighboring tab. That observation is retained in [the record](../../../../evidence/v08/daily-cold-61/kanso-tab-breadcrumb-observation.json).

**Concrete next improvement:** let long names retain enough distinguishing text in active navigation, and make multi-tag editing visibly behave as a collection. For short screens, let the paragraph being edited occupy the useful viewport while existing controls retain access to title and metadata.

### Training Atlas: I would adopt it

| Criterion | Score |
| --- | ---: |
| Visual quality | 18/20 |
| Orientation and clarity | 17/20 |
| Daily task loop | 16/20 |
| Long content and accessibility | 15/20 |
| Continuity and data trust | 20/20 |
| **Total** | **86/100** |

Atlas gives the training log a clear, credible structure. Exercise blocks and set fields are easy to scan. The weight, repetitions, and effort fields reflow successfully at doubled text on the phone. I could make corrections and recover the same workout and meals after importing into a new account.

![Imported training session reopened after the full browser restart](../../../../evidence/v08/daily-cold-61/atlas-34-import-session-reopened.png)

The deductions concentrate on the effort surrounding the actual record. A broad navigation surface presents many domains for my training-and-meals goal. Saving appears at several visible levels. My observed sequence was: record each set, save progress, reopen, change the second set, open the session-note/settings form, revise the note, save that form, then save the session. This sequence made me think about which object each action committed. I did not run a separate experiment to determine which later save was technically redundant.

The long textareas were specifically:

- Training route `#/train?session=6c77ee14-0170-4a21-b7b0-954a2e000c1b` → **當日筆記與訓練設定** → **當日筆記**.
- Nutrition route `#/nutrition` → open the lunch record → **修改餐點** → **備註**.

These substantial notes remain in relatively small conventional textarea windows within forms. At doubled text, editing the middle of a complete note involves repeated internal scrolling. The lunch form also puts **日期** beside **餐次**. At 390 × 480 with doubled text and native appearance, the date's visible value clips to a partial year such as `12/06/2…`. The Save button remained reachable.

![Nutrition edit form: doubled text, short phone, clipped date field](../../../../evidence/v08/daily-cold-61/atlas-25-short-text2x-stable.png)

The [middle-edit screenshot](../../../../evidence/v08/daily-cold-61/atlas-26-short-text2x-mid-edit.png) shows the same form during actual long-note work. The [training screenshot](../../../../evidence/v08/daily-cold-61/atlas-38-training-narrow-text2x.png) documents successful set-field reflow; I did not deduct points for those fields.

**Concrete next improvement:** give the date enough width to show a complete native value, make substantial session and meal notes easier to edit in context, and make the visible save model easier to predict.

## Data continuity: the strongest result in both products

The high continuity scores reflect complete round trips, not a toast or a record count.

### Kanso

The final workspace contains one notebook and three notes. After browser restart, all three source notes and all three imported notes matched the expected complete titles, bodies, tags, and links. The first note's final body was 1,602 characters, including its offline continuation. Ctrl-clicking the imported internal link opened the intended imported note.

The recursive native comparison found two environmental differences: the export timestamp and the source origin changing from the source runtime to the import runtime. Note IDs, notebook ID, content blocks, tags, link target, flags, ordering, stored timestamps, and other native fields matched. See the [full comparison](../../../../evidence/v08/daily-cold-61/kanso-native-roundtrip-full-field-diff.json) and [post-restart complete UI values](../../../../evidence/v08/daily-cold-61/kanso-complete-ui-after-browser-restart.json).

Native files:

- [Source workspace](../../../../evidence/v08/daily-cold-61/kanso-native-source-final.zip)
- [Imported workspace exported after reopening](../../../../evidence/v08/daily-cold-61/kanso-native-import-reopened.zip)

### Training Atlas

The native backup contained 16 records: three exercises, one session, three blocks, six sets, and three nutrition records. All 24 stored session/block/exercise references resolved. After restoration, all record IDs, content, revisions, numeric fields, and timestamps matched. The 16 record-owner fields changed to the new local account, as expected. Backup ID, creation time, owner, revision, and native packaging metadata differed between separately created bundles.

The final daily nutrition total was 1,895 kcal, 102 g protein, 238 g carbohydrate, and 61 g fat. The edited squat set was 42.5 kg × 7 at RPE 7.5. Complete session and meal notes survived. See the [record comparison](../../../../evidence/v08/daily-cold-61/atlas-native-roundtrip-full-field-diff.json), [relationship inspection](../../../../evidence/v08/daily-cold-61/atlas-native-record-relations.json), [session UI values](../../../../evidence/v08/daily-cold-61/atlas-session-complete-ui-after-browser-restart.json), and [meal UI values](../../../../evidence/v08/daily-cold-61/atlas-meals-complete-ui-after-browser-restart.json).

Native files:

- [Source Atlas backup](../../../../evidence/v08/daily-cold-61/atlas-native-source-training-atlas-6c9bad90-bb62-4d34-80e5-125fa210af82.atlas)
- [Imported account backup after reopening](../../../../evidence/v08/daily-cold-61/atlas-native-import-reopened.atlas)

Inspection read the format's existing metadata and payload. No new checksum or fingerprint mechanism was created.

## Why productive-ui would be my default

I read the current [SKILL.md](../../../../skills/productive-ui/SKILL.md) and the references for refinement, quality frontier, evaluation, review, art direction, frontend engineering, and the specialist routes after sealing the application judgments. The reviewed files are retained in the [skill snapshot](../../../../evidence/v08/daily-cold-61/source-snapshots/skill-read-snapshot/).

Its most useful choice is to give the agent responsibility for a complete product decision. It starts with the person, goal, next decision, first action, completed result, device, and persistence conditions. It asks the agent to compare materially different compositions, use real content, inspect the active working state, and carry the chosen route into implementation. Those instructions suit a user who knows the job they need done but does not know design terminology.

Its improvement loop is also substantial. The initial delivery includes a product pass after the first working candidate. Mature products use an observed problem, plausible alternatives, the same fixture before and after, and neighboring journeys. A compact decision note preserves the task, strengths, chosen direction, rejected route, observed gain, and next opportunity. This is a useful way to retain design intent across requests.

The references address difficult everyday conditions: long records, complete middle edits, Undo, saved and reopened state, native export/import, offline return, fixed-root text enlargement, and independent review. The current review found that the applications already handle the costly data-continuity cases well. The next gains should reduce recurring interaction effort and improve the visible working surface.

I also exercised two read-only helpers after sealing:

| Helper | Observed result |
| --- | --- |
| `design-catalog.py search editorial reading notes --kind style` | Exit 0; returned the Field Notes direction, matched all three terms, and supplied a usable semantic palette and reading-oriented style description. [Result](../../../../evidence/v08/daily-cold-61/design-catalog-search.json) |
| `apple-guidance.py --id keyboard-layout-guide --read --format json` | Exit 0; fetched Apple's official UIKeyboardLayoutGuide Markdown with HTTP 200 and returned the topic/title/read metadata. [Result](../../../../evidence/v08/daily-cold-61/apple-guidance-lookup.json) |

These operations establish that those two lookup routes worked in this environment. The larger autonomous improvement workflow is assessed from its instructions and the reviewed product experience.

## Why I would retain specialist alternatives

I read the current official repositories on the review date. The complete retrieved README files and retrieval records are retained in [the source snapshot](../../../../evidence/v08/daily-cold-61/source-snapshots/official-repositories/). The links below point to normal official GitHub pages.

| Official project | Relevant documented capability | My choice alongside productive-ui |
| --- | --- | --- |
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Maintained browser-platform guidance, targeted feature search/retrieval and legacy scanning; 277 cataloged CSS/HTML/JavaScript features, Baseline and compatibility guidance, and handling of volatile features. | **Retain for platform decisions.** Productive-ui has version-aware frontend guidance; a specialist maintained browser-feature pipeline is valuable when implementation depends on current support or replacement of legacy patterns. |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Sixteen skills across design, build, and utilities; Stitch generation/editing, design-system work, source capture, HTML, React, React Native, Remotion, and related handoffs. | **Retain when using Stitch deeply.** Productive-ui already documents real v1/v2 capture and handoff routes. The official provider collection offers additional workflow-specific operations and output targets. |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | Focused interface, motion, typography, color, accessibility, layout, review, state-machine, variant, and autonomous-improvement skills. | **Use selectively for motion and state work.** Many general design instructions overlap. Its concentrated recipes and temporary component-state explorations can be useful for a particular interaction. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | The current design-taste-frontend skill emphasizes company websites, curated palettes and typography, hero archetypes, real visual assets, controlled effects, responsive browser checks, and finish rounds. | **Use for a strong website art-direction brief.** Productive-ui supplies original directions and implementation guidance. Taste's concentrated asset and composition vocabulary can still be useful for a distinct visual commission. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Twenty-four commands, deterministic design checks, critique/audit/harden/polish/adapt, live variant picking, product/design documents, and CLI/editor/browser integrations. | **Keep available as an independent inspection and iteration tool.** Productive-ui has audit, watch, and live-design routes; an additional detector or preferred integration can justify using Impeccable on a particular project. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | A broad searchable catalog: 80 styles, 194 palette/product/reasoning entries, 74 font pairings, 25 chart types, 22 stacks, UX guidance, and design-system/token output. | **Use when catalog breadth is the bottleneck.** Productive-ui's authored catalog is smaller and its central workflow is stronger for my daily application task. A large targeted search space remains useful for unfamiliar domains. |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Fifty themes, a custom direction, a licensed photo catalog, hero review, multi-width browser checks, fresh-context review, and structured finish gates for self-contained web pages. | **Use for a theme or material-led page.** The material library and focused page-production process have value. I would begin working applications with productive-ui. |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | Fifty-four diagram types, three variants, HTML/SVG outputs, semantic imports, rendering checks, export tooling, and MCP integration. | **Retain for sustained diagram production.** Productive-ui already includes substantial native diagram parsing and semantic preservation. This specialist's type gallery, production choices, and export workflow provide additional value. |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | Apple HIG reviews, framework-oriented fixes, generated reference pages, a curated Liquid Glass guide, and a crawler for refreshing the local corpus. | **Keep available for concentrated native-platform review.** Productive-ui already has a 166-topic Apple index, framework routes, and a functioning live reader. A maintained local corpus and specialist review workflow can still fit a native project. |

I would load specialists when the task calls for them. Removing all nine would discard useful choices without improving the primary workflow.

## World-class output and autonomous evolution

### An engineer without design training

My answer to the reliable world-class expectation is **No**. The skill gives such an engineer a strong route to a useful, coherent, well-tested application. The remaining work requires the agent to notice where a technically successful daily action is still visually or mentally expensive, then choose a better composition.

The two blind scores show exactly where I would focus. Both applications earned full continuity points. Kanso still asks the reader to interpret a wide navigation vocabulary and clipped names. Atlas still makes long-form editing and save scopes feel like form management. The short-phone date is a visible, reproducible defect. These are ordinary product details a daily user repeatedly experiences.

A successful next iteration would preserve the complete native records and the good visual identity while making those actual working states easier. I would judge the resulting screen at the moment of editing, with the same complete text and viewport. A more polished empty screen would contribute little to that task.

### Autonomous product evolution

My answer is **Conditional Yes**, with a concrete operating condition: the agent has an authorized product task, a usable runtime, and a stable way to compare an observed user journey before and after.

The current skill already instructs the agent to propose a gain, compare alternatives, implement it, replay the changed journey and neighbors, and preserve the decision for the next request. It also treats visual preference and task usefulness as separate observations during selection. That is a credible mechanism for autonomous improvement.

For these products, I would choose one next hypothesis per iteration:

1. **Kanso:** preserving distinguishing long-name context and making tags visibly editable as a collection will reduce repeated navigation interpretation.
2. **Atlas:** making the full date visible and giving the active note more room will reduce correction and scrolling effort during actual logging.

The decision to keep the change should depend on the observed task result and the visual quality of the working state. The documented loop is capable of pursuing those hypotheses. This review did not commission a new implementation cycle; its firsthand evidence is the two completed application journeys and the two helper executions listed above.

## Reproduction and evidence

The authoritative detailed deductions, steps, and scoring rationale remain in the two sealed verdicts. The [evidence index](evidence-index.md) links the complete originals, expected values, native artifacts, measurements, and screenshots.

The raw [commands](../../../../evidence/v08/daily-cold-61/commands.jsonl) and [results](../../../../evidence/v08/daily-cold-61/results.jsonl) contain 82 logged worker operations: 67 returned `ok` and 15 returned `error`. The raw failures are preserved. They include incorrectly guessed or hidden locators, a selector-escaping error, premature form inspection, looking for a close button after a dialog had already closed, and the initial enlargement helper's stale element references. I corrected the harness from the observed UI and continued the same data journey.

The first contenteditable fill did not enter the whole multi-paragraph draft; I replaced it with native clipboard paste and verified the complete value. An early tag loop replaced the field value instead of accumulating tags; I corrected the UI field to the full comma-separated collection and verified the final native values. These harness mistakes were not scored as product data loss. The tag deduction concerns the visible affordance.

### Environment and packaging

| Item | Reviewed setup |
| --- | --- |
| Browser | Chrome 159 at the supplied Chromium 1255 path; owned profiles only |
| Automation runtime | Supplied Python environment and the owned review worker |
| Kanso source | Port 22361, preview 22362; empty owned workspace; frontend `.artifacts/kanso-refinement-59/dist-integrated-actual` |
| Kanso import | Port 22363, preview 22364; separate empty workspace and browser profile |
| Atlas source | Port 22461; empty owned runtime; frontend `.artifacts/release-integration-49/atlas/dist-review61` |
| Atlas import | Port 22462; separate empty runtime, browser profile, and local account |
| Launch packaging | The specifically authorized review launchers supplied the local backends; the specified frontend distributions were used unchanged |
| Native expected differences | Kanso export time/source origin; Atlas account ownership and newly created backup wrapper metadata |
| Cleanup | All four owned browser contexts and their browsers closed; worker completed; all four owned runtime processes stopped; all final process reads reached `has_more:false` |

No product or skill was changed, and no git operation was performed. Root's documentation preview on port 19544 was left alone. Cleanup outcomes are recorded in [runtime-cleanup.json](../../../../evidence/v08/daily-cold-61/runtime-cleanup.json).
