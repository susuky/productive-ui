'use strict';

const $ = selector => document.querySelector(selector);
const paper = $('#paper');
const form = $('#edit');
const storage = 'paperform:' + location.pathname;
const ns = 'http://www.w3.org/2000/svg';
const measure = document.createElement('canvas').getContext('2d');
measure.font = 'bold 100px Arial, sans-serif';
const historyStack = [];
let project, sheet, item, gesture, fieldStart, toastTimer;

function svg(tag, attributes = {}, text) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

function ink(color) {
  const [r, g, b] = color.slice(1).match(/../g).map(s => parseInt(s, 16));
  return r * .299 + g * .587 + b * .114 < 145 ? '#fff9eb' : '#1e2234';
}

// Motifs use a common 40-unit square, with the origin at its centre.
function motif(s, x, y, size) {
  const g = svg('g', {transform:'translate(' + x + ' ' + y + ') scale(' + size / 40 + ')', fill:ink(s.color)});
  if (s.motif === 'spark') {
    g.append(svg('path', {d:'M0 -20 Q1 -1 20 0 Q1 1 0 20 Q-1 1 -20 0 Q-1 -1 0 -20'}));
  } else if (s.motif === 'prism') {
    for (let i = -1; i <= 1; i++) g.append(svg('path',{transform:'translate(0 ' + i * 9 + ')',d:'M-19 1 0 -8 19 1 19 7 0 -2 -19 7Z'}));
  } else if (s.motif === 'arc') {
    for (let i = 0; i < 4; i++) g.append(svg('circle',{r:4 + i * 5,fill:'none',stroke:ink(s.color),'stroke-width':2.6}));
  } else {
    for (let i = 0; i < 8; i++) g.append(svg('ellipse',{cy:-10,rx:5.1,ry:10,transform:'rotate(' + i * 45 + ')'}));
    g.append(svg('circle',{r:4.5,fill:s.color}));
  }
  return g;
}

function transform(s) {
  return 'translate(' + s.x + ' ' + s.y + ') rotate(' + s.rotation + ' ' + s.width/2 + ' ' + s.height/2 + ')';
}

function artwork(s) {
  const g = svg('g', {transform:transform(s)});
  const {width:w, height:h} = s;
  const u = Math.min(w,h);
  const square = w / h < 1.35;
  const pad = u * .095;
  g.append(svg('rect',{width:w,height:h,rx:u * .055,fill:s.color}));
  g.append(square ? motif(s,w/2,h*.32,u*.48) : motif(s,w-u*.42,h/2,u*.66));
  const space = square ? w - 2*pad : w - pad - u*.82;
  function label(text, y, size) {
    if (!text) return;
    const fontSize = Math.min(size, space * 98 / measure.measureText(text).width);
    g.append(svg('text',{x:square ? w/2 : pad,y,fill:ink(s.color),'text-anchor':square ? 'middle':'start',
      'font-family':'Arial, sans-serif','font-weight':700,'font-size':fontSize},text));
  }
  label(s.text,square ? h*.8 : h*.64,u*.23);
  label(s.date,square ? h*.93 : h*.29,u*.092);
  return g;
}

function pageSVG() {
  const root = svg('svg',{width:'210mm',height:'297mm',viewBox:'0 0 210 297'});
  root.append(...sheet.stickers.map(artwork));
  return root;
}

// Distances are between cut rectangles, in page millimetres. Touching is valid.
const EPS = 1e-7;
const spacing = 3;
const dot = (a,b) => a[0]*b[0] + a[1]*b[1];
const diff = (a,b) => [a[0]-b[0],a[1]-b[1]];
const plus = (a,b) => [a[0]+b[0],a[1]+b[1]];
const scale = (a,t) => [a[0]*t,a[1]*t];
const clamp = (t,l,h) => Math.max(l, Math.min(t,h));

function bounds(s) {
  const angle = (s.rotation % 360) * Math.PI / 180;
  const u = [Math.cos(angle),Math.sin(angle)], v = [-u[1],u[0]];
  const center = [s.x+s.width/2, s.y+s.height/2];
  const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) =>
    plus(center,plus(scale(u,i*s.width/2),scale(v,j*s.height/2))));
  const xs = corners.map(p=>p[0]), ys = corners.map(p=>p[1]);
  const edges = [Math.min(...xs)-5,205-Math.max(...xs),Math.min(...ys)-5,292-Math.max(...ys)];
  return {axes:[u,v],corners,edges};
}

