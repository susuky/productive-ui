from pathlib import Path
ROOT=Path("/home/nvidia/ping/productive-ui")
D=ROOT/"docs/reviews/v08/skill-refinement-359"
p=D/"after/references/interaction.md";s=p.read_text()
anchor="## Keyboard and text input"
addition="""## Undo and Redo committed work

Use the focused editor's native Undo/Redo for text still being authored. A saved correction, completed status or moved record belongs to the application's action history. Give each committed action its inverse and its replay, scoped to the affected record and fields. Keep the full before/after values independent of later mutable record state, so changing another field or record leaves that historical operation intact.

After Undo, expose Redo in the same existing menu or tool group and make its target clear. Preserve both through inspection, record changes and the product's normal return/reload lifecycle when saved history survives there. An unchanged Save keeps the available redo action; a new committed edit after Undo starts the new branch. Keep later unrelated corrections and pending drafts in place.

Use standard platform commands. Route application shortcuts around focused editable fields, and keep a touch route beside the existing correction actions when the platform has no visible system route. Operate one complete saved correction through Undo → another record's correction → return → Redo, including reload, and compare every full record and draft. Show each result at its affected content, with focus on a useful surviving control.

Apple's [Undo and redo guidance](https://developer.apple.com/design/human-interface-guidelines/undo-and-redo) describes command naming, standard shortcuts, visible results and toolbar placement.

"""
assert anchor in s
p.write_text(s.replace(anchor,addition+anchor))
p=D/"after/SKILL.md";s=p.read_text()
s=s.replace("Undo should reverse the intended action while retaining later unrelated corrections.","Undo and Redo should reverse and replay the intended action while retaining later unrelated corrections and pending drafts.")
s=s.replace("- Change a state → correct a note → Undo that state change.","- Save a correction → Undo → work on another record → return → Redo.")
p.write_text(s)
p=D/"after/references/charts.md";s=p.read_text()
old="On a phone, show the important relationship before secondary summaries. Give the chart a useful short-screen height, readable labels and a touch path."
new=old+"\n\nKeep SVG text at its actual reading size as the plot narrows. A 15-unit label in a 640-unit viewBox displayed at 335 CSS px is only 7.85 CSS px. For a responsive working plot, derive the viewBox and mark positions from the rendered width and height; then a 14px label remains 14 CSS px. Let relative text sizing enlarge labels with the page. Allocate the axis margins and plot height to those real labels, and retain the same measured values and selection when resizing."
assert old in s;p.write_text(s.replace(old,new))
p=D/"after/references/apple-guidance.md";s=p.read_text()
s=s.replace("python3 scripts/apple-guidance.py document windows close restore key --platform Mac --framework AppKit --read","python3 scripts/apple-guidance.py multiline text editing --platform Mac --framework AppKit --limit 2 --article\npython3 scripts/apple-guidance.py undo saved changes --platform Mac --framework AppKit --limit 2 --article\npython3 scripts/apple-guidance.py document windows close restore key --platform Mac --framework AppKit --read")
s=s.replace("Each result contains its applicability condition","Natural multiline-editing requests return the applicable native text control and Text views guidance. The AppKit route includes NSTextView, allowsUndo and the document's UndoManager; UIKit and SwiftUI return their own native implementation sources. Search uses complete terms and common inflections.\n\nEach result contains its applicability condition")
s=s.replace("18 reviewed entries","23 reviewed entries")
s=s.replace("All current entries were read from official Apple sources on 2026-12-05.","The original 18 focused entries retain their 2026-12-05 inspection times. The five text-editing and Undo/Redo entries carry their actual 2026-12-09 official-source reads. Catalog discovery and live article reads retain their own dates.")
p.write_text(s)
p=D/"after/references/brand-production.md";s=p.read_text()
s=s.replace("A harbour log can make the day's observations a plotted line on a ruled sheet","A harbour log can give its independent observations precise marks on a shared ruled scale")
old="Carry the acquired material's relationships into production:"
new="""For a further refinement, compare a dark measuring instrument beside an open field note with a narrow observation ledger beside a wider reading sheet. In the first, the dark field, pale marks, brass selection and aligned numeric tabs make the three measurements recognizable together; in the second, the complete note leads. Use the actual brass-marker/reading-staff motif to draw one small identity mark and repeat its line weight in selection and editing tools. Render the full bilingual note and its saved correction in both. The instrument route earns its contrast when comparing observations is the recurring task; the ledger earns its larger reading area when sustained annotation dominates. Keep the 320px axis labels at their rendered reading size and carry the chosen prose type into the native editor.

Carry the acquired material's relationships into production:"""
assert old in s;p.write_text(s.replace(old,new))
print("Updated the existing core, interaction, chart, Apple and brand references.")
