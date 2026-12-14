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

const phone = matchMedia('(max-width:820px)');
const redoStack = [];
const remembered = new Map();
const pan = $('#pan');
const list = $('#list');
const pages = $('#pages');
const tolerance = 1e-7;
let lastSheet, lastProject, flags, dirty = false;
let zoom = 1;
const titleOf = s => s.text || 'Untitled';
const describe = (s,i) => '#' + (i + 1) + ' ' + titleOf(s) + (s.date ? ' · ' + s.date : '');
const outside = box => box.corners.some(([x,y]) =>
  x < 5-tolerance || x > 205+tolerance || y < 5-tolerance || y > 292+tolerance);

function inspect() {
  const boxes = sheet.stickers.map(bounds);
  const issues = boxes.map(box => ({outside:outside(box), overlaps:[]}));
  for (let i=0;i<boxes.length;i++) {
    for (let j=i+1;j<boxes.length;j++) {
      if (!intersects(boxes[i],boxes[j])) continue;
      issues[i].overlaps.push(j);
      issues[j].overlaps.push(i);
    }
  }
  return issues;
}

function issueText(issue,short=false) {
  const lines=[];
  if (issue.outside) lines.push(short ? 'Outside 5 mm inset' : 'Outside the 5 mm safe area.');
  if (issue.overlaps.length) {
    const names=issue.overlaps.map(j=>short ? '#'+(j+1) : describe(sheet.stickers[j],j));
    lines.push('Overlaps '+names.join(', '));
    if (short && !issue.outside && names.length===1) {
      const other=sheet.stickers[issue.overlaps[0]];
      lines.push(other.date || titleOf(other));
    }
  }
  return lines.join(short ? '\n' : ' ');
}

// For disjoint rectangles the nearest pair includes a corner. Project each
// corner onto the other sticker's local axes to measure the actual clear gap.
function toBox(a,b) {
  const {axes} = bounds(b);
  return Math.min(...bounds(a).corners.map(([x,y])=>{
    const dx = x - b.x - b.width/2, dy = y - b.y - b.height/2;
    return Math.hypot(...axes.map(([u,v],i)=>Math.max(0,Math.abs(dx*u+dy*v)-(i ? b.height : b.width)/2)));
  }));
}

function nearest() {
  let gap=Infinity, index;
  sheet.stickers.forEach((s,i)=>{
    if (s===item) return;
    const value=Math.min(toBox(item,s),toBox(s,item));
    if (value<gap) {gap=value;index=i}
  });
  if (index===undefined) return 'Inside the 5 mm safe area';
  const name = phone.matches ? '#'+(index+1)+' '+titleOf(sheet.stickers[index]) : describe(sheet.stickers[index],index);
  if (gap<tolerance) return 'Edge to edge with '+name;
  return (gap<.01 ? '<0.01' : +gap.toFixed(2))+' mm to '+name;
}

// The nearest available translation is a projection onto one boundary or
// a vertex where two boundaries meet. Try a 1 mm cutting gap, then contact.
function placement(gap) {
  const a=bounds(item);
  function interval(box,x,y) {
    const d=box.corners.map(([u,v])=>x*u+y*v);
    return [Math.min(...d),Math.max(...d)];
  }
  const [l,r]=interval(a,1,0), [t,b]=interval(a,0,1);
  const minX=5-l,maxX=205-r,minY=5-t,maxY=292-b;
  if (minX>maxX+tolerance || minY>maxY+tolerance) return null;
  const lines=[[1,0,minX],[1,0,maxX],[0,1,minY],[0,1,maxY]];
  const blockers=sheet.stickers.filter(s=>s!==item).map(s=>{
    const other=bounds(s);
    return [...a.axes,...other.axes].map(([x,y])=>{
      const [start,end]=interval(a,x,y), [low,high]=interval(other,x,y);
      const left=low-end-gap, right=high-start+gap;
      lines.push([x,y,left],[x,y,right]);
      return [x,y,left,right];
    });
  });
  let best=Infinity,move=null;
  function consider(x,y) {
    if (x<minX-tolerance || x>maxX+tolerance || y<minY-tolerance || y>maxY+tolerance) return;
    const dist=x*x+y*y;
    if (dist>=best) return;
    for (const axes of blockers) {
      if (!axes.some(([u,v,start,end])=>u*x+v*y<=start+tolerance || u*x+v*y>=end-tolerance)) return;
    }
    best=dist;
    move={x:+(item.x+x).toFixed(8),y:+(item.y+y).toFixed(8)};
  }
  for (const [u,v,d] of lines) consider(u*d,v*d);
  for (let i=0;i<lines.length;i++) {
    const [u,v,d]=lines[i];
    if (d*d>best) continue;
    for (let j=0;j<i;j++) {
      const [x,y,z]=lines[j], det=u*y-v*x;
      if (Math.abs(det)>1e-10) consider((d*y-v*z)/det,(u*z-d*x)/det);
    }
  }
  return move;
}

