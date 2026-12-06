# Ordinary cold review 103 — Phase 2

## Three acceptance answers

| Question | Answer | Decisive reason |
|---|---|---|
| Would I uninstall all other UI/UX skills and keep only Productive UI? | **No** | I would make it the main design-and-build workflow for ordinary web products. Browser-platform currency, connected Stitch operations, native Apple conventions and specialized diagram delivery still justify selective specialist access. |
| Can a person without a design background use an ordinary request and this skill to obtain world-class UI/UX? | **Conditional** | The tested Stillwork result clears my preregistered bar. The bookshop and photography results expose missing business completion facts. The agent must obtain those facts and close the real journey itself. |
| Can it act as a design engineer that autonomously evolves product experience? | **Conditional** | Its shipping instructions specify a credible observe–choose–implement–compare loop and preserve design context. The tested artifacts and tools support that work; semantic completion and choosing the next worthwhile opportunity remain the agent's consequential judgments. |

**Phase 1 remains frozen: Stillwork 98, bookshop 91, photography 91.** Only Stillwork met the previously declared world-class rule. Phase 2 changes none of those scores or findings.

## Evidence used

The first Phase 2 read occurred after the Phase 1 freeze at 2026-12-06T18:58:29.840Z.

### Actually performed

- The complete Phase 1 native journeys, long-text middle edits, Undo/Redo, save/reload, native exports, fresh-profile imports, four sizes, true 2× and fully closed-browser offline continuation.
- Full reading of the shipping `skills/productive-ui/SKILL.md`.
- Reading `references/brand-production.md`, `references/refinement.md`, `references/quality-frontier.md` and the rendered-audit CLI implementation.
- Four small CLI probes: the same bookstore intention in Traditional Chinese and English, a focused Apple/Tauri guidance lookup, and a rendered Stillwork audit with axe and a scene transition. One ambiguous audit selector was corrected and both attempts were retained.
- Reading all nine supplied official GitHub sources. Their capability comparisons below are documentary observations.

The source context supplied for shipping was revision `176db0e9` and the installation command `npx skills add "susuky/productive-ui#skill" --skill productive-ui`. This review executed the existing local shipping files. No skill installation, competitor build, product rewrite or autonomous product evolution round was performed in Phase 2.

No other reviewer report or builder improvement record was read. Links to historical studies inside the shipping references were not followed. All conclusions use my own frozen observations, the shipping package and the official competitor sources.

## What the shipping skill makes concrete

The main skill asks the agent to own the product's design decisions, infer the audience and useful journey, choose type and composition, implement a complete slice and verify it through use. Its working brief explicitly includes the completed result and what must survive.

Its strongest instruction is to follow the initial screen into the surface where actual work happens. That matches the difference observed in Phase 1: a first impression can be excellent while a recipient or pickup fact remains absent at completion. The shipping text also requires actions to reach their real outcomes, saved/sent states to follow confirmed storage or service results, complete authored text to survive copy/export, and unavailable services to remain visible as a concrete next step.

The visual process is substantive. It asks for two materially different compositions with the same real content; compares task completion, effort and visual preference separately; and carries the selected visual grammar through active, narrow and recovery states. It tells the agent to change the representation when repeated cosmetic changes leave the same task cost.

For evolution, the skill includes a product pass inside the initial delivery. It directs the agent to observe repeated work, rank consequences and recurrence, choose an improvement, implement it and replay neighboring actions. A compact decision note retains task, strengths, direction, rejected alternative, observed outcome and next opportunity across requests. The refinement chapter makes that loop testable by attaching an expected benefit and a rejection condition.

The tool layer supports several concrete parts of this process: a small original style/material catalog, stack and Apple routes, browser audit with independent axe, text-enlargement observations, workspace measurement, live-source tools and diagram tooling. The CLI probes below identify the exercised subset.

## CLI observations

### 1. A Chinese ordinary brief needs internal query adaptation

Executed:

```text
python3 skills/productive-ui/scripts/design-catalog.py search "台南 獨立書店 選書 預留 取書" --kind style
python3 skills/productive-ui/scripts/design-catalog.py search "independent bookshop books reservation pickup" --kind style
```

Both commands exited 0. The Chinese query returned **zero results**, with every supplied term reported unmatched. The English query returned **field-notes**, matching independent, bookshop and reservation; **books and pickup remained unmatched**.

The returned direction supplies an editorial reading composition, typography, palette and a reservation action. This is useful starting material. For an ordinary Chinese request, the agent should translate or reformulate search terms internally, inspect the unmatched terms and develop the actual fulfillment details from the business's facts. The user need not learn the catalog vocabulary.

