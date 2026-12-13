const redoStack = [], remembered = new Map();
const compact = matchMedia('(max-width:670px)');
const drawer = matchMedia('(max-width:985px)');
let savedContent, suggestion;

function number(value) {
  const n = Math.abs(value);
  return n && n < .01 ? '<0.01' : String(+(n.toFixed(2)));
}
function tag(name,text,cls) {
  const el = document.createElement(name);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function state(node,value) {
  if (value) node.dataset.state = value;
  else delete node.dataset.state;
}
function describe(s,i) {
  return '#' + (i+1) + ' ' + (s.text || 'Untitled') + (s.date ? ' · ' + s.date : '');
}
function identity(s,i) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  const copy = tag('span',undefined,'copy');
  copy.append(tag('span','#'+(i+1)+' '+(s.text || 'Untitled')),
    tag('span',s.date || number(s.width)+' × '+number(s.height)+' mm','detail'));
  return [chip,copy];
}
function summaries(r) {
  const warnings = [];
  if (r.outside) {
    const sides = ['left','right','top','bottom'].filter((name,i)=>r.box.edges[i]<-EPS);
    warnings.push('Outside the 5 mm safe area ('+sides.join(', ')+').');
  }
  for (const {j,gap} of r.others) {
    if (gap>=spacing-EPS) break;
    const other = describe(sheet.stickers[j],j);
    warnings.push(gap<0 ? 'Overlaps '+other+' by '+number(gap)+' mm.' :
      gap===0 ? 'Touches '+other+' (allowed).' : number(gap)+' mm to '+other+'.');
  }
  return warnings.join(' ');
}
function badgeText(r) {
  if (r.outside) return 'Outside';
  if (!r.near) return '—';
  if (r.near.gap<0) return 'Overlap';
  if (!r.near.gap) return 'Touching';
  return number(r.near.gap)+' mm';
}

// Keep controls mounted so changing a value or switching stickers does not
// detach a focused button or scroll the list back to its first row.
function buttons(target,count) {
  const parent = $(target);
  while (parent.children.length>count) parent.lastChild.remove();
  while (parent.children.length<count) parent.append(tag('button'));
  return Array.from(parent.children);
}
function showSelection(parent) {
  const node = $(parent+' [aria-pressed="true"]');
  if (node?.getClientRects().length) node.scrollIntoView({block:'nearest',inline:'nearest'});
}
function render(activeField) {
  const reports = inspect();
  const index = sheet.stickers.indexOf(item);
  const flagged = [], tight = [];
  reports.forEach((r,i)=>{ if (r.error) flagged.push(i); else if (r.close) tight.push(i); });
  const status = $('#status');
  const targets = flagged.length ? flagged : tight;
  state(status,flagged.length ? 'error' : tight.length ? 'close' : '');
  const logo = svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  logo.append(svg('path',{d:targets.length?'M12 2 1.7 21h20.6ZM12 9v4m0 4v.1':'m5 12 4 4L19 6'}));
  const label = flagged.length ? flagged.length+' flagged' : tight.length ? tight.length+' tight' : 'Ready to print';
  status.replaceChildren(logo,document.createTextNode(label));
  status.disabled = !targets.length;
  status.title = flagged.length ? 'Select next sticker outside the safe area or overlapping' :
    tight.length ? 'Select next sticker with a gap under 3 mm. Touching is allowed.' : 'No overlaps or safe area violations';
  status.onclick = ()=>{
    const next = targets.find(i=>i>index) ?? targets[0];
    select(sheet,sheet.stickers[next]);
  };
  $('#project').textContent = $('#project-name').textContent = project.name;
  $('#count').textContent = sheet.stickers.length;
  buttons('#pages',project.pages.length).forEach((el,i)=>{
    const page = project.pages[i];
    el.textContent = page.name || 'Page '+(i+1);
    el.setAttribute('aria-pressed',page===sheet);
    el.onclick = ()=>select(page,page.stickers.find(s=>s.id===remembered.get(page.id)) ?? page.stickers[0]);
  });
  const layer = svg('g');
  buttons('#list',sheet.stickers.length).forEach((row,i)=>{
    const s = sheet.stickers[i], r = reports[i];
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',describe(s,i));
    art.setAttribute('role','img');
    layer.append(art);
    const badge = tag('span',badgeText(r),'badge');
    state(badge,r.state);
    row.setAttribute('aria-pressed',s===item);
    row.title = describe(s,i)+' · X '+s.x+', Y '+s.y+' mm'+(r.state?' · '+summaries(r):'');
    row.replaceChildren(...identity(s,i),badge);
    row.onclick = ()=>{
      const wasOpen = $('#inventory').classList.contains('open');
      select(sheet,s);
      if (wasOpen) $('#show-list').focus({preventScroll:true});
    };
  });
  paper.replaceChildren(layer,overlays(reports,index));
  const r = reports[index], near = r.near;
  const current = $('#current'), neighbor = $('#neighbor'), distance = $('#distance');
  current.replaceChildren(...identity(item,index));
  current.title = describe(item,index);
  const edge = !near || (r.outside && near.gap>=0);
  const gap = edge ? r.margin : near.gap;
  const kind = edge ? (r.outside ? 'Outside' : 'Inset') :
    gap<0 ? 'Overlap' : gap===0 ? 'Touching' : gap<spacing-EPS ? 'Tight gap' : 'Gap';
  distance.replaceChildren(tag('span',kind),tag('strong',number(gap)+' mm'));
  state(distance,r.state);
  neighbor.disabled = edge;
  if (edge) {
    const side = ['Left','Right','Top','Bottom'][r.box.edges.indexOf(r.margin)];
    neighbor.replaceChildren(tag('span',side+' · 5 mm safe area'));
    neighbor.title = 'Distance to the '+side.toLowerCase()+' safe line';
  } else {
    const second = sheet.stickers[near.j];
    neighbor.replaceChildren(...identity(second,near.j));
    neighbor.title = 'Select '+describe(second,near.j);
    neighbor.onclick = ()=>select(sheet,second);
  }
  state($('#warning'),r.state);
  $('#warning').textContent = summaries(r);
  const fix = $('#fix');
  fix.hidden = !r.state;
  suggestion = null;
  if (r.state) {
    let goal = spacing;
    suggestion = suggest(reports,index,goal);
    if (!suggestion && r.error) { goal = 0; suggestion = suggest(reports,index,goal); }
    fix.disabled = !suggestion;
    fix.textContent = suggestion ? (r.outside && !r.close ? 'Move inside' : goal ? 'Space 3 mm' : 'Separate') : 'Resize first';
    fix.title = suggestion ? 'Move '+describe(item,index)+' to X '+suggestion.x+', Y '+suggestion.y+' mm' : 'Try smaller dimensions or another angle';
  }
  for (const f of form.querySelectorAll('input')) if (f!==activeField) {
    const value = String(item[f.name]);
    if (f.value!==value || f.validity.badInput) f.value = value;
  }
  updateActions();
}

