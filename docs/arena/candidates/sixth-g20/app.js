'use strict';

const $ = selector => document.querySelector(selector);
const paper = $('#paper');
const form = $('#edit');
const storage = 'paperform:' + location.pathname;
const ns = 'http://www.w3.org/2000/svg';
const measure = document.createElement('canvas').getContext('2d');
measure.font = 'bold 100px Arial, sans-serif';
const historyStack = [];
let project, sheet, item, gesture, editing, toastTimer;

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

const main = $('main');
const props = $('.properties');
const compact = matchMedia('(max-width:820px)');
let flaggedOnly = false;
let issues;
const byIndex = (s) => sheet.stickers.indexOf(s);
const serial = s => '#' + (byIndex(s)+1);
const nameOf = s => s.text || 'Untitled';
const detailOf = s => s.date || (s.width + ' × ' + s.height + ' mm');
const description = s => serial(s) + ' ' + nameOf(s) + ', ' + detailOf(s);
const problem = issue => issue.outside || issue.hits.length > 0;

function inspect(page) {
  const boxes = page.stickers.map(bounds);
  const alerts = boxes.map(box => ({
    outside:box.corners.some(([x,y])=>x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7),
    hits:[]
  }));
  for (let i=0; i<boxes.length; i++) for (let j=i+1; j<boxes.length; j++) {
    if (intersects(boxes[i],boxes[j])) {
      alerts[i].hits.push(j);
      alerts[j].hits.push(i);
    }
  }
  return alerts;
}

function describe(issue, short = false) {
  const messages = [];
  if (issue.outside) messages.push(short ? 'Outside 5 mm safe area' : 'Outside the 5 mm safe area');
  if (issue.hits.length) {
    const numbersOnly = short && (issue.outside || issue.hits.length>1);
    const names = issue.hits.map(i=>numbersOnly ? '#' + (i+1) : serial(sheet.stickers[i])+' '+nameOf(sheet.stickers[i]));
    messages.push('Overlaps ' + names.join(', '));
  }
  return messages.join(' · ');
}

// For a fixed Y, each rotated obstacle excludes at most one open X interval.
// Project the sticker onto both pairs of axes, leaving edge contact legal.
function freeSpot(s) {
  const shape = bounds({...s,x:0,y:0});
  const epsilon = 1e-7;
  const extent = (box, k) => {
    const values = box.corners.map(c=>c[k]);
    return [Math.min(...values), Math.max(...values)];
  };
  const [x0,x1] = extent(shape,0), [y0,y1] = extent(shape,1);
  const left = Math.ceil((5-x0-epsilon)*10), right = Math.floor((205-x1+epsilon)*10);
  const top = Math.ceil((5-y0-epsilon)*10), bottom = Math.floor((292-y1+epsilon)*10);
  const obstacles = sheet.stickers.filter(other=>other!==s).map(other=>{
    const fixed = bounds(other);
    return [...shape.axes,...fixed.axes].map(([u,v])=>{
      const projectPoint = ([x,y])=>x*u+y*v;
      const a = shape.corners.map(projectPoint), b = fixed.corners.map(projectPoint);
      return {u,v, min:Math.min(...b)-Math.max(...a)+epsilon, max:Math.max(...b)-Math.min(...a)-epsilon};
    });
  });
  let nearest, distance = Infinity;
  for (let row=top;row<=bottom;row++) {
    const y = row/10;
    if ((s.y-y)**2 > distance) continue;
    const blocked = [];
    obstacle: for (const axes of obstacles) {
      let lo = -Infinity, hi = Infinity;
      for (const {u,v,min,max} of axes) {
        if (Math.abs(u)<1e-12) {
          if (y*v<=min || y*v>=max) continue obstacle;
        } else {
          const a = (min-y*v)/u, b = (max-y*v)/u;
          lo = Math.max(lo,Math.min(a,b));
          hi = Math.min(hi,Math.max(a,b));
        }
      }
      const start = Math.floor(lo*10)+1, end = Math.ceil(hi*10)-1;
      if (start<=end) blocked.push([start,end]);
    }
    const consider = (start,end) => {
      if (start>end) return;
      const x = Math.max(start,Math.min(end,Math.round(s.x*10)))/10;
      const d = (x-s.x)**2+(y-s.y)**2;
      if (d < distance) {
        distance = d;
        nearest = {x,y};
      }
    };
    let cursor = left;
    for (const [a,b] of blocked.sort((a,b)=>a[0]-b[0])) {
      consider(cursor,Math.min(right,a-1));
      cursor = Math.max(cursor,b+1);
    }
    consider(cursor,right);
  }
  return nearest;
}

