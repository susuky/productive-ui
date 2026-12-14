# Independent review: motion tooling

Date: 2026-12-15. Scope: `research/motion-tooling/`, `skills/productive-ui/references/animation-tools.md`, and the motion/index changes. This review preserves the existing task controller and does not change product files, frozen study inputs, commits, or publication state.

## Verdict

**Supported for the current research and skill-integration scope. No blocking or material factual correction found.** The work answers the actual request: determine which of the fourteen projects supplies useful capability for Productive UI, scrutinize the claims, and incorporate the useful decisions. Keeping the native default and introducing optional lifecycle, timeline, scene-graph and media routes follows from the existing implementation and the observed capabilities.

## Checks performed independently

- Read root `AGENTS.md`, the actual skill/index diff, both language reports, the replay instructions, runtime/affectUI/numeric/Lottie/GIF probes, and recorded observations. Read the original `skills/productive-ui/assets/production.mjs` directly.
- Checked the installed manifests for Motion/framer-motion 15.0.2, Anime.js 5.0.1, Konva 10.14.0, React/React DOM 19.3.1 and esbuild 0.28.2. The recorded versions match the installed packages used for the investigation.
- Inspected the installed Motion reduced-motion hook and exact affectUI component sources. Read the supplied primary-source snapshots for the five source-reviewed projects, including stable Two.js disposal/hit support, Motion Canvas package licenses and scheduler code, Manim dependencies, Remotion package/runtime license, and LUME scene defaults. Also checked Shifty scheduler/stop/cancel/dispose implementation directly.
- Ran a separately written Chrome probe against a fresh in-memory bundle of the unchanged affectUI component wrapper. It used its own assertions and fresh props, without invoking either authored runner's decision logic. Results are in `independent-observations.json` beside this review. The process completed with exit code 0 and no page errors.

## Findings established by the independent runtime check

| Exact source | Independent observation | Impact on the report |
| --- | --- | --- |
| `components/decision-inbox-clean.tsx`, body at source line 96 and styles at 257–267 | Keyboard Tab reached Publish in a collapsed row. The button was 28px high, with only 4px visible; Enter delivered the callback for that row. No inert ancestor existed. | Supports the hidden-focus finding in `research/motion-tooling/README.md:52` and the integration warning in `animation-tools.md:34`. |
| `components/decision-inbox-clean.tsx:35–36,82` | Mounting one item and then appending a different item with `collapsed: true` produced `open: true`. | Supports the new-item state finding. The default for a newly encountered ID, rather than an animation timing assumption, explains the behavior. |
| `components/tool-call-card-clean.tsx`; independently observed `.ui-tclc__body` | After switching to reduce, computed duration was 1ms while the running grid-template-rows effect retained 380ms. Height moved from 309.859375px to 428.78125px over the following 120ms. Finishing the active effects immediately produced the 435px endpoint and no active effects. | Supports `README.md:58` and the new `motion.md` instruction to inspect active effects and painted position. It is not an error caused by checking the CSS duration alone. |

## Claim and attribution assessment

The native-helper description is accurate: `production.mjs:5–7` cancels the active Web Animations when reduce becomes true; `56–65` samples painted values, cancels the prior animation and commits the target before playing. The change therefore adds a reasoned selection route to an already capable baseline.

Motion's stale live-preference conclusion is supported by the actual installed hook: it reads `prefersReducedMotion.current` into `useState` without an update setter. The report identifies the specific version and keeps its working presence/layout value. The original input-preservation record used the default input value; `REPLAY.md:27` accurately discloses that limitation, and the delivered runtime probe now edits a multilingual draft before exit/reentry.

Failure attribution is careful. Decision Inbox declares a void callback and acknowledges an answer locally; the unresolved Promise case is labeled an integration contract. Shifty active disposal is labeled API misuse, with the correct cancel-then-dispose path exercised separately. Its persistent scheduler also follows directly from `scheduleUpdate`/`shouldScheduleUpdate`. TweenJS's initial raw-position assumption and the missing local browser binary are assigned to the probe/environment. The Safari-related scanner output is not presented as Safari execution.

The English and Traditional Chinese reports agree on versions, adoption decisions, principal numbers and evidence categories. Nine directly executed projects and five source-reviewed projects are identified consistently. Claims about Two.js, LUME, Manim, Motion Canvas and Remotion stay at the source/architecture/package level appropriate to their evidence. The selection guide does not claim comparative performance wins.

## Reproduction and integration

The replay directory depth preserves the relative imports to the repository's original helpers and Playwright. Upstream component/script preparation is pinned. The main affectUI runner produces the HTML/bundle required by its follow-up in the documented order. GIF verification decodes the generated frames with Pillow and asserts their pixels and timing. Browser availability is an explicit environment prerequisite; the affectUI runners select Chrome directly, matching the inspected environment.

The skill change is proportional: one optional selection reference, two discovery links and two motion lessons. It adds no site runtime dependency or substitute animation implementation. Per-component affectUI adoption and output-specific specialist routes preserve the value found in narrower tools without treating every repository as a general UI engine. No additional implementation work is required by this review.
