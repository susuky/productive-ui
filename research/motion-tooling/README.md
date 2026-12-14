# Animation tooling: capability before popularity

[繁體中文](report.zh-TW.md) · [Selection reference](../../skills/productive-ui/references/animation-tools.md) · [Replay](REPLAY.md)

Reviewed on **2026-12-15 (Asia/Taipei)**. The request was to investigate fourteen suggested repositories critically and bring useful findings into Productive UI.

## Decision

**Keep the existing CSS and Web Animations default. Add optional routes for Motion, Anime.js and Konva; route media tools by the requested output.** No runtime dependency is added to the Productive UI site.

The existing `assets/production.mjs` already samples the painted position before retargeting, commits the endpoint before animation and cancels active Web Animations when reduced motion changes. A controlled browser replay preserved **144.538px → 144.538px** across a new target. A candidate earns adoption by supplying a missing lifecycle, timeline, scene graph or output format.

The original list mixes component source, animation engines, video-authoring instructions, renderers and an encoder. The useful question for each is: what concrete work does the host application stop having to implement? Star count and a polished preview were not adoption criteria. We did not run comparative performance benchmarks; no speed ranking follows from these probes.

## Fourteen decisions

| Repository; inspected version | Concrete value | Productive UI decision | Evidence obtained |
| --- | --- | --- | --- |
| [affectUI](https://github.com/flohoeller/affectui/tree/2ade127c5eaf36fa367a3e9353037c1b9f2a736c); source snapshot | Copyable React components, including tool-call state, JSON copy and grapheme-aware text | Adapt individual files. Fix the observed state, focus and live motion issues before use | All 128 TSX files parsed; five exact components operated in Chrome; 13 initial cases and 3 follow-ups |
| [Motion](https://github.com/motiondivision/motion); 15.0.2 | React presence, keyed layout and gestures | Optional route for React lifecycle/layout work | Browser reordering, exit/reentry, retained input and initial/live motion preference; source inspection |
| [Anime.js](https://github.com/juliangarnier/anime); 5.0.1 | Overlapping DOM/SVG/object timelines, SVG normalization, scoped cleanup | Optional route for substantial choreography | Browser seek, SVG drawing, object/DOM synchronization, scope revert and live media query; morph source inspected |
| [Remotion skills](https://github.com/remotion-dev/skills/tree/5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a); package 4.0.550 | Frame-driven React video-authoring guidance | Reference when the deliverable is a video composition | Skill files, package, complete source tree and runtime license read |
| [Lottie-web](https://github.com/airbnb/lottie-web); 5.13.0 | Playback of an existing After Effects/Bodymovin asset | Use when an authored asset exists | SVG rendering, reduced-motion autoplay, explicit frame, destroy and 20 lifecycle cycles |
| [Manim Community](https://github.com/ManimCommunity/manim/tree/v0.22.1); 0.22.1 | Precise mathematical and geometric transformation scenes | Author an exported teaching asset | Stable source, package and graphical tests read |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas/tree/7b91435c301d530351dcf5ebb91dd139c002e405); 3.17.2 | Generator animation and named timeline cues for narration | Author an exported explanation | Scheduler, tween, cancellation tests and exporter packages read |
| [Konva](https://github.com/konvajs/konva/tree/10.14.0); 10.14.0 | Canvas scene graph, hit testing, dragging and geometry serialization | Optional route for editors, whiteboards and annotation | Actual pointer/drag, overlapping hit order, JSON geometry roundtrip, stage cleanup |
| [Two.js](https://github.com/jonobr1/two.js/tree/v0.8.26); 0.8.26 | A shared 2D scene across SVG, Canvas and WebGL | Select for renderer portability or an existing Two.js scene | Stable renderer/scene source and hit tests read; development disposal tests also inspected |
| [gifenc](https://github.com/mattdesl/gifenc/tree/27db5b982dba701ca440b55ea36fad3999040973); 1.0.3 | GIF palette, frame and LZW encoding | Use at an explicitly requested GIF export step | Two encoded animations independently decoded with Pillow |
| [Shifty](https://github.com/jeremyckahn/shifty); 3.0.9 | Numeric tweening, interpolation and custom renderer lifecycle | Maintain an existing integration; no default addition | Controlled clock, seek, stop/cancel/dispose and scheduler observations |
| [LUME](https://github.com/lume/lume/tree/6336e365f1c02af6316017bcd6d7f79bd2efe13b); package 0.3.0-alpha.46 | DOM custom elements composing Three.js and CSS3D | Select for actual spatial content and that authoring model | Scene source, backing objects, layer tests and dependencies read |
| [TweenJS](https://github.com/CreateJS/TweenJS/tree/6df2b9ce7e68d3d824cc490b67cab2bc3204810a); package 1.0.2 / checked-in build 1.0.0 | CreateJS/EaselJS timelines and Ticker integration | Maintain a CreateJS product; no new DOM default | Controlled seek, override and removal; version/build mismatch inspected |
| [Ola](https://github.com/franciscop/ola/tree/b269059c570405421acfcc55c84b3347cbeb0674); 1.2.2 | Position and velocity continuity during numeric retargeting | Select only when a custom renderer needs that behavior | Controlled retarget, zero-duration and repeated-input-object cases |

Nine projects received direct execution. Remotion skills, Manim, Motion Canvas, Two.js and LUME received source/package/upstream-test review; no renderer or exporter run is claimed for those five. Tests target the stated behaviors, not a percentage score for an entire library.

## Findings that change integration

### affectUI: useful details, uneven readiness

At the inspected snapshot, there are **75 free logical items**: 51 components, 2 blocks, 18 illustrations and 4 motion items. Clean/classic variants produce **128 TSX files** and 2,437,145 source bytes. esbuild parsing found only React imports; self-contained styles and no additional animation-engine import are real properties. This parse pass is distinct from TypeScript checking and interaction testing.

Five of the README's eight main showcases are marked Pro: Agent Tree, Trace Waterfall, Agent Inbox, Context Map and Agent Handoff. The free source and Pro products are explicitly separated upstream. An attractive screenshot of one of those five is not part of the free implementation evaluated here.

The operated files were:

- `components/decision-inbox-clean.tsx`
- `components/tool-call-card-clean.tsx`
- `components/thinking-loader-clean.tsx`
- `motion/number-ticker.tsx`
- `motion/text-reveal.tsx`

**Decision Inbox has a reproducible hidden-focus defect.** A row configured `collapsed: true` still exposes its answer buttons to Tab. The Publish button was 28px high with only 4px visible through its clipped parent; Enter invoked `onDecide`. The collapsed body uses grid/overflow without inert. Also, a new collapsed item supplied after mount starts expanded because the fallback for a new ID is `{open: true}`.

Its asynchronous behavior is a separate **integration contract**. The declared callback returns `void`. When the probe returns an unresolved Promise, the component immediately acknowledges the answer and removes the row after about 1.1 seconds. A remote approval product needs application-owned pending, committed success and failure/retry state; that state contract is absent from this component's current props.

**Tool Call Card has real working substance.** Running → error → keyboard Retry → success, exact multilingual JSON copy, closed-content inert and a 320px layout worked. The original small secondary labels measured 3.36:1 in axe. Chrome could focus its expanded scrolling `pre`; the scanner's Safari-related hint was not treated as a Safari execution.

**Three live preference paths kept moving.** Number Ticker's digit position advanced 4.02061 → 6.83011 in 140ms after reduce became true. Thinking Loader's width advanced 141.41 → 174.30px in 120ms; Tool Call Card's body advanced 309.91 → 428.78px. The latter two had computed duration 1ms while their existing transition effects still had 460ms/380ms durations. Inspecting only the current CSS duration would have missed the active effect.

**Text Reveal supplied a useful pattern.** “全額退款👨‍👩‍👧‍👦é” remained six grapheme clusters, with a complete accessible sentence and an aria-hidden animated copy. A live preference change ended the animation and showed all text. This pattern can be implemented with Productive UI's current DOM/CSS tools.

Source: [pinned component tree](https://github.com/flohoeller/affectui/tree/2ade127c5eaf36fa367a3e9353037c1b9f2a736c). Exact observations: [affectUI](evidence/affectui.json), [follow-up](evidence/affectui-followup.json), [inventory](evidence/affectui-inventory.json).

### Motion: lifecycle value, stale live preference

Motion 15.0.2 committed keyed DOM order during layout movement. Exit retained the painted panel and made it inert; reentry cleared inert and retained its input. These are useful React lifecycle capabilities.

`MotionConfig reducedMotion="user"` respected reduce when active before navigation. After an ordinary mount, switching the preference left `useReducedMotion()` at false and a subsequent transform transition still ran. The [inspected hook](https://github.com/motiondivision/motion/blob/9d1c2fb5098b6f3e21da411954164d2df16d1bd6/packages/framer-motion/src/utils/reduced-motion/use-reduced-motion.ts) initializes state once without updating it on preference changes. Keep the host's reactive preference handling and explicit active-animation control. Recheck the installed version before retaining a workaround.

Use the verified presence/layout functionality with that explicit preference policy. See [browser observations](evidence/browser.json).

### Anime.js: orchestration earns its place

At timeline time 400ms, the object track reached 100, the box was at 70px with opacity 0.7, and the overlapping timeline lasted 600ms. SVG drawing and `scope.revert()` behaved as expected; the scope refreshed its media-query branch during a live preference change.

The [morph source](https://github.com/juliangarnier/anime/blob/bfe397900d3a6309f39c82213e82b86d54a9b0bb/src/svg/morphto.js) samples geometry into corresponding points. That is meaningful work beyond a single DOM transition. Use current `createTimeline`/`createScope` APIs and explicit teardown; select the reduced-motion outcome within the scope. Some upstream behavior contracts are marked todo, so the report relies on the specific executed checks and inspected implementation.

### Konva: useful editor infrastructure

Real pointer events selected the top overlapping shape. Reordering changed the hit target. A real drag moved a circle from (50,60) to (140,120), serialized geometry reopened at (140,120), and `stage.destroy()` removed all canvases.

The application still owns its data model, keyboard interaction, Undo and persistence. The selection guide records that construction responsibility: scene JSON contains attributes, while event handlers and image-loading behavior are rebuilt by the host. This earns a Canvas-editor route without replacing ordinary DOM controls or small SVG diagrams.

Source: [Stage implementation](https://github.com/konvajs/konva/blob/10.14.0/src/Stage.ts); [browser observations](evidence/browser.json).

### Lottie and gifenc: useful when the output requires them

Lottie 5.13.0 produced real SVG paths. With reduce active, `autoplay: true` still played. `goToAndStop(30, true)` paused at the chosen frame. Twenty mount/seek/destroy cycles ended with zero container children and zero registered animations. Host-controlled autoplay/static-frame policy and per-instance destroy are the adoption recipe. Test the actual supplied asset's renderer features.

gifenc produced two independently decoded 2×2, two-frame animations. The opaque GIF was 99 bytes, red then green, loop 0. An input delay of 75ms decoded as 80ms because GIF timing is stored in centiseconds and this encoder rounds. The 112-byte transparent GIF preserved delays 100/120ms, second-frame alpha [0,255,255,0] and disposal 2. The implementation supplies palette/LZW output without dithering; use it for a demanded GIF export, especially flat graphics.

Sources: [Lottie player](https://github.com/airbnb/lottie-web/tree/bede03d25d232826e0c9dca1733d542d8a7754fb/player/js), [gifenc source](https://github.com/mattdesl/gifenc/tree/27db5b982dba701ca440b55ea36fad3999040973/src). Results: [Lottie](evidence/lottie.json), [GIF](evidence/gifenc.json).

### Numeric engines: actual capability, small gain for this host

Ola preserved both position (50 → 50) and velocity (500 → 500) when retargeted. Its `set(values, 0)` retained the previous 0.3-second duration because the source tests `if (time)`. It also mutates its input object; wrapping that same object twice throws on an already-defined property. Render the final value directly when immediate presentation is required.

Shifty seek worked. `stop()` resolved a completion Promise; `cancel()` expressed cancellation. Dispose an active tween only after stopping/cancelling it and handle cancellation rejection. Its shared scheduler continued scheduling after the last tween stopped; the engine owner must manage that lifecycle. Direct active disposal was recorded as API misuse. The README's “fastest” positioning supplies no measured advantage for this Productive UI workload.

TweenJS supported seek, override and removal. Its package declares 1.0.2, while the checked-in library identifies as 1.0.0 with a 2017 build date. Maintain existing CreateJS content in its native model; a new DOM product has no demonstrated gain from adding it.

Sources: [Ola](https://github.com/franciscop/ola/blob/b269059c570405421acfcc55c84b3347cbeb0674/ola.js), [Shifty](https://github.com/jeremyckahn/shifty/blob/cfef1157a8f9278e7ca4d4e5723c53faad8ed31e/src/tweenable.ts), [TweenJS build](https://github.com/CreateJS/TweenJS/blob/6df2b9ce7e68d3d824cc490b67cab2bc3204810a/lib/tweenjs.js); [observations](evidence/numeric.json).

## Specialist routes and costs

- **Remotion skills** contains authoring instructions, with a private package manifest, rather than a rendering engine. Frame-driven React video rules belong inside that route. Its runtime uses the [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md); the [supplied license guide](https://github.com/remotion-dev/skills/blob/5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a/skills/remotion-license/SKILL.md) explains its scope. Productive UI adds its own short selection text and links.
- **Manim 0.22.1** has substantive [matching-transform implementation](https://github.com/ManimCommunity/manim/blob/v0.22.1/manim/animation/transform_matching_parts.py) and [graphical tests](https://github.com/ManimCommunity/manim/blob/v0.22.1/tests/test_graphical_units/test_transform_matching_parts.py). Its Python ≥3.11 rendering toolchain includes av, ManimPango, Pycairo, NumPy/SciPy and ModernGL. Use it to produce an explanatory asset with editable source.
- **Motion Canvas** implements fixed-time generator progression, named `waitUntil` cues and thread cancellation. Core/2D packages declare MIT; [its FFmpeg exporter](https://github.com/motion-canvas/motion-canvas/blob/7b91435c301d530351dcf5ebb91dd139c002e405/packages/ffmpeg/package.json) declares GPLv3. Choose and record the actual exporter.
- **Two.js 0.8.26** has hit testing and disposal, so dismissing it on older feature assumptions would be inaccurate. Its [WebGL renderer](https://github.com/jonobr1/two.js/blob/v0.8.26/src/renderers/webgl.js) rasterizes paths/text through Canvas2D before texture upload. Renderer portability is the verified architectural value; a WebGL label alone supplies no workload speed comparison.
- **LUME** combines Three.js and CSS3D layers through custom elements. The inspected package is 0.3.0-alpha.46; the latest release entry observed was alpha.44. [Scene](https://github.com/lume/lume/blob/6336e365f1c02af6316017bcd6d7f79bd2efe13b/src/core/Scene.ts) enables CSS by default and WebGL explicitly. Its dependency graph includes Solid-related infrastructure. Adopt this authoring model when actual 3D content benefits from it.

Repository push timestamps were not treated as code-maintenance dates. Recent work on Shifty and Ola was visible in their inspected sources; neither was rejected as abandoned. The decision is specific to the host's missing capability.

## Evidence, replay and integration

[REPLAY.md](REPLAY.md) records the original runtime versions, source preparation and commands. The committed probes contain our test code and observations; downloaded upstream sources, package installations, bundles and generated screenshots stay in ignored artifacts. Existing application dependencies are unchanged.

Browser checks ran on Chrome **152.0.7977.82**, Playwright **1.65.2**, React **19.3.1**, esbuild **0.28.2**; affectUI scans used axe-core **4.14.1**. Numeric checks used controlled clocks. gifenc encoding ran in Node and decoded in Pillow **13.0.0**.

The initial numeric probe incorrectly assumed a new TweenJS instance began at raw position 0; its actual initial position is -1. Setting position 0 before tick fixed the probe. A local Chromium wrapper also lacked its binary before Lottie loaded; the same Lottie test ran successfully on ll1 Chrome. These are preserved as probe/environment failures, not upstream defects.

This study adds a specialist selection reference, a link from the skill index and concise motion guidance grounded in the observed behavior. It leaves the ongoing ninth-study inputs, first outputs and judgments untouched. Shared release/publishing remains with the existing project lead.

Independent review: [source assessment and fresh browser checks](evidence/independent-review.md). The [delivered-script replay](evidence/delivery-replay.json) completed all seven steps; [browser replay](evidence/browser-replay.json) also retained an edited multilingual draft.