function range(box,axis) {
  const p = box.corners.map(c=>dot(c,axis));
  return [Math.min(...p),Math.max(...p)];
}

// SAT exit distances also work when one rectangle surrounds the other.
function exits(a,b) {
  const moves = [];
  for (const axis of [...a.axes,...b.axes]) {
    const [lo,hi] = range(a,axis);
    const [start,end] = range(b,axis);
    moves.push({n:axis,d:end-lo},{n:scale(axis,-1),d:hi-start});
  }
  return moves;
}

function relation(a,b) {
  const penetration = Math.min(...exits(a,b).map(m=>m.d));
  if (penetration > EPS) return {gap:-penetration};
  // Disjoint rotated boxes can be closest at two corners. Project each
  // vertex onto the opposite finite edges, then centre tied witnesses.
  let best = Infinity, pairs = [];
  function consider(polygon,other,swap) {
    for (const p of polygon) for (let i=0;i<4;i++) {
      const start = other[i], v = diff(other[(i+1)%4],start);
      const q = plus(start,scale(v,clamp(dot(diff(p,start),v)/dot(v,v),0,1)));
      const dist = Math.hypot(...diff(p,q));
      if (dist < best-EPS) { best = dist; pairs = []; }
      if (Math.abs(best-dist)<EPS) pairs.push(swap ? [q,p] : [p,q]);
    }
  }
  consider(a.corners,b.corners,false);
  consider(b.corners,a.corners,true);
  const mean = k => scale(pairs.reduce((sum,p)=>plus(sum,p[k]),[0,0]),1/pairs.length);
  return {gap:best < EPS ? 0 : best,from:mean(0),to:mean(1)};
}

function inspect() {
  const results = sheet.stickers.map(s=>{
    const box = bounds(s);
    return {box,margin:Math.min(...box.edges),others:[]};
  });
  for (let i=0; i<results.length; i++) {
    for (let j=i+1; j<results.length; j++) {
      const {gap,from,to} = relation(results[i].box,results[j].box);
      results[i].others.push({j,gap,from,to});
      results[j].others.push({j:i,gap,from:to,to:from});
    }
  }
  for (const report of results) {
    report.others.sort((a,b)=>a.gap-b.gap);
    report.near = report.others[0];
    report.outside = report.margin < -EPS;
    report.error = report.outside || report.near?.gap < 0;
    report.close = report.near?.gap < spacing-EPS;
    report.state = report.error ? 'error' : report.close ? 'close' : '';
  }
  return results;
}

// Try short translations of this sticker only. Check the whole page before
// offering a correction, including other stickers and all four safe edges.
function suggest(reports,index,goal) {
  const {box,others} = reports[index];
  const [l,r,t,b] = box.edges;
  if (l+r < -EPS || t+b < -EPS) return null;
  let best = Infinity, result = null;
  function tryMove(delta) {
    const dx = clamp(delta[0],-l,r), dy = clamp(delta[1],-t,b);
    const length = Math.hypot(dx,dy);
    if (length > best-EPS || length < EPS) return;
    const pos = {x:+(item.x+dx).toFixed(9),y:+(item.y+dy).toFixed(9)};
    const moved = bounds({...item,...pos});
    if (Math.min(...moved.edges)<-EPS) return;
    if (others.some(({j})=>relation(moved,reports[j].box).gap < goal-EPS)) return;
    best = length;
    result = pos;
  }
  tryMove([0,0]);
  for (const {j,from,to,gap} of others) {
    if (gap > 0 && gap < goal) tryMove(scale(diff(from,to),(goal-gap)/gap));
    const other = reports[j].box;
    for (const {n,d} of exits(box,other)) tryMove(scale(n,d+goal));
    const [a,c,h,k] = other.edges;
    for (const x of [200-c-l+goal,r+a-200-goal]) tryMove([x,0]);
    for (const y of [287-k-t+goal,b+h-287-goal]) tryMove([0,y]);
  }
  return result;
}

function frame(s,attrs) {
  return svg('rect',{transform:transform(s),width:s.width,height:s.height,...attrs});
}

