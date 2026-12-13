from pathlib import Path
p=Path('site/app.js')
s=p.read_text().replace("    if(badge)row.append(span('badge',badge));","""    if (badge) {
      const mark=span('badge',badge);
      mark.setAttribute('aria-hidden','true');
      row.append(mark,span('sr-only',status));
    }""").replace("    row.setAttribute('aria-label',row.title);","")
s=s.replace("span('num','#'+(i+1))", "span('num','#'+(i+1)+' ')")
s=s.replace("if(active) number.id='number';","if(active) number.id='number';")
s=s.replace("  title.prepend(number);","  title.prepend(number);")
s=s.replace("  const detail=span('detail',s.date || s.width+' × '+s.height+' mm');","  const detail=span('detail',s.date || s.width+' × '+s.height+' mm');")
s=s.replace("  if (e.pointerId !== gesture?.id) return;\n  const p = point(e);","""  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX-gesture.screenX,e.clientY-gesture.screenY)<2) return;
  gesture.moved=true;
  const p = point(e);""")
s=s.replace("start:point(e),x:item.x","start:point(e),screenX:e.clientX,screenY:e.clientY,x:item.x")
s=s.replace("  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;\n  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;", """  const x = p.x===gesture.start.x ? gesture.x : Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = p.y===gesture.start.y ? gesture.y : Math.round((gesture.y + p.y - gesture.start.y)*10)/10;""")
s=s.replace("function select(page,s) {","""// Keep navigation on a clean project durable without committing unfinished changes.
const lastOnPage=new WeakMap();
function select(page,s,resuming=false) {""")
s=s.replace("  sheet=page;\n  item=s;","""  sheet=page;
  item=s;
  lastOnPage.set(page,s);
  if (!resuming && !$('#project').classList.contains('dirty')) {
    try { localStorage.setItem(storage,JSON.stringify({project,page:sheet.id,sticker:item.id})); }
    catch { $('#project').classList.add('dirty'); }
  }""")
s=s.replace("if(page!==sheet)select(page,page.stickers[0])","if(page!==sheet)select(page,lastOnPage.get(page)||page.stickers[0])")
s=s.replace("select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);","select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0],true);")
s=s.replace("  const warning=$('#warning');","  const warning=$('#warning');")
s=s.replace("  warning.replaceChildren(...messages);","""  warning.replaceChildren(...messages);
  warning.scrollLeft=0;
  warning.scrollTop=0;""")
s=s.replace("  const mobile=matchMedia", """  const mobile=matchMedia""")
s=s.replace("  if (e.target.matches('input')) fieldStart = snapshot();","  if (e.target.matches('input')) fieldStart = snapshot();")
s=s.replace("  if (active) {\n    const parent", """  if (active) {
    const parent""")
s=s.replace("  if (e.key === 'Escape' && $('details').open)", "  if (e.key === 'Escape' && $('details').open)")
s=s.replace("    const m=other?button('',null,()=>select(sheet,other)):document.createElement('div');", """    const m=other?button('',null,()=>{
      select(sheet,other);
      $('#list [aria-pressed=true]').focus({preventScroll:true});
    }):document.createElement('div');""")
s=s.replace("  if (e.key.toLowerCase() === 's') save();\n  else undo();", """  if (e.key.toLowerCase() === 's') save();
  else undo();""")
p.write_text(s)
p=Path('site/index.html')
s=p.read_text().replace('<label>X<input','<label>X<small class="units" aria-hidden="true"> mm</small><input').replace('<label>Y<input','<label>Y<small class="units" aria-hidden="true"> mm</small><input')
p.write_text(s)
