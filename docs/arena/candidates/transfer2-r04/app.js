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

function inspect() {
  const boxes = sheet.stickers.map(bounds);
  return boxes.map((box,i) => {
    const alerts = [];
    if (box.corners.some(([x,y])=>x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7)) {
      alerts.push('Outside the 5 mm safe area.');
    }
    boxes.forEach((other,j)=>{
      if (i !== j && intersects(box,other)) alerts.push('Overlaps #' + (j+1) + ' ' + (sheet.stickers[j].text || 'Untitled') + '.');
    });
    return alerts.join(' ');
  });
}

function button(label, selected, action) {
  const node = document.createElement('button');
  node.textContent = label;
  node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}

const list = $('#list');
const pages = $('#pages');
const selectedOn = new Map();
const redoStack = [];
let savedProject;
const names = {text:'Text',date:'Printed date',x:'X',y:'Y',width:'Width',height:'Height',rotation:'Rotation'};

function part(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function identify(s,i) {
  return ['#' + (i + 1), s.text || 'Untitled', s.date].filter(Boolean).join(' · ');
}

// Ticks stay in physical sheet coordinates. Only the editor contains rulers.
function ruler(vertical, length) {
  const dst = svg('svg', {class: vertical ? 'down' : 'across'});
  for (let mm = 0; mm <= length; mm += 5) {
    const p = mm * 100 / length + '%';
    const d = mm % 50 === 0 ? 8 : mm % 10 === 0 ? 5 : 3;
    const line = vertical ? {x1:27-d,x2:27,y1:p,y2:p} : {y1:21-d,y2:21,x1:p,x2:p};
    dst.append(svg('line', {...line, stroke:'#919bb1'}));
    if (mm > 0 && mm % 50 === 0) {
      const location = vertical ? {x:17,y:p,dy:4} : {x:p,y:10};
      dst.append(svg('text',{...location, 'text-anchor':vertical?'end':'middle',
        'font-size':11, fill:'#505c74'},mm));
    }
  }
  dst.append(svg('rect',{fill:'#253bd6'}));
  $('#rulers').append(dst);
  return dst.lastChild;
}
const horizontal = ruler(false,210), vertical = ruler(true,297);
function markExtent() {
  const {corners} = bounds(item);
  for (const [axis,el,dimension] of [[0,horizontal,210],[1,vertical,297]]) {
    const values = corners.map(c=>c[axis]);
    const start = Math.max(0, Math.min(...values));
    const finish = Math.min(dimension, Math.max(...values));
    el.setAttribute(axis?'y':'x', start / dimension * 100 + '%');
    el.setAttribute(axis?'height':'width', Math.max(0,finish-start) / dimension * 100 + '%');
    el.setAttribute(axis?'x':'y',axis?24:18);
    el.setAttribute(axis?'width':'height',3);
  }
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  const all = project.pages.length;
  const total = project.pages.reduce((n,p)=>n+p.stickers.length,0);
  $('#project').textContent = project.name || 'Project';
  $('#project-title').textContent = (project.name || 'Project') + ' · ' + all + (all===1?' sheet':' sheets') + ' · ' + total + (total===1?' sticker':' stickers');
  $('#print-note').textContent = 'SVG & Print · ' + sheet.name + ' only. Use A4 at 100% with no margins or headers.';
  $('#download').title = 'Download ' + sheet.name + ' as A4 SVG';
  $('#print').title = 'Print ' + sheet.name + ' · A4 at 100%, no margins';
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = 'Sticker #' + (index+1);
  $('#dimensions').textContent = item.width + ' × ' + item.height + ' mm';
  const status = $('#status');
  status.textContent = count ? count + (count === 1 ? ' sticker flagged' : ' stickers flagged') : 'Ready to print';
  status.classList.toggle('problem',!!count);
  status.disabled = !count;
  status.title = count ? 'Select next flagged sticker' : 'Inside the 5 mm safe area, no overlaps';
  $('#warning').textContent = alerts[index] ? '#' + (index+1) + ' · ' + alerts[index] : '';
  // Reuse interactive elements to retain keyboard focus and scroll position.
  if (pages.children.length !== all) {
    pages.replaceChildren(...project.pages.map((_,i)=>button('',false,()=>{
      const next = project.pages[i];
      select(next,next.stickers.find(s=>s.id === selectedOn.get(next.id)) || next.stickers[0]);
    })));
  }
  project.pages.forEach((p,i)=>{
    const target = pages.children[i];
    const name = p.name || 'Sheet ' + (i+1);
    target.setAttribute('aria-pressed',p===sheet);
    target.setAttribute('aria-label', name + ' ' + p.stickers.length + ' stickers');
    target.replaceChildren(document.createTextNode(name+' '),part('span','total',p.stickers.length));
  });
  if (list.children.length !== sheet.stickers.length) {
    list.replaceChildren(...sheet.stickers.map((_,i)=>button('',false,()=>select(sheet,sheet.stickers[i]))));
  }

  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8592ae','stroke-width':.45,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i) => {
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('role','img');
    art.setAttribute('aria-label',identify(s,i));
    layer.append(art);
    if (alerts[i]) guides.append(svg('rect',{
      transform:transform(s),x:-.7,y:-.7,width:s.width+1.4,height:s.height+1.4,rx:1,
      stroke:'#d7390b','stroke-width':2,'vector-effect':'non-scaling-stroke','stroke-dasharray':'4 2'
    }));
    const row = list.children[i];
    row.setAttribute('aria-pressed', s===item);
    row.setAttribute('aria-description', [s.motif,alerts[i]].filter(Boolean).join(' · '));
    const chip = svg('svg',{viewBox:'0 0 40 40',class:'chip','aria-hidden':'true'});
    chip.append(svg('rect',{width:40,height:40,fill:s.color}),motif(s,20,20,27));
    const copy = part('span','copy');
    copy.append(part('span','',s.text || 'Untitled'),part('span','detail',s.date || s.width + ' × ' + s.height + ' mm'));
    row.title = [identify(s,i),alerts[i]].filter(Boolean).join(' · ');
    row.replaceChildren(chip,copy,part('span',alerts[i]?'index problem':'index',alerts[i]?'!':String(i+1).padStart(2,'0')));
  });
  const ring = {transform:transform(item),x:-1.25,y:-1.25,width:item.width+2.5,height:item.height+2.5,rx:1.7,
    'vector-effect':'non-scaling-stroke'};
  guides.append(svg('rect',{...ring,stroke:'#fff','stroke-width':4}),
    svg('rect',{...ring,stroke:alerts[index]?'#c32f06':'#253bd6','stroke-width':2}));
  paper.replaceChildren(layer,guides);
  const proof = svg('svg',{viewBox:'0 0 '+item.width+' '+item.height});
  proof.append(artwork({...item,x:0,y:0,rotation:0}));
  $('#proof').replaceChildren(proof);
  markExtent();
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
  updateActions();
}

