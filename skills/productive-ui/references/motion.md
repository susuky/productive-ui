# Motion: make changes feel direct and understandable

## Give each movement a job

Name the change the user needs to follow: an object appears, a panel reveals context, an item moves, an action completes, or the viewpoint changes. Choose motion from that cause. Frequent typing, selection, and filtering need immediate feedback; occasional discovery can support a more expressive sequence.

Reuse the product's established motion language. For new work, start with a small vocabulary:

| Event | Starting recipe | Intended perception |
|---|---|---|
| Press or toggle | Immediate state; optional 80–120 ms color or small icon transition | The input registered |
| Menu or contextual popover | 120–180 ms opacity and 4–8 px travel from its anchor | This control opened this surface |
| Detail panel | 180–240 ms, entering from the edge that owns it | Context expanded without losing place |
| Reordered item | Direct pointer tracking; 160–220 ms settling after release | The same object reached its destination |
| New content in a list | Brief local arrival treatment; stable surrounding rows | Something was added here |
| Editorial introduction | One short coordinated reveal with content available immediately | A deliberate first impression |

These values are tuning ranges. Judge the rendered result with realistic content and input. A large surface usually needs less travel than its visual size suggests.

## Choose easing from physical behavior

For arrival or settling, try an ease-out curve such as `cubic-bezier(.2,.8,.2,1)`: respond quickly, then settle. Use a shorter exit when disappearance is the useful result. For continuous progress with known quantity, use a linear relationship to that quantity.

For spring-driven direct manipulation, tune the existing library's physical model by observation: release a dragged object, reverse direction, and watch it settle. Keep overshoot small around text-heavy controls. Expressive overshoot belongs where the product's character and gesture make it understandable.

Animate the property that expresses the change. Prefer opacity and transform for straightforward movement. Use layout animation when neighboring content must visibly reorganize, and inspect its frame cost with the actual list size. Avoid `transition: all`; it makes unrelated size and color changes inherit the same timing.

## Commit behavior immediately; animate presentation

Update selection, focus, expanded state, and application data at the correct interaction moment. Let animation decorate that state. A closed surface must stop accepting interaction; an open surface must be available before its entrance finishes.

For a newly inserted, already usable item, a local arrival helper is enough:

```js
const arrivals = new WeakMap();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function animateArrival(element) {
  arrivals.get(element)?.cancel();
  if (reducedMotion.matches) return;

  const animation = element.animate(
    [
      { opacity: 0, transform: "translateY(6px)" },
      { opacity: 1, transform: "translateY(0)" }
    ],
    { duration: 160, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
  arrivals.set(element, animation);
}
```

Call this after inserting the item and committing its normal styles. Use an element whose base transform is unchanged; animate a wrapper if the content already has a transform. The completed animation returns to the underlying styles. Removal, saving, and focus must not depend on its completion callback. See [MDN: Element.animate](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate).

For reordering, measure current positions, apply the new DOM order, measure final positions, then animate the positional difference back to zero. Keep DOM order aligned with the new reading order. Retain focus on the moved object and provide the product's keyboard move command.

## Coordinate surfaces rather than animating everything

In a menu, let the surface arrive as one object. Staggering each option delays scanning. In a dense table, animate the affected row or the change marker. A page-wide fade makes every value appear to change.

For a discovery page, establish one sequence: headline, image, then supporting content, with overlapping starts and no blocked controls. Keep essential content visible when scripting or an observation trigger does not run. Avoid replaying the introduction whenever the user returns from a detail view.

For mature work, preserve the existing motion and remove the particular delay, jump, or misleading movement. Replacing an entire motion system rarely helps a single awkward panel.

## Loading, completion, and reduced motion

Show pending state when work begins. Preserve useful prior content during refresh; keep the region's geometry stable. Use a skeleton when it accurately previews the arriving structure. Show saved or sent only after the application confirms the operation. Place failure and retry next to the affected work.

Honor `prefers-reduced-motion` in both CSS and JavaScript. Replace large translations, zoom, parallax, and repeated decoration with an immediate change or brief non-spatial feedback. Keep essential progress visible. If a preference changes while a long-running effect is active, cancel or simplify that effect. Scope CSS overrides to the animated components and ensure behavior works without transition-end events. [MDN: reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion).

## Worked correction and acceptance

A polished inbox slides every message row upward after archive and holds selection until a 400 ms exit finishes. Make archive and selection advance immediately, retain scroll, and animate only the nearby positional change for about 180 ms. Keep undo available as soon as archive succeeds.

Rapidly open and close the same surface, reverse a transition, type during filtering, and navigate during loading. Try reduced motion and keyboard operation. Reject dropped input, delayed focus, rows that move away from an intended click, or invisible elements intercepting interaction. Use a browser trace when a visible hitch remains.

Design influence: [Jakub Krehel's Skills](https://github.com/jakubkrehel/skills), particularly its focused motion recipes.
