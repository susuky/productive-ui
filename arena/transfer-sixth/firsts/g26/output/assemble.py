from pathlib import Path
s=Path('input/product/app.js').read_text()
s=s[:s.index('function inspect()')] + Path('output/app-top.js').read_text() + '\n' + s[s.index('function snapshot()'):s.index('async function start()')] + Path('output/app-tail.js').read_text()
s=s.replace("  project = data.project;", "  project = data.project;\n  selectedOnPage.clear();")
s=s.replace('select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);', '''  const selection = page.id === data.page && page.stickers.find(s => s.id === data.sticker);
  select(page,selection || page.stickers[0],false);'''.lstrip())
s=s.replace("$('#project').classList.add('dirty');","setDirty(true);").replace("$('#project').classList.remove('dirty');","setDirty(false);")
s=s.replace("if (e.key === 'Escape') $('details').open = false;", """if (e.key === 'Escape') {
    if ($('#project-menu').open) {
      $('#project-menu').open = false;
      $('summary').focus();
    } else if ($('main').classList.contains('listing')) showList(false);
    else if (e.target.matches('input')) e.target.blur();
  }
  if (!gesture && !e.ctrlKey && !e.metaKey && !e.altKey &&
      e.target.matches('#paper,#list [aria-pressed=true]') && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
    e.preventDefault();
    const step = e.shiftKey ? 5 : 1;
    record(snapshot());
    if (e.key==='ArrowLeft') item.x-=step;
    if (e.key==='ArrowRight') item.x+=step;
    if (e.key==='ArrowUp') item.y-=step;
    if (e.key==='ArrowDown') item.y+=step;
    render();
    return;
  }""")
s=s.replace("  document.activeElement.blur();\n  const selected", """  document.activeElement.blur();
  if ($('main').classList.contains('listing')) showList(false);
  const selected""")
s=s.replace("  if (e.pointerId !== gesture?.id) return;\n  const p", """  if (e.pointerId !== gesture?.id) return;
  const p""")
s=s.replace("  const x = Math.round((gesture.x", """  if (!gesture.moved && Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)*paper.getScreenCTM().a<3) return;
  gesture.moved=true;
  const x = Math.round((gesture.x""")
s=s.replace("count + (count===1?' flagged':' flagged')","count + ' flagged'")
s=s.replace("  if (e.target.matches('input')) fieldStart = snapshot();", """  if (e.target.matches('input')) {
    fieldStart = snapshot();
    if (e.target.type==='number') e.target.select();
  }""")
s=s.replace("  if (f.matches('input')) f.value = item[f.name];","""  if (f.matches('input')) {
    if (!f.validity.valid) notify(f.min ? 'Enter at least '+f.min+' mm.' : 'Enter a number.');
    f.value = item[f.name];
  }""")
Path('site/app.js').write_text(s)
