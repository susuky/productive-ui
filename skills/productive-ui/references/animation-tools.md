# Animation tools: choose the missing capability

Keep CSS transitions and the bundled Web Animations helpers for ordinary interface feedback. Start with the working object, its state change and the required output. Select an additional engine when its lifecycle, timeline, renderer or export format removes a concrete implementation burden.

## Choose by output

| Required capability | Candidate | When it earns its place |
| --- | --- | --- |
| React entry/exit, shared layout and gestures | [Motion](https://github.com/motiondivision/motion) | The product already uses React and needs coordinated component lifecycles or shared-element movement. Use the current `motion/react` API. |
| Seekable, overlapping DOM/SVG/object sequences | [Anime.js](https://github.com/juliangarnier/anime) | A sequence needs a timeline, SVG drawing/morphing, reusable scopes or coordinated non-DOM values. Match examples to the installed major version. |
| Interactive Canvas editor or annotation | [Konva](https://github.com/konvajs/konva) | Many selectable, draggable or transformed objects need scene ordering and hit testing. Keep the product model, keyboard route and history in the application. |
| A supplied After Effects/Bodymovin animation | [Lottie-web](https://github.com/airbnb/lottie-web) | An authored asset already exists and its features work in the chosen SVG/Canvas renderer. Load that asset and connect real state to its playback. |
| React-authored, frame-based video | [Remotion skills](https://github.com/remotion-dev/skills) | The deliverable is a video or editable composition. These are authoring instructions; use the Remotion runtime and its applicable license for rendering. |
| Mathematical explanation rendered as media | [Manim Community](https://github.com/ManimCommunity/manim) | Precise equations, geometry and mathematical transformations justify Python scene authoring. Deliver the rendered asset with its editable source. |
| Narration-synchronised TypeScript animation | [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | Generator-based scenes and audio cues help explain a mechanism. Choose the image-sequence or video exporter deliberately. |
| GIF export from generated frames | [gifenc](https://github.com/mattdesl/gifenc) | The consumer actually requires GIF. Supply pixels, palette and timing, then decode the exported result independently. |
| An individual React visual component | [affectUI](https://github.com/flohoeller/affectui) | A specific free component matches an existing React product. Inspect the exact variant, keyboard behavior and state ownership before adapting it. Tool Call Card and Text Reveal offer useful patterns. |
| One 2D scene model across SVG/Canvas/WebGL | [Two.js](https://github.com/jonobr1/two.js) | Renderer portability or existing Two.js artwork is a requirement. Use native SVG for a small editable diagram that is already straightforward. |
| 3D scenes expressed as custom elements | [LUME](https://github.com/lume/lume) | The task needs actual spatial content and the project benefits from DOM-based authoring. Compare with its existing Three.js or 3D stack first. |
| Renderer-independent numeric tween control | [Shifty](https://github.com/jeremyckahn/shifty) | An existing custom renderer needs its numeric, easing and lifecycle API. Simple DOM motion stays with the current helpers. |
| An existing CreateJS/EaselJS timeline | [TweenJS](https://github.com/CreateJS/TweenJS) | Maintain a CreateJS project in its native animation model. Keep it out of a new DOM product's default dependency set. |
| Continuously retargeted numeric values | [Ola](https://github.com/franciscop/ola) | A custom renderer needs sampled position and velocity continuity. Keep the final product value separate from its interpolated display. |

Choose one owner for each animated property. Reuse an engine the host already uses when it fits. Add no runtime dependency to the static Productive UI site merely to make a tool available to future tasks.

## Integration details that change the decision

- **Motion:** configure `<MotionConfig reducedMotion="user">`; its default is `"never"`. In the tested 15.0.2 build, `useReducedMotion` retains the initial preference, and a mounted component continues transform transitions after a live OS preference change. Use the host's reactive preference handling when live changes are required and explicitly stop active movement. Check the current version again before applying a workaround. Keep stable React keys and inspect interruption, reentry and focus during exit.
- **Anime.js:** use a scope around component-owned effects and call `scope.revert()` at teardown. Its scope `mediaQueries` can rebuild the effect when a preference changes; explicitly choose the reduced-motion result. Version 5 uses `createTimeline`/`createScope`; older default-import examples need a matching version.
- **Konva:** persist the application model and rebuild interaction behavior. `toJSON()` records scene attributes; application handlers, image loading and semantic controls still need their own construction. Verify real hit testing, drag, resize, Undo and reopened geometry. Destroy abandoned stages.
- **Lottie:** define autoplay, loop, a useful static frame and teardown. In 5.13.0, a reduced-motion preference still permits autoplay unless the host chooses otherwise. `goToAndStop(frame, true)` selects a frame; `destroy()` releases its registration and DOM. Test the actual supplied asset.
- **gifenc:** GIF delays are stored in centiseconds; the tested encoder turns 75 ms into 80 ms. Check decoded frames, duration, transparency and disposal. Flat graphics fit its palette-based output better than photograph-like media.
- **Shifty / Ola:** in Shifty 3.0.9, stop resolves its completion promise; cancel expresses cancellation, and an active tween must be stopped or cancelled before disposal. The shared scheduler has a separate owner. In Ola 1.2.2, `set(values, 0)` retains the previous duration; write the final display value directly for an immediate result. Construct Ola from a fresh numeric object.
- **affectUI:** at commit `2ade127`, the Clean Decision Inbox keeps clipped actions keyboard-active and expands newly added collapsed items. Its `void` callback acknowledges a local answer immediately; a remote approval flow needs application-owned pending, success and failure state. The tested Number Ticker, Tool Call Card and Thinking Loader also keep some in-flight movement after a live preference change. Adapt a specific source file and replay those paths. Text Reveal correctly keeps grapheme clusters and a complete accessible sentence.
- **Asset and exporter scope:** affectUI marks five of its eight README showcase items as Pro; select an actual free source file. Motion Canvas's core and 2D packages are MIT, while its FFmpeg exporter package declares GPLv3. Remotion rendering uses its own license. Record the asset and exporter actually selected in the project.

## Verify the reason for adoption

Use a small real flow that exercises the additional capability: remove and restore a focused React editor; seek overlapping drawing tracks; select and move overlapping canvas objects; reopen an exported animation. Preserve data and input during movement. Test normal motion, reduced motion at navigation and a preference change during an active effect.

Compare the result with the current product using the same content and interaction. Record the installed version and the observed behavior. Keep a dependency when the product gains a useful capability or a demonstrated implementation saving. Maintain the existing CSS/Web Animations route for tasks it already handles.

Source and runtime review: 2026-12-15. The version-specific observations are reproduced in the Productive UI repository's `research/motion-tooling/` study.