function moveClear() {
  const move=placement(1)||placement(0);
  if (!move) {
    $('#warning').textContent='No space. Reduce size or change rotation.';
    return;
  }
  record(snapshot(),'move clear');
  Object.assign(item,move);
  render();
  reveal();
  if (phone.matches) $('#choose').focus({preventScroll:true});
  else currentRow().focus({preventScroll:true});
}

function button(label,action) {
  const node=document.createElement('button');
  node.textContent=label;
  node.onclick=action;
  return node;
}

function chip(s) {
  const icon=svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  icon.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return icon;
}

function currentRow() { return list.children[sheet.stickers.indexOf(item)] }

function inventory() {
  if (lastProject!==project) {
    pages.replaceChildren(...project.pages.map(page=>button(page.name,()=>{
      const chosen=page.stickers.find(s=>s.id===remembered.get(page.id)) || page.stickers[0];
      select(page,chosen);
    })));
    lastProject=project;
  }
  Array.from(pages.children).forEach((p,i)=>p.setAttribute('aria-pressed',project.pages[i]===sheet));
  if (lastSheet!==sheet) {
    $('#count').textContent=sheet.stickers.length;
    list.replaceChildren(...sheet.stickers.map((s,i)=>{
      const row=button('',()=>select(sheet,s));
      row.innerHTML='<span class="index"></span><span class="copy"><span class="name"></span><span class="detail"></span></span><span class="problem" aria-label="Flagged">!</span>';
      row.querySelector('.index').textContent='#'+(i+1);
      row.children[0].after(chip(s));
      return row;
    }));
    lastSheet=sheet;
  }
  sheet.stickers.forEach((s,i)=>{
    const row=list.children[i], warning=issueText(flags[i]);
    row.setAttribute('aria-pressed',s===item);
    row.querySelector('.name').textContent=titleOf(s);
    row.querySelector('.detail').textContent=s.date || s.width+' × '+s.height+' mm';
    row.querySelector('.problem').hidden=!warning;
    row.title=warning || describe(s,i);
    row.setAttribute('aria-description',warning);
  });
}

