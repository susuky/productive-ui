# Select the items behind a value

**Development candidate, 16 December 2026 in Taipei.** A sound crew can read a microphone count and still have to find each matching channel. Give that count an action that selects its members. A person can then check the actual channels, keep an exception and make one change.

## Proposed text

Try this in [Selection and contextual actions](../../skills/productive-ui/references/interaction.md#selection-and-contextual-actions), after the first paragraph. The installed skill already covers checked items, focus, group actions and Undo. The missing decision is how people get the right items into that selection.

> If people repeatedly act on the same value, let them select matching items where they see it, within the current scope. Keep the actual targets identifiable beside the action, even offscreen. Let people remove exceptions. Use a combined label to find members while preserving their distinct values.

Skip this when the work starts from individual judgment, the value is unique, or the product already offers an equally short path. A second grouping toolbar would spend space without saving work.

## Source observations

Read on 15 December 2026 UTC. These observations come from first-party documentation and source files. The browser trials below ran on the development product.

- [Figma selection colors](https://help.figma.com/hc/en-us/articles/360042553434-View-and-adjust-colors-in-a-mixed-selection) exposes the colors in a mixed selection. A target control selects layers using one color. The documented exclusions, including hidden fills and masks, make eligibility part of the design. [Penpot selected colors](https://help.penpot.app/user-guide/designing/color-stroke/#selected-colors) independently groups the colors inside a selection.
- [OpenRefine facets](https://openrefine.org/docs/manual/facets/) supplies the important limit. An exact text value supports mass editing. A computed facet such as a first name derived from a full name omits that edit. A shared display label can locate records even when it cannot supply a replacement value.
- [Linear issue selection](https://linear.app/docs/creating-issues#select-issues) offers filters followed by Select All, as well as direct selection. This is a useful competing path. [Raycast’s Action Panel](https://manual.raycast.com/action-panel) ties actions to the selected item. Both caution against adding another route when the existing one already carries the intended scope.
- [Anthropic Frontend Design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) puts subject matter to work in the composition. [Impeccable Operate](https://github.com/pbakaus/impeccable/blob/main/skill/reference/operate.md) favors familiar controls for repeated work. In the prototype the microphone illustrations carry the model counts, and native checkboxes show the members. [Oil UI](https://github.com/oil-oil/oil-ui/blob/main/SKILL.md) separates appearance from actual use. [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/references/quick-reference.md) calls out obscured focus and alternatives to dragging. These are design and review inputs, with no performance ranking attached.

## Worked example

[Original request](patchsheet/request.txt) · [Patchsheet](patchsheet/index.html) · [Implementation](patchsheet/sheet.js) · [Browser replay](patchsheet/replay.cjs)

Open the local HTML in Chromium. Each set stores its own last reversible change in this browser. Select **V7 ×4** for Night Relay, choose **V7 S** and apply. Download the CSV, reopen the page, switch sets and return. Undo should restore four inputs and leave the existing V7 S on 11 intact. The active artist determines the download.

Run `node research/design-intelligence/patchsheet/replay.cjs` from the repository root with its Playwright installation. Chromium 159.0.8154.6 ran at 1440 × 900, 390 × 640 and 320 × 480. The phone contexts used touch. The desktop run used Space on the model and Enter to apply.

| Path | Observed outcome at all three sizes |
| --- | --- |
| Check four rows, then repeat via the model | Both selected 03, 07, 10 and 12. One selection action replaced four. Choosing the replacement and applying it remained common to both paths. |
| Remove 12, include 02 and use D4 | Only 02, 03, 07 and 10 changed. Undo restored M57 on 02 and V7 on the other three. |
| Change 11 alone, clear a selection and switch sets | Single-row editing still worked. The second set had no pending target and retained all eight original rows. |

The replay compared every field of the browser downloads before and after reopening, including the other set and restored rows. This is a within-product comparison of two routes. It establishes neither first-use discovery nor a skill advantage.

**Composition.** With V7 selected at the top of the page, a left-hand rack brought the table bottom to 603 CSS px on desktop, versus 741 with the rack above it. An early phone version of the side rack hid stand placements. Restoring them gave eight complete rows at 390 px versus seven with the horizontal rack. At 320 px both showed five. The side rack needed two lines for each channel and wrapped Apply. The delivered phone version keeps the horizontal rack, column headings and single-line controls.

**First failure.** At 320 px, doubling text produced a 505 px document with the root enlarged and 424 px with the root fixed. The five model buttons failed axe’s visible-name check. The rendered audit also flagged twelve 18 px checkboxes. The revision wraps controls, rearranges each channel when type grows, aligns button names with their labels and uses 24 px checkboxes. On the populated replacement view, both enlarged-text modes fit at the three widths. The rendered audit reported zero findings at each scale and axe reported zero violations at the ordinary scale.

## Independent finding and repair

The [independent review](patchsheet-review/verdict.md) of the [first delivery](patchsheet-review/first-delivery/index.html) exposed three problems missed by the initial checks. See the original [evidence index](patchsheet-review/evidence.md). These follow-up measurements are author replays of those operations. The subsequent [fresh independent review](release-review/patchsheet.md) passed.

| Operation | First delivery | Revision |
| --- | --- | --- |
| Shift+Tab from 08 back to 01 | On the two phones the checkbox began at 36 and 42 px, under a toolbar ending at 57 px. | At 320 and 390 px the checkbox begins at 81 and 80 px. Its center hits the input. |
| Select M57 at 320 px with double text | The first row moved from 760 to 829 px down the document. | It stays at 748 px. On desktop the Low Tide list stays at 266 px when all C8 microphones change to M57. |
| Remove 04, include 12, then shrink to 320 px | The count alone hid both targets. Undo on 06 returned to the rack. | The toolbar names Night Relay and channels 05 and 12. The focused row stays in view. Undo on 06 shows the restored D4 and returns to Bass amp. |

The author replayed the first review's CSV checks on the revision: 15 downloads and 156 data rows passed. The fresh reviewer independently worked through both sets at desktop and four phone/text configurations, compared ten downloaded CSV files row by row, and retained the actual outputs. This is a repaired product result; transfer evidence is still required for the proposed skill text.

## Transfer test for evaluators

Use [one ordinary request and its data](briefs/requests.md) per fresh builder. Keep this page and Patchsheet outside builder inputs. Compare the released skill and the candidate under the same conditions, retaining the existing formal protocol for any adoption decision. Obtain a fresh anonymous visual judgment before operating each result.

- **Shuttle.** Redirect eastbound departures from G1 to G2, except the 08:40 bus. S11, S15, S19 and S20 should acquire G2 and platform 2. Keep both West records at G1 and leave G1E alone. A shared stop name cannot identify a platform.
- **Nursery.** In North, substitute N14 for unpacked N12 trays. T02, T06, T08, T09 and T12 change to 14 cm. Keep T04 at N12-S, T05 packed and all South trays untouched. A 12 cm grouping includes multiple models.
- **Single-item control.** From a fresh nursery list, change T06 alone. Count any extra steps or permanent controls imposed on this path.

For each task, compare the saved and exported records, correction, reopening, explicit selection actions and whether the first operator found the path unaided. Include the best existing filter-and-select path. Reject this change if it misdirects an edit, drops a distinction, increases single-item work or fails to save effort over that existing path. Report transfer outcomes separately from this development example.
