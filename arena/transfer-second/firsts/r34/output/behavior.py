from pathlib import Path
src=Path('input/app.js').read_text()
a=src.index("function render(")
b=src.index("function snapshot()")
src=src[:a]+r"""
const board = $('.board');
const list = $('#list');
let zoom = 1, shownProject, shownSheet, shownItem;
const lastChoice = new WeakMap();
function resizeSheet() {
  const fit = Math.min(board.clientWidth - 28, (board.clientHeight - 12) * 210 / 297);
  paper.style.setProperty('--paper-width', Math.max(1,fit * zoom) + 'px');
  $('#fit').textContent = zoom === 1 ? 'Fit' : Math.round(100*zoom) + '%';
  $('#minus').disabled = zoom <= 1;
  $('#plus').disabled = zoom >= 3;
}
function revealSelection() {
  const row = list.querySelector('[aria-pressed=true]');
  if (!row) return;
  const scroller = list.scrollWidth > list.clientWidth ? list : $('.inventory');
  const r = row.getBoundingClientRect(), box = scroller.getBoundingClientRect();
  if (r.left < box.left || r.right > box.right) scroller.scrollLeft += r.left + r.width/2 - box.left - box.width/2;
  if (r.top < box.top || r.bottom > box.bottom) scroller.scrollTop += r.top + r.height/2 - box.top - box.height/2;
}
function centerItem() {
  if (zoom === 1) return;
  const rect = paper.getBoundingClientRect();
  const frame = board.getBoundingClientRect();
  board.scrollBy(rect.left-frame.left + rect.width*(item.x+item.width/2)/210 - frame.width/2,
                 rect.top-frame.top + rect.height*(item.y+item.height/2)/297 - frame.height/2);
}
function setZoom(value) {
  zoom = Math.max(1,Math.min(3,value));
  resizeSheet();
  centerItem();
}
$('#fit').onclick = ()=>setZoom(1);
$('#plus').onclick = ()=>setZoom(zoom+.5);
$('#minus').onclick = ()=>setZoom(zoom-.5);
new ResizeObserver(()=>{ resizeSheet(); if (item && !gesture) {centerItem();revealSelection()} }).observe(board);
function nameOf(s) {
  return [s.text || 'Untitled',s.date].filter(Boolean).join(' · ');
}
function makeRow(s,i) {
  const row=button('',s===item,()=>select(sheet,s));
  const chip=svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,22));
  const copy=document.createElement('span'), title=document.createElement('span'), detail=document.createElement('span');
  copy.className='copy';
  title.className='label';
  detail.className='detail';
  copy.append(title,detail);
  const index=document.createElement('span');
  index.className='index';
  index.setAttribute('aria-hidden','true');
  row.append(chip,copy,index);
  return row;
}
function outline(g,s,alert,active) {
  const group=svg('g',{transform:transform(s)});
  const color=alert?'#c43110':'#203bde';
  const shape={x:-.9,y:-.9,width:s.width+1.8,height:s.height+1.8,rx:.8};
  group.append(svg('rect',{...shape,stroke:'white','stroke-width':1.4}),
    svg('rect',{...shape,stroke:color,'stroke-width':active?.85:.65,'stroke-dasharray':active?'none':'2 1'}));
  if(active) for (const x of [-.9,s.width+.9]) for (const y of [-.9,s.height+.9]) {
    group.append(svg('rect',{x:x-1.15,y:y-1.15,width:2.3,height:2.3,rx:.35,stroke:color,'stroke-width':.55,fill:'white'}));
  }
  if(alert) {
    group.append(svg('circle',{cx:s.width-2,cy:2,r:3.6,fill:color,stroke:'white','stroke-width':.55}),
      svg('text',{x:s.width-2,y:4.1,'text-anchor':'middle',fill:'white','font-size':6,'font-weight':700},'!'));
  }
  g.append(group);
}
function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  if(project!==shownProject) {
    $('#project').textContent = project.name;
    $('#filename').textContent = project.name;
    $('#scope').textContent = 'All '+project.pages.length+' sheets · '+project.pages.reduce((sum,p)=>sum+p.stickers.length,0)+' stickers';
    $('#pages').replaceChildren(...project.pages.map(page => button(page.name,page===sheet,()=>select(page,lastChoice.get(page)||page.stickers[0]))));
    shownProject=project;
  }
  const change=sheet!==shownSheet||item!==shownItem;
  if (sheet!==shownSheet) {
    [...$('#pages').children].forEach((node,i)=>node.setAttribute('aria-pressed',project.pages[i]===sheet));
    list.replaceChildren(...sheet.stickers.map(makeRow));
    $('#count').textContent = sheet.stickers.length;
    $('#download').title='Download '+sheet.name+' as A4 SVG';
    $('#print').title='Print '+sheet.name+' · A4 portrait · 100% scale · no margins';
    shownSheet=sheet;
  }
  shownItem=item;
  $('#undo').disabled = !historyStack.length;
  $('#undo').title=historyStack.length?'Undo '+historyStack.at(-1).action+' (Ctrl or ⌘ + Z)':'Nothing to undo';
  $('#number').textContent = '#' + (index + 1);
  const status=$('#status');
  status.textContent=count?count+(count===1?' sticker flagged':' stickers flagged'):'Ready to print';
  status.classList.toggle('problem',!!count);
  status.disabled=!count;
  status.title=count?'Select next flagged sticker':'All stickers fit this sheet';
  status.onclick=()=>{
    const next=alerts.findIndex((a,i)=>a&&i>index);
    select(sheet,sheet.stickers[next<0?alerts.findIndex(Boolean):next]);
  };
  $('#warning').textContent = alerts[index];
  const layer=svg('g');
  const guides=svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#858ea0','stroke-width':.36,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i)=>{
    const art=artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',nameOf(s));
    art.setAttribute('role','img');
    layer.append(art);
    if (alerts[i]&&s!==item) outline(guides,s,true,false);
    const row=list.children[i];
    row.setAttribute('aria-pressed',s===item);
    row.querySelector('.label').textContent=s.text||'Untitled';
    row.querySelector('.detail').textContent=s.date||s.width+' × '+s.height+' mm';
    const n=row.querySelector('.index');
    n.textContent=alerts[i]?'!':String(i+1).padStart(2,'0');
    n.classList.toggle('problem',!!alerts[i]);
    row.title=alerts[i]||nameOf(s);
    row.setAttribute('aria-label',nameOf(s)+' · #'+(i+1)+' · '+s.width+' × '+s.height+' mm'+(alerts[i]?' · '+alerts[i]:''));
  });
  outline(guides,item,alerts[index],true);
  paper.replaceChildren(layer,guides);
  const proof=svg('svg',{viewBox:'0 0 '+item.width+' '+item.height});
  proof.append(artwork({...item,x:0,y:0,rotation:0}));
  $('#proof').replaceChildren(proof);
  for (const f of form.querySelectorAll('input')) if (f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
  if (change) revealSelection();
}
function select(page,s,fromSheet=false) {
  sheet=page;
  item=s;
  lastChoice.set(sheet,item);
  render();
  if (!fromSheet) centerItem();
}
""" +src[b:]
src=src.replace("function record(before) {","function record(before,action) {\n  before.action=action||'edit';")
src=src.replace("restore(historyStack.pop());","const previous=historyStack.pop();\n  restore(previous);\n  notify('Undid '+previous.action+' · '+nameOf(item));")
src=src.replace("record(snapshot());\n  item.rotation","record(snapshot(),'rotation');\n  item.rotation")
src=src.replace("if (fieldStart) {\n    record(fieldStart);","if (fieldStart) {\n    record(fieldStart,f.name+' edit');")
src=src.replace("if (e.key === 'Enter'", "if (!e.isComposing && e.key === 'Enter'")
src=src.replace("record(snapshot());\n      restore({project:next});","record(snapshot(),'import');\n      restore({project:next});")
src=src.replace("  select(sheet,selected);","  select(sheet,selected,true);")
src=src.replace("id:e.pointerId,start:point(e)","id:e.pointerId,cx:e.clientX,cy:e.clientY,start:point(e)")
src=src.replace("  const p = point(e);", """  if (!gesture.moving && Math.hypot(e.clientX-gesture.cx,e.clientY-gesture.cy) < (e.pointerType==='touch'?5:2)) return;
  gesture.moving=true;
  const p = point(e);""")
src=src.replace("record(gesture.before);","record(gesture.before,'move');")
src=src.replace("document.addEventListener('keydown',e=>{",r"""function move(axis,by) {
  record(snapshot(),'move');
  item[axis]=Number((item[axis]+by).toPrecision(15));
  render();
}
for (const b of form.querySelectorAll('[data-axis]')) b.onclick=()=>move(b.dataset.axis,+b.dataset.by);
document.addEventListener('pointerdown',()=>$('#toast').hidden=true);
document.addEventListener('keydown',e=>{
  $('#toast').hidden=true;
  if (e.isComposing) return;
  if (!gesture && (e.target===paper || e.target.closest('#list')) && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const dir={ArrowLeft:['x',-1],ArrowRight:['x',1],ArrowUp:['y',-1],ArrowDown:['y',1]}[e.key];
    if(dir) {e.preventDefault(); move(dir[0],dir[1]*(e.shiftKey?.1:1));return}
  }""")
src=src.replace("$('#status').textContent = 'Could not load sample.json';","$('#status').textContent = 'Could not load sample.json';")
Path('site/app.js').write_text(src)
