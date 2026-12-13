function swatch(s) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,22));
  return chip;
}

function reveal(container,target) {
  const box = container.getBoundingClientRect(), row = target.getBoundingClientRect();
  if (row.top < box.top) container.scrollTop += row.top - box.top;
  else if (row.bottom > box.bottom) container.scrollTop += row.bottom - box.bottom;
  if (row.left < box.left) container.scrollLeft += row.left - box.left;
  else if (row.right > box.right) container.scrollLeft += row.right - box.right;
}

function choosePage(page) {
  const selected = page.stickers.find(s=>s.id === picks.get(page.id));
  select(page,selected || page.stickers[0]);
}

function updatePages() {
  const pages = $('#pages');
  pages.replaceChildren(...project.pages.map(p=>button(p.name,p===sheet,()=>choosePage(p))));
  $('#project').textContent = project.name || 'Project';
  $('#scope').textContent = project.pages.length + (project.pages.length === 1 ? ' sheet' : ' sheets');
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = '#' + (index + 1);
  $('#swatch').replaceChildren(swatch(item));
  $('#status').textContent = count ? count + (count === 1 ? ' flagged' : ' flagged') : 'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  if ($('#warning').textContent !== alerts[index]) $('#warning').textContent = alerts[index];

  const proof = $('#proof');
  proof.setAttribute('viewBox','0 0 ' + item.width + ' ' + item.height);
  proof.replaceChildren(artwork({...item,x:0,y:0,rotation:0}));
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#818c9e','stroke-width':1,
    'vector-effect':'non-scaling-stroke','stroke-dasharray':'3 3'}));
  const list = $('#list');
  while (list.children.length > sheet.stickers.length) list.lastChild.remove();
  sheet.stickers.forEach((s,i) => {
    const art = artwork(s);
    const title = s.text || 'Untitled';
    const identity = [title,s.date,'#'+(i+1)].filter(Boolean).join(' · ');
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',identity);
    art.setAttribute('role','img');
    layer.append(art);
    if (alerts[i] || s === item) {
      const frame = svg('rect',{
        transform:transform(s),x:-1.1,y:-1.1,width:s.width+2.2,height:s.height+2.2,rx:1.5,
        stroke:alerts[i] ? '#c33610' : '#253bd6','stroke-width':s === item ? 2 : 1.5,
        'vector-effect':'non-scaling-stroke','stroke-dasharray':s === item ? 'none' : '4 2'
      });
      if (s === item) {
        const halo=frame.cloneNode();
        halo.setAttribute('stroke','#fff');
        halo.setAttribute('stroke-width',3.5);
        guides.append(halo,frame);
      } else guides.prepend(frame);
    }
    let row = list.children[i];
    if (!row) {
      row = button('',false,()=>select(sheet,sheet.stickers[i]));
      const copy = document.createElement('span');
      copy.className = 'copy';
      const label = document.createElement('span'), detail = document.createElement('span');
      detail.className = 'detail';
      copy.append(label,detail);
      const flag = document.createElement('span');
      flag.className = 'flag';
      flag.textContent = '!';
      row.append(swatch(s),copy,flag);
      list.append(row);
    }
    const chipKey = s.motif + s.color;
    if(row.dataset.swatch !== chipKey){
      row.firstChild.replaceWith(swatch(s));
      row.dataset.swatch=chipKey;
    }
    row.setAttribute('aria-pressed',s===item);
    row.dataset.sticker = s.id;
    row.querySelector('.copy span').textContent = title;
    const detail = s.date || s.width + ' × ' + s.height + ' mm';
    row.querySelector('.detail').textContent = detail;
    row.setAttribute('aria-label',[title,detail,'#'+(i+1),alerts[i]].filter(Boolean).join(' · '));
    row.title = alerts[i] || identity;
    row.lastChild.hidden = !alerts[i];
  });
  paper.replaceChildren(layer,guides);
  for (const f of form.querySelectorAll('input')) {
    if (f !== activeField && f.value !== String(item[f.name])) f.value = item[f.name];
  }
}

function keepSelectionVisible() {
  const row = $('#list [aria-pressed=true]');
  if (row) reveal($('#list'),row);
  const page = $('#pages [aria-pressed=true]');
  if (page) reveal($('#pages'),page);
}

function select(page,s) {
  const changedPage = sheet !== page;
  sheet = page;
  item = s;
  picks.set(sheet.id,item.id);
  if(changedPage) {
    for (const [i,b] of Array.from($('#pages').children).entries()) b.setAttribute('aria-pressed',project.pages[i] === sheet);
    $('#download').title='Download '+sheet.name+' as SVG';
    $('#print').title='Print '+sheet.name+' · A4 actual size';
  }
  render();
  keepSelectionVisible();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id,selections:Object.fromEntries(picks)};
}

