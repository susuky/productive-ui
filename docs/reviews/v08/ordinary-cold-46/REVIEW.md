# Ordinary cold review 46

Reviewed on 2026-12-06. Reviewer: independent agent `ordinary_cold_46`.

## Verdict

Productive UI is a credible primary design-and-build skill for a person who supplies an ordinary product request. My three conclusions are:

| Question | Verdict | Decisive evidence |
|---|---|---|
| Can a non-designer use it as their sole design skill to produce world-class UI/UX? | **Conditional** | Pottery14 clears my operated product threshold. Coffee19 loses an authored character; MANRI2 cannot reopen a saved inquiry offline; Stillwork35 is useful but visually undistinguished. The skill has concrete routes to address all three kinds of weakness. |
| Would I uninstall all nine other packages for it? | **No** | Several packages provide distinct executable workflows or specialist corpora. The matrix below identifies the overlap, the remaining reason to retain each, and the smallest comparison that would change the decision. |
| Can it autonomously evolve the product experience? | **Yes, within the demonstrated build and continuation workflows** | The original MANRI archive records a working first version, a self-selected workflow improvement, two-action replay and final freeze in that order before the initial handoff. The separate ordinary release-queue and MEND continuation records add independent examples. |

The four UI scores below were sealed at **2026-12-06 06:46:13 UTC**, before reading the shipping skill, implementation source, previous reviews or competing repositories. The rubric was defined before the first product inspection. Later source evidence and Coffee20's repair do not change those scores.

| Frozen app | First impression /30 | Workflow /20 | Data fidelity /25 | Responsive /15 | Recovery /10 | Total /100 | Daily adoption | World-class |
|---|---:|---:|---:|---:|---:|---:|---|---|
| 回甘 Coffee19 | 26 | 18 | 22 | 14 | 9 | **89** | Conditional | Conditional |
| Pottery14 | 25 | 19 | 25 | 14 | 9 | **92** | Yes | Yes |
| Stillwork35 | 21 | 18 | 25 | 14 | 9 | **87** | Yes | No |
| 慢日 MANRI2 | 27 | 18 | 25 | 14 | 7 | **91** | Conditional | Conditional |

“World-class” is my judgment under the declared product rubric: at least 90, a coherent and distinctive visual experience, and no severe core task defect. A Conditional verdict names a concrete remaining condition. An attractive first frame receives its own substantial weight; storage checks cannot compensate for a generic visual identity.

Primary records: [rubric](rubric-sealed.json), [sealed UI verdict](phase1-verdict-sealed.json), [first impressions](../../../../evidence/v08/ordinary-cold-46/first-impressions.json).

## 1. What the four products actually feel like

### Coffee19 — beautiful, immediately useful, one silent content loss

The warm editorial surface, green selection and rust-colored action establish a confident identity. The list/detail relationship makes the selected cup feel like an object worth returning to. Recipe values and tasting prose have different, understandable roles. A first-time user can recognize the purpose and begin without reading instructions.

I removed examples through the visible control, authored a new cup, entered the full bean name, origin, roaster, process, method, recipe and substantial tasting notes, then edited a passage in the middle. The search found my record and produced a recoverable empty state. Saving, reload, complete browser shutdown/reopen and native transfer retained the record and ID.

The exception is reproducible from ordinary entry:

| Field | Authored original | Stored and exported value |
|---|---|---|
| Custom flavor | 白桃烏龍 / white peach oolong | 白桃烏龍 / white peach oolon |

At **1440 × 1000**, typing the 25-character phrase into the custom flavor field, choosing Add, and saving retained only 24 characters. The visible input exposed a maximum length of 24. Reload and native transfer preserved the already shortened value. This is a data-entry defect with a direct consequence: a person cannot trust the final character of a legitimate mixed-language label.

Every other independently authored field matched. The long recipe and tasting prose remained complete. Daily adoption and world-class status are conditional on preserving the full flavor string.

Evidence: [original content](../../../../evidence/v08/ordinary-cold-46/authored-coffee.json), [complete original/native comparisons](../../../../evidence/v08/ordinary-cold-46/authored-vs-native-all-fields.json), [actual download](../../../../evidence/v08/ordinary-cold-46/reading-native-export.json), [first saved screen](../../../../evidence/v08/ordinary-cold-46/reading-first-save.jpg).

### Pottery14 — the most complete small operational product

