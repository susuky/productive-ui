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

// The sheet uses a 5 mm safe inset. A narrow gap is informational;
// exact edge contact is valid, as in the original project format.
const EPS = 1e-7;
const phone = matchMedia('(max-width: 880px)');
let flagged = [];
const remembered = new Map();

function distanceToRect(corners, axes, sticker) {
  return Math.min(...corners.map(([x,y]) => {
    const dx = x - sticker.x - sticker.width/2, dy = y - sticker.y - sticker.height/2;
    const [u,v] = axes.map(([a,b])=>Math.abs(dx*a + dy*b));
    return Math.hypot(Math.max(0, u - sticker.width/2),Math.max(0, v - sticker.height/2));
  }));
}

function inspect() {
  const boxes = sheet.stickers.map(bounds);
  const index = sheet.stickers.indexOf(item);
  const results = boxes.map(box => ({
    outside: box.corners.some(([x,y])=>x < 5-EPS || x > 205+EPS || y < 5-EPS || y > 292+EPS),
    overlaps: []
  }));
  const nearest = {gap:Infinity};
  boxes.forEach((box,i) => {
    for (let j = i + 1; j < boxes.length; j++) {
      if (intersects(box,boxes[j])) {
        results[i].overlaps.push(j);
        results[j].overlaps.push(i);
      }
    }
    if (i === index) return;
    const gap = Math.min(distanceToRect(box.corners, boxes[index].axes,item),
      distanceToRect(boxes[index].corners,box.axes,sheet.stickers[i]));
    if (gap < nearest.gap) Object.assign(nearest,{gap,other:i});
  });
  return {results,nearest};
}

// Search in translation space. A pair of rotated rectangles cannot
// intersect if their projections are disjoint on any local axis.
function moveClear() {
  const own = bounds(item);
  const span = (box, [u,v]) => {
    const p = box.corners.map(([x,y])=>x*u+y*v);
    return [Math.min(...p),Math.max(...p)];
  };
  const [left,right] = span(own,[1,0]);
  const [top,bottom] = span(own,[0,1]);
  const obstacles = sheet.stickers.filter(s=>s!==item).map(bounds).map(box=>
    [...own.axes,...box.axes].map(axis=>{
      const [start,end] = span(own,axis), [lo,hi] = span(box,axis);
      return {u:axis[0],v:axis[1],min:lo-end,max:hi-start};
    })
  );
  function shifts(a,b) {
    if (b < a-EPS) return [];
    const values = [a,b,Math.max(a,Math.min(0,b))];
    for (let d=Math.ceil(a); d<b; d++) values.push(d);
    return values.sort((m,n)=>Math.abs(m)-Math.abs(n));
  }
  const horizontal = shifts(5-left,205-right);
  const vertical = shifts(5-top,292-bottom);
  for (const margin of [2,0]) {
    let best, distance = Infinity;
    for (const dx of horizontal) {
      if (dx*dx >= distance) break;
      for (const dy of vertical) {
        const score = dx*dx+dy*dy;
        if (score >= distance) break;
        if (obstacles.every(axes=>axes.some(({u,v,min,max})=>{
          const delta = dx*u+dy*v;
          return delta<=min-margin+EPS || delta>=max+margin-EPS;
        }))) {
          best = {dx,dy};
          distance = score;
        }
      }
    }
    if (best && distance>EPS*EPS) {
      record(snapshot());
      item.x = +(item.x + best.dx).toFixed(8);
      item.y = +(item.y + best.dy).toFixed(8);
      render();
      return;
    }
  }
  notify('No open spot found. Try reducing the size.');
}

function button(label, selected, action) {
  const node = document.createElement('button');
  node.textContent = label;
  node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}

function chip(s) {
  const node = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  node.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return node;
}

const titleOf = s => s.text || 'Untitled';
const numberOf = i => '#' + (i+1);
const shortName = i => numberOf(i) + ' ' + titleOf(sheet.stickers[i]);
function identity(i) {
  const s = sheet.stickers[i];
  return shortName(i)+(s.date ? ' · '+s.date : '');
}
function problems(result) {
  const lines = [];
  if (result.outside) lines.push('Outside the 5 mm safe area');
  if (result.overlaps.length) {
    lines.push('Overlaps ' + result.overlaps.map(result.overlaps.length === 1 ? identity : shortName).join(', '));
  }
  return lines.join(' · ');
}

