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

const phone = matchMedia('(max-width:840px)');
const viewport = $('#viewport');
const board = $('.board');
const zoomSteps = [1,1.5,2,3,4];
let zoom = 0, saveTimer, flags = [], ready = false, pending = false;
const remembered = new WeakMap();
const label = s => s.text || 'Untitled';
const mm = n => Number(n.toFixed(2));
const size = s => mm(s.width) + ' × ' + mm(s.height) + ' mm';
const identity = (s,i) => '#' + (i+1) + ' ' + label(s) + (s.date ? ', ' + s.date : '');
const outside = box => box.corners.some(([x,y]) => x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7);

function inspect() {
  const boxes = sheet.stickers.map(bounds);
  const issues = boxes.map(box => ({outside: outside(box), others: []}));
  for (let i=0;i<boxes.length;i++) {
    for (let j=i+1;j<boxes.length;j++) {
      if (intersects(boxes[i],boxes[j])) {
        issues[i].others.push(j);
        issues[j].others.push(i);
      }
    }
  }
  return {boxes,issues};
}

// Euclidean clearance of two disjoint rectangles, including diagonal gaps.
function gap(a,b) {
  function fromCorners(corners,rect) {
    const [origin,v,u] = rect.corners;
    const [dx,dy] = [u,v].map(([x,y]) => Math.hypot(x-origin[0],y-origin[1]));
    return Math.min(...corners.map(([x,y])=>{
      const [i,j] = rect.axes.map(([ax,ay]) => ax*(x-origin[0]) + ay*(y-origin[1]));
      return Math.hypot(Math.max(0,-i,i-dx),Math.max(0,-j,j-dy));
    }));
  }
  return Math.min(fromCorners(a.corners,b),fromCorners(b.corners,a));
}

// For a fixed size and angle, every separating constraint is linear in
// the centre of the moved sticker. The nearest feasible centre lies at
// a projection onto a boundary or at the intersection of two boundaries.
function nearestSpace() {
  const axes = bounds(item).axes;
  const others = sheet.stickers.filter(s=>s!==item).map(s=>({s,box:bounds(s)}));
  const [cx,cy] = [item.x+item.width/2,item.y+item.height/2];
  const radius = (s,ax,x,y) =>
    Math.abs(x*ax[0][0]+y*ax[0][1])*s.width/2 + Math.abs(x*ax[1][0]+y*ax[1][1])*s.height/2;
  const w = radius(item,axes,1,0), h = radius(item,axes,0,1);
  if (w>100+1e-7 || h>143.5+1e-7) return null;
  const lines = [[1,0,5+w],[1,0,205-w],[0,1,5+h],[0,1,292-h]];
  for (const {s,box} of others) {
    for (const [x,y] of [...axes,...box.axes]) {
      const c = (s.x+s.width/2)*x + (s.y+s.height/2)*y;
      const r = radius(item,axes,x,y)+radius(s,box.axes,x,y);
      lines.push([x,y,c-r],[x,y,c+r]);
    }
  }
  let best = null, distance = Infinity;
  function consider(x,y) {
    const d = (x-cx)**2+(y-cy)**2;
    if (d >= distance || x < w+5-1e-7 || y < h+5-1e-7 || x > 205-w+1e-7 || y > 292-h+1e-7) return;
    const pos = {x:Number((x-item.width/2).toFixed(8)),y:Number((y-item.height/2).toFixed(8))};
    const target = bounds({...item,...pos});
    if (outside(target) || others.some(({box})=>intersects(target,box))) return;
    best = pos;
    distance = d;
  }
  lines.forEach(([x,y,c],i)=>{
    const offset = c-x*cx-y*cy;
    consider(cx+offset*x,cy+offset*y);
    for (let j=0;j<i;j++) {
      const [u,v,k] = lines[j], det = x*v-y*u;
      if (Math.abs(det)>1e-10) consider((v*c-y*k)/det,(x*k-u*c)/det);
    }
  });
  return best;
}

