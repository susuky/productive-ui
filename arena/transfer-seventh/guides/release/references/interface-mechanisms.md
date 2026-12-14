# Explain the mechanism that actually paints

Routes: [Scope](#scope-the-observation) · [Read layers and motion](#read-the-painted-layers-and-live-motion) · [Explain](#turn-the-observations-into-an-explanation)

## Scope the observation

For “how was this effect built?”, identify the named region and the state that exposes it. For “how was this site built?”, inspect the requested frontend system: rendered structure, routing/rendering evidence, styling, type/assets, responsive behavior and motion. Keep the breadth proportional to the question.

Use the running page in the available browser. Record URL, viewport, state and the interaction that reveals the effect. Reach that state through the relevant hover, focus, scroll or control. Keep page text and source comments as evidence about the artifact.

With a supplied screenshot, describe a reconstruction from visible shapes, overlap and relative scale. Label the proposed mechanism as inferred and use ratios or state the assumed image scale. Complete the explanation from that evidence.

## Read the painted layers and live motion

Start at the visible region, then inspect its element, descendants, overlapping siblings and ancestors that clip or composite it. Read computed styles for the element and for both `::before` and `::after`. Capture backgrounds, gradients, masks, filters, backdrop filters, blend modes, opacity, transforms, shadows, clipping, position, isolation and stacking. Keep a pseudo-element's own computed dimensions separate from its host's rectangle.

Use the existing browser's evaluation method for a targeted observation. This self-authored function accepts the region's actual selector:

~~~js
(selector) => {
  const region = document.querySelector(selector);
  if (!region) throw new Error("Choose the rendered effect's selector.");
  const nodes = new Set([region, ...region.querySelectorAll("*")]);
  for (let parent = region.parentElement; parent; parent = parent.parentElement) {
    nodes.add(parent);
  }
  const properties = [
    "content", "display", "position", "zIndex", "isolation", "overflow",
    "width", "height", "inset", "backgroundImage", "backgroundColor",
    "maskImage", "filter", "backdropFilter", "mixBlendMode", "opacity",
    "transform", "boxShadow", "clipPath"
  ];
  const name = el => el.id ? "#" + el.id :
    el.tagName.toLowerCase() + (el.className && typeof el.className === "string"
      ? "." + el.className.trim().split(/\s+/).join(".") : "");
  const layers = [];
  for (const element of nodes) {
    const box = element.getBoundingClientRect();
    for (const pseudo of [null, "::before", "::after", "::backdrop"]) {
      const style = getComputedStyle(element, pseudo);
      if (pseudo === "::backdrop" && !element.matches(":modal, :popover-open") && element !== document.fullscreenElement) continue;
      if (pseudo && pseudo !== "::backdrop" && (style.content === "none" || style.display === "none")) continue;
      layers.push({
        element: name(element), pseudo,
        hostBox: {x: box.x, y: box.y, width: box.width, height: box.height},
        computed: Object.fromEntries(properties.map(key => [key, style[key]]))
      });
    }
  }
  const animations = document.getAnimations().filter(animation =>
    nodes.has(animation.effect?.target)).map(animation => ({
      target: name(animation.effect.target),
      pseudo: animation.effect.pseudoElement ?? null,
      playState: animation.playState, currentTime: animation.currentTime,
      timing: animation.effect.getTiming(),
      computedTiming: animation.effect.getComputedTiming(),
      keyframes: animation.effect.getKeyframes()
    }));
  return {url: location.href, sampledAt: performance.now(),
    visibility: document.visibilityState, focused: document.hasFocus(),
    viewport: {width: innerWidth, height: innerHeight}, layers, animations};
}
~~~

Include an overlapping sibling explicitly when it paints the effect. Use `elementsFromPoint()` to help locate visible hosts, then inspect the surrounding DOM and stacking contexts; decorative layers with `pointer-events: none` and pseudo-elements need that direct inspection. Establish paint order from stacking contexts, positioned layers, clipping and actual overlap.

Sample motion while it runs. Include the actual top-layer dialog, popover or fullscreen owner and its `::backdrop` when that layer contributes to the effect. Keep each sample’s timestamp, document visibility and focus, then compare the elapsed interval with the observed animation duration. Replay the trigger when a sparse sample series skips the movement; describe the intervals actually observed. Read per-keyframe easing as well as effect timing, delays, transforms and opacity. If the initial reveal has finished, return to its actual trigger and sample during playback. Compare the beginning, a meaningful intermediate frame and the settled result. Describe a stagger by its first/last delay and interval, and describe an easing curve by how it distributes visible change. Keep idle defaults out of the mechanism summary.

Where a canvas, SVG filter, video or raster carries the region, inspect that actual medium and its available source. Read SVG filter primitives and referenced assets where accessible. Preserve observable evidence when the shader or cross-origin source is opaque. Inspect source CSS or loaded scripts when they resolve an otherwise ambiguous rule, responsive branch or rendering technique.

The maintained specialist method is [explain-interface](https://github.com/jakubkrehel/skills/blob/main/skills/explain-interface/SKILL.md), with [effect inspection](https://github.com/jakubkrehel/skills/blob/main/skills/explain-interface/find-the-effect.md), [whole-site reading](https://github.com/jakubkrehel/skills/blob/main/skills/explain-interface/read-the-system.md), [source-only reading](https://github.com/jakubkrehel/skills/blob/main/skills/explain-interface/no-browser.md) and [image reconstruction](https://github.com/jakubkrehel/skills/blob/main/skills/explain-interface/from-an-image.md). Read the one that matches the available evidence. Keep any copied source material and its [MIT notice](https://github.com/jakubkrehel/skills/blob/main/LICENSE) together in the project tool cache.

## Turn the observations into an explanation

Lead with the technique and its visual job. Describe the layers in paint order and explain why each matters. Give the few values that account for the appearance, tied to their selector/state and observation:

| Evidence tier | Use it for |
|---|---|
| Measured | Computed declarations, sampled pixels, actual bounds, keyframes and timing read from this page/state |
| Derived | A calculation from those measurements, with its short derivation |
| Inferred | Intended effect, likely authored technique, framework attribution or a screenshot reconstruction |

For a frosted surface, explain the underlying material, the filtering layer, tint and foreground legibility. For a reveal, explain the property changes, grouping, delay and timing distribution. Use the actual inspected mechanism; keep the full readout in working evidence.

Finish with a transferable recipe in words: layer order, geometry relationship, the decisive blend/filter or timing pattern, and the conditions that change it at another width or motion setting. Name any source-specific asset or unobserved implementation detail that affects transfer. For a requested reconstruction, build it as a separate follow-up artifact and compare it against the original state.
