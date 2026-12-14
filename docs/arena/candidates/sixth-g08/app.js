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

// The four corners returned by bounds are in column order. Compare each
// vertex with the four finite edges of the other rectangle, in both directions.
function clearance(a,b) {
  let shortest = Infinity, points;
  for (const [from,to] of [[a,b],[b,a]]) {
    for (const [i,j] of [[0,1],[1,3],[3,2],[2,0]]) {
      const [x,y] = to.corners[i], dx=to.corners[j][0]-x, dy=to.corners[j][1]-y;
      for (const [u,v] of from.corners) {
        const t = Math.max(0, Math.min(1, ((u-x)*dx + (v-y)*dy)/(dx*dx+dy*dy)));
        const q=x+t*dx, r=y+t*dy, length=Math.hypot(u-q,v-r);
        if(length < shortest) {
          shortest=length;
          points=[u,v,q,r];
        }
      }
    }
  }
  return {gap:shortest,points};
}

const mm = value => value > 1e-7 && value < .01 ? '<0.01 mm' : +(value.toFixed(2)) + ' mm';
const titleOf = s => s.text || 'Untitled';
const identify = (s,i) => '#' + (i+1) + ' ' + titleOf(s) + (s.date ? ' · '+s.date : '');
function inspect() {
  const boxes = sheet.stickers.map(bounds);
  const pairs = [], rows = boxes.map(({corners}) => {
    const x=corners.map(p=>p[0]), y=corners.map(p=>p[1]);
    const edges = [5-Math.min(...x), Math.max(...x)-205, 5-Math.min(...y), Math.max(...y)-292];
    const outside=edges.map((d,i)=> d>1e-7 ? ['left','right','top','bottom'][i]+' '+mm(d) : '').filter(Boolean);
    return {outside,overlap:[],close:[],near:[]};
  });
  for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++) {
    const hit=intersects(boxes[i],boxes[j]);
    const pair=hit ? {i,j,kind:'overlap'} : {i,j,...clearance(boxes[i],boxes[j])};
    if(!hit) pair.kind=pair.gap>1e-7 && pair.gap<5-1e-7 ? 'close':'near';
    rows[i][pair.kind].push({...pair,other:j});
    rows[j][pair.kind].push({...pair,other:i});
    if(pair.kind!=='near') pairs.push(pair);
  }
  rows.forEach(row=>{
    row.kind=row.outside.length||row.overlap.length ? 'problem':row.close.length ? 'close':'ok';
    row.close.sort((a,b)=>a.gap-b.gap);
    row.near.sort((a,b)=>a.gap-b.gap);
  });
  return {rows,pairs};
}

function button(label, selected, action) {
  const node = document.createElement('button');
  node.type='button';
  node.textContent = label;
  if(selected!==null) node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}