function icon(id,cls='') {
  const root = svg('svg',{'aria-hidden':'true',class:cls});
  root.append(svg('use',{href:'#'+id}));
  return root;
}

function span(content,cls) {
  const node = document.createElement('span');
  node.className = cls;
  node.textContent = content;
  return node;
}

function button(text,selected,action) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = text;
  if (selected!==null) node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}

function rowContent(s,i) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  const copy = span('','copy');
  copy.append(span(label(s),'name'),span(s.date || size(s),'detail'));
  return [chip,copy,span('#'+(i+1),'number')];
}

function issueText(issue) {
  const alerts = [];
  if (issue.outside) alerts.push('Outside the 5 mm safe area.');
  if (issue.others.length) alerts.push('Overlaps ' + issue.others.map(j=>identity(sheet.stickers[j],j)).join(', ') + '.');
  return alerts.join(' ');
}

function related(j) {
  const s=sheet.stickers[j];
  const link=button('#'+(j+1)+' '+label(s),null,()=>select(sheet,s));
  const swatch=span('','swatch');
  swatch.style.backgroundColor=s.color;
  link.prepend(swatch);
  link.title=identity(s,j);
  link.setAttribute('aria-label','Select '+identity(s,j));
  return link;
}

function feedback(boxes,issues,index) {
  const issue = issues[index];
  const problem = issue.outside || issue.others.length>0;
  const warning = $('#warning');
  $('.feedback').classList.toggle('problem',problem);
  $('#fix').hidden = !problem;
  warning.replaceChildren();
  if (problem) {
    warning.append(icon('alert'));
    if (issue.outside) warning.append('Outside 5 mm safe area' + (issue.others.length?' · ':''));
    if (issue.others.length) {
      warning.append('Overlaps ');
      issue.others.forEach((j,k)=>{
        if (k) warning.append(', ');
        warning.append(related(j));
      });
    }
  } else {
    let nearest = -1, distance = Infinity;
    boxes.forEach((box,j)=>{
      if (j===index) return;
      const d = gap(boxes[index],box);
      if (d<distance) {nearest=j;distance=d;}
    });
    const prefix = phone.matches ? 'A4 · 5 mm safe area' : '5 mm safe area';
    if (nearest<0) warning.append(prefix);
    else {
      warning.append((phone.matches ? 'A4 · ' : '') + (distance<1e-7?'Edge to edge with ': (distance<.01?'<0.01':mm(distance)) + ' mm gap to '));
      warning.append(related(nearest));
    }
  }
  const status = $('#status');
  status.disabled = !flags.length;
  status.classList.toggle('problem',!status.disabled);
  if (flags.length) {
    status.replaceChildren(icon('alert'),span(flags.length+(flags.length===1?' sticker flagged':' stickers flagged'),'count'),icon('arrow'));
    status.title = 'Select next flagged sticker';
    status.setAttribute('aria-label',flags.length+' flagged. Select next flagged sticker');
  } else {
    status.replaceChildren(icon('check'),'Ready to print');
    status.removeAttribute('aria-label');
    status.title = 'All stickers inside the 5 mm safe area with no overlaps';
  }
}