function reveal() {
  for (const group of [pages,list]) {
    const selected = group.querySelector('[aria-pressed=true]');
    const rect = selected.getBoundingClientRect(), area = group.getBoundingClientRect();
    if (rect.left<area.left || rect.right>area.right) {
      group.scrollLeft += rect.left - area.left - (area.width-rect.width)/2;
    }
    if (group===list && matchMedia('(min-width:821px)').matches) {
      const pane = group.parentElement, box = pane.getBoundingClientRect();
      if(rect.top < box.top) pane.scrollTop += rect.top-box.top-6;
      if(rect.bottom > box.bottom) pane.scrollTop += rect.bottom-box.bottom+6;
    }
  }
}
function select(page,s) {
  sheet = page;
  item = s;
  selectedOn.set(sheet.id,item.id);
  render();
  reveal();
}
function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data) {
  project = data.project;
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);
}
function updateActions() {
  const pending = fieldStart && fieldStart.value !== item[fieldStart.key];
  const dirty = savedProject !== JSON.stringify(project);
  $('#project').classList.toggle('dirty',dirty);
  $('#save').classList.toggle('changed',dirty);
  $('#undo').disabled = !pending && !historyStack.length;
  $('#redo').disabled = !!pending || !redoStack.length;
  $('#undo').title = 'Undo ' + (pending ? names[fieldStart.key] : historyStack.at(-1)?.action || '') + ' (Ctrl or ⌘ + Z)';
  $('#redo').title = 'Redo ' + (redoStack.at(-1)?.action || '') + ' (Ctrl or ⌘ + Shift + Z)';
}
function record(before,action) {
  historyStack.push({...before,action});
  if (historyStack.length > 80) historyStack.shift();
  redoStack.length = 0;
  updateActions();
}
function travel(redo=false) {
  const source = redo ? redoStack : historyStack;
  if (!source.length) return;
  const before = source.pop();
  const after = snapshot();
  if (before.action !== 'Import') {
    after.page = before.page;
    after.sticker = before.sticker;
  }
  (redo?historyStack:redoStack).push({...after,action:before.action});
  restore(before);
  notify((redo?'Redid ':'Undid ') + before.action + ' · ' + sheet.name + ' #' + (sheet.stickers.indexOf(item)+1));
}
function undo() {travel()}
function notify(text) {
  const toast = $('#toast');
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,3000);
}
function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    savedProject = JSON.stringify(project);
    updateActions();
    notify('Saved in this browser · ' + project.pages.length + (project.pages.length===1?' sheet':' sheets'));
  } catch {
    notify('Browser storage unavailable. Use Project → Export JSON.');
  }
}
function rotate(degrees) {
  const before = snapshot();
  item.rotation = (item.rotation + degrees) % 360;
  record(before,'Rotation');
  render();
}
function nudge(dx,dy) {
  const before = snapshot();
  if (dx) item.x += dx;
  if (dy) item.y += dy;
  record(before,'Move');
  render();
}
$('#nudge').addEventListener('click',e=>{
  const b = e.target.closest('button');
  if (b) nudge(...b.dataset.step.split(',').map(Number));
});
$('#status').onclick = ()=>{
  const problems = inspect();
  const start = sheet.stickers.indexOf(item);
  for(let offset=1; offset<=problems.length; offset++) {
    const i = (start+offset) % problems.length;
    if(problems[i]) {
      select(sheet,sheet.stickers[i]);
      notify('#' + (i+1) + ' · ' + problems[i]);
      break;
    }
  }
};
form.addEventListener('focusin',e=>{
  const f = e.target;
  if (f.matches('input')) fieldStart = {before:snapshot(),key:f.name,value:item[f.name]};
});
form.addEventListener('input',e=>{
  const f = e.target;
  if (!f.validity.valid) return;
  const value = f.type === 'number' ? f.valueAsNumber : f.value;
  if (item[f.name] === value) return;
  item[f.name] = value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f = e.target;
  if (!f.matches('input')) return;
  if (!f.validity.valid) notify('Kept ' + names[f.name] + ' at ' + item[f.name] + (f.min?' · Minimum 0.1 mm':''));
  f.value = item[f.name];
  const start = fieldStart;
  fieldStart = null;
  if (start && start.value !== item[f.name]) record(start.before,names[f.name]);
});
form.addEventListener('keydown',e=>{
  if (e.key === 'Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (!target || e.button !== 0 || gesture) return;
  document.activeElement.blur();
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,start:point(e),cx:e.clientX,cy:e.clientY,x:item.x,y:item.y,before:snapshot()};
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX-gesture.cx,e.clientY-gesture.cy) < (e.pointerType==='touch'?5:1)) return;
  gesture.moved = true;
  paper.classList.add('dragging');
  const p = point(e);
  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
});
function finishGesture(cancel) {
  const g = gesture;
  if (!g) return;
  gesture = null;
  paper.classList.remove('dragging');
  if (cancel) {
    item.x=g.x;
    item.y=g.y;
    render();
  } else if (g.x!==item.x || g.y!==item.y) record(g.before,'Move');
}
paper.addEventListener('pointercancel',e=>{if (e.pointerId===gesture?.id) finishGesture(true)});
paper.addEventListener('lostpointercapture',e=>{if (e.pointerId===gesture?.id) finishGesture(false)});

