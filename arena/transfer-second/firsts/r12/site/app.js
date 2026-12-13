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

const redoStack = [], lastItem = new Map();
const board = $('.board'), frame = $('#frame'), zoom = $('#zoom');
let savedProject, diagnostics = [];

function preview(s) {
  const angle = s.rotation * Math.PI / 180;
  const c = Math.abs(Math.cos(angle)), d = Math.abs(Math.sin(angle));
  const w = c*s.width + d*s.height, h = d*s.width + c*s.height;
  const thumb = svg('svg',{viewBox:'0 0 '+w+' '+h,'aria-hidden':'true'});
  thumb.append(artwork({...s,x:(w-s.width)/2,y:(h-s.height)/2}));
  return thumb;
}

// Use the physical sheet as the origin of both scales.
function ruler() {
  if (!item) return;
  const r = $('#ruler');
  const scale = paper.getBoundingClientRect().width / 210;
  if (!scale) return;
  const w = 210*scale,h = 297*scale;
  const ticks = [];
  for (const vertical of [true,false]) {
    const size = vertical ? 297 : 210;
    const units = scale > 1.7 ? 20 : 50;
    for (let i=0;i<=size;i+=5) {
      const pos = i*scale, big = i%units===0;
      const len = big?7:i%10===0?4:2;
      ticks.push(vertical?'M-3 '+pos+'h-'+len:'M'+pos+' -3v-'+len);
    }
  }
  r.setAttribute('viewBox','-26 -26 '+(w+42)+' '+(h+42));
  r.replaceChildren(svg('path',{stroke:'#939eb1','stroke-width':1,d:ticks.join(' ')}));
  const points = bounds(item).corners;
  for (const vertical of [true,false]) {
    const coords = points.map(p=>p[vertical?1:0]);
    const max = vertical ? 297 : 210;
    const start = Math.max(0,Math.min(...coords));
    const end = Math.min(max,Math.max(...coords));
    if(end > start) r.append(svg('path',{stroke:'#304ada','stroke-width':2.7,d:vertical?'M-4 '+(start*scale)+' V'+end*scale:'M'+(start*scale)+' -4 H'+end*scale}));
    const units = scale > 1.7 ? 20 : 50;
    for(let i=0;i<=max;i+=units){
      if(vertical && !i) continue;
      const pos = i*scale;
      r.append(svg('text',{x:vertical?-15:pos,y:vertical?pos:-14,'text-anchor':'middle','dominant-baseline':'middle','font-size':10,fill:'#596475',transform:vertical?'rotate(-90 -15 '+pos+')':''},i));
    }
  }
}

function listButton(parent,i,fn) {
  let b = parent.children[i];
  if(!b) {
    b=document.createElement('button');
    parent.append(b);
  }
  b.onclick=fn;
  return b;
}
function trim(parent,length) {
  while(parent.children.length>length) parent.lastElementChild.remove();
}

function drawList() {
  const list=$('#list');
  trim(list,sheet.stickers.length);
  sheet.stickers.forEach((s,i)=>{
    const b=listButton(list,i,()=>select(sheet,s));
    const title=s.text||'Untitled';
    const detail=s.date||s.width+' × '+s.height+' mm';
    const flag=diagnostics[i];
    b.setAttribute('aria-pressed',s===item);
    b.setAttribute('aria-description',flag||('Sticker '+(i+1)));
    b.title=title+' · '+detail+(flag?' · '+flag:'');
    b.classList.toggle('flagged',!!flag);
    const chip=svg('svg',{viewBox:'0 0 40 40',class:'chip','aria-hidden':'true'});
    chip.append(svg('rect',{width:40,height:40,rx:7,fill:s.color}),motif(s,20,20,27));
    const copy=document.createElement('span');
    copy.className='copy';
    const text=document.createElement('b'),date=document.createElement('span');
    text.textContent=title;
    date.textContent=detail;
    copy.append(text,date);
    const mark=document.createElement('span');
    mark.className='mark';
    mark.textContent=flag?'!':String(i+1).padStart(2,'0');
    b.replaceChildren(chip,copy,mark);
  });
}