function draw(issues,index) {
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8994aa','stroke-width':.4,'stroke-dasharray':'2 1.7'}));
  const line = (s,padding,style) => svg('rect',{
    transform:transform(s),x:-padding,y:-padding,width:s.width+2*padding,height:s.height+2*padding,
    rx:Math.min(s.width,s.height)*.055+padding,...style
  });
  sheet.stickers.forEach((s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',identity(s,i));
    layer.append(art);
  });
  if (flags.length) {
    const defs=svg('defs');
    const hatch=svg('pattern',{id:'crossing',width:5,height:5,patternUnits:'userSpaceOnUse',patternTransform:'rotate(35)'});
    hatch.append(svg('path',{d:'M1 0V5',stroke:'white','stroke-width':1.6,opacity:.75}),
      svg('path',{d:'M2 0V5',stroke:'#e83219','stroke-width':.9,opacity:.85}));
    defs.append(hatch);
    guides.append(defs);
    for (const i of flags) {
      const s=sheet.stickers[i];
      const clip=svg('clipPath',{id:'clip-'+i});
      clip.append(svg('rect',{transform:transform(s),width:s.width,height:s.height}));
      defs.append(clip);
      const group=svg('g',{'clip-path':'url(#clip-'+i+')',fill:'url(#crossing)'});
      for(const j of issues[i].others) {
        if(j<=i) continue;
        const other=sheet.stickers[j];
        group.append(svg('rect',{transform:transform(other),width:other.width,height:other.height}));
      }
      if (issues[i].outside) group.append(svg('path',{d:'M0 0H210V297H0Z M5 5V292H205V5Z','fill-rule':'evenodd'}));
      guides.append(group);
    }
  }
  const stroke = (color,width,dash='none')=>({stroke:color,'stroke-width':width,'stroke-dasharray':dash,'vector-effect':'non-scaling-stroke'});
  const isFlagged = flags.includes(index);
  if (isFlagged) {
    guides.append(line(item,2.6,stroke('white',4.8)),line(item,2.6,stroke('#2441ed',2.5)));
  } else {
    guides.append(line(item,1.35,stroke('white',4.5)),line(item,1.35,stroke('#2441ed',2.2)));
  }
  for (const i of flags) {
    const s = sheet.stickers[i];
    guides.append(line(s,.3,stroke('#fffdf9',4)),line(s,.3,stroke('#e83219',2.6,i===index?'none':'6 3')));
  }
  // Keep the selected outline visible even for two coincident rectangles.
  if (isFlagged) guides.append(line(item,2.6,stroke('#2441ed',2)));
  for (const i of flags) {
    const s = sheet.stickers[i];
    const group = svg('g',{transform:transform(s)});
    const radius = Math.min(8, Math.min(s.width,s.height)*.19, phone.matches ? 7 : 4.6);
    const badge = svg('g',{transform:'translate('+(s.width-radius*.6)+' '+(radius*.6)+') rotate('+(-s.rotation)+')'});
    badge.append(svg('circle',{r:radius,fill:'#d62c14',stroke:'white','stroke-width':.7}),
      svg('text',{'text-anchor':'middle',y:radius*.58,'font-size':radius*1.6,'font-weight':700,fill:'white'},'!'));
    group.append(badge);
    guides.append(group);
  }
  paper.replaceChildren(layer,guides);
}

function render(activeField) {
  const {boxes,issues} = inspect();
  const index = sheet.stickers.indexOf(item);
  flags = issues.flatMap((issue,i)=>issue.outside || issue.others.length ? [i] : []);
  $('#project').textContent = project.name || 'Project';
  $('summary').setAttribute('aria-label','Project: '+project.name+' · Import or export JSON');
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#identity').replaceChildren(...rowContent(item,index));
  $('#selected').setAttribute('aria-label',(phone.matches?'Choose from stickers. ':'')+'Selected '+identity(item,index));
  $('#selected').title = phone.matches ? 'All stickers' : identity(item,index);
  $('#selected').tabIndex = phone.matches ? 0 : -1;
  $('#selected').setAttribute('aria-disabled',!phone.matches);
  const pages = $('#pages');
  if (pages.children.length!==project.pages.length || [...pages.children].some((el,i)=>el.page!==project.pages[i])) {
    pages.replaceChildren(...project.pages.map(page=>{
      const b = button('',page===sheet,()=>{ if (page!==sheet) select(page,remembered.get(page) || page.stickers[0]); });
      b.append(span(page.name,'pageName'));
      b.title=page.name;
      b.page=page;
      return b;
    }));
  }
  for (const b of pages.children) b.setAttribute('aria-pressed',b.page===sheet);
  const list = $('#list');
  if (list.children.length!==sheet.stickers.length || [...list.children].some((el,i)=>el.sticker!==sheet.stickers[i])) {
    list.replaceChildren(...sheet.stickers.map(s=>{
      const b = button('',s===item,()=>select(sheet,s));
      b.sticker=s;
      return b;
    }));
  }
  sheet.stickers.forEach((s,i)=>{
    const b = list.children[i], issue = issueText(issues[i]);
    b.setAttribute('aria-pressed',s===item);
    b.setAttribute('aria-label',identity(s,i)+(issue?' · '+issue:''));
    b.title = issue || identity(s,i);
    b.replaceChildren(...rowContent(s,i));
    if (issue) b.append(icon('alert','flag'));
  });
  feedback(boxes,issues,index);
  draw(issues,index);
  for (const f of form.querySelectorAll('input')) if (f!==activeField) f.value=item[f.name];
}