The schedule and roster form a clear working surface. The pottery motif and warm typography fit a small studio without competing with names, dates, capacity and attendance. The palette and serif treatment resemble Coffee's broader family; the operational composition supplies the product's specific character.

I created a capacity-one class, entered an enrolled participant and a second waiting participant, edited both the class notes and a participant's long notes, recorded attendance, canceled an enrollment and used Undo. The waiting list exposes an explicit promotion action when a vacancy exists. That gives the operator a visible decision at the right place.

The class, participants, IDs, waiting relationship and full authored strings survived native export and fresh-profile import. Invalid import preserved the existing class. Storage failure preserved the draft and prior stored state; retry succeeded. The narrow roster and active editor remained usable.

I would adopt it for this small-studio workflow. Its visual quality, clear state transitions and reliable record handling clear the world-class threshold I declared.

Evidence: [original content](../../../../evidence/v08/ordinary-cold-46/authored-pottery.json), [native download](../../../../evidence/v08/ordinary-cold-46/pottery-native-export.json), [transfer comparison](../../../../evidence/v08/ordinary-cold-46/native-transfer-comparison.json), [320 px middle edit](../../../../evidence/v08/ordinary-cold-46/pottery-320-edit-middle.jpg).

### Stillwork35 — daily utility is stronger than its identity

The initial form communicates the immediate task. The interface is orderly and readable. Its centered form, broad quiet canvas and generic visual identity offer little reason to remember this particular product.

The working behavior is considerably stronger. I created a conversation, edited the middle of a long message, added a reply, created a long document, revised its middle, saved, previewed, searched and returned. Conversation and document search both handled a hit and an empty result. The full workspace transfer retained the conversation, reply, document, meaningful order and IDs.

The editor remained workable at 320 px and at 390 × 480. Long prose did not get reduced to snippets in storage. Browser reopening preserved the full workspace. A quota failure retained the complete draft and the previous saved state.

I would use it daily because the work is dependable. The first impression remains below world-class. The next visual move should make the conversation or document itself the dominant, recognizable object. Two different content compositions with the same full data would be useful evidence; changing the color of the existing centered form would address very little.

Evidence: [original content](../../../../evidence/v08/ordinary-cold-46/authored-workspace.json), [native download](../../../../evidence/v08/ordinary-cold-46/workspace-native-export.json), [desktop first frame](../../../../evidence/v08/ordinary-cold-46/workspace-first-desktop.png), [short-phone edit](../../../../evidence/v08/ordinary-cold-46/workspace-390x480-edit.jpg).

### MANRI2 — strongest branded presentation, incomplete offline reopening

MANRI has the most assured first frame: large photography, controlled spacing, a calm wordmark and a typographic voice that fits a slow portrait studio. The gallery uses image proportions deliberately. The service comparison remains readable, including on a short phone. The brand feels like a well-directed concept.

I filtered the gallery, opened a photograph, used next/previous and Escape, saved the breakfast photograph, selected the family service and completed a detailed inquiry. The workflow connected the actual reference photo with the inquiry. All form fields and the selected reference survived the native file transfer. The date and service values retained their intended meanings.

The observed gap is offline reopening. After loading the inquiry, I disconnected the context and saved the revised draft successfully. Reloading that route produced **net::ERR_INTERNET_DISCONNECTED**. Reconnecting and reopening restored the complete saved content. The other three products passed the same offline save/reload sequence.

The local inquiry needs its working shell and required assets available when it is reopened offline. The data itself survived. Daily adoption and world-class status remain Conditional for the frozen version.

Evidence: [original content](../../../../evidence/v08/ordinary-cold-46/authored-photography.json), [native download](../../../../evidence/v08/ordinary-cold-46/photography-native-export.json), [offline observations](../../../../evidence/v08/ordinary-cold-46/offline-observations.json), [failed offline reopen](../../../../evidence/v08/ordinary-cold-46/photography-offline-reload.jpg), [full rendered page](../../../../evidence/v08/ordinary-cold-46/photography-entire-page.jpg).

## 2. Exercised coverage and complete data comparisons

Each app began in a fresh persistent browser profile. Where examples appeared automatically, I removed them through the product's UI. I authored the originals outside the products before input. The original text files remain the comparison baseline.

The review used bundled Chromium at:

`/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`

