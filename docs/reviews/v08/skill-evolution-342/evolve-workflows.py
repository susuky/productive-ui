from pathlib import Path
root = Path('/home/nvidia/ping/productive-ui')
skill = root / 'skills/productive-ui'

p = skill/'references/review.md'
text = p.read_text()
marker = '## Define coverage from the request\n'
assert text.count(marker) == 1
addition = '''## Take the requested design role directly

Read the existing product and its design context before choosing an intervention. Keep one project design note with the actual audience, working object, visual language, successful behavior and accepted tradeoffs; reuse [design systems](design-systems.md) for that context. The person can name the outcome in ordinary language.

| Request | Work to perform | Delivered result |
|---|---|---|
| Critique this interface | Operate the main task; judge composition, hierarchy, type, material, interaction and output. Choose the consequential issue and explain it with the actual state. | Prioritized findings, a specific visual/interaction direction and the observable reason for each. |
| Polish or refine it | Keep the successful identity; finish the selected control, typography, spacing, motion and returning state. | The implemented correction and matched active/default views. |
| Simplify or make it clearer | Remove repeated framing; bring deciding facts together and shorten the recurring task. Preserve complete content and capabilities. | A clearer composition and an operated end-to-end task. |
| Normalize or extract the system | Read existing tokens/components; resolve the actual inconsistencies and carry shared roles into a second consumer. | Reusable tokens/components and the corrected consumers. |
| Adapt it to another screen or platform | Recompose at the content's breakpoint and implement the target platform's input/navigation behavior. | A complete task operated in the target layout/runtime. |
| Make it more distinctive | Find the product's strongest actual object or material; render two different compositions and choose the one with clear purpose and character. | A convincing first frame, active state and completed output in one visual language. |

Use the existing [live comparison](live-design.md) when a person wants to point at the rendered interface, compare alternatives and accept a source edit. Use [source auditing](source-auditing.md) for maintained diagnostics and host feedback. These are available from this Skill's normal workflow.

## Make a useful design critique

Give the interface a clear overall judgment, then support it with the state the person encounters. Review these relationships together:

- **Purpose and hierarchy:** the working object, deciding values and next action should read in their actual order of use.
- **Visual character:** type, image, surface and space should express this product's subject. Identify the specific relationship that makes it recognizable.
- **Continuity:** selection, focus, pending edits, history and the next action should carry the person's work through a correction.
- **Craft across states:** inspect actual painted text, crops, alignment, control feedback and transitions in both default and active work.
- **Recipient experience:** open the delivered artifact as its recipient. Put the result they came to inspect or use in the first useful frame, with its full supporting detail reachable in context.

For a weak relationship, state its consequence, the concrete change and the comparison that would settle it. When building or improving, implement the chosen change before handing back. Keep the current visual system where it earns its place; change the composition when small adjustments leave the main issue intact.

'''
text=text.replace(marker,addition+marker,1)
p.write_text(text)

p=skill/'references/publication-diagrams.md'
text=p.read_text()
marker='## Use the upstream check, render, and export tools\n'
assert text.count(marker)==1
addition='''## Prepare the complete publication workflow locally

Use the installed preparation command for regular publication work. It lists the current type catalogue and retrieves selected references, brand/profile guidance, import rules, the maintained tools and their licenses in one project directory:

~~~sh
python3 scripts/diagram-workspace.py catalog handoffs
python3 scripts/diagram-workspace.py prepare --type swimlane --type sequence \
  --out project/.tools/diagram-design
~~~

Read the selected type and the project's actual brand profile. The prepared directory includes a local catalogue, `SOURCES.json`, shared primitives, semantic patterns, profile/style/output guidance, four format-specific import guides, and the upstream check/render/export and import scripts. Continue from those local files. Run `prepare` again when intentionally refreshing the dependency; the returned source list records the actual retrieval time.

Keep named brand profiles in the project's existing design directory, separate from the tool cache. Reuse the same profile for the next diagram; changing a client or publication selects that client's saved profile. Preserve the supplied fonts, palette and typography hierarchy. Carry the complete source model and profile into the delivery so a later update can change a relationship or value and regenerate the same output.

For imported diagrams, read [diagram import](diagram-import.md) and the prepared source-format guide before translating. Retain original IDs, labels, edges, groups, ordering and complete semantic values; keep the original file alongside the editable result. Inspect a visible source/result comparison and the recipient's requested export. A structural correction belongs in the editable model so its native source and exported formats agree.

Deliver the model, profile, self-contained working HTML/SVG, requested PNG/PDF and an existing short project note that names the actual regeneration command. Open the exported files at their intended size, then make one meaningful source correction and regenerate the affected formats. This checks the normal next use of the package.

'''
text=text.replace(marker,addition+marker,1)
text=text.replace('Retrieve its six sibling files into an external project tool cache and retain the upstream MIT license:',
                  'The preparation command retrieves these production files into the project tool cache with the upstream MIT license:')
p.write_text(text)

p=skill/'SKILL.md'
text=p.read_text()
old='An operator creating work should finish inside that work; a customer handoff should produce the actual message, quote, receipt or other requested output.'
new=old+' Open that output as its recipient and compose the first useful frame around the result they came to inspect or use.'
assert text.count(old)==1
text=text.replace(old,new,1)
text=text.replace('| Full route review, geometry or comparison method | [Review](references/review.md), [measurement](references/measure.md), [evaluation](references/evaluation.md) |',
'''| Critique, polish, simplify, normalize or adapt | [Review workflow](references/review.md), [refinement](references/refinement.md) |
| Full route review, geometry or comparison method | [Review](references/review.md), [measurement](references/measure.md), [evaluation](references/evaluation.md) |''',1)
p.write_text(text)
print('Updated focused review, publication workflow and recipient-first composition.')
