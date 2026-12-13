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
      if (i !== j && intersects(box,other)) alerts.push('Overlaps #' + (j+1) + ' ' + nameOf(sheet.stickers[j]) + '.');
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
    row.setAttribute('aria-description','Sticker '+(i+1)+' · '+s.width+' × '+s.height+' mm'+(alerts[i]?' · '+alerts[i]:''));
  });
  outline(guides,item,alerts[index],true);
  paper.replaceChildren(layer,guides);
  const proof=svg('svg',{viewBox:'0 0 '+item.width+' '+item.height});
  proof.append(artwork({...item,x:0,y:0,rotation:0}));
  $('#proof').replaceChildren(proof);
  for (const f of form.querySelectorAll('input')) if (f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
  if (change) {
    revealSelection();
    const pages=$('#pages'), tab=pages.querySelector('[aria-pressed=true]');
    const r=tab.getBoundingClientRect(), box=pages.getBoundingClientRect();
    if (r.left<box.left || r.right>box.right) pages.scrollLeft+=r.left-box.left-3;
  }
}
function select(page,s,fromSheet=false) {
  sheet=page;
  item=s;
  lastChoice.set(sheet,item);
  render();
  if (!fromSheet) centerItem();
}
function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);
}

function record(before,action) {
  before.action=action||'edit';
  historyStack.push(before);
  if (historyStack.length > 80) historyStack.shift();
  $('#project').classList.add('dirty');
  $('#undo').disabled = false;
  $('#undo').title = 'Undo '+before.action+' · '+nameOf(item);
}

function undo() {
  if (!historyStack.length) return;
  const previous=historyStack.pop();
  restore(previous);
  notify('Undid '+previous.action+' · '+nameOf(item));
  $('#project').classList.add('dirty');
}

function notify(text) {
  const toast = $('#toast');
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,2200);
}

function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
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
  if (f.matches('input')) f.value = item[f.name];
  fieldStart = null;
});
form.addEventListener('keydown',e=>{
  if (!e.isComposing && e.key === 'Enter' && e.target.matches('input')) {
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
  paper.focus({preventScroll:true});
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,true);
  gesture = {id:e.pointerId,cx:e.clientX,cy:e.clientY,start:point(e),x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moving && Math.hypot(e.clientX-gesture.cx,e.clientY-gesture.cy) < (e.pointerType==='touch'?5:2)) return;
  gesture.moving=true;
  const p = point(e);
  const x = Math.abs(p.x-gesture.start.x)<.05?gesture.x:Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.abs(p.y-gesture.start.y)<.05?gesture.y:Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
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
function move(axis,by) {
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
  }
  if (e.key === 'Escape') {
    if ($('details').open) { $('details').open=false; $('summary').focus(); }
    if (gesture) {
      const {id,x,y}=gesture;
      Object.assign(item,{x,y});
      paper.releasePointerCapture(id);
      gesture=null;
      paper.classList.remove('dragging');
      render();
    }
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
  if (saved && valid(saved.project)) restore(saved);
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    restore({project:sample});
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = undo;
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify(project,null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot(),'import');
      restore({project:next});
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
