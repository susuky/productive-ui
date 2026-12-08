# Reference examples: choose a useful design decision

Use this index when choosing a visual direction or improving a surface whose composition is weak. Start with one example that matches the person's task. Open the live interface, perform the relevant action, and inspect both the normal desktop and phone view. Read its original brief to understand the intended object, audience and constraint.

Produce an original composition with the current product's content, assets and behavior. Credit a reference in development notes. Keep its source link with the decision so another designer can see what informed the work.

The external examples below come from the [Oil UI gallery](https://ui.oiloil.org/en/) and its [task collections](https://ui.oiloil.org/en/inspiration/). This chapter contains design observations and original implementation guidance. The [open-source repository](https://github.com/oil-oil/oil-ui) publishes its [license](https://github.com/oil-oil/oil-ui/blob/main/LICENSE); use each asset's own license when incorporating source material.

## Pick by the object the person works with

| Task | Example and original brief | What to inspect | Transfer into the current product |
| --- | --- | --- | --- |
| Bookings, case records and repeated corrections | [Working studio](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/) · [live app](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/final-source/) · [complete native input](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/skill-refinement-268/input-native-work.json) | Import the native input through the existing data menu. Open a record, change its displayed pickup time, keep and resume the unfinished correction, then leave and reopen the app. Inspect completed work beside its planned time. | Start the design from the recurring decision. Put its correction beside the current value; retain the full form for intake. Carry the selected object, visual grammar, focus and working place through the operation. |
| Brand or product introduction | [Aperture](https://ui.oiloil.org/en/works/aperture/) | A large material composition gives the headline a clear place. The same visual language continues into working tabs and a reversible review action. | Choose one memorable relationship between the main object and type: scale, crop, edge, light or negative space. Carry its geometry into a useful secondary state. Use the product's actual figures, imagery and claims. |
| Operational dashboard | [Vesper](https://ui.oiloil.org/en/works/vesper/) | Selecting attention narrows a real invoice table to three rows. Numeric columns align while status, filters and the selected invoice remain part of one workspace. | Make the domain object own the central area. Reserve the strongest accent for the item or exception requiring action. Keep a clear route back to the same filtered set. A meaningful empty result should offer the existing filter reset. |
| Writing, research or meeting work | [Minutes](https://ui.oiloil.org/en/works/minutes/) | A meeting stays selected while a claim leads into its transcript. The note and its supporting source occupy neighboring regions. | Keep the selected object, query and source available while reading or editing. On a phone, restore the same result and scroll position on return. Give the writing surface enough height for a complete thought. |
| Documentation or technical onboarding | [Dispatch API docs](https://ui.oiloil.org/en/works/apidocs/) | The article and working code occupy adjacent columns. Switching to Python changes the code; document search retains the query. The code panel supplies the strongest surface contrast. | Put explanation and the object being explained close enough to compare. Let one surface carry the contrast. Keep code, diagrams and examples consistent with the selected language or step. On phones, preserve the connection through sequence and a reachable switch. |
| Catalog, product detail or collection | [Off Hours](https://ui.oiloil.org/en/works/teashop/) | A product filter leads to a specific item and a visible bag count. Product imagery, names and prices share a consistent scale. | Use the actual item as the visual anchor. Keep filter, selection, quantity and price connected. Reuse the item's identity in the completed state. A collection or inventory tool can use this same continuity without adding a storefront. |
| Forms and first use | [Heye](https://ui.oiloil.org/en/works/onboard/) | Each screen has one primary decision. Email validation appears at the active field; a compact path ties the surrounding stages together. | Group fields by the decision they support. Keep prior selections visible where they help the next decision. Put errors beside the input and retain authored work when moving back. Let the main action describe the actual next state. |
| Daily mobile data | [Pulse](https://ui.oiloil.org/en/works/pulse/) | Today, run details and the week use one signal color and clear numeric emphasis. Switching views changes the actual running object and time scope. | Give the screen one dominant answer or action. Use a ring, bar or chart when its visible quantity helps someone interpret that answer. For recording work, lead with the next editable set or log; place overview values according to their role in that task. |
| Motion and small state changes | [Oil Motion Effect](https://ui.oiloil.org/en/motion-effect/) | The guide's continuous scenes show controls, selected surfaces and details sharing spatial origins through a transition. | Let a panel emerge from its trigger and a selected indicator move between actual choices. Give direct input an immediate response. Check the resting state, interrupted action, keyboard path and reduced-motion result in the real product. |

These are reference tasks, not a ranking of tools or models. Match the decision to the product and inspect the behavior you intend to use.

## Turn the reference into a concrete direction

Write three short decisions in existing working notes:

1. **The object:** what the person came to read, change, choose or compare.
2. **The composition:** where that object sits, what owns the strongest contrast, and how the first useful action relates to it.
3. **The continuity:** what stays selected, visible or recoverable after the action.

For example, a daily training tool can lead with the active session, show a completed session as a compact expandable object, and place today's existing records directly after it. A writing tool can retain search results beside the selected note. A photography site can connect an image to the relevant service and carry that image into the complete inquiry.

Build materially different arrangements when the main composition remains uncertain. Compare them with the same complete content. A strip above an editor may appear tidy while removing a large part of the writing area; a side list may preserve both context and reading height. Record the actual tradeoff before choosing.

## Keep the identity through demanding content

Inspect the normal view before and after editing. The dominant object, type rhythm, color hierarchy and spacing should remain convincing when the data is real.

Then use a complete long title, mixed-script name, substantial note and genuine state transition. Reorder a collection date or a primary action when the person needs it earlier. Keep the full identity available in its existing object. Use intrinsic grids and text-relative minimums where content must wrap into one column. A native control retains its appearance and usable hit area.

When the surface becomes crowded, reduce competing emphasis and move an occasional action into an existing control. Give required work the available space. A card, label or full row should earn its place through the decision it helps the person make.

## Connect reference, implementation and observation

A useful reference note is small:

> Reference: the exact live example and the action operated. Decision: the relationship being transferred. Implementation: the affected product surface. Result: a matched view and the completed task that show whether it helped.

Retain the original failed attempt when a new arrangement breaks a meaningful state. Keep one useful build per active direction, share unchanged assets and dependencies, and remove finished disposable test instances. Further implementation guidance is in [Frontend engineering](frontend-engineering.md); use [Art direction](art-direction.md), [Layout](layout.md) and [Motion](motion.md) for the design decisions.