| Operation | Coffee19 | Pottery14 | Stillwork35 | MANRI2 |
|---|---|---|---|---|
| Complete task from empty personal data | Completed | Completed | Completed | Completed |
| Edit the middle of substantial multilingual text | Completed | Class and participant | Conversation and document | Inquiry |
| Save and reload | Preserved, except flavor already shortened | Preserved | Preserved | Preserved |
| Full persistent browser close and reopen | Preserved | Preserved | Preserved | Preserved |
| Actual native download and fresh-profile import | Completed | Completed | Completed | Completed |
| Search offered by product | Hit and empty state | Hit and empty state | Conversation and document | Gallery filtering exercised |
| 320 px editing and exact input Undo | Passed | Passed | Passed | Passed |
| 390 × 480 short-phone edit/save | Completed | Completed | Completed | Completed |
| Actual computed 200% text | Operated | Operated | Operated | Operated |
| Malformed native import | Rejected; old data intact | Same | Same | Same |
| Injected storage-write failure and retry | Draft retained; retry saved | Same | Same | Same |
| Offline save | Completed | Completed | Completed | Completed |
| Offline reload | Reopened | Reopened | Reopened | Browser error; online recovery exact |

The authored-field comparison contains **50 explicit field checks**: 17 Coffee, 15 Pottery, 7 Stillwork and 11 MANRI. Only the Coffee flavor differs. Separate recursive comparisons cover the complete native payloads, including IDs, relationships, list order and document state. The comparison files retain the full strings rather than excerpts.

The long edited text included 850 characters of Coffee tasting notes, 876 of class notes, 517 of participant notes, 1,256 of conversation text, 1,307 of document text and 1,020 of inquiry notes. The Coffee recipe retained 443 characters.

### Intentional mappings and metadata

| Product | Representation mapping | Native transfer differences |
|---|---|---|
| Coffee | Authored time → duration; brew → recipe; flavor → flavors[0]; dose/water/temperature → numeric values | Complete native note records were equal |
| Pottery | Class notes → class.note; capacity → number; participant notes → nested people[].note | updatedAt renewed on import |
| Stillwork | Conversation, reply and document fields retain their model ownership | Native workspace payload equal |
| MANRI | 家庭日常 → family; 指定日期 → fixed; 自己的家 → home; 一起吃早餐 → family-breakfast | savedAt and updatedAt renewed on import |

Stillwork's preview/scroll presentation metadata settled after a reload. Its authored domain data remained equal. No other authored character normalization or truncation was observed in these comparisons.

The 320 px and 390 px checks recorded root widths of 320 and 390 respectively, without horizontal page overflow in the operated states. For text enlargement I doubled actual computed font sizes and numeric line heights on existing body descendants. Each app's 30 recorded samples reached exactly twice its original size. This was a temporary text test, with device scale unchanged. The report keeps it separate from ordinary viewport resizing and page zoom.

Primary evidence: [all authored fields](../../../../evidence/v08/ordinary-cold-46/authored-vs-native-all-fields.json), [full native payloads](../../../../evidence/v08/ordinary-cold-46/native-transfer-comparison.json), [mobile geometry](../../../../evidence/v08/ordinary-cold-46/mobile-metrics.json), [text measurements](../../../../evidence/v08/ordinary-cold-46/text200-metrics.json), [invalid imports](../../../../evidence/v08/ordinary-cold-46/invalid-import-results.json), [storage failures](../../../../evidence/v08/ordinary-cold-46/storage-failure-results.json), [retry comparison](../../../../evidence/v08/ordinary-cold-46/retry-comparison.json).

### Coffee20 independent follow-up

After sealing Coffee19, I used a new profile and the same original Coffee text on refinement 20. I removed the examples, created the full record, performed the same middle-text revision, saved, reloaded, closed the browser completely, reopened the profile, downloaded the real native file, imported it through the UI in another new profile and downloaded it again.

All **19 checked values**, including authored strings and default boolean/rating fields, matched. The full 25-character flavor survived. Saved, reloaded, reopened and imported note arrays were identical, including ID. Re-export changed only exportedAt.

This resolves C46-1 in the separately tested Coffee20 path. The Coffee19 score remains 89.

Evidence: [full follow-up comparison](../../../../evidence/v08/ordinary-cold-46/coffee20-followup-comparison.json), [actual export](../../../../evidence/v08/ordinary-cold-46/coffee20-native-export.json), [actual re-export](../../../../evidence/v08/ordinary-cold-46/coffee20-native-reexport.json), [imported screen](../../../../evidence/v08/ordinary-cold-46/coffee20-imported.jpg).

