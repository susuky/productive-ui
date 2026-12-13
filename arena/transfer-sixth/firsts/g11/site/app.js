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

// Project each rotated rectangle onto both local axes of both rectangles.
function bounds(s) {
  const a = s.rotation * Math.PI / 180;
  const axes = [[Math.cos(a),Math.sin(a)],[-Math.sin(a),Math.cos(a)]];
  const corners = [];
  for (const dx of [-s.width/2,s.width/2]) for (const dy of [-s.height/2,s.height/2]) {
    corners.push([s.x+s.width/2+dx*axes[0][0]+dy*axes[1][0],s.y+s.height/2+dx*axes[0][1]+dy*axes[1][1]]);
  }
  return {axes,corners};
}

function intersects(a,b) {
  return [...a.axes,...b.axes].every(([x,y]) => {
    const projectPoint = ([px,py]) => px*x + py*y;
    const p = a.corners.map(projectPoint), q = b.corners.map(projectPoint);
    return Math.min(Math.max(...p),Math.max(...q)) - Math.max(Math.min(...p),Math.min(...q)) > 1e-7;
  });
}

const tolerance = 1e-7;
const list = $('#list');
const pages = $('#pages');
const workspace = $('main');
const board = $('.board');
const initialSelection = new Map();
let savedVersion;

function outside(box) {
  return box.corners.some(([x,y]) => x < 5-tolerance || x > 205+tolerance || y < 5-tolerance || y > 292+tolerance);
}

// The closest point on a rectangle is the point clamped along its two local axes.
function gap(a,b) {
  function fromCorners(box,other) {
    const [x0,y0] = other.corners[0], [x1,y1] = other.corners[3];
    return Math.min(...box.corners.map(([x,y]) => Math.hypot(...other.axes.map(([u,v]) =>
      Math.max(0, (x0-x)*u+(y0-y)*v, (x-x1)*u+(y-y1)*v)))));
  }
  return Math.min(fromCorners(a,b),fromCorners(b,a));
}

function inspect() {
  const boxes = sheet.stickers.map(bounds);
  return boxes.map((box,i) => {
    const hits = [];
    let distance = Infinity, neighbor;
    boxes.forEach((other,j) => {
      if (i === j) return;
      if (intersects(box,other)) hits.push(j);
      else if (sheet.stickers[i] === item) {
        const d = gap(box,other);
        if (d < distance) { distance = d; neighbor = j; }
      }
    });
    const unsafe = outside(box);
    return {hits, distance, neighbor, unsafe, flagged: unsafe || hits.length > 0, box};
  });
}

// A forbidden translation intersects all four projection bands of a pair.
// Scan horizontal slices of those bands, leaving exact contact legal.
function freePosition(clearance) {
  const moving = bounds(item);
  const xs = moving.corners.map(p=>p[0]), ys = moving.corners.map(p=>p[1]);
  const left = 5-Math.min(...xs), right = 205-Math.max(...xs);
  const top = 5-Math.min(...ys), bottom = 292-Math.max(...ys);
  if (left > right+tolerance || top > bottom+tolerance) return;
  const obstacles = sheet.stickers.filter(s=>s !== item).map(bounds);
  const limits = obstacles.map(box => [...moving.axes,...box.axes].map(([x,y]) => {
    const projectPoint = ([u,v]) => u*x+v*y;
    const p = moving.corners.map(projectPoint), q = box.corners.map(projectPoint);
    return {x, y, min: Math.min(...q)-Math.max(...p)-clearance, max: Math.max(...q)-Math.min(...p)+clearance};
  }));
  let best, cost = Infinity;
  function tryRow(dy) {
    if (dy*dy > cost || dy < top || dy > bottom) return;
    const blocked = [];
    for (const bands of limits) {
      let low = -Infinity, high = Infinity;
      for (const {x,y,min,max} of bands) {
        if (Math.abs(x)<1e-12) {
          if (dy*y <= min+tolerance || dy*y >= max-tolerance) { low = high; break; }
        } else {
          const a = (min-dy*y)/x, b = (max-dy*y)/x;
          low = Math.max(low,Math.min(a,b));
          high = Math.min(high,Math.max(a,b));
        }
      }
      if (low < high-tolerance && low < right && high > left) blocked.push([low,high]);
    }
    blocked.sort((a,b)=>a[0]-b[0]);
    let start = left;
    function consider(end) {
      if (start > end+tolerance) return;
      const dx = Math.min(end,Math.max(0,start));
      if (dx*dx+dy*dy >= cost) return;
      best = {x:item.x+dx, y:item.y+dy};
      cost = dx*dx+dy*dy;
    }
    for (const [low,high] of blocked) {
      consider(low);
      start = Math.max(start,high);
      if (start > right+tolerance) return;
    }
    consider(right);
  }
  tryRow(0); tryRow(top); tryRow(bottom);
  for (let row=Math.ceil((item.y+top)*2);row<=(item.y+bottom)*2;row++) tryRow(row/2-item.y);
  if (!best) return;
  for (const precision of [1,8]) {
    const location = {x:+best.x.toFixed(precision),y:+best.y.toFixed(precision)};
    const box = bounds({...item,...location});
    if (!outside(box) && obstacles.every(other => !intersects(box,other) && gap(box,other) >= clearance-tolerance)) return location;
  }
}