document.addEventListener('pointerdown',e=>{
  $('#toast').hidden=true;
  if (e.target.closest('button,summary') && form.contains(document.activeElement)) document.activeElement.blur();
});
document.addEventListener('keydown',e=>{
  if (e.isComposing) return;
  $('#toast').hidden = true;
  if (e.key === 'Escape') {
    if ($('details').open) {
      $('details').open = false;
      $('summary').focus();
    }
    finishGesture(true);
  }
  if (gesture || !item) return;
  const dirs = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if (dirs[e.key] && e.target.closest('#list,#nudge') && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    if (e.target.closest('#list') && e.target.getAttribute('aria-pressed')!=='true') {
      select(sheet,sheet.stickers[[...list.children].indexOf(e.target)]);
    }
    nudge(...dirs[e.key]);
    return;
  }
  if (!(e.ctrlKey || e.metaKey)) return;
  const key = e.key.toLowerCase();
  if (!['z','s','y'].includes(key)) return;
  if (key!=='s' && e.target.matches('input')) return;
  e.preventDefault();
  document.activeElement.blur();
  if (key === 's') save();
  else travel(e.shiftKey || key==='y');
});
window.addEventListener('resize',()=>{ if(item) requestAnimationFrame(reveal) });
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
    savedProject = JSON.stringify(saved.project);
    restore(saved);
  }
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    savedProject = JSON.stringify(sample);
    restore({project:sample});
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = undo;
  $('#redo').onclick = ()=>travel(true);
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>{
    download(project.name + '.json','application/json',JSON.stringify(project,null,2));
    notify('Exported ' + project.pages.length + (project.pages.length===1?' sheet':' sheets') + ' · ' + project.name + '.json');
  };
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      const before = snapshot();
      selectedOn.clear();
      restore({project:next});
      record(before,'Import');
      notify('Imported ' + next.pages.length + (next.pages.length===1?' sheet':' sheets') + ' · Save to keep here');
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