## 3. Shipping skill as the novice's primary entry

I read the shipping SKILL.md and relevant references after the UI seal. Copies used for this judgment are preserved under this review's evidence directory.

The skill takes ownership of decisions that a novice should not have to name. It starts with person, goal, decision, first action, completion, device and what must survive. It routes a new product, an existing product and a mature product differently. Typography, palette and layout remain the agent's responsibility. Missing product facts are the reason to ask a question.

Its strongest contribution is connecting the attractive first frame to the full working object. The art-direction chapter requires materially different rendered compositions with identical content and viewport. The frontend chapter traces saved state through the real storage boundary. The evaluation chapter requires original authored data, native transfer, cold review and retention of unsuccessful attempts. Short-phone working space and secondary actions are addressed as composition decisions.

Useful executable support already exists:

| Need | Existing Productive UI entry |
|---|---|
| Rendered readability, names, targets and overflow | audit-interface.mjs; audit-page.mjs; optional axe integration |
| Recheck a live preview after source edits | watch-interface.mjs |
| Claude Code Edit/Write feedback | edit-hook.py |
| Pick a live element and compare variants | select-design.mjs |
| Apply an accepted explicit source proposal | live-source.mjs |
| Capture a real screen and design roles for Stitch | capture-design.mjs; stitch-workflow.md |
| Original material and token generation | design-catalog.py; export-design-system.py |
| Current Apple guidance retrieval | apple-guidance.py; focused entries and topic index |
| Read and export native diagram models | read-diagram.py; native bridge; export-diagram.mjs |
| True text enlargement measurement | text-enlargement.mjs |

The important implementation choice in live-source.mjs is explicit source correspondence. The agent supplies the intended file region and replacement; the helper confirms the old region occurs once, preflights proposed regions and writes the accepted edit. The current picker previews supplied CSS without replacing the form's content state. This is a concrete usable route.

The novice-facing condition is the execution standard. A capable agent must follow the representative-direction comparison, operate full records, inspect the actual first view and finish the consequential repair. Stillwork35 shows why a functioning form can remain visually ordinary. Coffee19 shows why a full original string must be compared with stored content. The main skill already instructs both behaviors; improving adherence and first-pass visual outcomes has more value than adding another general checklist.

For an unconditional novice world-class claim, the smallest useful next study is a fresh ordinary brief in a domain beyond these four, with the shipping package as the sole design instruction. Preserve the initial handoff, the two actual compositions, its complete native task, and a cold review weighted toward aesthetics. Use a same-model no-skill and relevant specialist arm if claiming comparative uplift. These are specific missing comparison results in this review.

Local sources: [shipping main copy](../../../../evidence/v08/ordinary-cold-46/shipping-skill-inspected.md), [art direction](../../../../evidence/v08/ordinary-cold-46/shipping-art-direction.md), [frontend engineering](../../../../evidence/v08/ordinary-cold-46/shipping-frontend-engineering.md), [evaluation](../../../../evidence/v08/ordinary-cold-46/shipping-evaluation.md), [live design](../../../../evidence/v08/ordinary-cold-46/shipping-live-design.md).

## 4. Autonomous product evolution: original evidence inspected

The final Yes follows direct inspection of the original MANRI archive and the three ordinary-request records. I read the archive's TASK, input metadata, frozen SKILL.md, both composition sources, first-working and final application source, first journey script, delivery record and chronology. I also viewed the preserved A/B desktop renders. A gives the portrait a distinct frame and leaves the face complete; B uses the image as a full-width background with a visibly different crop and dark treatment.

| Original MANRI stage | Retained evidence | What it establishes |
|---|---|---|
| Ordinary request | TASK.md | A Tainan concept photography studio; portfolio, service comparison, inquiry draft, phone use and sourced assets. No instruction naming the later shortcut. |
| Frozen design instructions | input.json and input/productive-ui/SKILL.md | The skill explicitly places a self-selected product pass inside the first delivery. |
| Two directions | a-editorial.html and b-immersive.html, plus rendered images | Actual structural alternatives existed before the final route. |
| 04:18:50 first working version | first-journey.py; first-working/app.js; timeline | Open photograph → save reference → close → open inquiry → choose Family again. The script records the redundant decision. |
| 04:21:08 product pass | final/app.js; timeline | The new use-photo handler retains the photo ID, derives the service from that photo and opens the inquiry. |
| 04:37:17 replay | shortest-final-route.json | Open photograph → Use this direction; Family service and reference are selected. |
| 04:39:05 first freeze | delivery.json; timeline | The improvement preceded the initial handoff. |