function moveClear(required) {
  const position = freePosition(2) || (required && freePosition(0));
  if (!position) return notify('No room here. Try a smaller size or another angle.');
  record(snapshot());
  Object.assign(item,position);
  render();
  centerSelection();
  $('#undo').focus({preventScroll:true});
}

function button(label, selected, action) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = label;
  if (selected !== null) node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}

function span(className,text) {
  const node = document.createElement('span');
  node.className = className;
  node.textContent = text;
  return node;
}

function nameOf(s) { return s.text || 'Untitled'; }
function identity(i) {
  const s = sheet.stickers[i];
  return '#' + (i+1) + ' ' + nameOf(s) + (s.date ? ' · ' + s.date : '');
}

function thumbnail(s) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  const copy = span('copy','');
  copy.append(span('name',nameOf(s)),span('detail',s.date || s.width + ' × ' + s.height + ' mm'));
  return [chip,copy];
}

function explain(alert) {
  const messages = alert.unsafe ? ['Outside the 5 mm safe area.'] : [];
  for (const i of alert.hits) messages.push('Overlaps ' + identity(i) + '.');
  return messages.join(' ');
}

function showWarning({unsafe,hits,flagged,distance,neighbor}) {
  const warning = $('#warning');
  const close = !flagged && distance > tolerance && distance < 2-tolerance;
  warning.className = flagged ? 'problem' : close ? 'close' : '';
  warning.replaceChildren();
  if (flagged) warning.append(span('flag','!'));
  const info = span('info','');
  function linkTo(i,label) {
    const link = button(label,null,()=>select(sheet,sheet.stickers[i]));
    link.className = 'message';
    link.title = 'Select ' + identity(i);
    link.setAttribute('aria-label',label + ' · Select ' + identity(i));
    return link;
  }
  if (flagged) {
    warning.title = explain({unsafe,hits});
    if (unsafe && !hits.length) info.append(span('message','Outside 5 mm safe area'));
    if (hits.length === 1 && !unsafe) info.append(linkTo(hits[0],'Overlaps #' + (hits[0]+1) + ' ' + nameOf(sheet.stickers[hits[0]])));
    else if (hits.length) {
      info.classList.add('multiple');
      info.append(span('reason',unsafe ? 'Outside · Overlaps' : 'Overlaps'));
      for (const i of hits) info.append(linkTo(i,'#'+(i+1)));
    }
  } else if (neighbor !== undefined) {
    const mm = distance < .1 ? '<0.1' : String(+distance.toFixed(1));
    const note = distance < tolerance ? 'Touches' : mm + ' mm to';
    warning.title = note + ' ' + identity(neighbor);
    info.append(linkTo(neighbor,note + ' #' + (neighbor+1) + ' ' + nameOf(sheet.stickers[neighbor])));
  } else {
    warning.title = '';
    info.append(span('message','Inside 5 mm safe area'));
  }
  warning.append(info);
  if (flagged || close) {
    const move = button(flagged ? 'Move clear' : 'Space out',null,()=>moveClear(flagged));
    move.className = 'move';
    move.title = 'Move only this sticker. Aim for a 2 mm gap.';
    warning.append(move);
  }
}

