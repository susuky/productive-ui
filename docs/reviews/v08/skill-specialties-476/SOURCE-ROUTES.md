# Skill specialties 476 — author source and route record

Prepared on 2026-12-10 from frozen `docs/reviews/v08/skill-refinement-474/candidate/`. The author used remote file APIs and direct primary-source reads. This record describes source inspection and proposed changes. Runtime outcomes belong in the later execution record.

## Result being prepared

The revision adds concrete specialist outputs to the existing Productive UI entry. It keeps the broader workflow and all existing nine-source routes in the cloned package.

| Ordinary request | Output and owner |
|---|---|
| Build/repair a Chrome extension; prepare its store release | `references/chrome-extensions.md`: actual popup/panel/worker journey, current extension references, CHROMEWEBSTORE.md |
| Show difficult inputs for this component | `references/component-labs.md`: inherited product styling, real component instances, visible scenario annotations and report URL |
| Let me work through every state | Same chapter: actual branches/data boundary, stable pending, grouped linkable switcher and one-folder removal |
| Explain this effect or animation | `references/interface-mechanisms.md`: targeted browser observations of elements, pseudos, paint order and live motion, then a mechanism explanation |
| Work on this while I am away | `references/autonomous-session.md`: explicit budget, broad evidence/idea pool, reversible batches, retained rejected attempts and return note |
| Apple-style web, heritage or Brazilian Portuguese copy | `references/apple-materials.md`: selected maintained authored materials, actual application and source-class distinctions |
| Use Inspo or Together for this design | `references/provider-design.md`: selected current provider recipe, real source/output and built-product comparison |
| Verify a Diagram Design schedule network | Existing preparation now acquires the selected repository verifier, both sibling modules, maintained tests and three examples in their expected layout |

## Official operative sources inspected

### Chrome

Read the current [Chrome Extensions entry](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/chrome-extensions/SKILL.md), package manifest, Apache-2.0 license and its permissions, popup, side-panel, worker, store-template and store-review references. The actual references are under [the extension pack](https://github.com/GoogleChrome/modern-web-guidance/tree/main/skills/chrome-extensions/references).

Current API decisions were checked against [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab), [sidePanel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel), [worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) and [message passing](https://developer.chrome.com/docs/extensions/develop/concepts/messaging).

The resulting method chooses permissions from actual access needs. The primary activeTab documentation includes temporary access to URL/title, so the candidate does not require broad tab/host access for every user-invoked capture. The current lifecycle documentation says opening a port no longer resets idle timers; the candidate uses persisted state and event-driven continuation. Its message-response instruction supports the callback contract across the selected Chrome range.

The selected pack remains a source of maintained templates and specialist references. The default Skill does not include its full instruction file.

### Jakub Krehel

Read the current [break](https://github.com/jakubkrehel/skills/blob/main/skills/break/SKILL.md), [scenario axes](https://github.com/jakubkrehel/skills/blob/main/skills/break/scenarios.md), [state-machine](https://github.com/jakubkrehel/skills/blob/main/skills/state-machine/SKILL.md), [switcher](https://github.com/jakubkrehel/skills/blob/main/skills/state-machine/switcher.md), [explain-interface](https://github.com/jakubkrehel/skills/blob/main/skills/explain-interface/SKILL.md), [effect inspection](https://github.com/jakubkrehel/skills/blob/main/skills/explain-interface/find-the-effect.md), [AFK](https://github.com/jakubkrehel/skills/blob/main/skills/afk/SKILL.md), and the repository MIT license.

The new methods are written for Productive UI and point to the current specialist materials. They preserve the different deliverables: scrollable report, controllable workbench, evidence-backed explanation and sustained autonomous session. The entry routes each ordinary request directly to its output. The user's task scope, branch instructions and delegated authority govern routine decisions.

### Apple Design

Read the current [entry](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md), [heritage](https://github.com/dickwu/apple-design-skill/blob/main/references/heritage.md), [web build](https://github.com/dickwu/apple-design-skill/blob/main/references/web-build.md), [Brazilian Portuguese copy](https://github.com/dickwu/apple-design-skill/blob/main/references/pt-br-copy.md), [tokens](https://github.com/dickwu/apple-design-skill/blob/main/references/tokens.md), [style material](https://github.com/dickwu/apple-design-skill/blob/main/assets/apple-style.css), [contrast tool](https://github.com/dickwu/apple-design-skill/blob/main/scripts/contrast.mjs), LICENSE and NOTICE.md.

The candidate retains the selected authored files on demand with their relative paths and notices. It uses the existing Apple lookup for current HIG/framework articles. The web method applies scalable line heights when adapting fixed style values and checks actual added foreground/background pairs as well as the retained tool's named token roles.

### Hallmark and Together

Read Hallmark's current [entry](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md), [flow](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/flow.md), [comp](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/comp.md), image-generation implementation and MIT license. The candidate retains the selected flow/comp materials and existing configured providers. Inspo uses its actual available tool schemas and preserves the selected archive direction through the built result and rendered review.

The upstream image helper includes request-derived naming and caching behavior outside this user's requested scope. It is not copied or invoked. The small original `scripts/together-image.mjs` makes one explicit image request and writes the specified PNG and a readable source record. It adds no cache or file-integrity mechanism.

The adapter uses the current primary [Together overview](https://docs.together.ai/docs/inference/images/overview) and [parameter contract](https://docs.together.ai/docs/inference/images/parameters): `api.together.ai`, `response_format: base64`, `b64_json` response bytes and explicit `output_format: png`. The model is an explicit argument; model-specific steps are optional. No credential value was read or stored during authorship.

### Diagram Design

Read the current main/type inventory, complete [schedule-network method](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/references/type-schedule-network.md), and the source/import/CLI contracts of its repository [verifier](https://github.com/cathrynlavery/diagram-design/blob/main/scripts/verify-schedule-network.py), [tests](https://github.com/cathrynlavery/diagram-design/blob/main/scripts/test-verify-schedule-network.py), [visibility module](https://github.com/cathrynlavery/diagram-design/blob/main/scripts/verify_static_svg_visibility.py) and [HTML-comment module](https://github.com/cathrynlavery/diagram-design/blob/main/scripts/html_comments.py).

The verifier imports those two sibling modules and resolves `--all` examples relative to its repository root. The proposed preparation change preserves exactly that structure under `type-tools/schedule-network/`. The inspected selected Python files contain no hashing, checksum or fingerprint operation. Their checks concern schedule values, visible bindings and diagram geometry. The existing acquired package notices remain with this dependency set.

## Existing route owners preserved

The candidate is a copy of 474 with the whole-file owner changes embedded in the materializer. Existing Stitch, Taste, Impeccable, UI UX Pro Max, Hallmark catalogue/structure, Diagram Design/native import and Apple lookup/data tools remain. Existing learning-from-work content, including 474's failure-count refinement, remains.

This author record does not replace the independent decisions on 468 or earlier product scores. The files in actual-cold-470 and actual-cold-471 and all earlier frozen candidates remain untouched.