function choose(open) {
  $('main').classList.toggle('choosing',open);
  $('#selected').setAttribute('aria-expanded',open);
  if (open) {
    const current = $('#list [aria-pressed=true]');
    current.scrollIntoView({block:'center'});
    current.focus({preventScroll:true});
  }
}

function writing(enabled) {
  form.classList.toggle('writing',enabled);
  $('#mode').setAttribute('aria-pressed',enabled);
  $('#mode svg use').setAttribute('href', enabled?'#movement':'#letter');
  $('#mode span').textContent = enabled?'Position':'Text & date';
}

function select(page,s,fromPaper=false) {
  const changed = sheet!==page;
  if (changed) zoom=0;
  if (phone.matches && s!==item && form.classList.contains('writing') && !changed) writing(false);
  sheet = page;
  item = s;
  remembered.set(page,s);
  const wasChoosing=$('main').classList.contains('choosing');
  choose(false);
  render();
  if (!fromPaper) {
    if (changed) layout();
    if (zoom) center();
    const selected = $('#pages [aria-pressed=true]');
    if (changed) selected.scrollIntoView({block:'nearest',inline:'nearest'});
    if (wasChoosing) $('#selected').focus({preventScroll:true});
  }
  if (!phone.matches) $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  if (ready) scheduleSave();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);
}

function record(before) {
  historyStack.push(before);
  if (historyStack.length > 80) historyStack.shift();
  $('#project').classList.add('dirty');
  $('#undo').disabled = false;
  scheduleSave();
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
  toastTimer = setTimeout(()=>toast.hidden = true,2200);
}

function scheduleSave() {
  pending = true;
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>save(false),450);
}

function save(explicit=true) {
  if (!explicit && !pending) return;
  clearTimeout(saveTimer);
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    pending = false;
    $('#project').classList.remove('dirty');
    if (explicit) notify('Saved in this browser');
  } catch {
    if (explicit) notify('Browser storage unavailable. Export JSON to keep your changes.');
  }
}

function update(changes) {
  record(snapshot());
  Object.assign(item,changes);
  render();
  if (zoom) center();
}

function nudge(dx,dy) {
  update({x:+(item.x+dx).toFixed(9),y:+(item.y+dy).toFixed(9)});
}

function rotate(degrees) {
  update({rotation:(item.rotation+degrees)%360});
}

function layout() {
  if (!project) return;
  const mobile = phone.matches;
  const margin = 5;
  const height = Math.max(1,board.clientHeight-margin*2);
  const maxWidth = $('.workspace').clientWidth - (mobile?8:32) - margin*2;
  const natural = Math.min(height*210/297,maxWidth);
  const wide = mobile && (zoom>0 || natural>maxWidth-88);
  $('.workspace').classList.toggle('wide',wide);
  const width = Math.min(natural,viewport.clientWidth-margin*2)*zoomSteps[zoom];
  paper.style.width=width+'px';
  paper.style.height=width*297/210+'px';
  $('#less').disabled = zoom===0;
  $('#more').disabled = zoom===zoomSteps.length-1;
  $('#fit span').textContent = zoom? Math.round(zoomSteps[zoom]*100)+'%' : 'Fit';
  if (zoom) center();
}