This also exposes a useful product-design distinction in practice: the query found a convincing bookstore composition while the pickup term remained uncovered. Phase 1 independently found missing pickup address/hours. I treat the correspondence as a reason to inspect the unmatched requirement, not as proof that the catalog caused the product defect.

Evidence: `phase2-cli-probes.json`.

### 2. Apple/Tauri lookup returns actionable routes

Executed:

```text
python3 skills/productive-ui/scripts/apple-guidance.py "macOS sidebar keyboard focus" --platform macos --framework tauri --limit 3 --format json
```

The command exited 0 and returned three topics: keyboard access, designing for macOS, and focus/selection. It separated the Tauri shell's windows/menus/system integration from webview content, and proposed concrete checks such as key-window command routing and packaged-app keyboard behavior. It returned official Apple and Tauri reading routes.

This is an operational lookup capability. The probe queried the local index; it did not launch a packaged Tauri app or read every returned Apple article.

Evidence: `phase2-cli-probes.json`.

### 3. Rendered audit reports its own incomplete enlargement state

The first attempt used a selector matching three Documents buttons and exited 1 with a strict-locator error. This was an operator selector error. The corrected attempt targeted the visible native scene button:

```text
node skills/productive-ui/scripts/audit-page.mjs \
  http://127.0.0.1:19544/studies/stillwork/refinement-43/demo/ \
  --viewport 1440x960 --text-scale 2 \
  --after-click 'button[data-scene="editor"]:visible' --axe \
  --out evidence/v08/ordinary-cold-103/phase2-rendered-audit-corrected.json
```

The corrected command completed successfully and exited **2 for findings**. It reported:

- One connected font mismatch: the root HTML element requested 32px but actually remained 16px. Its line height reached the requested 48px.
- After the native scene change, **61 new elements** had no original/requested values from the first snapshot.
- The audit marked the enlargement observations **complete=false** while their layout had settled.
- Axe reported **zero violations** and **one incomplete color-contrast case**.

The CLI captured the root-including enlargement mode. Phase 1's accepted experiment intentionally kept the root at 16px and freshly rebaselined the active DOM. These are separately recorded modes. The CLI result has value because it preserved the root mismatch and newly introduced elements instead of silently declaring a clean result.

The audit did not produce a business-semantic verdict about pickup or recipient routing. Those judgments came from completing the actual user journeys in Phase 1. The shipping instructions explicitly call for that hands-on review alongside the automated checks.

Evidence: `phase2-rendered-audit.json` (original selector error), `phase2-rendered-audit-corrected.json`, `phase2-rendered-audit-corrected-run.json`, `phase2-cli-summary.json`.

## Nine official comparisons

This comparison maps documented capabilities and their relevance to my decision. It does not assign competitor output scores.