function findSpace() {
  const p = freeSpot(item);
  if (!p) return notify('No free spot at this size. Try reducing the width or height.');
  record(snapshot());
  Object.assign(item,p);
  render();
}

function chip(s) {
  const node = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  node.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return node;
}

function copy(s,numbered=false) {
  const node = document.createElement('span');
  node.className = 'copy';
  const label = document.createElement('span'), detail = document.createElement('span');
  label.textContent = (numbered ? serial(s)+' ' : '')+nameOf(s);
  detail.className = 'detail';
  detail.textContent = detailOf(s);
  node.append(label,detail);
  return node;
}

function buildList() {
  $('#list').replaceChildren(...sheet.stickers.map((s,i) => {
    const row = document.createElement('button');
    row.dataset.id = s.id;
    row.onclick = ()=> select(sheet,s);
    const index = document.createElement('span');
    index.className = 'serial';
    index.textContent = '#' + (i+1);
    const flag = document.createElement('span');
    flag.className = 'flag';
    flag.textContent = '!';
    row.append(chip(s),copy(s),flag,index);
    return row;
  }));
}

function refreshList() {
  const count = issues.filter(problem).length;
  if (!count) flaggedOnly = false;
  $('#count').textContent = flaggedOnly ? count + ' of ' + sheet.stickers.length : sheet.stickers.length;
  $('#filter').setAttribute('aria-pressed',flaggedOnly);
  $('#filter').disabled = !count;
  sheet.stickers.forEach((s,i)=>{
    const row = $('#list').children[i], alert = describe(issues[i]);
    row.hidden = flaggedOnly && !alert;
    row.setAttribute('aria-pressed',s===item);
    row.setAttribute('aria-label',description(s)+(alert ? '. '+alert : ''));
    row.title = row.getAttribute('aria-label');
    row.querySelector('.copy').replaceWith(copy(s));
    row.querySelector('.flag').hidden = !alert;
  });
}

function showList(only) {
  flaggedOnly = only;
  refreshList();
  if (compact.matches) main.classList.add('browsing');
  const target = $('#list button[aria-pressed=true]:not([hidden])') || $('#list button:not([hidden])');
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest'});
}

function closeList() {
  if (!main.classList.contains('browsing')) return;
  main.classList.remove('browsing');
  $('#picker').focus({preventScroll:true});
}

function mode(name) {
  props.dataset.mode = name;
  $('#typeMode').setAttribute('aria-pressed',name==='wording');
  $('#moveMode').setAttribute('aria-pressed',name==='move');
}

function buildPages() {
  $('#project').textContent = project.name || 'Project';
  $('#pages').replaceChildren(...project.pages.map(p=>{
    const button = document.createElement('button');
    button.textContent = p.name;
    button.onclick = ()=>{
      if (p!==sheet) select(p,p.stickers[0]);
      else closeList();
    };
    setPageState(button,p,inspect(p));
    return button;
  }));
}

function setPageState(button,p,alerts) {
  const n = alerts.filter(problem).length;
  button.setAttribute('aria-pressed',p===sheet);
  button.classList.toggle('has-issues',n>0);
  button.title = p.name + (n ? ' · ' + n + ' flagged' : '');
}