function overlays(reports,index) {
  const g = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  const defs = svg('defs');
  const hatch = svg('pattern',{id:'overlap',width:4,height:4,patternUnits:'userSpaceOnUse',patternTransform:'rotate(36)'});
  hatch.append(svg('rect',{width:4,height:4,fill:'#fff8ef',opacity:.7}),svg('rect',{width:2,height:4,fill:'#c7290b'}));
  const unsafe = svg('clipPath',{id:'unsafe'});
  unsafe.append(svg('path',{'clip-rule':'evenodd',d:'M0 0H210V297H0Z M5 5H205V292H5Z'}));
  defs.append(hatch,unsafe);
  g.append(defs,svg('rect',{x:5,y:5,width:200,height:287,stroke:'#7a859c','stroke-width':.4,'stroke-dasharray':'2 1.7'}));
  reports.forEach((report,i)=>{
    const sticker = sheet.stickers[i];
    if (report.outside) {
      const edge = svg('g',{'clip-path':'url(#unsafe)'});
      edge.append(frame(sticker,{fill:'url(#overlap)'})); g.append(edge);
    }
    const pairs = report.others.filter(p=>p.j>i && p.gap<0);
    if (pairs.length) {
      const clip = svg('clipPath',{id:'cut-'+i});
      clip.append(frame(sticker,{})); defs.append(clip);
      const region = svg('g',{'clip-path':'url(#cut-'+i+')'});
      for (const {j} of pairs) region.append(frame(sheet.stickers[j],{fill:'url(#overlap)'}));
      g.append(region);
    }
    if (report.state) {
      const border = frame(sticker,{stroke:report.error?'#c5290e':'#92500b','stroke-width':1.05,'stroke-dasharray':'3 1.5',rx:1});
      g.append(border);
    }
  });
  const report = reports[index], n = report.near;
  if (n && !report.outside && n.gap>=0) {
    g.append(frame(sheet.stickers[n.j],{stroke:report.close?'#905210':'#182f76','stroke-dasharray':'2 1.8','stroke-width':.72,rx:1}));
  }
  for (const [stroke,width] of [['white',2.1],['#253bd6',1.12]]) {
    g.append(frame(item,{x:-.75,y:-.75,width:item.width+1.5,height:item.height+1.5,rx:1.25,stroke,'stroke-width':width}));
  }
  for (const [cx,cy] of report.box.corners) g.append(svg('circle',{cx,cy,r:1.35,stroke:'white','stroke-width':.6,fill:'#253bd6'}));
  if (n && !report.outside && n.gap>0) {
    const v = diff(n.to,n.from), cross = scale([-v[1],v[0]],2/n.gap);
    const segment = (a,b)=>'M'+a.join(' ')+' L'+b.join(' ');
    const d = segment(n.from,n.to)+[n.from,n.to].map(p=>segment(diff(p,cross),plus(p,cross))).join('');
    g.append(svg('path',{d,stroke:'white','stroke-width':1.9}),svg('path',{d,stroke:report.close?'#9d4700':'#172956','stroke-width':1}));
  }
  return g;
}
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
  if (saved && valid(saved.project)) {
    savedContent = JSON.stringify(saved.project);
    restore(saved);
  } else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    savedContent = JSON.stringify(sample);
    restore({project:sample});
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#fix').onclick = ()=>{
    if (!suggestion) return;
    change(suggestion,'spacing');
    if ($('#fix').hidden) form.elements.x.focus({preventScroll:true});
  };
  $('#save').onclick = save;
  $('#undo').onclick = ()=>travel(true);
  $('#redo').onclick = ()=>travel(false);
  $('#show-list').onclick = ()=>toggleList(!$('#inventory').classList.contains('open'));
  $('#close-list').onclick = ()=>{ toggleList(false); $('#show-list').focus(); };
  $('#show-text').onclick = ()=>{
    const open = !$('main').classList.contains('editing');
    toggleText(open);
    if (open) $('#text').focus({preventScroll:true});
  };
  drawer.addEventListener('change',()=>toggleList(false));
  compact.addEventListener('change',()=>toggleText(false));
  $('#download').onclick = ()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>{
    const portable = {...project,selection:{page:sheet.id,sticker:item.id}};
    download(project.name+'.json','application/json',JSON.stringify(portable,null,2));
    $('summary').focus();
  };
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      const {selection,...content} = next;
      record(snapshot(),'project import');
      restore({project:content,page:selection?.page,sticker:selection?.sticker});
      notify('Imported · '+sheet.name+' · '+describe(item,sheet.stickers.indexOf(item)));
    } catch { notify('Choose a Paperform project JSON file.'); }
    e.target.value = '';
    $('summary').focus();
  };
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(error=>{
  console.error(error);
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