function paint(results) {
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  const defs = svg('defs');
  const pattern = svg('pattern',{id:'conflict',patternUnits:'userSpaceOnUse',width:5,height:5,patternTransform:'rotate(35)'});
  pattern.append(svg('rect',{width:5,height:5,fill:'#ffd7bb',opacity:.38}),
    svg('rect',{width:1.8,height:5,fill:'#d82c0e',opacity:.85}));
  defs.append(pattern);
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8691a6','stroke-width':.55,'stroke-dasharray':'2 1.7','vector-effect':'non-scaling-stroke'}));
  if (results.some(r=>r.outside)) {
    guides.append(svg('path',{d:'M0 0H210V297H0Z M5 5H205V292H5Z',fill:'#ff5430',opacity:.25,'fill-rule':'evenodd'}));
  }
  const shape = s => ({transform:transform(s),width:s.width,height:s.height});
  const outline = (s,stroke,width,dash='none') => svg('rect',{
    transform:transform(s),x:-.85,y:-.85,width:s.width+1.7,height:s.height+1.7,rx:1,
    stroke,'stroke-dasharray':dash,'stroke-width':width,'vector-effect':'non-scaling-stroke'
  });
  sheet.stickers.forEach((s,i) => {
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',identity(i));
    layer.append(art);
    const others = results[i].overlaps.filter(j=>j>i);
    if (others.length) {
      const clip = svg('clipPath',{id:'area-'+i});
      clip.append(svg('rect',shape(s)));
      defs.append(clip);
      const stripes = svg('g',{'clip-path':'url(#area-'+i+')',fill:'url(#conflict)'});
      for (const j of others) stripes.append(svg('rect',shape(sheet.stickers[j])));
      guides.append(stripes);
    }
    if (flagged.includes(i) && s!==item) guides.append(outline(s,'#df3112',2.1,'5 3'));
  });
  guides.append(outline(item,'white',4),outline(item,'#2443ee',2.2));
  paper.replaceChildren(defs,layer,guides);
}

function createList() {
  const rows = sheet.stickers.map((s,i)=>{
    const row = button('',s===item,()=>select(sheet,s));
    const copy = document.createElement('span');
    copy.className = 'copy';
    const label = document.createElement('span');
    const detail = document.createElement('span');
    detail.className = 'detail';
    copy.append(label,detail);
    const flag = document.createElement('span');
    flag.className = 'flag';
    flag.textContent = '!';
    const number = document.createElement('span');
    number.className='row-index';
    number.textContent=numberOf(i);
    row.append(chip(s),copy,number,flag);
    return row;
  });
  $('#list').replaceChildren(...rows);
}

function showCheck(result,nearest) {
  const warning = problems(result);
  const narrow = nearest.gap < 2-EPS;
  const action = !!warning || narrow;
  const check = $('#check');
  check.classList.toggle('problem',!!warning);
  check.classList.toggle('narrow',!warning && narrow);
  $('#clear').hidden=!action;
  let message = warning;
  if (!warning && Number.isFinite(nearest.gap)) {
    const gap = nearest.gap < EPS ? 'Edge to edge with ' :
      (nearest.gap < .01 ? '<0.01' : +nearest.gap.toFixed(2)) + ' mm gap to ';
    message = gap + shortName(nearest.other);
  }
  $('#warning').textContent=warning;
  $('#gap').textContent=warning ? '' : message || 'Inside the 5 mm safe area';
}

function render(activeField) {
  const {results,nearest} = inspect();
  const index = sheet.stickers.indexOf(item);
  flagged = results.map((r,i)=> r.outside || r.overlaps.length ? i : -1).filter(i=>i>=0);
  const count = flagged.length;
  $('#project').textContent = $('#filename').textContent = project.name;
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#counter').textContent=(index+1)+' / '+sheet.stickers.length;
  $('#sample').replaceChildren(chip(item));
  $('#number').textContent=numberOf(index);
  $('#name').textContent = titleOf(item);
  $('#detail').textContent = item.date || item.id;
  $('#selected').setAttribute('aria-label','Stickers · '+identity(index));
  $('#selected').title = 'Stickers · '+identity(index)+' · '+item.id;
  const status = $('#status');
  status.textContent = count ? count + (count===1 ? ' sticker flagged' : ' stickers flagged') + ' →' : 'Ready to print';
  status.classList.toggle('problem',!!count);
  status.disabled = !count;
  status.title = count ? 'Select next flagged sticker' : 'Inside the 5 mm safe area with no overlaps';
  showCheck(results[index],nearest);
  paint(results);
  const rows = $('#list').children;
  sheet.stickers.forEach((s,i)=>{
    const row = rows[i];
    row.setAttribute('aria-pressed',s===item);
    row.querySelector('.copy span').textContent=titleOf(s);
    row.querySelector('.detail').textContent=s.date || (+s.width.toFixed(2)+' × '+ (+s.height.toFixed(2))+' mm');
    row.querySelector('.flag').hidden=!flagged.includes(i);
    row.title=[identity(i),s.id,problems(results[i])].filter(Boolean).join(' · ');
  });
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value=item[f.name];
}