function draw(alerts) {
  const layer = svg('g');
  const markers = [];
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  const scale = 210 / (paper.getBoundingClientRect().width || 210);
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#929cae','stroke-width':1,'stroke-dasharray':'5 4','vector-effect':'non-scaling-stroke'}));
  sheet.stickers.forEach((s,i) => {
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('role','img');
    art.setAttribute('aria-label',identity(i));
    layer.append(art);
    if (!alerts[i].flagged) return;
    const outline = {transform:transform(s),width:s.width,height:s.height,rx:.8,'vector-effect':'non-scaling-stroke'};
    guides.append(svg('rect',{...outline,stroke:'#fff','stroke-width':3.2}),svg('rect',{...outline,stroke:'#d13d18','stroke-width':2,'stroke-dasharray':'5 2'}));
    const [x,y] = alerts[i].box.corners[2];
    const marker = svg('g',{transform:'translate('+x+' '+y+') scale('+scale+')'});
    marker.append(svg('circle',{r:7,fill:'#c73516',stroke:'white','stroke-width':1.4}),
      svg('text',{x:0,y:4,'text-anchor':'middle',fill:'white','font-size':11,'font-weight':700},'!'));
    markers.push(marker);
  });
  const pad = Math.max(1,scale*2.5);
  const edge = {transform:transform(item),x:-pad,y:-pad,width:item.width+2*pad,height:item.height+2*pad,rx:1.5,'vector-effect':'non-scaling-stroke'};
  guides.append(svg('rect',{...edge,stroke:'white','stroke-width':4}),svg('rect',{...edge,stroke:'#253bd6','stroke-width':2}));
  const index = sheet.stickers.indexOf(item);
  const [x,y] = alerts[index].box.corners[0];
  const label = '#'+(index+1), width = label.length*7 + 8;
  const badge = svg('g',{transform:'translate(' + Math.min(210-width*scale,Math.max(0,x-pad)) + ' ' + Math.min(297-16*scale,Math.max(0,y-15*scale)) + ') scale(' + scale + ')'});
  badge.append(svg('rect',{width,height:16,rx:3,fill:'#253bd6'}),svg('text',{x:width/2,y:11.7,'text-anchor':'middle',fill:'white','font-size':11,'font-weight':700},label));
  guides.append(...markers,badge);
  paper.replaceChildren(layer,guides);
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(a=>a.flagged).length;
  const index = sheet.stickers.indexOf(item);
  const focus = document.activeElement;
  const pageFocus = [...pages.children].indexOf(focus);
  const rowFocus = [...list.children].indexOf(focus);
  $('#project').textContent = project.name || 'Project';
  $('summary').title = 'Project · ' + project.name;
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = '#' + (index + 1);
  $('#identity').replaceChildren(...thumbnail(item));
  $('#identity').title = identity(index);
  const status = $('#status');
  status.textContent = count ? count + ' flagged' : 'Ready to print';
  status.classList.toggle('problem',!!count);
  status.disabled = !count;
  if (count) {
    status.prepend(span('flag','!'));
    status.append(span('arrow','→'));
    status.title = 'Select next flagged sticker';
    status.onclick = () => {
      for (let j=1;j<=alerts.length;j++) {
        const i = (index+j)%alerts.length;
        if (alerts[i].flagged) return select(sheet,sheet.stickers[i]);
      }
    };
  } else {
    const check = svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
    check.append(svg('path',{d:'M4 12l5 5L20 6','stroke-width':2.5}));
    status.prepend(check);
    status.title = 'All stickers fit on this page';
  }
  showWarning(alerts[index]);
  pages.replaceChildren(...project.pages.map(page => {
    const tab = button(page.name,page === sheet,()=>select(page,page.stickers.find(s=>s.id===initialSelection.get(page.id)) || page.stickers[0]));
    tab.title = page.name;
    return tab;
  }));
  const rows = sheet.stickers.map((s,i) => {
    const row = button('',s === item,()=>select(sheet,s));
    row.dataset.id = s.id;
    const issue = explain(alerts[i]);
    row.title = [identity(i),issue].filter(Boolean).join(' · ');
    row.setAttribute('aria-label',row.title);
    row.append(...thumbnail(s),span('ordinal','#'+(i+1)));
    if (alerts[i].flagged) row.append(span('flag','!'));
    return row;
  });
  draw(alerts);
  list.replaceChildren(...rows);
  if (rowFocus >= 0) list.children[rowFocus]?.focus({preventScroll:true});
  if (pageFocus >= 0) pages.children[pageFocus]?.focus({preventScroll:true});
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function browse(open) {
  workspace.classList.toggle('browsing',open);
  $('#browse').setAttribute('aria-expanded',open);
  if (open) list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'});
}

function centerSelection() {
  if (!board.classList.contains('zoomed')) return;
  const frame = $('#frame'), scale = paper.getBoundingClientRect().width / 210;
  frame.scrollTo((item.x+item.width/2)*scale - frame.clientWidth/2,(item.y+item.height/2)*scale - frame.clientHeight/2);
}

function select(page,s,dragging = false) {
  const wasBrowsing = workspace.classList.contains('browsing');
  browse(false);
  sheet = page;
  item = s;
  initialSelection.set(sheet.id,item.id);
  render();
  if (!dragging) centerSelection();
  if (wasBrowsing) $('#browse').focus({preventScroll:true});
  list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'});
  pages.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  // Navigation alone never overwrites saved artwork with uncommitted edits.
  if (savedVersion && savedVersion.project.pages.some(p=>p.id===sheet.id && p.stickers.some(t=>t.id===item.id))) {
    savedVersion.page = sheet.id;
    savedVersion.sticker = item.id;
    try { localStorage.setItem(storage,JSON.stringify(savedVersion)); } catch {}
  }
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  initialSelection.clear();
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);
}

