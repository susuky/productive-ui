function select(page,s,pan=true) {
  sheet=page;
  item=s;
  remembered.set(page.id,s.id);
  render();
  const narrow=matchMedia('(max-width:819px)').matches;
  reveal(rows[sheet.stickers.indexOf(s)],narrow?$('#list'):$('.inventory'));
  reveal(pageButtons[project.pages.indexOf(sheet)],$('#pages'));
  if(pan) centerSticker();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project=data.project;
  const page=project.pages.find(p=>p.id===data.page)||project.pages[0];
  select(page,page.stickers.find(s=>s.id===data.sticker)||page.stickers[0]);
}

function record(before,name) {
  historyStack.push({before,name});
  if(historyStack.length>80) historyStack.shift();
  redoStack.length=0;
  updateHistory();
}

function travel(from,to,verb) {
  if(!from.length || gesture) return;
  const {before,name}=from.pop();
  to.push({before:snapshot(),name});
  restore(before);
  notify(verb+' '+name);
}

function notify(text) {
  const toast=$('#toast');
  toast.hidden=false;
  toast.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,2300);
}

function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    savedProject=JSON.stringify(project);
    updateHistory();
    notify('Saved all sheets in this browser');
  } catch {
    notify('Storage unavailable. Open the project menu to export JSON.');
  }
}

function shortName() {
  return (item.text || 'Untitled').slice(0,30)+' #'+(sheet.stickers.indexOf(item)+1);
}

function rotate(degrees) {
  record(snapshot(),'rotation · '+shortName());
  item.rotation=(item.rotation+degrees)%360;
  render();
}

const moves={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0]};
function nudge(key,step=1) {
  const [dx,dy]=moves[key];
  record(snapshot(),'move · '+shortName());
  if(dx) item.x=Number((item.x+step*dx).toFixed(10));
  if(dy) item.y=Number((item.y+step*dy).toFixed(10));
  render();
}

Object.keys(moves).forEach((key,i)=>{
  const node=button('',false,()=>nudge(key));
  node.type='button';
  node.removeAttribute('aria-pressed');
  node.title='Move '+key.slice(5).toLowerCase()+' 1 mm';
  node.setAttribute('aria-label',node.title);
  const icon=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  icon.append(svg('path',{d:'M5 12h14m-6-6 6 6-6 6',transform:'rotate('+[180,-90,90,0][i]+' 12 12)'}));
  node.append(icon);
  $('#move').append(node);
});

form.addEventListener('focusin',e=>{
  if(e.target.matches('input')) fieldStart=snapshot();
});
form.addEventListener('input',e=>{
  const f=e.target;
  if (!f.validity.valid) return;
  const value=f.type==='number'?f.valueAsNumber:f.value;
  if(item[f.name]===value) return;
  if(fieldStart) {
    record(fieldStart,f.name+' edit · '+shortName());
    fieldStart=null;
  }
  item[f.name]=value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if(f.matches('input')) {
    if(!f.validity.valid) notify('Kept '+f.name+' at '+item[f.name]+(f.min?' · minimum '+f.min+' mm':''));
    f.value=item[f.name];
    if(scaleIndex && f.type==='number') centerSticker();
  }
  fieldStart=null;
});
form.addEventListener('keydown',e=>{
  if(e.key==='Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
form.onsubmit=e=>e.preventDefault();

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target=e.target.closest('[data-id]');
  if(!target || e.button!==0 || gesture) return;
  document.activeElement.blur();
  const selected=sheet.stickers.find(s=>s.id===target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  board.focus({preventScroll:true});
  select(sheet,selected,false);
  gesture={id:e.pointerId,start:point(e),cx:e.clientX,cy:e.clientY,x:item.x,y:item.y,before:snapshot(),touch:e.pointerType==='touch'};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id) return;
  if(!gesture.moved && Math.hypot(e.clientX-gesture.cx,e.clientY-gesture.cy)<(gesture.touch?4:1)) return;
  gesture.moved=true;
  const p=point(e);
  const x=Math.round((gesture.x+p.x-gesture.start.x)*10)/10;
  const y=Math.round((gesture.y+p.y-gesture.start.y)*10)/10;
  if(x===item.x && y===item.y) return;
  item.x=x; item.y=y;
  render();
});
paper.addEventListener('pointercancel',e=>{
  if(e.pointerId===gesture?.id) { item.x=gesture.x; item.y=gesture.y; }
});
paper.addEventListener('lostpointercapture',e=>{
  if(e.pointerId!==gesture?.id) return;
  if(gesture.x!==item.x || gesture.y!==item.y) record(gesture.before,'drag · '+shortName());
  gesture=null;
  paper.classList.remove('dragging');
  render();
});
document.addEventListener('keydown',e=>{
  if(e.isComposing || gesture) return;
  if(e.key==='Escape' && $('details').open) {
    $('details').open=false;
    $('summary').focus();
  }
  const modifier=e.ctrlKey||e.metaKey;
  const key=e.key.toLowerCase();
  if(modifier && key==='s') { e.preventDefault(); document.activeElement.blur(); save(); return; }
  if(e.target.matches('input')) return;
  if(modifier && (key==='z'||key==='y')) {
    e.preventDefault();
    if(e.shiftKey||key==='y') travel(redoStack,historyStack,'Redid');
    else travel(historyStack,redoStack,'Undid');
  } else if(!modifier && !e.altKey && e.key in moves && (e.target===board || e.target.closest('#list, #move'))) {
    e.preventDefault();
    nudge(e.key,e.shiftKey?.1:1);
  }
});
function download(name,type,content) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content],{type}));
  link.download = name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

function valid(data) {
  return data?.version === 1 && typeof data.name === 'string' && Array.isArray(data.pages) && data.pages.length &&
    new Set(data.pages.map(p=>p.id)).size === data.pages.length &&
    data.pages.every(p=>typeof p.id === 'string' && typeof p.name === 'string' &&
      Array.isArray(p.stickers) && p.stickers.length && new Set(p.stickers.map(s=>s.id)).size === p.stickers.length &&
      p.stickers.every(s=>['id','text','date','color'].every(k=>typeof s[k] === 'string') &&
        /^#[0-9a-f]{6}$/i.test(s.color) && ['spark','arc','prism','bloom'].includes(s.motif) &&
        ['x','y','width','height','rotation'].every(k=>Number.isFinite(s[k])) && s.width >= .1 && s.height >= .1));
}

async function start() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storage)); } catch {}
  if (saved && valid(saved.project)) { savedProject=JSON.stringify(saved.project); restore(saved); }
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    savedProject=JSON.stringify(sample); restore({project:sample});
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = ()=>travel(historyStack,redoStack,'Undid');
  $('#redo').onclick = ()=>travel(redoStack,historyStack,'Redid');
  $('#less').onclick = ()=>zoom(scaleIndex-1);
  $('#more').onclick = ()=>zoom(scaleIndex+1);
  $('#fit').onclick = ()=>zoom(0);
  zoom(0);
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify(project,null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot(),'import · '+next.name);
      remembered.clear();
      restore({project:next});
      notify('Imported '+project.pages.length+' sheets · Save to keep in this browser');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('details').open = false;
  });
  document.addEventListener('pointerdown',()=>$('#toast').hidden=true);
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
