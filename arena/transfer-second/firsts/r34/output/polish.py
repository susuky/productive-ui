from pathlib import Path
root=Path('site')
p=root/'index.html'
s=p.read_text().replace('<div class="brand">','<h1 class="brand">').replace('    </div>\n    <nav','    </h1>\n    <nav')
s=s.replace('<strong>Paperform</strong>','<strong>Paperform</strong><span class="screen-reader"> sticker editor</span>')
p.write_text(s)
p=root/'app.js'
s=p.read_text()
s=s.replace("    row.setAttribute('aria-label',nameOf(s)+' · #'+(i+1)+' · '+s.width+' × '+s.height+' mm'+(alerts[i]?' · '+alerts[i]:''));","    row.setAttribute('aria-description','Sticker '+(i+1)+' · '+s.width+' × '+s.height+' mm'+(alerts[i]?' · '+alerts[i]:''));")
s=s.replace("(sheet.stickers[j].text || 'Untitled')","nameOf(sheet.stickers[j])")
s=s.replace("  $('#undo').disabled = false;","  $('#undo').disabled = false;\n  $('#undo').title = 'Undo '+before.action+' · '+nameOf(item);")
s=s.replace("  paper.setPointerCapture(e.pointerId);","  paper.focus({preventScroll:true});\n  paper.setPointerCapture(e.pointerId);")
s=s.replace("  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;", "  const x = Math.abs(p.x-gesture.start.x)<.05?gesture.x:Math.round((gesture.x + p.x - gesture.start.x)*10)/10;")
s=s.replace("  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;", "  const y = Math.abs(p.y-gesture.start.y)<.05?gesture.y:Math.round((gesture.y + p.y - gesture.start.y)*10)/10;")
s=s.replace("  if (change) revealSelection();","  if (change) {\n    revealSelection();\n    const pages=$('#pages'), tab=pages.querySelector('[aria-pressed=true]');\n    const r=tab.getBoundingClientRect(), box=pages.getBoundingClientRect();\n    if (r.left<box.left || r.right>box.right) pages.scrollLeft+=r.left-box.left-3;\n  }")
s=s.replace("  if (e.key === 'Escape') $('details').open = false;", """  if (e.key === 'Escape') {
    if ($('details').open) { $('details').open=false; $('summary').focus(); }
    if (gesture) {
      const {id,x,y}=gesture;
      Object.assign(item,{x,y});
      paper.releasePointerCapture(id);
      gesture=null;
      paper.classList.remove('dragging');
      render();
    }
  }""")
s=s.replace("  document.activeElement.blur();\n  const selected","  document.activeElement.blur();\n  const selected")
s=s.replace("  if (e.pointerId !== gesture?.id) return;\n  if (gesture.x", "  if (e.pointerId !== gesture?.id) return;\n  if (gesture.x")
s=s.replace("  if (e.target.matches('input')) fieldStart = snapshot();","  if (e.target.matches('input')) fieldStart = snapshot();")
s=s.replace("function move(axis,by) {","function move(axis,by) {")
s=s.replace("  toastTimer = setTimeout(()=>toast.hidden = true,3000);","  toastTimer = setTimeout(()=>toast.hidden = true,2200);")
p.write_text(s)
p=root/'README.md'
s=p.read_text().replace("On phones, scroll below the sheet for these controls.","On phones, swipe the sticker strip below the sheet to compare names, dates and motifs. Select a sticker to edit its text or date directly below the strip. Use − or + on X and Y to move 1 mm. On a keyboard, focus a sticker in the list or the sheet and press an arrow key to move it 1 mm, or Shift and an arrow key for 0.1 mm. While dragging, Escape cancels the move.").replace("Edge-to-edge placement is allowed.","Edge-to-edge placement is allowed. Tap the flagged count to cycle through affected stickers. The zoom buttons enlarge the sheet around your selection. Tap the percentage to fit the whole page again.")
p.write_text(s)
