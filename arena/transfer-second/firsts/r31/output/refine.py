from pathlib import Path
html=Path('site/index.html')
s=html.read_text().replace('<header>', '<header>\n    <h1 class="sr">Paperform · A4 sticker editor</h1>')
html.write_text(s)
js=Path('site/app.js')
s=js.read_text().replace("[title,detail,'#'+(i+1),alerts[i]].filter(Boolean).join(' · ')","[title,detail,'#'+(i+1),alerts[i]].filter(Boolean).join(' ')")
s=s.replace("row.lastChild.hidden = !alerts[i];","row.lastChild.hidden = !alerts[i];\n    row.lastChild.setAttribute('aria-hidden','true');")
s=s.replace("  if (fieldStart) {\n    record(fieldStart,f.name+' edit');","  if (fieldStart) {\n    record(fieldStart,f.name+' edit');")
s=s.replace("    if (!e.target.closest('summary')) $('details').open = false;","""    if (!e.target.closest('summary')) $('details').open = false;
    if (e.target.closest('.menu')) $('summary').focus({preventScroll:true});""")
js.write_text(s)
doc=Path('site/README.md')
s=doc.read_text().replace('On phones, scroll below the sheet for these controls.', 'On phones, the list sits beside the sheet. Use the arrows beside X and Y to move 1 mm at a time. For finer moves, enter decimal coordinates. On a keyboard, focus the selected list entry and use the arrow keys.')
s=s.replace('You can undo up to 80 edits during the session.', 'Redo uses the adjacent forward arrow or Ctrl/⌘+Shift+Z. During text entry, the system editing shortcuts apply to that field. You can undo up to 80 edits during the session.')
s=s.replace('Choose **Project → Export JSON**', 'Open the project name menu and choose **Export JSON**').replace('choose **Project → Import JSON**', 'open the same menu, choose **Import JSON**')
doc.write_text(s)