function draw() {
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none'});
  const defs = svg('defs');
  const hatch = svg('pattern',{id:'hatch',width:4,height:4,patternUnits:'userSpaceOnUse',patternTransform:'rotate(40)'});
  hatch.append(svg('rect',{width:4,height:4,fill:'#fff','fill-opacity':.38}),svg('rect',{width:1.65,height:4,fill:'#dc3017','fill-opacity':.83}));
  defs.append(hatch);
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8794ab','stroke-width':.65,'stroke-dasharray':'2 1.7'}));
  const badges = svg('g');
  const pins = [];
  const scale = 210 / (paper.clientWidth || 300);
  sheet.stickers.forEach((s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',description(s));
    layer.append(art);
    if (!problem(issues[i])) return;
    const clip = svg('clipPath',{id:'edge-'+i});
    clip.append(svg('rect',{transform:transform(s),width:s.width,height:s.height}));
    defs.append(clip);
    const overlap = svg('g',{'clip-path':'url(#edge-'+i+')'});
    for (const j of issues[i].hits) if (i<j) {
      const other = sheet.stickers[j];
      overlap.append(svg('rect',{transform:transform(other),width:other.width,height:other.height,fill:'url(#hatch)'}));
    }
    guides.append(overlap,svg('rect',{transform:transform(s),width:s.width,height:s.height,rx:.8,stroke:'#da3215','stroke-width':scale*2.1,'stroke-dasharray':scale*5+' '+scale*2}));
    const [x,y] = bounds(s).corners[2];
    const bx = Math.max(9*scale,Math.min(210-9*scale,x));
    let by = Math.max(9*scale,Math.min(297-9*scale,y));
    const dir = by < 148 ? 1 : -1;
    while (pins.some(p=>Math.hypot(p.x-bx,p.y-by) < 17*scale) && by > 1 && by < 296) by += dir*18*scale;
    pins.push({x:bx,y:by});
    const badge = svg('g',{transform:'translate('+bx+' '+by+') scale('+scale+')'});
    badge.append(svg('circle',{r:8,stroke:'white','stroke-width':1.3,fill:'#bc3216'}),
      svg('text',{y:3.7,'text-anchor':'middle','font-size':11,fill:'white','font-weight':700},i+1));
    badges.append(badge);
  });
  const focus = svg('g',{transform:transform(item)});
  for (const [stroke,thickness] of [['white',4],['#253bd6',2]]) {
    focus.append(svg('rect',{x:-1,y:-1,width:item.width+2,height:item.height+2,stroke,'stroke-width':scale*thickness,rx:1}));
  }
  for (const x of [-1,item.width+1]) for (const y of [-1,item.height+1]) {
    focus.append(svg('circle',{cx:x,cy:y,r:scale*2.8,fill:'white',stroke:'#253bd6','stroke-width':scale*1.5}));
  }
  guides.append(focus,badges);
  paper.replaceChildren(defs,layer,guides);
}

function render(activeField) {
  issues = inspect(sheet);
  const count = issues.filter(problem).length;
  const current = issues[byIndex(item)];
  $('#undo').disabled = !historyStack.length;
  $('#number').textContent = serial(item);
  $('#identity').replaceChildren(chip(item),copy(item));
  const picker = $('#picker');
  picker.replaceChildren(chip(item),copy(item,true),picker.lastElementChild);
  picker.setAttribute('aria-label','Stickers · '+description(item));
  const status = $('#status');
  const icon = svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  icon.append(svg('path',{d: count ? 'M12 3 1.8 21h20.4L12 3ZM12 10v4m0 3v.3' : 'M21.6 12a9.6 9.6 0 1 1-19.2 0 9.6 9.6 0 1 1 19.2 0ZM7.7 12l3 3 5.8-6'}));
  status.replaceChildren(icon,count ? count+' flagged' : 'Ready to print');
  status.disabled = !count;
  status.classList.toggle('problem',!!count);
  status.title = count ? 'Review flagged stickers' : 'All stickers on this page are inside the safe area with no overlaps';
  $('.foot').classList.toggle('alert',problem(current));
  const warning = describe(current,compact.matches);
  if ($('#warning').textContent !== warning) $('#warning').textContent = warning;
  $('#warning').title = describe(current);
  setPageState($('#pages').children[project.pages.indexOf(sheet)],sheet,issues);
  refreshList();
  draw();
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function select(page,s,remember=true) {
  const changed = page!==sheet;
  const oldPage = sheet;
  if (changed && oldPage) $('#pages').children[project.pages.indexOf(oldPage)].setAttribute('aria-pressed',false);
  sheet = page;
  item = s;
  if (changed) {
    buildList();
    flaggedOnly = false;
    mode('geometry');
    $('#list').scrollTop = 0;
  }
  if (compact.matches && main.classList.contains('browsing')) {
    closeList();
    flaggedOnly = false;
  }
  if (flaggedOnly && !problem(issues[byIndex(item)])) flaggedOnly = false;
  render();
  if (!compact.matches) $('#list button[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  if (remember && !$('header').classList.contains('dirty')) persist();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  sheet = null;
  buildPages();
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0],false);
}

function record(before) {
  historyStack.push(before);
  if (historyStack.length > 80) historyStack.shift();
  $('header').classList.add('dirty');
  $('#undo').disabled = false;
}

function undo() {
  if (!historyStack.length || gesture) return;
  restore(historyStack.pop());
  $('header').classList.add('dirty');
  $('#toast').hidden = true;
}

function notify(text) {
  const toast = $('#toast');
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,2100);
}

