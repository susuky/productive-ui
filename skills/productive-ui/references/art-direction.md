# Art direction: make the value visible at first glance

[Thesis](#choose-a-visual-thesis) · [Composition](#make-alternatives-differ-in-structure) · [Craft](#build-character-through-connected-decisions) · [Working records](#carry-the-grammar-into-working-records) · [Assets](#make-the-dominant-asset-worth-its-space) · [Repairs](#repair-the-specific-visual-failure) · [Finish](#accept-the-first-frame-and-the-working-states)


Use [Reference examples](reference-examples.md) to start from an operated example that matches the product’s task, then turn its useful relationship into an original composition.

## Choose a visual thesis

Read the brief as a person choosing whether to stay. Identify the object they came for and the reason it deserves attention. Put that value in the first view. A product page can show the product; a research tool can reveal an illuminating source; a monitoring tool can make the important change unusually clear. A beautiful operations screen earns attention through precision and control.

Write one sentence for yourself:

**[Primary object] dominates through [composition]; [type and material] give it character; [visible action] starts the task.**

Example: “An oversized open book and a contrasting shelf of covers establish a literary collection; ink-colored editorial type on warm paper sets the tone; each cover opens a readable detail.” This determines actual geometry and assets. “Premium, clean, modern” leaves the decisions undone.

Inspect one or two relevant strong references. Extract a mechanism: an image crop, a relationship between scale and density, a reading sequence, a selected-state treatment. Compose the actual project's content. For an existing product, inspect its best view and active state as candidates for preservation. Name the actual strengths: a distinctive type relationship, a recognizable selected state, a particularly clear reading order. Existing CSS is a starting point. Carry those strengths forward and recompose the weak relationships when the user asks to improve the UI.

## Make alternatives differ in structure

For a consequential new direction, render two representative first views with the same real content, viewport, and useful action. Change the dominant object, reading order, image scale, or relationship between navigation and content. Keep these exploration files outside the delivered product. A local repair inherits the established direction.

| Task signal | Route A | Route B | Decide by |
|---|---|---|---|
| Discover a collection | One immersive featured object followed by a compact index | Editorial spread with a large title and unequal object scales | Can someone recognize the collection and choose an item? |
| Compare options | Aligned specimens with facts directly beneath | One selected specimen with a persistent comparison rail | Are the deciding attributes visible together? |
| Repeated operations | Quiet navigation, precise rows, strong selection and contextual detail | Task-focused queue with a compact exception summary | Can the person recognize priority and act without losing place? |
| Read and create | Generous document with tools at the reading edge | Source index beside an open document | Does useful content dominate, including while editing? |
| Monitor change | One explanatory trend and concise supporting values | A small-multiple comparison with shared scales | Can the person explain the change and inspect its cause? |

Show both at actual size, then as small thumbnails. Choose the route with the clearer focal object, stronger identity, and more natural first action. Operate that action when the structures differ. If neither is memorable, change the composition or dominant asset before fine spacing. A new gradient on the same generic arrangement leaves that problem intact.

## Build character through connected decisions

Choose one dominant move and two supporting choices. Carry them into the selected, detail, empty, and narrow states.

- **Scale:** give one object, number, image, or headline visual precedence. Set surrounding material against that dominant scale. In a dense tool, the selected row and detail can provide the contrast without a promotional hero.
- **Type:** choose type roles for content, navigation, and comparable values. Use deliberate line breaks for display text, comfortable measure for prose, and aligned numerals for comparison. Test the real title before committing a face.
- **Material and color:** establish a canvas, a content surface, and an active state. Pick color roles from the content and task; repeat them deliberately. A restrained interface can still have a decisive colored region.
- **Geometry:** use edges, spacing, and alignment to show relationships. Let content sometimes sit directly on the page. Put a frame around an actual grouped object or interaction, rather than around every heading and paragraph.
- **Motion:** reinforce cause and continuity. A reveal should lead attention to useful content; selection and state changes should respond immediately. Compose a strong resting frame that also works with reduced motion.

Use gradients, shadows, glass, serif type, saturated fields, or flat geometry when they support the thesis. Inspect the final rendered effect. Reject whichever treatment competes with the main object or lowers reading quality.

### Worked transformation: a reading collection

A weak version gives every book an identical large rounded card, repeats its category above and below the title, and places an oversized welcome message above the shelf.

A stronger editorial route places one featured cover beside a tightly set title and short reading proposition. The remaining covers form a consistent visual rhythm with author and title aligned below. Search and the saved list share the existing header. The detail view repeats the cover's color, keeps a comfortable reading column, and offers a clear save action. On a phone, the featured object and action remain in the first view; the shelf becomes a readable sequence.

The gain comes from a content-led hierarchy and coherent states. Use a different structure when the main task is comparing editions or reviewing saved notes.

## Carry the grammar into working records

A distinctive course selector followed by generic bordered rows and a generic dialog loses its character at the point of use. Compare the populated list and the open editor alongside the entry, using the same complete records. Keep the original names, quantities, long notes, cancelled state and available capacity in both directions.

### Start with the recurring correction

Choose the value the person changes during ordinary use: a pickup time, party size, due date, assignment or quantity. Render one complete record with that value, its state and the action together. Open the actual correction before building the full intake form. The selected object should remain identifiable; the field should appear immediately, with the existing Save, draft and error behavior.

A small correction can use a focused part of the existing form. Keep its save owner, original values and pending work. A record with other unfinished changes should reveal that existing edit instead of silently committing hidden changes. The full intake remains available for creation and broader revisions.

Operate the same slice after completion and after leaving the app. Show the actual recorded outcome in completed work, with the planned value identified where it remains useful. Reopen the selected object, date, query and reading position; keyboard activation should move focus into the newly opened record. These are useful states to compose before adding more overview panels.

The [working studio study](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/) shows this working slice in a complete app: the existing twelve-field intake remains, while a routine time correction exposes one field; its original records and unfinished work survive a cold return and native transfer. Inspect the live action and its source when this relationship fits the task.

### Worked transformation: a registration desk

Two useful directions have different structures:

- **Registration ledger:** compact course navigation beside ruled participant rows; a contrasting title face gives names character, while contact details align in quieter type. The editor continues the paper and rules, with the participant's name as its main field.
- **Attendance ticket:** each course has a date stub; each participant has a quantity stub. Confident names, warm paper and a decisive selected band continue into the actual name and party-size inputs. A side editor keeps the selected roster in view on desktop and fills the phone while editing.

Judge both with a real participant and an open edit. A ledger can expose more records; a ticket can make the deciding count and identity easier to recognize. Choose by the task, then refine the chosen arrangement. For example, compact course navigation can bring the ticket roster forward on desktop without losing its content treatment.

Transfer relationships rather than adding a brand banner to every state:

| Relationship | Course entry | Working record | Open editor |
|---|---|---|---|
| Deciding number | Date and remaining seats | Participant count beside the name | Actual party-size input beside the name input |
| Type hierarchy | Strong course title; quiet time and place | Strong participant name; aligned contact details | Strong editable name; readable contact and note fields |
| Material and edges | Paper with a distinct date edge | The same edge groups one real record | The same paper groups fields; header and Save share the selected surface |
| State and action | Selected course and available capacity | Existing status, full cancellation reason and nearby Edit | Current values, capacity feedback and retry remain inside the active form |

Keep the native form, field names, validation and save owner. Apply the identity to the fields themselves. For this direction, the first two fields can share a line when their contents fit and wrap independently when text grows:

```css
.fields { display: flex; flex-wrap: wrap; gap: 1rem; }
.fields > * { flex: 0 0 100%; min-width: 0; }
.fields .field-name {
  flex: 3 1 13ch;
  min-width: min(100%, 8ch);
}
.fields .field-people {
  flex: 1 1 8ch;
  min-width: min(100%, 8ch);
}
.field-name input, .field-people input {
  font-size: 1.5rem;
  font-weight: 700;
}
```

On a narrow phone, use the selected course card for orientation, keep the description and primary action together, and place count, name and row actions in the first record group. Contact details and the complete note follow. Preserve DOM reading order or explicitly map the visual groups when changing grid to flex; inspect the first useful action after reflow. Give a short editor a scrolling field region and keep its existing footer reachable. With enlarged text, allow the paired fields to become full-width; check the real error message and Save control after submission.

The same transfer applies to another domain by choosing its deciding value: invoice amount, booking duration, document title or assigned work. Let that real value, the content's type hierarchy and the active state carry the identity through list and editing. Use a different representation when the task depends on relationships—for example, sessions on a shared time axis or a cited passage beside the sentence using it.

## Make the dominant asset worth its space

Inspect supplied and repository assets first. Choose the asset before polishing the frame around it.

| Asset's job | Produce or select | Inspect |
|---|---|---|
| Demonstrate software | A real product view at a useful state | Text remains readable; the shown action actually works |
| Sell or compare an object | Accurate photography or a faithful render | Relevant details, consistent lighting, comparable framing |
| Establish place or craft | Specific photography with a deliberate subject | Subject, crop, light, atmosphere, and relation to the actual offer |
| Create an original visual world | Illustration or generated imagery | Composition, distinctive detail, coherent material, image defects |
| Explain values or relationships | Real chart, editable SVG, or diagram | Labels, source meaning, geometry, interaction and export |

When suitable tools are available, create the original asset the direction requires. Specify subject, viewpoint, lighting, material, palette, crop, and the area reserved for live UI text. Keep titles and controls as live text. An original cover, portrait, or specimen can establish more character than layers of generic interface decoration.

For example: “Overhead view of a worn linen notebook and pressed botanical specimens, soft side light, warm ivory paper, muted olive accents, objects concentrated on the right third, open left area, no lettering.” Adapt the prompt to the actual object; inspect the output before use.

Check desktop and phone crops before final layout. Keep faces, product edges, and focal detail intact. Art-direct a second crop when one cannot serve both. Reserve dimensions, use sensible image sizes, and keep required licensing or attribution with the project. Replace temporary assets before delivery. If imagery supplies the main character, generic placeholder shapes are a draft.

## Repair the specific visual failure

| Observed first impression | Likely cause to inspect | Concrete next change |
|---|---|---|
| Everything looks equally important | Equal-sized cards, type, spacing or color | Enlarge the task's main object; collapse secondary framing; establish one clear reading sequence |
| The result could belong to any product | Generic copy and assets; unrelated decorative effects | Base the dominant move on real content; produce a distinctive asset or content treatment |
| It looks polished but dull | Weak scale contrast; no expressive material or image | Compare an editorial, specimen-led, or precision-led composition with the same content |
| It feels noisy or amateur | Several accents, icon styles, shadows or unrelated alignments | Keep one visual vocabulary; remove effects that do not express hierarchy or state |
| The first phone view contains only branding | Desktop hero copied into a tall stack | Put a meaningful product object and useful action in the first phone frame |
| The hero is excellent and the app looks unfinished | Direction applied to one static state | Carry type, surface, geometry and alignment into detail, editing, empty and recovery states |
| Dense content feels cheap | Small weak type, arbitrary gaps, unstable columns | Fix reading roles and alignment; reclaim surrounding chrome before reducing useful content |
| Whitespace feels accidental | Objects lack shared edges or deliberate grouping | Set a clear alignment system and use spacing to express task relationships |

Choose the failure visible in the actual rendering. Do not apply every repair or add every effect.

## Accept the first frame and the working states

Inspect the settled desktop and phone view at normal size, without implementation notes. In a short glance, identify the product, its primary object, the first useful action, and one visual decision that makes it recognizable. Treat this as an internal review exercise; label a timed user study only when one was actually run.

Then inspect detail, selected, editing, empty, pending and failure states that belong to the task. Long names, real data, focus rings and mobile controls must look designed. Compare the finished view beside the strongest relevant reference and explain any remaining preference in concrete terms.

Fix the weakest consequential region, reopen the same state, and repeat. Finish when the main task works, the identity is coherent throughout it, and the reviewer can point to both the visual reason to stay and the useful result.

Design influences: [Taste Skill](https://github.com/Leonxlnx/taste-skill) and [Hallmark](https://github.com/Nutlope/hallmark). The task-based compositions and repair method above are original applications.