The source corroborates the causal mechanism: the final handler pushes the selected reference only when absent, assigns its category to the service, saves, updates the views and navigates to the inquiry. The first-working source contains the separate save-photo action and service-selection route.

The separate release-queue task asks for a better-looking, easier daily tool while preserving data. Its run record lists no interventions and two rendered alternatives. The MEND task asks to find one worthwhile improvement in an already good planner; its run record retains the entered baseline, empty intervention list, failed-write/retry observations and Undo replay. These records support autonomous selection and completion across new, existing and continuation work.

Evidence type: these are original historical sources, execution scripts and observed logs inspected by this reviewer. My independently operated products are the four frozen apps and Coffee20. The historical action counts retain their original starting states and count definitions.

The next meaningful autonomy experiment would extend the current Stillwork product for another ordinary request after its visual repair. A new useful decision or context-saving interaction should emerge from actual use, while the complete existing workspace remains intact. The preserved MANRI sequence already satisfies the initial-delivery criterion.

Sources: [original archive](../../../../evidence/v08/brand-first-40/original-builder-replay.zip), [manifest](../../../../evidence/v08/brand-first-40/public-replay-manifest.json), [original final route](../../../../evidence/v08/brand-first-40/shortest-final-route.json), [ordinary tasks and original run links](../../../studies/current-input/README.md). The inspected extraction is `evidence/v08/ordinary-cold-46/brand-first-archive/.artifacts/brand-first-40/`.

## 5. Nine-repository uninstall and replacement matrix

These decisions concern my product-design workflow across the four reviewed app types. Each external repository was directly inspected. No external skill was run as a competing builder in this review.

Reason labels below are precise: **capability** means a difference visible in inspected source; **comparison** means an operational head-to-head result remains absent. The observed product defects are listed separately in sections 1 and 2.

| Official repository | Would I uninstall it for Productive UI? | Replacement scope and concrete reason | Smallest reproducible next acceptance |
|---|---|---|---|
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | **No** | Productive's frontend route already covers persistence, async identity, focus and actual failure replay. Modern Web Guidance adds a searchable current native-web corpus, compatibility/applicability filtering and legacy scanning. This is a specialist retrieval capability worth retaining. | Give both the same anchored-popover or container-layout request with a stated browser baseline. Record the actual retrieved primary guidance, selected implementation, fallback and browser result. Replace the specialist when Productive reliably supplies the same needed decision evidence. |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | **Conditional** | Productive already captures an operated screen, carries DESIGN.md, distinguishes MCP generations and returns accepted work to source. I would remove redundant installation for that ordinary route. The official package additionally routes React Native conversion, Remotion walkthroughs and multi-page build orchestration. Those specialized deliverables keep the package useful. | Use one authorized Stitch project: capture a saved local screen, generate two variants, select one, implement and reload. Compare actual project/file/canvas operations. Include a React Native or Remotion output only if that deliverable is part of the replacement claim. |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | **Conditional** | General interface review, typography and motion overlap substantially. Productive adds a unified end-to-end delivery loop. Jakub's named branch-review, temporary component-state/stress pages, afk and upskill workflows remain distinct entry points. Their practical benefit has not been compared here. | Give both one existing form with a dirty draft, validation, saving, retry and cancellation. Ask for the ordinary improvement, preserve all states and compare the rendered component cases and saved outcome. For afk replacement, give the same bounded local branch task and inspect the delivered gain. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | **Yes, as my general default** | I prefer Productive's task-led composition for tools and mixed public/operational products. Taste's inspected instructions prescribe company-site section heights, hero treatment and motion, plus useful asset tooling. Productive's original material/catalog route covers my ordinary need without adopting those fixed compositions. This is a workflow choice, not a measured quality win. | A matched company-site brief with identical licensed assets and budget would test the remaining specialist advantage. Compare first-frame identity, real conversion path, mobile behavior and final assets. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | **No** | Current source includes compiled context resolution, static/URL detection, multi-harness hook routing and richer live source-variant orchestration. Productive already has an audit, watcher, Claude hook, picker and source-accept bridge. I retain Impeccable for its distinct tooling scope; see the exact correspondence table below. | Use one duplicate-component page with a dirty form and unrelated source edits. Exercise both hooks, then preview/accept a structural variant, reload and inspect source, draft and event feedback. Record detector disagreements by actual finding, with no inferred quality ranking. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | **Conditional** | Productive covers coherent direction, original material generation and stack-aware implementation. UI UX Pro Max supplies a broader searchable product/style/stack corpus, master/page overrides, token export and explicit RTL filtering. Keep it when those catalog or less-common-stack decisions are recurring. | Give both the same RTL dense dashboard in the actual target stack. Retain queries, applicable matches, semantic tokens, page override and the rendered long-label/200%-text workflow. Uninstall when the needed stack and direction work is consistently covered. |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | **Yes, as my general default** | Productive's visual alternatives, original material route, cold review and actual product-state checks suit this task mix. Hallmark offers a substantial theme/material system and rendered lint, with more prescriptive first-screen and copy constraints. I do not need its exact theme dealer to continue these products. | A common photographic service brief with the same material would test the remaining benefit. Retain the hero review, responsive service comparison, full inquiry and actual retained links/fields after redesign. |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | **No** | Productive already reads native draw.io/Excalidraw/Mermaid/PlantUML models, retains IDs and relationships, and exports an editorial figure. Diagram Design adds many explicit visual-type/semantic routes and saved client profile workflows. The publication-specialist range remains useful. | Import one multi-page diagram with long mixed-language labels and nested relationships. Produce a branded architecture delta and sequence figure at an actual document width, reopen the native result, and compare every label, endpoint and page. Include one saved client profile. |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | **No** | Productive already provides current official HIG lookup, framework boundaries and concrete runtime replay actions. Apple Design Skill adds a bundled review corpus and specialized source-audit lenses for native icon, payment, materials and cross-platform conventions. I would retain it for native review work. | Give both a real SwiftUI or Flutter form with a sheet, keyboard, largest text and a native system action. Require the applicable source citation, exact framework correction and operated target-runtime result. Add an Apple Pay or materials code case when claiming that specialized replacement. |