function persist() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    return true;
  } catch {
    $('header').classList.add('dirty');
    notify('Browser storage unavailable. Export JSON to keep your changes.');
    return false;
  }
}

function save() {
  if (!persist()) return;
  $('header').classList.remove('dirty');
  notify('Saved in this browser');
}

function rotate(degrees) {
  record(snapshot());
  item.rotation = (item.rotation + degrees) % 360;
  render();
}

const directions = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
function nudge(key) {
  const step = parseFloat($('#step').value);
  const [dx,dy] = directions[key];
  record(snapshot());
  if (dx) item.x = +(item.x+dx*step).toFixed(9);
  if (dy) item.y = +(item.y+dy*step).toFixed(9);
  render();
}

form.addEventListener('input',e=>{
  const f = e.target;
  if (!f.matches('input') || !f.validity.valid) return;
  const value = f.type === 'number' ? f.valueAsNumber : f.value;
  if (item[f.name] === value) return;
  if (editing !== f) record(snapshot());
  editing = f;
  item[f.name] = value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f = e.target;
  if (!f.matches('input')) return;
  if (!f.validity.valid) {
    f.value = item[f.name];
    notify(f.min ? 'Enter a size of at least 0.1 mm.' : 'Enter a number.');
  }
  editing = null;
});
form.addEventListener('keydown',e=>{
  if (e.key === 'Enter' && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
form.onsubmit = e=>e.preventDefault();

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (!target || e.button !== 0 || gesture) return;
  document.activeElement.blur();
  // Drag the selected sticker even when another sticker fully covers it.
  // A tap without a drag cycles through the artwork under the pointer.
  const stack = [...new Set(document.elementsFromPoint(e.clientX,e.clientY)
    .map(el=>el.closest('#paper [data-id]')?.dataset.id).filter(id=>id!==undefined))];
  const index = stack.indexOf(item.id);
  const tapped = sheet.stickers.find(s=>s.id===stack[(index+1)%stack.length]);
  paper.setPointerCapture(e.pointerId);
  select(sheet,index < 0 ? tapped : item);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),tapped};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  const p = point(e);
  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
});
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (gesture.x !== item.x || gesture.y !== item.y) record(gesture.before);
  else if (gesture.tapped !== item) select(sheet,gesture.tapped);
  gesture = null;
  paper.classList.remove('dragging');
});

document.addEventListener('keydown',e=>{
  if (gesture) return;
  if (e.key === 'Escape') {
    if ($('details').open) {
      $('details').open = false;
      $('summary').focus();
    } else if (main.classList.contains('browsing')) closeList();
    else if (e.target.matches('input')) e.target.blur();
    else mode('geometry');
  }
  if ((e.ctrlKey || e.metaKey) && ['z','s'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    document.activeElement.blur();
    if (e.key.toLowerCase() === 's') save();
    else undo();
  } else if (directions[e.key] && !e.target.closest('input,select,details,#pages,nav') && !e.altKey && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    nudge(e.key);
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
  $('#fix').onclick = findSpace;
  $('#status').onclick = ()=>showList(true);
  $('#picker').onclick = ()=>showList(false);
  $('#filter').onclick = ()=>{
    flaggedOnly = !flaggedOnly;
    refreshList();
    $('#list').scrollTop = 0;
  };
  $('#closeList').onclick = closeList;
  $('#typeMode').onclick = ()=>mode(props.dataset.mode==='wording' ? 'geometry' : 'wording');
  $('#moveMode').onclick = ()=>mode(props.dataset.mode==='move' ? 'geometry' : 'move');
  for (const b of document.querySelectorAll('[data-move]')) b.onclick = ()=>nudge(b.dataset.move);
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>{
    const portable = {...project,selection:{page:sheet.id,sticker:item.id}};
    download(project.name + '.json','application/json',JSON.stringify(portable,null,2));
  };
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      const {selection,...data} = next;
      record(snapshot());
      restore({project:data,page:selection?.page,sticker:selection?.sticker});
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('pointerdown',()=>$('#toast').hidden = true);
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('details').open = false;
  });
  $('details').onfocusout = e=>{
    if (e.relatedTarget && !$('details').contains(e.relatedTarget)) $('details').open = false;
  };
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
  new ResizeObserver(()=>draw()).observe(paper);
  compact.onchange = ()=>{
    closeList();
    mode('geometry');
    render();
  };
}

start().catch(error=>{
  console.error(error);
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
