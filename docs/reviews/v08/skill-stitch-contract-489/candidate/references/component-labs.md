# Work with a real component under controlled inputs

Routes: [Select the real component](#select-the-real-component) · [Scenario report](#make-a-scrollable-scenario-report) · [State workbench](#make-a-linkable-state-workbench) · [Handoff and removal](#hand-over-the-working-route-and-keep-removal-simple)

## Select the real component

Use this route when the person asks to see difficult inputs, stress a component, or work through its states. Choose the named component; for a broader request, start with the component that owns the recurring task and name that scope.

Read the production component, its consumers and its data hooks. Record the module, production route, accepted props/slots, actual state branches and data boundary. Use the existing application renderer, fonts, styles and required providers. Import that component into a temporary development route. Put the route, fixtures and controls in one removable folder and record any single route registration outside it.

Observe the real component’s background requests as well as its main data request: member registration, presence and WebSocket setup can participate in the rendered state. Give those actual requests their ordinary local responses, and apply a deliberate failure only to the request selected for that scenario.

Supply product-shaped fixtures at the existing boundary: props first, then the project's query cache, provider or request-mock seam. Keep fixture traffic and writes local to this route. Follow the real dependency path; avoid threading invented fixture props through unrelated production components. In a server/client framework, keep interactive fixture state on the correct client boundary and verify that the actual values arrive.

## Make a scrollable scenario report

For “show every difficult input” or “stress this component”, the completed report is a page with one real component instance per applicable scenario, in a single column. Give each instance a short scenario name. Add only its fixture and container constraint; inherit the component's actual product styling.

Choose scenarios from what production can send:

| Component accepts | Useful cases |
|---|---|
| Variable text | Empty, short, typical, multi-paragraph and long unbroken content drawn from its real domain |
| User text or translations | Emoji, diacritics, tall scripts, RTL and mixed direction where the product accepts them |
| A collection | Zero, one, the ordinary count and a realistically difficult count |
| A container | Narrow 320px, the production width, a squeezed flex/grid sibling and a wide parent |
| Explicit state props | The reachable loading, error, disabled or partial-data states |

Write the kept scenarios before building, with a brief reason for excluded axes. Use fixed containers to compare widths on the same page. Use the actual environment controls for supported dark mode, enlargement and reduced motion; keep theme overrides out of the report fixtures.

Render the page and inspect every instance. Verify that the expected fixture appears before attributing a failure to the component. Under each failing scenario's name, place the observed consequence in one sentence, such as a clipped final line or an unreachable action. Keep the page itself readable as the report. Pair each observed break with its owner: text/wrapping, layout, copy, interaction or accessibility.

Deliver the route and a compact table of observed breaks, with the difficult scenarios that survived. Preserve the original observations. If repair was requested, edit the production owner, replay the affected scenarios and keep the first and repaired evidence together.

The maintained [scenario axes](https://github.com/jakubkrehel/skills/blob/main/skills/break/scenarios.md) and [break method](https://github.com/jakubkrehel/skills/blob/main/skills/break/SKILL.md) supply the current upstream contract. Keep selected copied material with the source URL, read date and repository [MIT license](https://github.com/jakubkrehel/skills/blob/main/LICENSE) in the project tool cache.

## Make a linkable state workbench

For “let me work through every state”, render one real component at its normal production width. Derive the switcher's inventory from existing branches, with groups in the product's language:

- Data: initial loading, empty, error, one/ordinary/long data, partial requests or stale data when those branches exist.
- Access: role, plan or ownership distinctions the component already renders.
- Feature: the actual disabled, limit or feature-flag branches.

Combine states only when code branches on that combination. List a desired but absent branch in the work note. Keep the production component unchanged while preparing the workbench.

Make pending states stable until the person selects another state. Seed the real data seam and disable automatic replacement for this workbench instance, or keep its mock response unresolved until teardown. Clear that fixture's in-flight work on state change so a previous result cannot replace the selected state.

Use `__state` in the route's search parameters as the selected state. Read it on entry, reload and history navigation; use the existing router when switching. Every state has a copyable URL. Preserve a separate component scroll position for each state. For example, scroll state A to900px, switch to B and scroll to2700px, then return to A at900px and B at2700px. Store and restore the actual scroll owner when changing state and when returning through history.

Place a grouped, independently scrolling list beside the component where it fits. Use a grouped native select in the workbench's compact toolbar at narrow widths. Keep these development controls visually separate from the product: neutral system styling, scoped classes and visible focus. Use labelled groups and `aria-pressed` for the active state. Up/down or left/right steps through the ordered states; `H` hides or shows the workbench controls. Ignore shortcuts with modifiers, already-handled events and events in editable controls. Both switcher presentations read the same URL state.

Open every state, check its actual fixture, reload a deep link and operate the switcher by keyboard. Leave pending visible while inspecting it. Check that resizing keeps the selected state and that keyboard editing inside the component retains its native behavior. After an authorized visual change, revisit every existing state.

Read the maintained [state-machine method](https://github.com/jakubkrehel/skills/blob/main/skills/state-machine/SKILL.md) and [switcher specification](https://github.com/jakubkrehel/skills/blob/main/skills/state-machine/switcher.md) when adapting the controls to a new router. Retain selected upstream material with its MIT notice; implement it in the project's existing conventions.

## Hand over the working route and keep removal simple

Give the report or workbench URL, selected component path, scenario/state list, controls and exact folder to remove. Keep the development route available in the normal project preview while the person uses it. The report retains its annotations; the workbench retains its links and fixtures.

When removal is requested, delete that folder and its recorded route registration, then search for its route and fixture names. Use the ordinary production route once to confirm the component still receives its normal data.