function draw() {
  const art=svg('g');
  const guides=svg('g',{'pointer-events':'none','aria-hidden':'true',fill:'none'});
  const defs=svg('defs');
  const stripes=svg('pattern',{id:'overlap',patternUnits:'userSpaceOnUse',width:4,height:4,patternTransform:'rotate(35)'});
  stripes.append(svg('rect',{width:4,height:4,fill:'#fff6dc',opacity:.52}),
    svg('rect',{width:1.55,height:4,fill:'#bc3113',opacity:.96}));
  defs.append(stripes);
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#77839b','stroke-width':.48,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i)=>{
    const g=artwork(s);
    g.setAttribute('data-id',s.id);
    g.setAttribute('role','img');
    g.setAttribute('aria-label',describe(s,i));
    art.append(g);
    const frame={transform:transform(s),width:s.width,height:s.height};
    const blockers=flags[i].overlaps.filter(j=>j>i);
    if (blockers.length) {
      const clip=svg('clipPath',{id:'intersection-'+i});
      clip.append(svg('rect',frame));
      defs.append(clip);
      const intersection=svg('g',{'clip-path':'url(#intersection-'+i+')'});
      blockers.forEach(j=>{
        const b=sheet.stickers[j];
        intersection.append(svg('rect',{transform:transform(b),width:b.width,height:b.height,fill:'url(#overlap)'}));
      });
      guides.append(intersection);
    }
    if (flags[i].outside || flags[i].overlaps.length) guides.append(svg('rect',{
      ...frame,x:-.8,y:-.8,width:s.width+1.6,height:s.height+1.6,rx:1,
      stroke:'#c6350c','stroke-width':1.15,'stroke-dasharray':'3 1.4'
    }));
  });
  const selected=svg('g',{transform:transform(item)});
  const frame={x:-1.1,y:-1.1,width:item.width+2.2,height:item.height+2.2,rx:1};
  const alert=flags[sheet.stickers.indexOf(item)];
  const edge=(alert.outside || alert.overlaps.length) ? '#b42c0a':'#243cdb';
  selected.append(svg('rect',{...frame,stroke:'white','stroke-width':1.75}),
    svg('rect',{...frame,stroke:edge,'stroke-width':1.05}));
  for (const x of [-1.1,item.width+1.1]) for (const y of [-1.1,item.height+1.1]) {
    selected.append(svg('circle',{cx:x,cy:y,r:1.65,stroke:edge,'stroke-width':.85,fill:'#fff'}));
  }
  guides.append(selected);
  paper.replaceChildren(defs,art,guides);
}