| Official source | Distinctive documented capability | Productive UI overlap and my practical decision |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | Browser-platform guidance, compatibility-aware recommendations and targeted search/retrieve/legacy scanning. | Productive UI supplies frontend guidance and official stack routes. I would retain this specialist for current platform choices and browser compatibility. |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | Connected Stitch generation, variants, design-system management and code/design extraction through its MCP service. | Productive UI includes a Stitch workflow chapter. In an actual Stitch project I would preserve the service-specific workflow and connection. |
| [Jakub Krehel skills](https://github.com/jakubkrehel/skills) | Focused interface, layout, motion, type, writing and accessibility work; explicit stress, state, variant and afk workflows. | Much of the craft and refinement work overlaps. Productive UI can be my everyday coordinator; these focused operations remain useful when a particular component needs deep work. Autonomous improvement is not an exclusive Productive UI claim. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Company-site art direction with real media, business-category choices, a prescribed visual system and browser finish gates. | Productive UI offers broader task-led compositions and a smaller material catalog. I would choose between them by project intent instead of installing both as competing default art directors. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Persistent product/design context, targeted steering/review/finish commands and live element variants. | Productive UI also persists decisions and supports live design. I could consolidate routine refinement under Productive UI; focused critique/variant tooling is a useful optional preference. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Searchable design-system generation, tokens and page overrides, version-aware stack routes and broad platform coverage. | Productive UI's catalog and routing cover the same kind of discovery with a smaller authored collection. The actual catalog probe worked after English reformulation. Breadth of results can matter for uncommon stacks or a broader design search. |
| [Hallmark](https://github.com/Nutlope/hallmark) | Material themes, job-shaped composition, browser linting, cold review and redesign checks preserving existing links/fields/handlers. | Productive UI similarly combines character, functional replay and cold review. Hallmark's concrete finish gates make it a relevant alternative for brand-heavy pages; comparative build quality was not exercised here. |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | HTML/SVG diagram delivery with import routes, geometry checks, export and an optional local MCP service. | Productive UI lists diagram import/export tools and references. For diagram-centered work, I would retain a specialist until its native roundtrip and output requirements have been exercised in that project. |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | HIG-grounded reviews, framework-specific fixes and specialist native platform modes. | Productive UI's Apple lookup demonstrably returned focused topics and implementation routes. Native application review still earns a specialist role when platform conventions are central. |

The source observations and retrieval references are retained in `phase2-official-sources.json`. All nine were read from their official repositories during this phase.

## Answer 1 — No to uninstalling everything

I would use Productive UI as the **main agent workflow for ordinary web-product design, implementation and refinement**. It gives the agent a continuous responsibility from brief to native completed task, and the Stillwork result shows that this workflow can end in a highly usable working surface with complete data continuation.

I would keep a small, task-driven specialist set. Modern Web Guidance addresses platform currency and compatibility. Stitch Skills operates its connected design service. Apple Design Skill targets native conventions. Diagram Design concentrates on diagram semantics, geometry and output formats. Those are concrete reasons to retain access; their presence need not add UI mode selection to the user's ordinary request.

Several general-purpose style/refinement packages can be redundant as simultaneous defaults. I would choose Productive UI as the coordinator and load a competing visual or component workflow for a specific reason. The nine sources describe overlapping and distinct capabilities, so a blanket uninstall is a weaker decision than a narrow primary workflow with selected specialists.

## Answer 2 — Conditional world-class delivery from an ordinary request

A novice can provide the intent. Productive UI explicitly assigns composition, type, palette, interaction, implementation and test choices to the agent. The instructions do not require the user to speak design vocabulary.

My executed outcomes support a conditional positive answer: **Stillwork 98 passed; bookshop 91 and photography 91 did not**. All three handled substantial authored content, native transfer and cold offline continuity. The two lower results were held back by visible product judgments and task completion details, especially collection logistics and the studio's recipient route.

The decisive condition is that the agent defines completion using the person's real next action. For a bookshop, it obtains the real pickup location and hours and puts them in the relevant journey. For a studio, it obtains/configures the real inquiry destination. It then completes its own cold review and corrects the observed blockers before handoff. The user supplies essential business facts when needed; the agent owns the design and implementation decisions.

The CLI catalog result reinforces a practical execution requirement: transform an ordinary Chinese brief into useful internal search terms, then handle the unmatched parts from the actual context. A style result is a starting decision, and the product task supplies the remaining facts.

The assessed evidence is three frozen finished artifacts plus the shipping tools. A same-model, fresh-agent, ordinary-prompt build comparison was not part of this review. The Phase 1 scores describe the delivered experiences I operated.

## Answer 3 — Conditional autonomous design engineering

The shipping method is strong enough to direct autonomous product engineering. It asks the agent to find the next consequential repeated action, choose between materially different approaches, preserve successful identity, implement the improvement, check neighboring tasks and leave compact reusable context. Its initial-delivery evolution pass is particularly useful: the user does not have to issue another request merely to get past the first workable version.

The tools provide useful feedback: focused guidance, rendered measurements, actual/requested typography and independent accessibility findings. The Phase 1 native export and offline results show that the tested products can preserve the working context an evolution cycle must protect.

The condition is **observed benefit in the user's routine**. For the next authorized pass, I would expect the agent to choose the strongest open issue itself, make one coherent change and demonstrate the same task before and after. In these products, the obvious choices are the photography recipient route and the bookstore collection facts; further ornamental refinements have lower consequence.

An autonomous engineer must also recognize when the missing input is a real business fact. It should request that fact briefly or use an existing authorized source, then finish the flow. Inventing an address or silently choosing an arbitrary studio email would produce a false completed result.

This phase executed diagnostics and reviewed the existing finished products. A fresh autonomous improvement implementation was reserved for the separately authorized builder. The conditional verdict therefore rests on an explicit operational method, working support tools and observed product strengths, with the semantic completion gaps still preserved as the next test.

## Frozen conclusion and cleanup

The decisions are **No / Conditional / Conditional**. Productive UI is a credible primary design-engineering workflow with strong support for actual working data. The remaining acceptance work is concentrated in semantic completion and context-sensitive product judgment.

Phase 1's 98 / 91 / 91 scores and original failures remain unchanged. No product changes were made. The CLI browser closed in its normal finally path; the Phase 1 private profiles had already been deleted. Only this review's documentation, evidence and thin working directory were written. The shared server on 19544 remained running.

The machine-readable Phase 2 decision is [phase2-frozen.json](phase2-frozen.json).
