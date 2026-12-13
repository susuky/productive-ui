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

// Distance between the edges, not their axis-aligned bounding boxes.
// For disjoint polygons the closest points include a vertex of one of them.
function clearance(a,b) {
  let best = {distance:Infinity};
  function compare(verts,box,flip) {
    const [p,q,r,t] = box.corners;
    for (const [x,y] of verts) for (const [[u,v],[m,n]] of [[p,q],[q,t],[t,r],[r,p]]) {
      const dx = m-u, dy = n-v;
      const fraction = Math.max(0, Math.min(1, ((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
      const foot = [u + fraction*dx, v + fraction*dy];
      const distance = Math.hypot(x-foot[0],y-foot[1]);
      if (distance < best.distance) best = {distance, ends:flip ? [foot,[x,y]] : [[x,y],foot]};
    }
  }
  compare(a.corners,b,false);
  compare(b.corners,a,true);
  return best;
}

function inspect() {
  const boxes = sheet.stickers.map(bounds);
  const flags = boxes.map(box=>({
    unsafe:box.corners.some(([x,y])=>x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7),
    hits:[]
  }));
  let nearest;
  const index = sheet.stickers.indexOf(item);
  boxes.forEach((box,i)=>{
    for(let j=i+1;j<boxes.length;j++) {
      if (intersects(box,boxes[j])) {
        flags[i].hits.push(j);
        flags[j].hits.push(i);
      } else if (i===index || j===index) {
        const other = i===index ? j : i, gap = clearance(boxes[index],boxes[other]);
        if (!nearest || nearest.distance>gap.distance) nearest={...gap,other};
      }
    }
  });
  const flagged=flags.map(f=>f.unsafe || f.hits.length>0);
  return {index,boxes,flags,flagged,nearest};
}

function extent(box,[x,y]) {
  const projected = box.corners.map(([u,v])=>u*x+v*y);
  return [Math.min(...projected),Math.max(...projected)];
}

// Sweep the selected rectangle along its own and its neighbours' axes.
// A sticker blocks a segment of each ray. Skip the union of those segments.
function placement({boxes,index},gap) {
  const moving = boxes[index], others=boxes.filter((_,i)=>i!==index);
  const [left,right] = extent(moving,[1,0]), [top,bottom] = extent(moving,[0,1]);
  const minX=5-left, maxX=205-right, minY=5-top, maxY=292-bottom;
  if (maxX<minX-1e-7 || maxY<minY-1e-7) return null;
  const x=Math.min(maxX,Math.max(minX,0)), y=Math.min(maxY,Math.max(minY,0));
  const obstacles=others.map(other=>[...moving.axes,...other.axes].map(axis=>{
    const [a,b]=extent(moving,axis), [c,d]=extent(other,axis);
    return {axis,lo:c-b-gap,hi:d-a+gap};
  }));
  const directions = [[1,0],[0,1],[1,1],[1,-1],...boxes.flatMap(b=>b.axes)];
  let best;
  function sweep(dx,dy) {
    let t=0;
    const intervals=[];
    for (const obstacle of obstacles) {
      let enter=-Infinity, exit=Infinity;
      for (const {axis:[u,v],lo,hi} of obstacle) {
        const speed=dx*u+dy*v, start=x*u+y*v;
        if (Math.abs(speed)<1e-10) {
          if (start<=lo+1e-8 || start>=hi-1e-8) {exit=-Infinity;break}
        } else {
          const a=(lo-start)/speed, b=(hi-start)/speed;
          enter=Math.max(enter,Math.min(a,b));
          exit=Math.min(exit,Math.max(a,b));
        }
      }
      if (enter<exit) intervals.push([enter,exit]);
    }
    intervals.sort((a,b)=>a[0]-b[0]);
    for (const [a,b] of intervals) if (t>a+1e-8 && t<b) t=b;
    const tx=x+t*dx, ty=y+t*dy;
    if (tx<minX-1e-7 || tx>maxX+1e-7 || ty<minY-1e-7 || ty>maxY+1e-7) return;
    const distance=Math.hypot(tx,ty);
    if (!best || distance<best.distance) best={distance,x:+(item.x+tx).toFixed(8),y:+(item.y+ty).toFixed(8)};
  }
  for (const [dx,dy] of directions) {sweep(dx,dy);sweep(-dx,-dy)}
  return best;
}

const list=$('#list'), pages=$('#pages'), board=$('.board');
const redoStack=[];
const mobile=matchMedia('(max-width:820px)');
let report, saved, recalled=new Map(), fieldChanged=false;
const titleOf=s=>s.text || 'Untitled';
const describe=i=> {
  const s=sheet.stickers[i];
  return '#' + (i+1) + ' ' + titleOf(s) + (s.date?' · '+s.date:'');
};
const mm=n=>n>1e-7 && n<.01 ? '<0.01' : String(+n.toFixed(2));

function flagText(flag) {
  const issues = [];
  if (flag.unsafe) issues.push('Outside the 5 mm safe area');
  if (flag.hits.length) issues.push('Overlaps ' + flag.hits.map(describe).join(', '));
  return issues.join(' · ');
}
function chip(s) {
  const icon=svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  icon.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return icon;
}

function outline(s,color,weight,dash='',offset=.8) {
  return svg('rect',{transform:transform(s),x:-offset,y:-offset,width:s.width+2*offset,
    height:s.height+2*offset,rx:1,fill:'none',stroke:color,'stroke-width':weight,
    'vector-effect':'non-scaling-stroke','stroke-dasharray':dash||'none'});
}

function draw({flags,flagged,index,boxes,nearest}) {
  const defs=svg('defs'), layer=gesture ? paper.children[1] : svg('g');
  const guides=svg('g',{'pointer-events':'none','aria-hidden':'true',fill:'none'});
  const pattern=svg('pattern',{id:'stripe',patternUnits:'userSpaceOnUse',width:4,height:4,patternTransform:'rotate(40)'});
  pattern.append(svg('rect',{width:4,height:4,fill:'#fff','fill-opacity':.8}),svg('rect',{width:2,height:4,fill:'#da3419'}));
  const edge=svg('clipPath',{id:'edge'});
  edge.append(svg('path',{'clip-rule':'evenodd',d:'M0 0H210V297H0Z M5 5H205V292H5Z'}));
  defs.append(pattern,edge);
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8794ae','stroke-width':1,'vector-effect':'non-scaling-stroke','stroke-dasharray':'4 3'}));
  sheet.stickers.forEach((s,i)=>{
    if (gesture) {
      // Keep the original touched element attached through pointerup.
      if (i===index) layer.children[i].setAttribute('transform',transform(s));
    } else {
      const art=artwork(s);
      art.setAttribute('data-id',s.id);
      art.setAttribute('aria-label',describe(i));
      art.setAttribute('role','img');
      layer.append(art);
    }
    if (!flagged[i]) return;
    const mask=svg('clipPath',{id:'box'+i});
    mask.append(svg('rect',{transform:transform(s),width:s.width,height:s.height}));
    defs.append(mask);
    const shade=key=>{
      const region=svg('g',{'clip-path':'url(#'+key+')'});
      region.append(svg('rect',{transform:transform(s),width:s.width,height:s.height,fill:'url(#stripe)'}));
      guides.append(region);
    };
    if (flags[i].unsafe) shade('edge');
    for (const j of flags[i].hits) if (j<i) shade('box'+j);
    guides.append(outline(s,'white',3),outline(s,'#be2711',1.8,'5 3'));
  });
  if (nearest && !flagged[index]) {
    const [[x1,y1],[x2,y2]]=nearest.ends;
    guides.append(svg('line',{x1,y1,x2,y2,stroke:'#152eab','stroke-width':1.5,'vector-effect':'non-scaling-stroke'}));
    for (const [cx,cy] of nearest.ends) guides.append(svg('circle',{cx,cy,r:1.05,stroke:'#fff',fill:'#152eab','stroke-width':.4}));
  }
  guides.append(outline(item,'#fff',4,'',1),outline(item,flagged[index]?'#bc2a0b':'#253bd6',2,'',1));
  const handles=svg('g',{transform:transform(item)});
  const edgeSize=Math.min(2.8,Math.min(item.width,item.height)/4);
  for(const x of [0,item.width]) for(const y of [0,item.height]){
    handles.append(svg('rect',{x:x-edgeSize/2,y:y-edgeSize/2,width:edgeSize,height:edgeSize,rx:.45,
      fill:'#fff',stroke:'#2139bd','stroke-width':1.3,'vector-effect':'non-scaling-stroke'}));
  }
  guides.append(handles);
  if (gesture) {
    paper.firstElementChild.replaceWith(defs);
    paper.lastElementChild.replaceWith(guides);
  } else paper.replaceChildren(defs,layer,guides);
}

function span(className,tag='span') {
  const el=document.createElement(tag);
  el.className=className;
  return el;
}

// Keep keyboard focus and the list's scroll position while typing or dragging.
function updateRows({index,flags,flagged}) {
  if (list.children.length!==sheet.stickers.length) {
    list.replaceChildren(...sheet.stickers.map((_,i)=>{
      const row=document.createElement('button');
      const copy=span('copy');
      copy.append(span('title'),span('detail'));
      const flag=span('flag');
      flag.textContent='!';
      row.append(span('art'),copy,flag,span('serial'));
      row.onclick=()=>select(sheet,sheet.stickers[i]);
      return row;
    }));
  }
  sheet.stickers.forEach((s,i)=>{
    const row=list.children[i];
    row.setAttribute('aria-pressed',i===index);
    row.classList.toggle('problem',flagged[i]);
    row.title=describe(i)+(flagged[i]?' · '+flagText(flags[i]):'');
    row.setAttribute('aria-description',flagText(flags[i]));
    row.firstElementChild.replaceChildren(chip(s));
    row.querySelector('.title').textContent=titleOf(s);
    const detail=row.querySelector('.detail');
    detail.textContent=s.date || mm(s.width)+' × '+mm(s.height)+' mm';
    detail.dataset.number='#'+(i+1);
    row.querySelector('.serial').textContent='#'+(i+1);
  });
}

function updateStatus({flagged,flags,index,nearest}) {
  const total=flagged.filter(Boolean).length;
  const status=$('#status');
  const badge=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  badge.append(svg('path',{d:total?'M12 3 2 21H22L12 3ZM12 10v4m0 3v.1':'m5 12 5 5L20 6'}));
  const text=total ? total+' flagged' : 'Ready to print';
  status.disabled=!total;
  status.title=total ? 'Show next flagged sticker' : 'No overlaps or safe area issues';
  status.setAttribute('aria-label',text + (total?' · Next flagged sticker':''));
  status.replaceChildren(badge,text);
  status.classList.toggle('problem',!!total);
  const flag=flags[index], warning=$('#warning'), fix=$('#fix');
  $('#relation').classList.toggle('problem',flagged[index]);
  const caption=span('','b'), detail=span('to');
  if (flagged[index]) {
    caption.textContent=flag.unsafe?'Outside the 5 mm safe area':'Overlaps '+flag.hits.map(j=>'#'+(j+1)).join(', ');
    detail.textContent=flag.hits.length ? (flag.unsafe?'Overlaps ':'')+flag.hits.map(i=>{
      const s=sheet.stickers[i];
      return flag.hits.length===1 && !flag.unsafe ? titleOf(s)+(s.date?' · '+s.date:'') : describe(i);
    }).join(', ') : 'Keep all four corners inside the dashed line.';
  } else if (nearest) {
    caption.textContent=nearest.distance<1e-7 ? 'Edges touch · 0 mm gap' : mm(nearest.distance)+' mm gap';
    detail.textContent='To '+describe(nearest.other);
  } else {
    caption.textContent='Inside the 5 mm safe area';
    detail.textContent='No overlaps';
  }
  warning.replaceChildren(caption,detail);
  warning.scrollTop=0;
  warning.title=caption.textContent+' · '+detail.textContent;
  const crowded=nearest && nearest.distance<3-1e-7;
  fix.hidden=!flagged[index]&&!crowded;
  fix.textContent=flagged[index]?'Move clear':'Space 3 mm';
  fix.title=flagged[index]?'Move the selected sticker away from overlaps and inside the safe area':'Move the selected sticker at least 3 mm from others';
}

function render(activeField) {
  report=inspect();
  $('#project').textContent=project.name;
  $('#count').textContent=sheet.stickers.length;
  $('#number').textContent='#'+(report.index+1);
  $('#motif').replaceChildren(chip(item));
  if (pages.children.length!==project.pages.length) {
    pages.replaceChildren(...project.pages.map((_,i)=>{
      const b=document.createElement('button');
      b.onclick=()=>{
        const page=project.pages[i];
        select(page,page.stickers.find(s=>s.id===recalled.get(page.id)) || page.stickers[0]);
      };
      return b;
    }));
  }
  project.pages.forEach((p,i)=>{
    const button=pages.children[i];
    button.textContent=p.name;
    button.setAttribute('aria-pressed',p===sheet);
  });
  draw(report);
  updateRows(report);
  updateStatus(report);
  for (const f of form.querySelectorAll('input')) if (f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
  historyButtons();
}

function center() {
  if (!board.classList.contains('zoomed')) return;
  const rect=paper.getBoundingClientRect(), frame=board.getBoundingClientRect();
  board.scrollLeft+=rect.left-frame.left+(item.x+item.width/2)*rect.width/210-board.clientWidth/2;
  board.scrollTop+=rect.top-frame.top+(item.y+item.height/2)*rect.height/297-board.clientHeight/2;
}
function reveal() {
  const row=list.children[report.index];
  const panel=$('.inventory');
  if (panel.clientHeight) {
    const rect=row.getBoundingClientRect(), bounds=panel.getBoundingClientRect();
    if (rect.top<bounds.top) panel.scrollTop+=rect.top-bounds.top-4;
    if (rect.bottom>bounds.bottom) panel.scrollTop+=rect.bottom-bounds.bottom+4;
  }
  const button=pages.children[project.pages.indexOf(sheet)];
  if (button.offsetLeft<pages.offsetLeft+pages.scrollLeft || button.offsetLeft+button.offsetWidth>pages.offsetLeft+pages.scrollLeft+pages.clientWidth)
    pages.scrollLeft=button.offsetLeft-pages.offsetLeft;
}

function select(page,s,fromCanvas=false) {
  sheet=page;
  item=s;
  recalled.set(sheet.id,item.id);
  render();
  reveal();
  if (!fromCanvas) center();
  rememberSelection();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project=data.project;
  const page=project.pages.find(p=>p.id===data.page) || project.pages[0];
  select(page,page.stickers.find(s=>s.id===data.sticker) || page.stickers[0]);
}

// Store the cursor with the last explicit Save. A selection must never
// overwrite saved geometry with an uncommitted field edit or import.
let sameProject=true;
function rememberSelection() {
  if (!saved || !sameProject || (saved.page===sheet.id && saved.sticker===item.id)) return;
  const cursor={...saved,page:sheet.id,sticker:item.id};
  try {
    localStorage.setItem(storage,JSON.stringify(cursor));
    saved=cursor;
  } catch {
    notify('Selection not saved. Try Save again or export JSON.');
  }
}

function historyButtons() {
  const undo=$('#undo'), redo=$('#redo');
  undo.disabled=!historyStack.length;
  redo.disabled=!redoStack.length;
  undo.title='Undo '+(historyStack.at(-1)?.label || '')+' (Ctrl or ⌘ + Z)';
  redo.title='Redo '+(redoStack.at(-1)?.label || '')+' (Ctrl or ⌘ + Shift + Z)';
}

function record(before,label) {
  historyStack.push({before,label});
  if (historyStack.length>80) historyStack.shift();
  redoStack.length=0;
  $('#project').classList.add('dirty');
  historyButtons();
}

function travel(back) {
  const from=back?historyStack:redoStack, to=back?redoStack:historyStack;
  if (!from.length || gesture) return;
  const {before,label}=from.pop();
  to.push({before:snapshot(),label});
  if (label==='import') {
    recalled.clear();
    sameProject=saved && JSON.stringify(saved.project)===JSON.stringify(before.project);
  }
  restore(before);
  $('#project').classList.toggle('dirty',!saved || JSON.stringify(saved.project)!==JSON.stringify(project));
  notify((back?'Undid ':'Redid ')+label);
  if (!from.length && (document.activeElement===document.body || document.activeElement===document.querySelector(back?'#undo':'#redo'))) $(back?'#redo':'#undo').focus({preventScroll:true});
}

function notify(text) {
  const toast=$('#toast');
  toast.hidden=false;
  toast.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,2400);
}

function save() {
  if (gesture) return;
  const next=snapshot();
  try {
    localStorage.setItem(storage,JSON.stringify(next));
    saved=next;
    sameProject=true;
    $('#project').classList.remove('dirty');
    notify('Saved in this browser');
  } catch {
    notify('Could not save here. Retry Save or export JSON.');
  }
}

function adjust(changes,label) {
  if (gesture) return;
  record(snapshot(),label+' · #'+(report.index+1));
  Object.assign(item,changes);
  render();
  center();
}

function fixPosition() {
  const flagged=report.flagged[report.index];
  const target=flagged ? placement(report,1) || placement(report,0) : placement(report,3);
  if (!target || target.distance<1e-7) {
    notify('No clear space found. Resize or rotate this sticker.');
    return;
  }
  adjust({x:target.x,y:target.y},'move');
  if ($('#fix').hidden) paper.focus({preventScroll:true});
}

form.addEventListener('focusin',e=>{
  if (e.target.matches('input')) {
    fieldStart=snapshot();
    fieldChanged=false;
  }
});
form.addEventListener('input',e=>{
  const f=e.target;
  if (!f.validity.valid || gesture) return;
  const value=f.type==='number'?f.valueAsNumber:f.value;
  if (value===item[f.name]) return;
  if (!fieldChanged) {
    record(fieldStart || snapshot(),f.name+' · #'+(report.index+1));
    fieldChanged=true;
  }
  item[f.name]=value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if (!f.matches('input')) return;
  if (!f.validity.valid) notify(f.name+' restored to '+item[f.name]);
  f.value=item[f.name];
  if (fieldChanged) center();
  fieldStart=null;
  fieldChanged=false;
});
form.addEventListener('keydown',e=>{
  if (e.key==='Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
form.onsubmit=e=>e.preventDefault();

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
// Bare paper pans the magnified sheet. A gesture beginning on artwork
// remains a drag even when the finger crosses the edge of that artwork.
let pan;
// Avoid the browser's post-fling click suppression when Undo is tapped
// immediately after a drag. The paper already handles its own panning.
paper.addEventListener('touchmove',e=>{
  if ((gesture || pan) && e.cancelable) e.preventDefault();
},{passive:false});
paper.addEventListener('pointerdown',e=>{
  if (e.button!==0 || gesture || pan) return;
  const target=e.target.closest('[data-id]');
  if (!target) {
    if (board.classList.contains('zoomed')) {
      pan={id:e.pointerId,x:e.clientX+board.scrollLeft,y:e.clientY+board.scrollTop};
      paper.setPointerCapture(e.pointerId);
      paper.classList.add('panning');
    }
    return;
  }
  const selected=sheet.stickers.find(s=>s.id===target.dataset.id);
  paper.focus({preventScroll:true});
  paper.setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,start:point(e),x:selected.x,y:selected.y,mouse:e.pointerType==='mouse'};
  select(sheet,selected,true);
  gesture.before=snapshot();
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId===pan?.id) {
    board.scrollLeft=pan.x-e.clientX;
    board.scrollTop=pan.y-e.clientY;
    return;
  }
  if (e.pointerId!==gesture?.id) return;
  const p=point(e), dx=p.x-gesture.start.x, dy=p.y-gesture.start.y;
  if (!gesture.moved && Math.hypot(dx,dy)*paper.getBoundingClientRect().width/210<(gesture.mouse ? .5 : 3)) return;
  gesture.moved=true;
  const x=Math.round((gesture.x+dx)*10)/10, y=Math.round((gesture.y+dy)*10)/10;
  if (x===item.x && y===item.y) return;
  item.x=x;
  item.y=y;
  render();
});
function finishDrag(cancel) {
  if (!gesture) return;
  const before=gesture.before;
  if (cancel) {
    item.x=gesture.x;
    item.y=gesture.y;
    render();
  } else if (gesture.x!==item.x || gesture.y!==item.y) record(before,'drag · #'+(report.index+1));
  gesture=null;
  paper.classList.remove('dragging');
}
paper.addEventListener('pointercancel',e=>{if(e.pointerId===gesture?.id)finishDrag(true)});
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId===gesture?.id) finishDrag(false);
  if (e.pointerId===pan?.id) {
    pan=null;
    paper.classList.remove('panning');
  }
});
paper.addEventListener('keydown',e=>{
  if (gesture || e.metaKey || e.ctrlKey || e.altKey) return;
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if (!delta) return;
  e.preventDefault();
  const step=e.shiftKey ? .1 : 1;
  adjust({x:+(item.x+delta[0]*step).toFixed(10),y:+(item.y+delta[1]*step).toFixed(10)},'nudge');
});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape') {
    finishDrag(true);
    if ($('details').open) {
      $('details').open=false;
      $('summary').focus();
    }
  }
  if (e.isComposing || gesture || !(e.ctrlKey || e.metaKey)) return;
  const key=e.key.toLowerCase();
  if (!['z','s','y'].includes(key)) return;
  if (key!=='s' && e.target.matches('input')) return;
  e.preventDefault();
  document.activeElement.blur();
  if (key==='s') save();
  else travel(key==='z'&&!e.shiftKey);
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

function arrangeTools() {
  const host=mobile.matches?$('#actions'):$('nav');
  host.append($('#download'),$('#print'));
  $('details').open=false;
  if (project) {reveal();center()}
}

async function start() {
  try { saved=JSON.parse(localStorage.getItem(storage)); } catch {}
  if (saved && valid(saved.project)) restore(structuredClone(saved));
  else {
    const response=await fetch('./sample.json');
    const sample=await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    saved={project:sample,page:sample.pages[0].id,sticker:sample.pages[0].stickers[0].id};
    restore(structuredClone(saved));
  }
  arrangeTools();
  mobile.addEventListener('change',arrangeTools);
  new ResizeObserver(()=>{center();reveal()}).observe(board);
  $('#zoom').onclick=()=>{
    const zoomed=board.classList.toggle('zoomed');
    const label=zoomed?'Fit sheet':'Zoom in';
    $('#zoom').title=label;
    $('#zoom').setAttribute('aria-label',label);
    $('#zoom').setAttribute('aria-pressed',zoomed);
    center();
    reveal();
  };
  $('#status').onclick=()=>{
    for (let offset=1;offset<=report.flagged.length;offset++) {
      const i=(report.index+offset)%report.flagged.length;
      if (report.flagged[i]) {select(sheet,sheet.stickers[i]);break}
    }
  };
  $('#fix').onclick=fixPosition;
  $('#left').onclick=()=>adjust({rotation:(item.rotation-90)%360},'rotation');
  $('#right').onclick=()=>adjust({rotation:(item.rotation+90)%360},'rotation');
  $('#save').onclick=save;
  $('#undo').onclick=()=>travel(true);
  $('#redo').onclick=()=>travel(false);
  $('#download').onclick=()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick=()=>{
    const portable={...project,selection:{page:sheet.id,sticker:item.id}};
    download(project.name+'.json','application/json',JSON.stringify(portable,null,2));
  };
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if (!file) return;
    try {
      const data=JSON.parse(await file.text());
      if (!valid(data)) throw Error('Invalid project');
      const {selection,...next}=data;
      record(snapshot(),'import');
      sameProject=false;
      recalled.clear();
      restore({project:next,page:selection?.page,sticker:selection?.sticker});
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value='';
  };
  document.addEventListener('pointerdown',()=>$('#toast').hidden=true);
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary') && $('details').open) {
      $('details').open=false;
      if (e.target.closest('.menu')) $('summary').focus({preventScroll:true});
    }
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick=()=>window.print();
}

start().catch(()=>{
  $('#status').textContent='Could not load sample.json';
  $('#status').classList.add('problem');
});