function render(activeField) {
  flags=inspect();
  const count=flags.filter(f=>f.outside || f.overlaps.length).length;
  const index=sheet.stickers.indexOf(item);
  $('#project').textContent=project.name;
  $('#project-title').textContent=project.name+' · A4';
  $('#number').textContent='#'+(index+1);
  $('#swatch').replaceChildren(chip(item));
  $('#current').textContent=titleOf(item);
  $('#sub').textContent=item.date || item.width+' × '+item.height+' mm';
  $('#choose').setAttribute('aria-description','Choose sticker from list');
  $('#choose').title=describe(item,index);
  const status=$('#status');
  status.classList.toggle('problem',!!count);
  status.disabled=!count;
  status.title=count ? 'Select next flagged sticker' : 'All stickers inside the 5 mm safe area';
  const icon=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  icon.append(svg('path',{d:count ? 'M12 3 2 21h20L12 3ZM12 10v4m0 3v.3':'M4 13l5 5L20 6'}));
  status.replaceChildren(icon, count ? count+(phone.matches?' flagged':(count===1?' sticker flagged':' stickers flagged')) : 'Ready to print');
  const warning=issueText(flags[index],phone.matches);
  $('#warning').textContent=warning || nearest();
  $('#warning').title=issueText(flags[index]) || $('#warning').textContent;
  $('.report').classList.toggle('alert',!!warning);
  $('#clear').hidden=!warning;
  inventory();
  draw();
  for (const f of form.querySelectorAll('input')) {
    if (f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
    f.classList.toggle('long',f.type==='number' && f.value.length>6);
    if (f.type==='number') f.title=f.value+(f.name==='rotation'?'°':' mm');
  }
  historyControls();
}

function showList(show) {
  $('main').classList.toggle('picking',show);
  $('#choose').setAttribute('aria-expanded',show);
  if (show) {
    currentRow().focus({preventScroll:true});
    currentRow().scrollIntoView({block:'nearest'});
  } else if (phone.matches) $('#choose').focus({preventScroll:true});
}

function showText(show) {
  $('.properties').classList.toggle('editing-text',show);
  $('#mode').textContent=show?'Layout':'Text';
  $('#mode').title=show?'Edit position, size and rotation':'Edit text and printed date';
}

function reveal() {
  if (zoom===1) return;
  const x=(item.x+item.width/2)*paper.clientWidth/210;
  const y=(item.y+item.height/2)*paper.clientHeight/297;
  pan.scrollTo(x-pan.clientWidth/2,y-pan.clientHeight/2);
}
function scaleTo(z) {
  zoom=Math.max(1,Math.min(z,4));
  paper.style.setProperty('--scale',zoom);
  $('#zoom-in').disabled=zoom===4;
  $('#zoom-out').disabled=zoom===1;
  $('#fit').textContent=zoom===1?'Fit':Math.round(zoom*100)+'%';
  reveal();
}
function layout() {
  (phone.matches?$('#sheet-tools'):$('nav')).append($('#download'),$('#print'));
  $('#choose').disabled=!phone.matches;
  $('main').classList.remove('picking');
  $('#choose').setAttribute('aria-expanded','false');
  if (project) render(document.activeElement);
}

function select(page,s,{fromPaper=false,initial=false}={}) {
  sheet=page;
  item=s;
  remembered.set(page.id,s.id);
  const picking=$('main').classList.contains('picking');
  if (picking) showList(false);
  showText(false);
  render();
  if (!phone.matches) currentRow().scrollIntoView({block:'nearest'});
  if (!fromPaper) reveal();
  if (!initial && !dirty) {
    // A selection is a view change. Never persist unsaved edits on navigation.
    try { localStorage.setItem(storage,JSON.stringify(snapshot())) } catch {}
  }
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data) {
  project=data.project;
  remembered.clear();
  const target=project.pages.find(p=>p.id===data.page);
  const page=target||project.pages[0];
  select(page,(target && page.stickers.find(s=>s.id===data.sticker))||page.stickers[0],{initial:true});
  pages.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
}

function historyControls() {
  $('#project').classList.toggle('dirty',dirty);
  $('#save').classList.toggle('dirty',dirty);
  $('#save').textContent='Save';
  for (const [id,stack,key] of [['Undo',historyStack,'Z'],['Redo',redoStack,'Shift + Z']]) {
    const btn=$('#'+id.toLowerCase());
    btn.disabled=!stack.length;
    btn.title=id+(stack.length?' '+stack.at(-1).label:'')+' (Ctrl or ⌘ + '+key+')';
  }
}
function record(before,label) {
  historyStack.push({before,label:label+' · #'+(sheet.stickers.indexOf(item)+1)+' '+titleOf(item)});
  if (historyStack.length>80) historyStack.shift();
  redoStack.length=0;
  dirty=true;
  historyControls();
}
function undo(redo=false) {
  const [from,to]=redo?[redoStack,historyStack]:[historyStack,redoStack];
  if (!from.length) return;
  const {before,label}=from.pop();
  to.push({before:snapshot(),label});
  const hadFocus=document.activeElement===$(redo?'#redo':'#undo');
  dirty=true;
  restore(before);
  if (hadFocus && !from.length) $(redo?'#undo':'#redo').focus({preventScroll:true});
}
function notify(text) {
  const toast=$('#toast');
  toast.hidden=false;
  toast.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,3000);
}
function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    dirty=false;
    historyControls();
    $('#save').textContent='Saved';
    notify('Saved in this browser');
  } catch {
    dirty=true;
    historyControls();
    notify('Storage unavailable. Export JSON or retry Save.');
  }
}
function rotate(degrees) {
  record(snapshot(),'rotation');
  item.rotation=(item.rotation+degrees)%360;
  render();
}