Official main sources inspected: [Modern Web Guidance SKILL](https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/SKILL.md), [Stitch generation](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/generate-design/SKILL.md), [better-interface](https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/better-interface/SKILL.md), [Taste SKILL](https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/SKILL.md), [Impeccable current SKILL](https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/SKILL.md), [UI UX Pro Max SKILL](https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/SKILL.md), [Hallmark SKILL](https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/SKILL.md), [Diagram Design SKILL](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/SKILL.md), [Apple Design SKILL](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md).

### Impeccable: exact source correspondence

| Capability | Impeccable source inspected | Productive UI source already present | Remaining concrete question |
|---|---|---|---|
| Project context | [context.rs](https://github.com/pbakaus/impeccable/blob/main/crates/context/src/context.rs), plus current SKILL setup | SKILL brief/context procedure; design-system and refinement notes | Impeccable has an executable resolver for PRODUCT/DESIGN context, target roots and surface briefs. Productive delegates that project mapping to the agent. Test a monorepo target with differing app identities before adding another context system. |
| Detector | [engines.rs](https://github.com/pbakaus/impeccable/blob/main/crates/detect/src/engines.rs) declares static HTML and URL engines; hook reference describes immediate/deep rules | audit-interface.mjs implements rendered text contrast, size, accessible-name approximation, target and overflow findings; audit-page.mjs integrates axe | Compare actual finding precision on source and rendered fixtures. A larger rule catalog does not settle the rendered task result. |
| Hooks | [hook.rs](https://github.com/pbakaus/impeccable/blob/main/crates/hook/src/hook.rs) and [hooks.md](https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/reference/hooks.md) | edit-hook.py installs a Claude Code PostToolUse Edit/Write hook; watch-interface.mjs covers source-directory changes | Productive's installed hook is specifically Claude Code. Impeccable documents multiple harness adapters and a Stop deep pass. Minimum next work: one actual Codex edit event and one completion event, preserving unrelated hook configuration. |
| Live variants and acceptance | [live.md](https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/reference/live.md), [generate.md](https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/reference/generate.md), [live_generate.rs](https://github.com/pbakaus/impeccable/blob/main/crates/live/src/live_generate.rs) | select-design.mjs; live-source.mjs; live-design.md | Productive has real CSS preview and explicit literal source application. Impeccable also documents structural source variants, session recovery and Svelte component mapping. Test repeated components, a structural change and interrupted acceptance with the same entered draft. |
| Native route | [audit.native.md](https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/reference/audit.native.md) | apple-guidance.py; apple-guidance.md; platforms.md route | Impeccable's inspected native audit is a source-review playbook; its live overlay is web-only. Productive's HIG/runtime route already overlaps. No native app was operated in this review; compare a real target-runtime task before claiming a native winner. |

The Productive scripts directly inspected here are preserved in [edit hook](../../../../evidence/v08/ordinary-cold-46/shipping-edit-hook.py), [source bridge](../../../../evidence/v08/ordinary-cold-46/shipping-live-source.mjs), [rendered audit](../../../../evidence/v08/ordinary-cold-46/shipping-audit-interface.mjs) and [watcher](../../../../evidence/v08/ordinary-cold-46/shipping-watch-interface.mjs). External executable code was inspected in bounded excerpts; the exact paths and ranges are in the source manifest.

## 6. Next product actions, with minimal acceptance

| Decision needing a change | Smallest useful action | Acceptance |
|---|---|---|
| MANRI2 offline condition | Make the already saved inquiry route and its required local assets reopen offline | Fresh online profile → save the complete original inquiry → close browser → reopen offline → exact fields/reference/date remain visible and editable → actual export still equals the authored record |
| Stillwork35 visual No | Render two genuinely different first and active work views using the existing full conversation/document fixture | Cold review at desktop and 390 × 480; working content leads, identity is recognizable, action remains nearby; all native records and long-text editing survive |
| Coffee19 content condition | Already resolved separately in Coffee20 | Follow-up evidence shows full flavor, exact save/reopen/import and only exportedAt renewal |
| Novice world-class Conditional | Run a new ordinary brief with sole shipping skill and retain the first handoff | Same predeclared rubric, original content, first-frame judgment and complete native task; publish actual failures and preference reasons |
| Specialist replacement claims | Run the smallest row-specific comparison above only for a needed capability | Match task, input, tools and budget; publish the actual outputs and failures of both routes |

The highest-value product work is the first two rows. Adding every specialist feature would make the skill larger before demonstrating a corresponding user gain.

## 7. Evidence, observed limits and closure

The 200% test operated existing browser DOM text through computed-size overrides. It did not open a native OS software keyboard or run a screen-reader session. The browser review did operate native inputs, actual keyboard edits, sampled Tab/Escape behavior, real downloads and file choosers.

The first photography full-page PNG exceeded the image tool's 1 MiB input limit; a JPEG and a viewport image were inspected instead. An early system Python lacked Playwright and was replaced within the same owned persistent worker. One overlong canonical TTY input was truncated before execution; later scripts were written to owned files and invoked by short commands. Locator assumptions and asynchronous tool observations are retained as harness events. They did not become product findings.

The raw worker output is preserved as four contiguous UTF-8 parts, from cursor 0 through 212782. The owned original/import browser profiles and both Coffee20 profiles were closed. Playwright stopped, and the worker completed with exit code 0. The final output was drained. No production application source was edited, and no Git staging or commit occurred.

Key deliverables:

- [Sealed UI verdict](phase1-verdict-sealed.json)
- [Sealed rubric](rubric-sealed.json)
- [Source inspection manifest](../../../../evidence/v08/ordinary-cold-46/source-inspection-manifest.json)
- [Full authored/native field comparison](../../../../evidence/v08/ordinary-cold-46/authored-vs-native-all-fields.json)
- [Full native transfer comparison](../../../../evidence/v08/ordinary-cold-46/native-transfer-comparison.json)
- [Coffee20 follow-up](../../../../evidence/v08/ordinary-cold-46/coffee20-followup-comparison.json)
- [Harness events](../../../../evidence/v08/ordinary-cold-46/harness-events.jsonl)
- [Runtime closure](../../../../evidence/v08/ordinary-cold-46/runtime-closure.json)
- [Worker log 1](../../../../evidence/v08/ordinary-cold-46/worker-log-01.txt), [2](../../../../evidence/v08/ordinary-cold-46/worker-log-02.txt), [3](../../../../evidence/v08/ordinary-cold-46/worker-log-03.txt), [4](../../../../evidence/v08/ordinary-cold-46/worker-log-04.txt)
