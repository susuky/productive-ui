# Motion: explain changes and preserve control

## Choose what deserves animation

Motion should help the user follow a change in state, place, or ownership. Frequent work needs immediate control: typing, filtering, row selection, and repeated navigation should respond without waiting for a flourish.

The following are useful starting ranges for new work, adjusted after rendering:

| Interaction | Starting treatment | Judge by |
|---|---|---|
| Press, hover, selected state | Immediate state; optional 80–140 ms color change | Action feels registered |
| Menu or popover | 120–180 ms opacity and small displacement | Easy to follow without delaying input |
| Detail panel | 160–240 ms when spatial continuity matters | Origin and destination are clear |
| Reorder or drag | Track pointer directly; settle briefly on release | Object stays attached to the gesture |
| Page narrative | Intentional pacing for occasional discovery | Content and controls remain available |

Reuse the platform or design-system motion tokens first. Avoid arbitrary durations for every component.

## Keep transitions interruptible

A second click should reverse or replace an active transition naturally. Preserve focus and pointer behavior during entry and exit. If an element is visually gone, remove it from interaction and the accessibility tree at the appropriate time.

Prefer opacity and transform for simple movement. Inspect the browser trace before attributing a delay to animation; expensive layout, data processing, and rendering often cause the real pause. Animate only the properties that need to change.

For a direct manipulation, let the object follow input immediately. Explain the drop destination and support an alternative move command when dragging is essential.

## Loading and feedback

Keep the working area stable while data arrives. Retain useful prior results during refresh and identify the updating region. A loading indicator should explain a real pending operation.

Show pending feedback as soon as an action starts. Switch to saved or sent only after the application confirms the result. If the operation fails, keep the draft and a nearby retry.

Avoid using an endless pulse to make a completed page look active. A monitoring page can indicate freshness with the latest observation time.

## Reduced motion

Honor the system preference. Replace large translations, zoom, parallax, and repeated decorative motion with an immediate state change or a brief non-spatial transition. Keep essential progress information visible.

```css
.panel { transition: opacity 160ms ease, transform 160ms ease; }
@media (prefers-reduced-motion: reduce) {
  .panel { transition: none; }
  .decorative-loop { animation: none; }
}
```

Apply the override to known animated components. Verify that code does not depend on a transition-end event that now never fires.

[MDN: reduced-motion preference](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion).

## Test behavior, not a still frame

Open and close a menu rapidly, reverse a panel transition, navigate while loading, type during filtering, and change reduced-motion settings. Check for dropped input, frozen focus, layout shifts, and elements that intercept clicks after closing.