function drawSheet() {
  const layer=svg('g',{'aria-hidden':'true'});
  const guides=svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8492a6','stroke-width':.42,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i)=>{
    const art=artwork(s);
    art.setAttribute('data-id',s.id);
    layer.append(art);
    if (!diagnostics[i] && s!==item) return;
    const rect={transform:transform(s),x:-1,y:-1,width:s.width+2,height:s.height+2,rx:1.5,'vector-effect':'non-scaling-stroke'};
    if (s===item) guides.append(svg('rect',{...rect,stroke:'white','stroke-width':4}));
    guides.append(svg('rect',{...rect,stroke:diagnostics[i]?'#cb2a09':'#243cef','stroke-width':s===item?2:1.7,'stroke-dasharray':s===item?'none':'4 2'}));
    if (diagnostics[i]) {
      const marker=svg('g',{transform:transform(s)+' translate('+s.width+' 0)'});
      marker.append(svg('circle',{r:4,fill:'#b9290a',stroke:'white','stroke-width':.6}),svg('path',{d:'M0 -2.2V.3M0 1.6v.2',stroke:'white','stroke-linecap':'round','stroke-width':1}));
      guides.append(marker);
    }
  });
  paper.replaceChildren(layer,guides);
  paper.setAttribute('aria-label',sheet.name+' A4 sheet. '+(item.text||'Untitled')+' '+item.date+' selected. Arrow keys move 1 mm. Shift moves 0.1 mm.');
  ruler();
}

function updateHistory() {
  for (const [id,stack,label] of [['#undo',historyStack,'Undo'],['#redo',redoStack,'Redo']]) {
    const last=stack.at(-1);
    $(id).disabled=!last;
    $(id).title=last?label+' '+last.action:label;
  }
}
function dirty(value) {
  $('#project').classList.toggle('dirty',value);
  $('#save').classList.toggle('dirty',value);
}
function render(activeField) {
  diagnostics=inspect();
  const count=diagnostics.filter(Boolean).length, index=sheet.stickers.indexOf(item);
  const total=project.pages.reduce((n,p)=>n+p.stickers.length,0);
  $('#project').textContent=$('#name').textContent=project.name;
  $('#total').textContent=project.pages.length+' sheets · '+total+' stickers';
  $('#count').textContent=sheet.stickers.length;
  $('#number').textContent='#'+String(index+1).padStart(2,'0');
  $('#status').textContent=count?count+' flagged':'Ready';
  $('#status').disabled=!count;
  $('#status').title=count?'Select next flagged sticker':'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  if(!gesture) $('#warning').textContent=diagnostics[index];
  $('#download').title='Download '+sheet.name+' as A4 SVG';
  $('#print').title='Print '+sheet.name+' · A4 portrait · 100% · No margins';
  trim($('#pages'),project.pages.length);
  project.pages.forEach((p,i)=>{
    const tab=listButton($('#pages'),i,()=>select(p,p.stickers.find(s=>s.id===lastItem.get(p.id))||p.stickers[0]));
    tab.textContent=p.name;
    tab.setAttribute('aria-pressed',p===sheet);
  });
  drawList();
  drawSheet();
  $('#proof').replaceChildren(preview(item));
  for (const f of form.querySelectorAll('input')) if(f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
  updateHistory();
}

function reveal() {
  const art=paper.firstElementChild.children[sheet.stickers.indexOf(item)];
  const a=art.getBoundingClientRect(),b=board.getBoundingClientRect();
  if(a.left<b.left || a.right>b.right) board.scrollLeft+=(a.left+a.right-b.left-b.right)/2;
  if(a.top<b.top || a.bottom>b.bottom) board.scrollTop+=(a.top+a.bottom-b.top-b.bottom)/2;
}

function select(page,s,fromPaper=false) {
  sheet=page;
  item=s;
  lastItem.set(sheet.id,s.id);
  render();
  const row=$('#list [aria-pressed=true]');
  row.scrollIntoView({block:'nearest',inline:'nearest'});
  $('#pages [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  if(!fromPaper) reveal();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data) {
  project=data.project;
  const page=project.pages.find(p=>p.id===data.page)||project.pages[0];
  select(page,page.stickers.find(s=>s.id===data.sticker)||page.stickers[0]);
}
function record(before,action) {
  historyStack.push({...before,action});
  if(historyStack.length>80) historyStack.shift();
  redoStack.length=0;
  dirty(true);
  updateHistory();
}
function historyStep(from,to,verb) {
  if(!from.length || gesture) return;
  const previous=from.pop();
  const current=snapshot();
  if(previous.action!=='import') {
    current.page=previous.page;
    current.sticker=previous.sticker;
  }else lastItem.clear();
  to.push({...current,action:previous.action});
  restore(previous);
  dirty(savedProject!==JSON.stringify(project));
  notify(verb+' '+previous.action+' · '+sheet.name);
}
function undo(){historyStep(historyStack,redoStack,'Undid')}
function redo(){historyStep(redoStack,historyStack,'Redid')}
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
    savedProject=JSON.stringify(project);
    dirty(false);
    notify('Saved all sheets in this browser');
  } catch {
    notify('Storage unavailable. Use Project → Export JSON.');
  }
}
function rotate(degrees) {
  record(snapshot(),'rotation');
  item.rotation=(item.rotation+degrees)%360;
  render();
  reveal();
}

const directions={ArrowUp:['y',-1],ArrowDown:['y',1],ArrowRight:['x',1],ArrowLeft:['x',-1]};
function nudge(key,amount=1) {
  const [coord,delta]=directions[key];
  record(snapshot(),'move');
  item[coord]=Number((item[coord]+delta*amount).toFixed(12));
  render();
  reveal();
}