function toggleList(open) {
  $('#inventory').classList.toggle('open',open);
  $('#show-list').setAttribute('aria-expanded',open);
  if (open) {
    $('#list [aria-pressed=true]').focus({preventScroll:true});
    showSelection('#list');
  }
}
function toggleText(open) {
  $('main').classList.toggle('editing',open);
  $('#show-text').setAttribute('aria-expanded',open);
  $('#show-text').textContent = open ? 'Done' : 'Text';
  $('#show-text').setAttribute('aria-label',open ? 'Done editing text and date' : 'Edit text and printed date');
}

function select(page,s,persist=true) {
  if (gesture) return;
  sheet = page;
  item = s;
  remembered.set(page.id,s.id);
  toggleList(false);
  toggleText(false);
  render();
  showSelection('#pages');
  showSelection('#list');
  if (persist && savedContent===JSON.stringify(project)) {
    try { localStorage.setItem(storage,JSON.stringify(snapshot())); }
    catch { notify('Selection not saved. Export JSON to keep it.'); }
  }
}
function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data) {
  project = data.project;
  remembered.clear();
  const page = project.pages.find(p=>p.id===data.page) || project.pages[0];
  select(page,page.stickers.find(s=>s.id===data.sticker) || page.stickers[0],false);
}
function updateActions() {
  const pending = fieldStart && item[fieldStart.field]!==fieldStart.original;
  for (const key of ['undo','redo']) {
    const btn = $('#'+key);
    const last = key==='undo' ? pending ? fieldStart : historyStack.at(-1) : pending ? null : redoStack.at(-1);
    btn.disabled = !last;
    const name = key==='undo'?'Undo':'Redo';
    btn.title = name+(last ? ' '+last.description : '')+(key==='undo'?' (Ctrl or ⌘ + Z)':' (Ctrl or ⌘ + Shift + Z)');
    btn.setAttribute('aria-label',name+(last ? ' '+last.description : ''));
  }
  const changed = JSON.stringify(project)!==savedContent;
  $('#save').classList.toggle('dirty',changed);
  $('#save').title = changed ? 'Save changes (Ctrl or ⌘ + S)' : 'Save in this browser (Ctrl or ⌘ + S)';
}
function record(before,description) {
  historyStack.push({before,description});
  if (historyStack.length>80) historyStack.shift();
  redoStack.length = 0;
}
function travel(undo) {
  if (gesture) return;
  const from = undo ? historyStack : redoStack, to = undo ? redoStack : historyStack;
  const action = from.pop();
  if (!action) return;
  to.push({before:snapshot(),description:action.description});
  restore(action.before);
  notify((undo?'Undid ':'Redid ')+action.description);
  if (document.activeElement===document.body) $(undo?'#redo':'#undo').focus({preventScroll:true});
}
function notify(text) {
  const toast = $('#toast');
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden=true,2400);
}
function save() {
  if (gesture) return;
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    savedContent = JSON.stringify(project);
    updateActions();
    notify('Saved · '+sheet.name+' · '+describe(item,sheet.stickers.indexOf(item)));
  } catch { notify('Browser storage unavailable. Export JSON to keep your changes.'); }
}
function change(values,what) {
  if (gesture) return;
  record(snapshot(),what+' · '+describe(item,sheet.stickers.indexOf(item)));
  Object.assign(item,values);
  render();
}
function rotate(degrees) {
  change({rotation:(item.rotation+degrees)%360},'rotation');
}

