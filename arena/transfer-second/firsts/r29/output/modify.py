from pathlib import Path
s=Path('input/app.js').read_text()
s=s[:s.index('function render(')]+Path('output/render.js').read_text()+'\n'+s[s.index('function snapshot('):]
s=s.replace("  document.activeElement.blur();\n  const selected", "  const scale = paper.getScreenCTM().a;\n  document.activeElement.blur();\n  const selected")
s=s.replace("  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot()};","  gesture = {id:e.pointerId,scale,startX:e.clientX,startY:e.clientY,x:item.x,y:item.y,before:snapshot()};")
s=s[:s.index('function point(e)')]+s[s.index("paper.addEventListener('pointerdown'"):]
s=s[:s.index('  const p = point(e);')]+'''  const dx = e.clientX - gesture.startX, dy = e.clientY - gesture.startY;
  if (!gesture.moving && Math.hypot(dx,dy) < (e.pointerType === 'touch' ? 4 : 1)) return;
  gesture.moving = true;
  const x = Math.round((gesture.x + dx / gesture.scale)*10)/10;
  const y = Math.round((gesture.y + dy / gesture.scale)*10)/10;
'''+s[s.index('  if (x === item.x'): ]
s=s.replace("  if (e.key === 'Escape') $('details').open = false;", """  if (e.key === 'Escape') $('details').open = false;
  if (picker.open || !item) return;
  if (!gesture && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input')) {
    const step = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (step) {
      e.preventDefault();
      moveBy(...step);
      return;
    }
  }""")
s=s.replace("  $('#left').onclick", """  $('#picker').onclick = ()=>{
    picker.append($('#collection'));
    picker.showModal();
    list.querySelector('[aria-pressed=true]').focus();
    revealRow();
  };
  $('#close').onclick = ()=>picker.close();
  picker.addEventListener('click', e=>{
    if (e.target === picker) picker.close();
  });
  picker.addEventListener('close', ()=>{
    $('.inventory').append($('#collection'));
    revealRow();
  });
  matchMedia('(min-width: 961px)').addEventListener('change', e=>{
    if (picker.open && e.matches) picker.close();
  });
  for (const arrow of document.querySelectorAll('.arrows button')) {
    arrow.onclick = ()=>moveBy(Number(arrow.dataset.x),Number(arrow.dataset.y));
  }
  $('#left').onclick""")
s=s.replace("      notify('Project imported');", "      notify('Imported ' + $('#total').textContent);")
s=s.replace("  $('#save').onclick = save;", "  $('#save').onclick = save;")
Path('site/app.js').write_text(s)