function restore(data) {
  project = data.project;
  picks = new Map(Object.entries(data.selections || {}));
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  updatePages();
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);
}

function historyControls() {
  for(const [kind,stack] of [['Undo',historyStack],['Redo',redoStack]]) {
    const control = $('#'+kind.toLowerCase());
    control.disabled = !stack.length;
    control.title = kind + (stack.length ? ' '+stack.at(-1).action : '') + (kind==='Undo' ? ' (Ctrl or ⌘ + Z)' : ' (Ctrl or ⌘ + Shift + Z)');
  }
}

function record(before,action='edit') {
  historyStack.push({...before,action});
  if (historyStack.length > 80) historyStack.shift();
  redoStack.length=0;
  $('#project').classList.add('dirty');
  historyControls();
}

function replay(from,to) {
  if (!from.length || gesture) return;
  const state=from.pop();
  const inverse=snapshot();
  // An intervening sheet switch should not change the target of a replay.
  if(state.action!=='import') {
    inverse.page=state.page;
    inverse.sticker=state.sticker;
  }
  to.push({...inverse,action:state.action});
  restore(state);
  $('#project').classList.toggle('dirty',JSON.stringify(project)!==savedProject);
  historyControls();
  if(document.activeElement===document.body) $('#list [aria-pressed=true]').focus({preventScroll:true});
}

function undo() { replay(historyStack,redoStack); }
function redo() { replay(redoStack,historyStack); }

function notify(text) {
  const toast = $('#toast');
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,2400);
}

function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    savedProject = JSON.stringify(project);
    $('#project').classList.remove('dirty');
    notify('Saved in this browser');
  } catch {
    notify('Browser storage unavailable. Export JSON to keep your changes.');
  }
}

function rotate(degrees) {
  record(snapshot(),'rotation');
  item.rotation = (item.rotation + degrees) % 360;
  render();
}

function nudge(axis,step) {
  record(snapshot(),'move');
  item[axis] += step;
  render();
}

form.addEventListener('focusin',e=>{
  if (e.target.matches('input')) fieldStart = snapshot();
});
form.addEventListener('input',e=>{
  const f = e.target;
  if (!f.validity.valid) return;
  const value = f.type === 'number' ? f.valueAsNumber : f.value;
  if (item[f.name] === value) return;
  if (fieldStart) {
    record(fieldStart,f.name+' edit');
    fieldStart = null;
  }
  item[f.name] = value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f = e.target;
  if (f.matches('input') && f.value!==String(item[f.name])) {
    if(!f.validity.valid) notify('Restored '+f.name+' to '+item[f.name]+'. '+(f.min?'Minimum '+f.min+' mm.':'Enter a number.'));
    f.value = item[f.name];
  }
  fieldStart = null;
});
form.addEventListener('keydown',e=>{
  if (e.key === 'Enter' && !e.isComposing && e.keyCode!==229 && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});

paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (!target || e.button !== 0 || gesture) return;
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  document.activeElement.blur();
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,startX:e.clientX,startY:e.clientY,scale:paper.getScreenCTM().a,x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  const dx = e.clientX - gesture.startX, dy = e.clientY - gesture.startY;
  if (!gesture.moved && Math.hypot(dx,dy)<(e.pointerType==='touch'?5:2)) return;
  gesture.moved = true;
  const x = dx ? Math.round((gesture.x + dx/gesture.scale)*10)/10 : gesture.x;
  const y = dy ? Math.round((gesture.y + dy/gesture.scale)*10)/10 : gesture.y;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
});
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (gesture.x !== item.x || gesture.y !== item.y) record(gesture.before,'move');
  gesture = null;
  paper.classList.remove('dragging');
});
document.addEventListener('keydown',e=>{
  if (e.isComposing || gesture || !project) return;
  if (e.key === 'Escape' && $('details').open) {
    $('details').open = false;
    $('summary').focus();
    return;
  }
  const editable=e.target.matches('input');
  if (e.ctrlKey || e.metaKey) {
    const key=e.key.toLowerCase();
    if (key==='s') {
      e.preventDefault();
      document.activeElement.blur();
      save();
    } else if (!editable && ['z','y'].includes(key)) {
      e.preventDefault();
      if(e.shiftKey || key==='y') redo();
      else undo();
    }
    return;
  }
  if (editable || !e.target.closest('#list') || e.altKey) return;
  const directions = {ArrowLeft:['x',-1],ArrowRight:['x',1],ArrowUp:['y',-1],ArrowDown:['y',1]};
  if (directions[e.key] && e.target.getAttribute('aria-pressed')==='true') {
    e.preventDefault();
    nudge(...directions[e.key]);
  }
});