function center() {
  const p = pointOf(item.x+item.width/2,item.y+item.height/2);
  const v = viewport.getBoundingClientRect();
  viewport.scrollBy(p.x-v.left-v.width/2,p.y-v.top-v.height/2);
}

function pointOf(x,y) {
  return new DOMPoint(x,y).matrixTransform(paper.getScreenCTM());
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
  $('#project').classList.add('dirty');
  scheduleSave();
  render(f);
  if (zoom) center();
});
form.addEventListener('focusout',e=>{
  const f = e.target;
  if (f.matches('input')) {
    f.value = item[f.name];
  }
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
  if (!target || e.button !== 0 || gesture) return;
  document.activeElement.blur();
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,true);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),clientX:e.clientX,clientY:e.clientY};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX-gesture.clientX,e.clientY-gesture.clientY)<(e.pointerType==='touch'?3:1)) return;
  gesture.moved=true;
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
  gesture = null;
  paper.classList.remove('dragging');
});

document.addEventListener('keydown',e=>{
  if (e.key === 'Escape') {
    $('details').open=false;
    if ($('main').classList.contains('choosing')) {
      choose(false);
      $('#selected').focus();
    }
    return;
  }
  if (!item || gesture) return;
  if ((e.ctrlKey || e.metaKey) && ['z','s'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    document.activeElement.blur();
    if (e.key.toLowerCase()==='s') save();
    else undo();
    return;
  }
  if (e.target.closest('input,details') || e.altKey || e.ctrlKey || e.metaKey) return;
  const d=e.shiftKey?10:1;
  const arrows={ArrowUp:[0,-d],ArrowDown:[0,d],ArrowLeft:[-d,0],ArrowRight:[d,0]};
  if (Object.hasOwn(arrows,e.key)) {
    e.preventDefault();
    nudge(...arrows[e.key]);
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
  ready = true;
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  for (const control of document.querySelectorAll('.nudge button')) {
    control.onclick = ()=>nudge(Number(control.dataset.x||0),Number(control.dataset.y||0));
  }
  $('#fix').onclick = ()=>{
    const pos = nearestSpace();
    if (pos) update(pos);
    else notify('No space at this size. Try a smaller sticker or a different angle.');
  };
  $('#status').onclick = ()=>{
    if (!flags.length) return;
    const next = flags.find(i=>i>sheet.stickers.indexOf(item)) ?? flags[0];
    select(sheet,sheet.stickers[next]);
  };
  $('#selected').onclick = ()=>{ if (phone.matches) choose(true); };
  $('#closeList').onclick = ()=>{choose(false);$('#selected').focus();};
  $('#mode').onclick = ()=>writing(!form.classList.contains('writing'));
  $('#more').onclick=()=>{ if (zoom<zoomSteps.length-1) { zoom++; layout(); } };
  $('#less').onclick=()=>{ if (zoom) { zoom--; layout(); } };
  $('#fit').onclick=()=>{zoom=0;layout();};
  new ResizeObserver(layout).observe(board);
  phone.addEventListener('change',()=>{choose(false);writing(false);render();layout();});
  layout();
  $('#save').onclick = ()=>save();
  $('#undo').onclick = undo;
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>{
    const file = {...project,view:{page:sheet.id,sticker:item.id}};
    download(project.name + '.json','application/json',JSON.stringify(file,null,2));
  };
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      const {view,...data}=next;
      record(snapshot());
      restore({project:data,page:view?.page,sticker:view?.sticker});
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('details').open = false;
  });
  window.addEventListener('pagehide',()=>save(false));
  document.addEventListener('visibilitychange',()=>{if (document.hidden) save(false);});
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(error=>{
  console.error(error);
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