function setMode(mode) {
  document.body.dataset.mode = mode;
  $('#selected').setAttribute('aria-expanded',mode==='list');
  $('#toggle span').textContent=mode==='type' ? 'Done' : 'Edit text';
  if (mode==='list') $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
}

function select(page,s,initial=false) {
  const changedPage = sheet!==page;
  if (!initial && (changedPage || item!==s)) $('#project').classList.add('dirty');
  sheet=page;
  item=s;
  remembered.set(sheet.id,s.id);
  if (changedPage) {
    createList();
    Array.from($('#pages').children).forEach((node,i)=>{
      node.setAttribute('aria-pressed',project.pages[i]===page);
      if (project.pages[i]===page) node.scrollIntoView({inline:'nearest',block:'nearest'});
    });
  }
  const fromList = document.body.dataset.mode==='list';
  setMode('edit');
  render();
  if (!phone.matches) $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  else if (fromList && !initial) $('#selected').focus({preventScroll:true});
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  remembered.clear();
  $('#pages').replaceChildren(...project.pages.map(page=>button(page.name,false,()=>{
    select(page,page.stickers.find(s=>s.id===remembered.get(page.id)) || page.stickers[0]);
  })));
  const page = project.pages.find(p=>p.id===data.page) || project.pages[0];
  select(page,page.stickers.find(s=>s.id===data.sticker) || page.stickers[0],true);
}

function stepSticker(delta) {
  const all=sheet.stickers;
  select(sheet,all[(all.indexOf(item)+delta+all.length)%all.length]);
}
$('#prev').onclick=()=>stepSticker(-1);
$('#next').onclick=()=>stepSticker(1);
$('#status').onclick=()=>{
  const i=sheet.stickers.indexOf(item);
  const next=flagged.find(index=>index>i) ?? flagged[0];
  if (next!==undefined) select(sheet,sheet.stickers[next]);
};
$('#clear').onclick=moveClear;
$('#selected').onclick=()=>{
  if (phone.matches) setMode('list');
  $('#list [aria-pressed=true]').focus({preventScroll:true});
};
$('#back').onclick=()=>{
  setMode('edit');
  $('#selected').focus({preventScroll:true});
};
$('#toggle').onclick=()=>setMode(document.body.dataset.mode==='type' ? 'edit' : 'type');
function arrange() {
  $(phone.matches ? '#quick' : '#geometry').append($('#turns'));
  setMode('edit');
}
phone.addEventListener('change',arrange);
arrange();

function record(before) {
  historyStack.push(before);
  if (historyStack.length > 80) historyStack.shift();
  $('#project').classList.add('dirty');
  $('#undo').disabled = false;
}

function undo() {
  if (!historyStack.length) return;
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
    localStorage.setItem(storage,JSON.stringify(snapshot()));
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
// Sticker drags are handled by pointer capture. Avoid a browser fling
// consuming the first tap on a control after a fast touch release.
paper.addEventListener('touchstart',e=>{
  if (gesture && e.cancelable) e.preventDefault();
},{passive:false});
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (!target || e.button !== 0 || gesture || !e.isPrimary) return;
  document.activeElement.blur();
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,clientX:e.clientX,clientY:e.clientY,start:point(e),x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX-gesture.clientX,e.clientY-gesture.clientY)<2) return;
  gesture.moved=true;
  const p = point(e);
  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
});
paper.addEventListener('pointercancel',e=>{
  if (e.pointerId!==gesture?.id) return;
  item.x=gesture.x;
  item.y=gesture.y;
  render();
});
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (gesture.x !== item.x || gesture.y !== item.y) record(gesture.before);
  gesture = null;
  paper.classList.remove('dragging');
});
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape') {
    if ($('details').open) {
      $('details').open=false;
      $('summary').focus();
    } else if (document.body.dataset.mode!=='edit') $('#back').click();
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
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify({...project,selection:{page:sheet.id,sticker:item.id}},null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot());
      restore({project:next,page:next.selection?.page,sticker:next.selection?.sticker});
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