form.addEventListener('focusin',e=>{
  if (e.target.matches('input')) fieldStart=snapshot();
});
form.addEventListener('input',e=>{
  const f=e.target;
  if (!f.validity.valid) return;
  const value=f.type==='number'?f.valueAsNumber:f.value;
  if (item[f.name]===value) return;
  if (fieldStart) {
    record(fieldStart,f.name);
    fieldStart=null;
  }
  item[f.name]=value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if (f.matches('input')) {
    if (!f.validity.valid) notify('Invalid '+f.name+'. Kept '+item[f.name]+'.');
    if (f.value!==String(item[f.name])) f.value=item[f.name];
  }
  fieldStart=null;
});
form.addEventListener('keydown',e=>{
  if (e.key==='Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
list.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if (!delta || e.target!==currentRow()) return;
  e.preventDefault();
  record(snapshot(),'move');
  const step=e.shiftKey ? 10 : e.altKey ? 0.1 : 1;
  item.x=+(item.x+step*delta[0]).toFixed(8);
  item.y=+(item.y+step*delta[1]).toFixed(8);
  render();
  reveal();
});

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target=e.target.closest('[data-id]');
  if (e.button!==0 || gesture) return;
  if (!target) {
    if (zoom===1) return;
    gesture={id:e.pointerId,pan:true,x:e.clientX+pan.scrollLeft,y:e.clientY+pan.scrollTop};
    paper.setPointerCapture(e.pointerId);
    return;
  }
  document.activeElement.blur();
  const selected=sheet.stickers.find(s=>s.id===target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,{fromPaper:true});
  gesture={id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId!==gesture?.id) return;
  if (gesture.pan) {
    pan.scrollTo(gesture.x-e.clientX,gesture.y-e.clientY);
    return;
  }
  const p=point(e);
  const x=Math.round((gesture.x+p.x-gesture.start.x)*10)/10;
  const y=Math.round((gesture.y+p.y-gesture.start.y)*10)/10;
  if (x===item.x && y===item.y) return;
  item.x=x; item.y=y;
  render();
});
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId!==gesture?.id) return;
  if (!gesture.pan && (gesture.x!==item.x || gesture.y!==item.y)) record(gesture.before,'move');
  gesture=null;
  paper.classList.remove('dragging');
});
document.addEventListener('pointerdown',()=>$('#toast').hidden=true,true);
document.addEventListener('keydown',e=>{
  $('#toast').hidden=true;
  if (e.key==='Escape') {
    if ($('details').open) {
      $('details').open=false; $('summary').focus();
    } else if ($('main').classList.contains('picking')) showList(false);
  }
  const key=e.key.toLowerCase();
  if (gesture || e.isComposing || !(e.ctrlKey || e.metaKey) || !['z','s','y'].includes(key)) return;
  if (key!=='s' && e.target.matches('input[type=text]')) return;
  e.preventDefault();
  document.activeElement.blur();
  if (key==='s') save();
  else undo(e.shiftKey || key==='y');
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
  layout();
  let saved;
  try {
    const data=JSON.parse(localStorage.getItem(storage));
    if (data && valid(data.project)) saved=data;
  } catch {}
  if (saved) restore(saved);
  else {
    const response=await fetch('./sample.json');
    const sample=await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    restore({project:sample});
  }
  phone.addEventListener('change',layout);
  scaleTo(1);
  new ResizeObserver(reveal).observe(pan);
  $('#zoom-in').onclick=()=>scaleTo(zoom+.5);
  $('#zoom-out').onclick=()=>scaleTo(zoom-.5);
  $('#fit').onclick=()=>scaleTo(1);
  $('#choose').onclick=()=>showList(true);
  $('#close-list').onclick=()=>showList(false);
  $('#mode').onclick=()=>showText(!$('.properties').classList.contains('editing-text'));
  $('#left').onclick=()=>rotate(-90);
  $('#right').onclick=()=>rotate(90);
  $('#save').onclick=save;
  $('#undo').onclick=()=>undo();
  $('#redo').onclick=()=>undo(true);
  $('#clear').onclick=moveClear;
  $('#status').onclick=()=>{
    const index=sheet.stickers.indexOf(item);
    for (let d=1;d<=flags.length;d++) {
      const i=(index+d)%flags.length;
      if (flags[i].outside || flags[i].overlaps.length) {
        select(sheet,sheet.stickers[i]);
        break;
      }
    }
  };
  $('#download').onclick=()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick=()=>{
    const data={...project,selection:{page:sheet.id,sticker:item.id}};
    download(project.name+'.json','application/json',JSON.stringify(data,null,2));
  };
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if (!file) return;
    try {
      const {selection,...next}=JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot(),'import');
      restore({project:next,page:selection?.page,sticker:selection?.sticker});
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value='';
  };
  document.addEventListener('click',e=>{
    if (e.target.closest('summary')) return;
    const menu=$('details');
    if (menu.open && e.target.closest('.menu')) $('summary').focus();
    menu.open=false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick=()=>window.print();
}
start().catch(error=>{
  console.error(error);
  $('#status').textContent='Could not load sample.json';
  $('#status').classList.add('problem');
});