form.addEventListener('input',e=>{
  const f = e.target;
  if (!f.matches('input') || !f.validity.valid) return;
  const value = f.type==='number' ? f.valueAsNumber : f.value;
  if (item[f.name]===value) return;
  if (!fieldStart) fieldStart = {field:f.name,original:item[f.name],before:snapshot(),
    description:f.name+' edit · '+describe(item,sheet.stickers.indexOf(item))};
  item[f.name] = value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f = e.target;
  if (!f.matches('input')) return;
  if (!f.validity.valid) {
    notify((f.min?'Minimum size is 0.1 mm':'Enter a number')+' · Kept '+item[f.name]);
  }
  f.value = item[f.name];
  if (fieldStart && item[f.name]!==fieldStart.original) record(fieldStart.before,fieldStart.description);
  fieldStart = null;
  updateActions();
});
form.addEventListener('keydown',e=>{
  if (e.key==='Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault(); e.target.blur();
  }
});
form.addEventListener('submit',e=>e.preventDefault());

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (!target || e.button!==0 || gesture) return;
  document.activeElement.blur();
  const selected = sheet.stickers.find(s=>s.id===target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),cx:e.clientX,cy:e.clientY};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId!==gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX-gesture.cx,e.clientY-gesture.cy)<2) return;
  gesture.moved = true;
  const p = point(e);
  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
  if (x===item.x && y===item.y) return;
  item.x = x; item.y = y;
  render();
});
function endDrag(e) {
  if (e.pointerId!==gesture?.id) return;
  if (e.type==='pointercancel') {
    item.x=gesture.x; item.y=gesture.y;
  } else if (gesture.x!==item.x || gesture.y!==item.y) {
    record(gesture.before,'move · '+describe(item,sheet.stickers.indexOf(item)));
  }
  gesture = null;
  paper.classList.remove('dragging');
  render();
}
paper.addEventListener('lostpointercapture',endDrag);
paper.addEventListener('pointercancel',endDrag);

document.addEventListener('keydown',e=>{
  if (!item || e.isComposing || gesture) return;
  if (e.key==='Escape') {
    if ($('details').open) { $('details').open=false; $('summary').focus(); }
    else if ($('#inventory').classList.contains('open')) { toggleList(false); $('#show-list').focus(); }
    else if ($('main').classList.contains('editing')) { toggleText(false); $('#show-text').focus(); }
  }
  if (!(e.ctrlKey || e.metaKey) || !['s','z','y'].includes(e.key.toLowerCase())) return;
  const key = e.key.toLowerCase();
  if (key!=='s' && e.target.matches('input[type=text]') && fieldStart) return;
  e.preventDefault();
  document.activeElement.blur();
  if (key==='s') save();
  else travel(key==='z' && !e.shiftKey);
});
document.addEventListener('pointerdown',e=>{
  $('#toast').hidden = true;
  if (!e.target.closest('#inventory,#show-list')) toggleList(false);
});
document.addEventListener('click',e=>{
  if (!e.target.closest('summary')) $('details').open=false;
});