function span(cls,text) {
  const node=document.createElement('span');
  node.className=cls;
  node.textContent=text;
  return node;
}
function chip(s) {
  const node = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  node.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return node;
}
function summary(s,i,active=false) {
  const copy=span('copy',''), number=span('num','#'+(i+1)+' ');
  if(active) number.id='number';
  const title=span('name',titleOf(s));
  title.prepend(number);
  const detail=span('detail',s.date || s.width+' × '+s.height+' mm');
  copy.append(title,detail);
  return [chip(s),copy];
}
function draw(pairs,rows,index) {
  const layer=svg('g');
  const guides=svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  const defs=svg('defs');
  const hatch=svg('pattern',{id:'hatch',width:5,height:5,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'});
  hatch.append(svg('rect',{width:5,height:5,fill:'#ffe8d4',opacity:.76}),svg('rect',{width:2,height:5,fill:'#c33516'}));
  defs.append(hatch);
  const stroke={'vector-effect':'non-scaling-stroke'};
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#919bad','stroke-width':.85,'stroke-dasharray':'3 3',...stroke}));
  sheet.stickers.forEach((s,i)=>{
    const art=artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',identify(s,i));
    art.setAttribute('role','img');
    layer.append(art);
    const kind=rows[i].kind;
    if (kind!=='ok') guides.append(svg('rect',{transform:transform(s),width:s.width,height:s.height,rx:.6,
      stroke:kind==='problem'?'#dc2d0e':'#a86008','stroke-width':kind==='problem'?2:1.3,'stroke-dasharray':'4 2',...stroke}));
  });
  for(const pair of pairs) {
    const {i,j}=pair;
    if(pair.kind==='overlap') {
      const a=sheet.stickers[i], b=sheet.stickers[j];
      const clip=svg('clipPath',{id:'area-'+i+'-'+j});
      clip.append(svg('rect',{transform:transform(a),width:a.width,height:a.height}));
      defs.append(clip);
      const g=svg('g',{'clip-path':'url(#area-'+i+'-'+j+')'});
      g.append(svg('rect',{transform:transform(b),width:b.width,height:b.height,fill:'url(#hatch)'}));
      guides.append(g);
    } else if(i===index||j===index) {
      const [x1,y1,x2,y2]=pair.points;
      guides.append(svg('line',{x1,y1,x2,y2,stroke:'#ab5e00','stroke-width':3,'stroke-linecap':'round',...stroke}));
    }
  }
  const outline=svg('g',{transform:transform(item)});
  for(const [color,width] of [['white',4],['#233fe0',2]]) {
    outline.append(svg('rect',{x:-1.45,y:-1.45,width:item.width+2.9,height:item.height+2.9,rx:1,stroke:color,'stroke-width':width,...stroke}));
  }
  for(const x of [-1.45,item.width+1.45])for(const y of [-1.45,item.height+1.45]) {
    outline.append(svg('circle',{cx:x,cy:y,r:1.4,fill:'white',stroke:'#233fe0','stroke-width':1.5,...stroke}));
  }
  guides.append(outline);
  paper.replaceChildren(defs,layer,guides);
  paper.setAttribute('aria-label',sheet.name+' · A4 sheet · '+identify(item,index)+' selected. Arrow keys move by 1 mm.');
}

function report(row) {
  const warning=$('#warning');
  const issues=[];
  if (row.outside.length) issues.push({title:'Outside 5 mm safe area',detail:row.outside.join(' · ')});
  const relations=[...row.overlap,...row.close];
  if (!relations.length && !issues.length && row.near.length) relations.push(row.near[0]);
  for(const {other,kind,gap} of relations) {
    const otherItem=sheet.stickers[other];
    const kindText=kind==='overlap' ? 'Overlaps' : gap<1e-7 ? 'Edge to edge with' : mm(gap)+' gap to';
    issues.push({title:kindText+' #'+(other+1),other:otherItem,
      detail:titleOf(otherItem)+(otherItem.date?' · '+otherItem.date:'')});
  }
  if(!issues.length) issues.push({title:'Inside safe area',detail:'5 mm inset'});
  warning.className=row.kind;
  const messages=issues.map(({title,detail,other})=>{
    const m=other?button('',null,()=>{
      select(sheet,other);
      $('#list [aria-pressed=true]').focus({preventScroll:true});
    }):document.createElement('div');
    m.className='message';
    m.title=title+' · '+detail;
    m.append(span('cause',title),span('related',detail));
    if(other)m.append(span('jump','›'));
    return m;
  });
  warning.replaceChildren(...messages);
  warning.scrollLeft=0;
  warning.scrollTop=0;
}

let flagged=[];
function render(activeField) {
  const {rows,pairs} = inspect();
  const index = sheet.stickers.indexOf(item);
  const errors=rows.filter(r=>r.kind==='problem').length;
  flagged=sheet.stickers.filter((s,i)=>rows[i].kind!=='ok');
  const close=flagged.length-errors;
  $('#project').textContent = project.name;
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#status').textContent = [errors?errors+' flagged':'',close?close+' close':''].filter(Boolean).join(' · ') || 'Ready to print';
  $('#issues').className=errors?'problem':close?'close':'ok';
  $('#issues').disabled=!flagged.length;
  $('#issues').title=flagged.length?'Next issue · Close means a gap under 5 mm':'Inside safe area, no overlaps';
  $('#identity').replaceChildren(...summary(item,index,true));
  $('#identity').title=identify(item,index);
  report(rows[index]);
  const pages=$('#pages');
  if(pages.owner!==project){
    pages.owner=project;
    pages.replaceChildren(...project.pages.map(page => button(page.name,page===sheet,()=>{if(page!==sheet)select(page,lastOnPage.get(page)||page.stickers[0])})));
  }
  project.pages.forEach((p,i)=>pages.children[i].setAttribute('aria-pressed',p===sheet));
  draw(pairs,rows,index);
  const list=$('#list');
  if(list.owner!==sheet) {
    list.owner=sheet;
    list.replaceChildren(...sheet.stickers.map(s=>button('',s===item,()=>select(sheet,s))));
  }
  sheet.stickers.forEach((s,i)=>{
    const row=list.children[i], kind=rows[i].kind;
    row.setAttribute('aria-pressed',s===item);
    row.className=kind;
    row.replaceChildren(...summary(s,i));
    const badge=kind==='problem'?'!':kind==='close'?'↔':'';
    const status=kind==='problem'? (rows[i].outside.length?'Outside safe area':'Overlap') :kind==='close'? mm(rows[i].close[0].gap)+' gap':'';
    if (badge) {
      const mark=span('badge',badge);
      mark.setAttribute('aria-hidden','true');
      row.append(mark,span('sr-only',status));
    }
    row.title=identify(s,i)+(status?' · '+status:'');

  });
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

// Keep navigation on a clean project durable without committing unfinished changes.
const lastOnPage=new WeakMap();
function select(page,s,resuming=false) {
  $('#toast').hidden=true;
  sheet=page;
  item=s;
  lastOnPage.set(page,s);
  if (!resuming && !$('#project').classList.contains('dirty')) {
    try { localStorage.setItem(storage,JSON.stringify({project,page:sheet.id,sticker:item.id})); }
    catch { $('#project').classList.add('dirty'); }
  }
  render();
  const list=$('#list'), row=list.children[sheet.stickers.indexOf(item)];
  const {top,bottom}=row.getBoundingClientRect(), viewport=list.getBoundingClientRect();
  if(top<viewport.top)list.scrollTop+=top-viewport.top-2;
  if(bottom>viewport.bottom)list.scrollTop+=bottom-viewport.bottom+2;
  const active=$('#pages [aria-pressed=true]');
  if (active) {
    const parent=$('#pages'), a=active.getBoundingClientRect(), p=parent.getBoundingClientRect();
    if(a.left<p.left)parent.scrollLeft+=a.left-p.left-3;
    if(a.right>p.right)parent.scrollLeft+=a.right-p.right+3;
  }
}

function nudge(dx,dy) {
  record(snapshot(),'move');
  item.x+=dx;
  item.y+=dy;
  render();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0],true);
}

function nameUndo() {
  const previous=historyStack.at(-1);
  $('#undo').disabled=!previous;
  $('#undo').title=previous?'Undo '+previous.label+' (Ctrl or ⌘ + Z)':'Undo (Ctrl or ⌘ + Z)';
}

function record(before,action='edit') {
  const page=before.project.pages.find(p=>p.id===before.page);
  const i=page.stickers.findIndex(s=>s.id===before.sticker);
  before.label=action==='import'?'project import':action+' · '+identify(page.stickers[i],i);
  $('#toast').hidden=true;
  historyStack.push(before);
  if (historyStack.length > 80) historyStack.shift();
  $('#project').classList.add('dirty');
  nameUndo();
}

function undo() {
  if (!historyStack.length) return;
  const before=historyStack.pop();
  restore(before);
  nameUndo();
  notify('Undid '+before.label,'Undone');
  $('#project').classList.add('dirty');
}

function notify(text,short) {
  const toast = $('#toast');
  toast.hidden = false;
  const compact=short && matchMedia('(max-width:760px)').matches;
  toast.classList.toggle('compact',!!compact);
  toast.textContent = compact ? short : text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,2100);
}