function record(before) {
  historyStack.push(before);
  if (historyStack.length > 80) historyStack.shift();
  $('#project').classList.add('dirty');
  $('#undo').disabled = false;
}

function undo() {
  if (gesture || !historyStack.length) return;
  restore(historyStack.pop());
  $('#project').classList.add('dirty');
}

function notify(text) {
  const toast = $('#toast');
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,3000);
}

function save() {
  try {
    const version = snapshot();
    localStorage.setItem(storage,JSON.stringify(version));
    savedVersion = version;
    $('#project').classList.remove('dirty');
    notify('Saved in this browser');
  } catch {
    notify('Browser storage unavailable. Export JSON to keep your changes.');
  }
}

function rotate(degrees) {
  record(snapshot());
  item.rotation = (item.rotation + degrees) % 360;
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
    record(fieldStart);
    fieldStart = null;
  }
  item[f.name] = value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f = e.target;
  if (f.matches('input')) f.value = item[f.name];
  fieldStart = null;
});
form.addEventListener('keydown',e=>{
  if (e.key === 'Enter' && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (e.button !== 0 || gesture) return;
  if (!target) {
    if (!board.classList.contains('zoomed')) return;
    const frame = $('#frame');
    gesture = {id:e.pointerId,pan:true,x:e.clientX+frame.scrollLeft,y:e.clientY+frame.scrollTop};
    paper.setPointerCapture(e.pointerId);
    return;
  }
  document.activeElement.blur();
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,true);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
function dragPosition(e) {
  if (e.pointerId !== gesture?.id) return;
  if (gesture.pan) {
    $('#frame').scrollTo(gesture.x-e.clientX,gesture.y-e.clientY);
    return;
  }
  const p = point(e);
  if (p.x===gesture.start.x && p.y===gesture.start.y && item.x===gesture.x && item.y===gesture.y) return;
  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
}
paper.addEventListener('pointermove',dragPosition);
// Touch movement may be coalesced before release.
paper.addEventListener('pointerup',dragPosition);
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.pan && (gesture.x !== item.x || gesture.y !== item.y)) record(gesture.before);
  gesture = null;
  paper.classList.remove('dragging');
});
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape') {
    if ($('details').open) {
      $('details').open = false;
      $('summary').focus();
    } else if (workspace.classList.contains('browsing')) {
      browse(false);
      $('#browse').focus();
    } else if (gesture) {
      if (!gesture.pan) { item.x = gesture.x; item.y = gesture.y; }
      paper.releasePointerCapture(gesture.id);
      render();
    } else if (e.target.matches('input')) e.target.blur();
  }
  if (!gesture && !e.ctrlKey && !e.metaKey && !e.target.matches('input') && e.key.startsWith('Arrow')) {
    const row = e.target.closest('#list button, #pages button');
    if (row) {
      e.preventDefault();
      const next = ['ArrowDown','ArrowRight'].includes(e.key) ? row.nextElementSibling : row.previousElementSibling;
      next?.focus();
      return;
    }
    if (!$('details').open && !workspace.classList.contains('browsing')) {
      e.preventDefault();
      const step = e.altKey ? .1 : e.shiftKey ? 10 : 1;
      const axis = ['ArrowUp','ArrowDown'].includes(e.key) ? 'y' : 'x';
      const delta = ['ArrowRight','ArrowDown'].includes(e.key) ? step : -step;
      if (!e.repeat) record(snapshot());
      item[axis] = +(item[axis]+delta).toFixed(8);
      render();
      centerSelection();
    }
    return;
  }
  if (gesture || !(e.ctrlKey || e.metaKey) || !['z','s'].includes(e.key.toLowerCase())) return;
  e.preventDefault();
  document.activeElement.blur();
  if (e.key.toLowerCase() === 's') save();
  else undo();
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
    restore(saved);
    savedVersion = snapshot();
  }
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    restore({project:sample});
    savedVersion = snapshot();
  }
  $('#browse').onclick = ()=>browse(!workspace.classList.contains('browsing'));
  $('#textMode').onclick = e=>{
    const editing = form.classList.toggle('text');
    e.currentTarget.textContent = editing ? 'Arrange' : 'Edit text';
    e.currentTarget.setAttribute('aria-pressed',editing);
  };
  $('#zoom').onclick = e=>{
    const zoomed = board.classList.toggle('zoomed');
    const button = e.currentTarget;
    button.title = zoomed ? 'Fit sheet' : 'Zoom to selection';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',zoomed);
    centerSelection();
  };
  new ResizeObserver(()=>draw(inspect())).observe(paper);
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = undo;
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify({...project,selection:{page:sheet.id,sticker:item.id}},null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot());
      savedVersion = null;
      const {selection,...imported} = next;
      restore({project:imported,page:selection?.page,sticker:selection?.sticker});
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('details').open = false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
