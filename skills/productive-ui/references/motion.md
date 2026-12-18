# Motion: preserve the object's continuity

For a missing lifecycle, timeline, renderer or export capability, use the [animation-tool selection](animation-tools.md). Keep the native helpers for the ordinary state changes below.

## Choose the movement from the task

Name the change the person needs to follow: an object appears, a panel reveals context, a selected marker moves, an item changes order, or an operation completes. Frequent typing, selection and filtering need immediate feedback. Reserve an expressive sequence for an occasional moment that earns attention.

| Event | Starting recipe | What remains immediate |
|---|---|---|
| Press or toggle | Optional 80–120 ms color or icon change | State, accessible name and input |
| Anchored menu | 120–180 ms opacity with 4–8 px travel from the anchor | Focus and available commands |
| Contextual detail | 180–240 ms from the owning edge | Selected object and usable detail |
| Reordered object | Direct tracking, then 160–220 ms settling | New DOM order, data and focus |
| Selection marker | Short movement from its current painted position | Selected values and controls |
| New content | Local arrival; neighboring rows keep their place | Complete content and actions |

Tune these ranges in the actual layout. A large text surface usually needs less travel than its size suggests. Reuse an established product motion language. For a dense workspace, one moving object communicates more clearly than a page-wide fade.

## Commit the result before animating it

Update selection, data, accessible state, focus and persistence at their normal interaction moment. Save feedback follows the successful write. A useful next action remains available during movement. Keep content in its final layout and animate only the temporary presentation difference.

The materialized kit includes the original helpers in `assets/production.mjs`. Import them from the generated kit. They honor the current reduced-motion preference, cancel active effects when the preference changes, and return the Web Animation for inspection. The application owns its data, focus and removal.

For arrival, insert or update usable content, then call `animateArrival(element)`. A fresh arrival starts with a small fade and six-pixel offset. If it is triggered again mid-flight, it starts from the currently painted opacity and transform. Its underlying styles already describe the visible final content.

For reordering, measure the element's current painted rectangle, commit the new DOM order, then call `animateReposition(element, before)`. The helper cancels an earlier offset before measuring the new destination. This matters when someone reverses direction before the previous movement settles:

~~~js
import {animateReposition} from "./brand/production.mjs";

function moveRecord(record, nextSibling) {
  const before = record.getBoundingClientRect();
  record.parentElement.insertBefore(record, nextSibling);
  animateReposition(record, before);
  // Keep the product's selected ID and keyboard move command in this action.
}
~~~

Use a wrapper when a component already animates its own transform. Keep DOM order aligned with reading order and preserve focus on the moved record.

## Retarget a marker without a jump

For a selected chart point, tab indicator or moving highlight, the next target may arrive before the last animation finishes. Read the current painted position, cancel the old effect, commit the new endpoint, and animate from the sampled position. The kit's `animateTo` performs that sequence:

~~~js
import {animateTo} from "./brand/production.mjs";

function selectObservation(record) {
  selectedId = record.id;
  renderCompleteDetail(record);
  updatePressedStates(selectedId);
  persistSelection(selectedId);

  const point = chartPoint(record);
  animateTo(marker, {
    transform: "translate(" + point.x + "px," + point.y + "px)"
  }, {milliseconds: 240});
}
~~~

Targets use CSS property names and values, such as `transform`, `opacity` or `background-color`. Put the endpoint into the underlying styles before animation starts. Reduced motion then shows that endpoint immediately; cancelling an effect also leaves a meaningful result.

Choose CSS transitions for simple frequently retargeted hover, color or disclosure changes when the browser already maintains the desired continuity. Use Web Animations when the application needs measured movement, coordinated effects or a returned animation to inspect. Avoid `transition: all`; unrelated changes otherwise inherit the same timing.

For arrival and settling, start with a fast response and gentle finish, for example `cubic-bezier(.2,.8,.2,1)`. For a quantity-driven progress display, map position directly to quantity. With an existing spring library, release, reverse and retarget in the real UI; tune distance and overshoot around the actual content. Keep text and adjacent controls stable.

## Inspect the middle of the transition

Judge normal speed first. Then slow only the relevant animation while preserving the same input and state. The returned Web Animation supports a precise inspection:

~~~js
const animation = animateTo(marker, destination, {milliseconds: 240});
if (animation) {
  animation.pause();
  animation.currentTime = animation.effect.getTiming().duration * 0.4;
  // Inspect the visible intermediate frame and trigger the real next control.
  animation.updatePlaybackRate(0.1);
  animation.play();
}
~~~

For an existing browser page, select the affected element and inspect `element.getAnimations()`. Use its playback rate for slow motion instead of changing production duration tokens. Reset to normal speed when judging responsiveness.

At the intermediate frame, trigger the opposite action or select a third target. Compare the painted position immediately before that input with the new animation's first frame. A reset to opacity zero causes a flash; measuring the destination while an old transform is still applied causes a jump. Correct that ordering in the helper. Keep the first failed frame and the same-input replay.

Also inspect focus and input during movement: type while results change, reopen a closing surface, choose another record, and save during a presentation effect. A transition's completion callback should not be the owner of saving, selection or focus.

## Coordinate related surfaces

An anchored menu arrives as one surface. Individual menu-item staggering delays scanning. A text toolbar follows the current selection: when selection collapses or typing resumes, clear its painted copy immediately if it would cover the active passage. Inspect the first dismissed frame and the settled state; a retained exit snapshot can remain visible after editor state has closed it. Preserve the native selection and focus behavior. A table correction moves the changed row or its marker. A reading detail can update without animating every paragraph.

When an editorial introduction fits the brief, let its most meaningful object establish the sequence. Essential content is present from the first frame, controls work immediately, and a return visit resumes work without replaying the introduction. The [brand production](brand-production.md#compose-the-first-useful-frame-from-the-working-object) route carries the same visual decision into empty, loaded and active states.

Show pending state when work begins. Preserve useful prior content and stable geometry during refresh. Use a skeleton when it describes the arriving structure. Put failure and retry beside the affected work, and show completion only when the underlying operation succeeds.

For a brief text reveal, segment by grapheme so emoji and combined accents stay intact. Keep one complete accessible sentence and hide the animated duplicate from assistive technology. Show the complete text immediately under reduced motion.

## Reduced motion and an operated example

Honor `prefers-reduced-motion` in CSS and JavaScript. Remove large translation, zoom, parallax and repeated decoration while preserving progress, selected state and useful feedback. Change the preference during an active effect as well as before first navigation. The result, keyboard route and complete data should be the same. Inspect the running effect and painted position: reducing a CSS transition duration may leave an existing transition running. Cancel active movement or commit its useful endpoint when the preference changes.

The [Tide room study](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-352/README.md) uses the existing materialize/theme routes and these helpers in a small original product. The chart marker can move morning → evening → noon before settling; the selected complete note changes immediately. Editing, saving, reloading and JSON export retain the whole multilingual record. A second ledger composition uses the same input. Its controlled helper replay records the initial arrival flash and reorder jump, the corrected intermediate frames, and a live reduced-motion switch.

Keep a motion acceptance note concrete: input sequence, painted start and endpoint, complete selected content, focus, reduced-motion result and the inspected normal/slow frames. Use a browser trace for a remaining visible hitch.

Sources: [Element.animate](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate), [Animation.updatePlaybackRate](https://developer.mozilla.org/en-US/docs/Web/API/Animation/updatePlaybackRate), [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion). Design influence: [Jakub Krehel's motion, transitions and slow-motion guides](https://github.com/jakubkrehel/skills); full source and MIT notice are recorded with the worked study.