function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    $('#project').classList.remove('dirty');
    notify('Saved · '+sheet.name+' · #'+(sheet.stickers.indexOf(item)+1),'Saved');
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
    record(fieldStart,f.name);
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
  paper.focus({preventScroll:true});
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,start:point(e),screenX:e.clientX,screenY:e.clientY,x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX-gesture.screenX,e.clientY-gesture.screenY)<2) return;
  gesture.moved=true;
  const p = point(e);
  const x = p.x===gesture.start.x ? gesture.x : Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = p.y===gesture.start.y ? gesture.y : Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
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
  if (e.isComposing) return;
  if (e.key === 'Escape' && $('details').open) {
    $('details').open = false;
    $('summary').focus();
  }
  const direction={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if (direction && !gesture && !e.metaKey && !e.altKey && !e.ctrlKey &&
      (e.target===paper || e.target.closest('#list button,#nudge button'))) {
    e.preventDefault();
    nudge(...direction);
    return;
  }
  if (gesture || !(e.ctrlKey || e.metaKey) || !['z','s'].includes(e.key.toLowerCase())) return;
  e.preventDefault();
  const active=document.activeElement;
  active.blur();
  if (e.key.toLowerCase() === 's') save();
  else undo();
  const next=active.isConnected ? active : $('#list [aria-pressed=true]');
  next?.focus({preventScroll:true});
  if (next?.matches('input')) next.select();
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
  const mobile=matchMedia('(max-width: 760px)');
  function arrange() {
    const arrows=[$('#left'),$('#right')];
    if (mobile.matches) {
      $('.inventory').append($('#nudge'));
      $('#toggle').before(...arrows);
    } else {
      $('.properties').append($('#nudge'));
      $('.rotation').append(...arrows);
    }
  }
  arrange();
  mobile.addEventListener('change',arrange);
  $('#toggle').onclick=()=>{
    const show=$('.properties').classList.toggle('show-text');
    $('#toggle').textContent=show?'Size':'Text';
    $('#toggle').setAttribute('aria-expanded',show);
  };
  for (const b of document.querySelectorAll('#nudge button')) b.onclick=()=>nudge(...b.dataset.dir.split(',').map(Number));
  $('#issues').onclick=()=>{
    const index=sheet.stickers.indexOf(item);
    const next=flagged.find(s=>sheet.stickers.indexOf(s)>index) || flagged[0];
    if (next) select(sheet,next);
  };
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
      record(snapshot(),'import');
      const {selection,...data}=next;
      restore({project:data,page:selection?.page,sticker:selection?.sticker});
      notify('Imported · '+sheet.name+' · #'+(sheet.stickers.indexOf(item)+1),'Imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) {
      $('details').open = false;
      if(e.target.closest('.menu')) $('summary').focus({preventScroll:true});
    }
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
