# Move a working screen through Stitch and back into source

Use this route when the user wants an existing screen in Stitch, a design-system/screen workflow on its canvas, or variants generated from that project. Use the connected Stitch MCP tools and their actual schemas. A separate instruction package is unnecessary.

## Capture the actual state

Open the working app in the existing browser, finish its save/draft flow and operate the state to capture. For a new design, render the representative slice first. Capture desktop and phone separately when both are part of the brief.

```js
import { captureDesign } from "<skill>/scripts/capture-design.mjs";

const capture = await captureDesign(page, {
  out: ".stitch/intake-desktop",
  title: "/intake",
  notes: "Primary object: today's pending intake. Keep the selected record, full note and Save behavior."
});
```

The helper exports the rendered DOM with computed styling, complete current form values, canvas images, visible pseudo-elements and readable type-role metadata. Its fixed presentation replay restores native dialog/popover state, backdrop, focus, caret/selection and element/window scroll at the captured viewport. Referenced image and CSS assets become local data URLs. It writes:

- `screen.html`: a static version of the operated state.
- `screen.png`: the actual current browser view.
- `DESIGN.md`: observed roles and the implementation notes supplied by the agent.
- `capture.json`: source route, viewport, actual asset reads, offline presentation comparison, raw geometry differences and incomplete items.

Inspect `status`, `verification`, `failed` and `warnings`. Before reporting complete, the helper opens the file in an independent browser context with offline mode set before its first navigation. It compares every captured full form value, element bound, scroll position, focus/selection, native top-layer state and backdrop style. An actionable mismatch or unexecuted verification returns `partial` with the exact difference. Bounds retain their raw numeric values: SVG serialization differences at or below 0.001 CSS px are listed separately as `geometryRoundingDifferences`. Larger bounds changes remain failures. Full form values, scroll positions, focus/selection, native top-layer state and backdrop styles must match exactly.

The exported executable code is a fixed presentation routine using inert captured data. Original application scripts and event handlers are removed. The source application continues to own editing and saving. Open the result in a fresh profile already offline, at the recorded viewport, DPR and scale; inspect its screenshot beside the source and compare the complete operated values. Preserve leading/trailing newlines and non-empty selections in the input.

An inaccessible resource, iframe or open shadow component needs a component-specific export. Multiple open top-layer surfaces report their unresolved stacking-order check. Resolve the reported item, recapture and inspect the actual recipient result. Desktop and phone captures have their own sampled geometry.

Read the project's source tokens and components. Complete DESIGN.md with the product's visual thesis, semantic colors, typography, density, geometry, meaningful motion, component states and responsive behavior. Link shared token files or export the actual DTCG system through the existing `export-design-system.py`. Keep product behavior and data contracts in the handoff.

## Use the connected project

Discover the available Stitch tools before issuing mutations. The current [official code-to-design workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/code-to-design/SKILL.md) and [upload workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/upload-to-stitch/SKILL.md) distinguish two MCP generations:

| Connected API | Project and file route |
|---|---|
| `/mcp/v2` | Use `project_list` to identify the authorized project. Save UTF-8 HTML and DESIGN.md through `file_save`, then place each user-visible file through `canvas_add`. |
| `/mcp/v1` | Use `list_projects`; use the service's available upload/screen tools or the official upload utility for binary/large files. Read the actual tool schema and returned resource IDs. |

For v2, `file_save` accepts the project and a files array with path, content and MIME type. Use `canvas_add` with the saved resource identifiers returned by that call:

- Screen: `source_type: "SCREEN"`, its route title and actual desktop/mobile size.
- Design system: `source_type: "DESIGN_SYSTEM"`, title “Design System”.
- Standalone HTML prototype: `source_type: "HTML"`.
- A supporting document: `source_type: "DOCUMENT"`.

Place each visible file once. Updating that file updates its existing canvas object; do not create duplicate screens for a revision. A legacy project that the v2 service rejects needs its documented Canvas migration or a new authorized Canvas project. Retain the exact service response and follow its project-level action.

For binary or large files, use the available service/official utility's file transport instead of placing base64 in the model context. Let the connected integration supply authentication; keep credentials out of commands, reports and project files.

## Generate, compare and implement

Match the available schemas to the [official generation workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md).

- **V2:** Send generation, edits, variants and design-system changes through `conversation_send_message` with `project_id` and `text`. Put the device and requested change in `text`; attach existing `DESIGN.md` through `context_paths`, or its design-system node through `canvas_node_ids`. Include the actual target screen nodes for edits/variants. Keep shared theme values in the project design system.
- **V1:** Use the exposed `generate_screen_from_text`, `edit_screens` or `generate_variants` schema with its project, screen and design-system identifiers.
- **Timeout or unresolved response:** Retain the submitted request and returned conversation identity. Observe that work through `conversation_list` and `conversation_list_messages`, or `canvas_list`; resolve its existing outcome before another mutation. Do not resend the timed-out generation.
- **Result:** Retain `responseText` (v2) or `outputComponents` (v1). Retrieve v2 screen `sourceUri` paths from `canvas_list` through `file_get`; use the service's `download_file` for v1 assets.

Request materially different hierarchies with the same deciding content. Describe the records, authored text, states, actions and compact layout that must survive.

For a multi-page brief, carry the project/design-system references, existing sitemap, current page and next useful page in the project's existing notes. Reuse the known page/node for a revision. After accepting a page, wire its actual navigation and update that short continuation note. The [official build loop](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-utilities/skills/stitch-loop/SKILL.md) supplies the service-specific iteration route.

Open the actual returned screens. Compare first impression and the main task at the intended size. Choose the stronger composition, inspect its generated HTML or framework output, then implement the decision in the existing source architecture. Map its palette and geometry to shared tokens; retain the app's routing, storage, accessibility and interaction contracts. Use [Live design](live-design.md) for source-backed acceptance when the user is selecting together with the agent.

Reload the app from source and operate the completed journey, including a short phone and relevant failure/recovery states. Record the accepted screen/project identifiers, changed files and actual service operations alongside before/after views.

If Stitch is not connected in the active environment, complete the local screen, design-system capture and source implementation. Record the remote operation as unexecuted and retain the concrete files ready for the connected service. A local capture is recorded as a local capture.

## Select the requested build route

After retrieving the actual screen and DESIGN.md, read the maintained recipe for the output the brief needs. Save that selected reference in the project tool cache with its source URL and license; keep Productive UI as the installed decision owner.

| Requested output | Current official recipe | Implementation to carry through |
|---|---|---|
| React components | [React components](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-components/SKILL.md) | Map the actual screen and tokens into the project's components, data and interactions. |
| React/Vite data workspace | [Dashboard](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-vite-dashboard/SKILL.md) | Preserve route identity and real query/loading/error/recovery state. Use installed framework versions and the project's data owner. |
| shadcn components | [shadcn](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/shadcn-ui/SKILL.md) | Discover the current component/registry schema and add the actual accessible primitive to the existing component setup. |
| React Native or a product movie | [Screen outputs](screen-outputs.md) | Complete the native data/asset handoff or rendered walkthrough. |

Run the selected recipe's concrete tool operation. Retrieve a real component or screen, use its actual props and data, and implement the accepted design in source. Operate the primary action and a relevant query failure/recovery. For a revision, update the existing screen/node and retrieve that new source; keep its accepted state and the app's reload result together.

## Deliver native screens and product movies

Use [Screen outputs](screen-outputs.md) for a controlled React Native component, complete data/asset handoff and an actually rendered Remotion walkthrough. The worked example includes source capture, native component code, portable browser execution, complete transfer and playback evidence.