form.addEventListener('focusin',e=>{
  if(e.target.matches('input')) fieldStart=snapshot();
});
form.addEventListener('input',e=>{
  const f=e.target;
  if(!f.validity.valid) return;
  const value=f.type==='number'?f.valueAsNumber:f.value;
  if(item[f.name]===value) return;
  if(fieldStart) {
    record(fieldStart,f.name+' edit');
    fieldStart=null;
  }
  item[f.name]=value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if(f.matches('input')) {
    if(!f.validity.valid) notify('Kept '+f.name+' at '+item[f.name]+(f.name==='rotation'?'°':' mm'));
    f.value=item[f.name];
    reveal();
  }
  fieldStart=null;
});
form.addEventListener('keydown',e=>{
  if(e.key==='Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
let pan;
paper.addEventListener('pointerdown',e=>{
  const target=e.target.closest('[data-id]');
  if(e.button!==0 || gesture || pan) return;
  if(!target) {
    if(board.classList.contains('enlarged')) {
      pan={id:e.pointerId,x:e.clientX+board.scrollLeft,y:e.clientY+board.scrollTop};
      paper.setPointerCapture(e.pointerId);
    }
    return;
  }
  document.activeElement.blur();
  const selected=sheet.stickers.find(s=>s.id===target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,true);
  gesture={id:e.pointerId,start:point(e),client:[e.clientX,e.clientY],x:item.x,y:item.y,before:snapshot()};
});
paper.addEventListener('pointermove',e=>{
  if(pan?.id===e.pointerId) {
    board.scrollLeft=pan.x-e.clientX;
    board.scrollTop=pan.y-e.clientY;
    return;
  }
  if(e.pointerId!==gesture?.id) return;
  if(!gesture.moving && Math.hypot(e.clientX-gesture.client[0],e.clientY-gesture.client[1])<(e.pointerType==='touch'?4:1)) return;
  gesture.moving=true;
  paper.classList.add('dragging');
  const p=point(e);
  const x=Number((gesture.x+Math.round((p.x-gesture.start.x)*10)/10).toFixed(12));
  const y=Number((gesture.y+Math.round((p.y-gesture.start.y)*10)/10).toFixed(12));
  if(x===item.x && y===item.y) return;
  item.x=x;
  item.y=y;
  render();
});
function endGesture(cancel=false) {
  if(!gesture) return;
  if(cancel){
    item.x=gesture.x;item.y=gesture.y;render();
  }else if(gesture.x!==item.x || gesture.y!==item.y) record(gesture.before,'drag');
  gesture=null;
  $('#warning').textContent=diagnostics[sheet.stickers.indexOf(item)];
  paper.classList.remove('dragging');
}
paper.addEventListener('pointercancel',e=>{if(e.pointerId===gesture?.id)endGesture(true)});
paper.addEventListener('lostpointercapture',e=>{
  if(e.pointerId===pan?.id) pan=null;
  if(e.pointerId===gesture?.id) endGesture();
});
document.addEventListener('keydown',e=>{
  if(e.isComposing) return;
  if(e.key==='Escape') {
    $('details').open=false;
    endGesture(true);
  }
  if(gesture || !item) return;
  if(e.target===paper && Object.hasOwn(directions,e.key)) {
    e.preventDefault();
    return nudge(e.key,e.shiftKey?.1:1);
  }
  const key=e.key.toLowerCase();
  if(!(e.ctrlKey || e.metaKey) || !['z','y','s'].includes(key)) return;
  if(e.target.matches('input') && key!=='s' && !fieldStart) return;
  e.preventDefault();
  document.activeElement.blur();
  if(key==='s') save();
  else if(key==='y'||e.shiftKey) redo();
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
  savedProject=JSON.stringify(project);
  $('#redo').onclick=redo;
  for(const button of form.querySelectorAll('[data-arrow]')) button.onclick=()=>nudge(button.dataset.arrow);
  $('#status').onclick=()=>{
    const i=sheet.stickers.indexOf(item);
    for(let j=1;j<=diagnostics.length;j++){
      const next=(i+j)%diagnostics.length;
      if(diagnostics[next]) return select(sheet,sheet.stickers[next]);
    }
  };
  zoom.onclick=()=>{
    const enlarged=board.classList.toggle('enlarged');
    zoom.setAttribute('aria-pressed',enlarged);
    zoom.setAttribute('aria-label',zoom.title=enlarged?'Fit sheet':'Zoom in');
    reveal();
  };
  new ResizeObserver(()=>{ruler(); if(!gesture) reveal()}).observe(paper);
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
      lastItem.clear();
      restore({project:next});
      notify('Imported '+project.pages.length+' sheets · Save to keep');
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
