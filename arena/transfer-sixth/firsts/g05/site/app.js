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

// The distance between two disjoint rectangles is attained by a corner
// and its nearest point on the other rectangle, in either direction.
function cornerDistance(corners, box, sticker) {
  return Math.min(...corners.map(([x,y])=>{
    const dx=x-sticker.x-sticker.width/2, dy=y-sticker.y-sticker.height/2;
    const [u,v] = box.axes;
    return Math.hypot(Math.max(0,Math.abs(dx*u[0]+dy*u[1])-sticker.width/2),
      Math.max(0,Math.abs(dx*v[0]+dy*v[1])-sticker.height/2));
  }));
}

function outside(box) {
  return box.corners.some(([x,y])=>x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7);
}

function inspect() {
  const stickers = sheet.stickers, boxes = stickers.map(bounds);
  const issues = boxes.map(box=>({outside:outside(box), hits:[]}));
  const selected = stickers.indexOf(item);
  let gap = Infinity, nearest;
  for (let i=0;i<boxes.length;i++) for (let j=i+1;j<boxes.length;j++) {
    const a = boxes[i], b = boxes[j];
    if (intersects(a,b)) {
      issues[i].hits.push(j);
      issues[j].hits.push(i);
    } else if (i===selected || j===selected) {
      const distance = Math.min(cornerDistance(a.corners,b,stickers[j]),cornerDistance(b.corners,a,stickers[i]));
      if (distance < gap) { gap=distance; nearest=i===selected ? j : i }
    }
  }
  const flagged = [];
  issues.forEach((issue,i)=>{
    if (issue.outside || issue.hits.length) flagged.push(i);
    issue.description = [
      issue.outside ? 'Outside the 5 mm safe area.' : '',
      ...issue.hits.map(j=>'Overlaps #' + (j+1) + ' ' + nameOf(stickers[j]) + '.')
    ].filter(Boolean).join(' ');
  });
  return {issues, flagged, selected, gap, nearest, boxes};
}

// Try the current row/column and free edges of existing bounding boxes.
// Keep changes local to this sticker and confirm a candidate using the
// same rotated-rectangle test as the editor.
function findSpace() {
  const boxes = sheet.stickers.filter(s=>s!==item).map(bounds);
  const own = bounds(item);
  const axes = ['x','y'].map((field,index)=>{
    const extents = box=>box.corners.map(p=>p[index]);
    const offset = extents(own).map(n=>n-item[field]);
    const lo = Math.min(...offset), hi = Math.max(...offset);
    const low = n=>Math.ceil((n-lo)*10-1e-6)/10;
    const high = n=>Math.floor((n-hi)*10+1e-6)/10;
    const min = low(5), max = high(index===0 ? 205 : 292);
    const choices = new Set([min,max,item[field]]);
    for (const box of boxes) {
      choices.add(low(Math.max(...extents(box))));
      choices.add(high(Math.min(...extents(box))));
    }
    return Array.from(choices).filter(n=>n>=min && n<=max);
  });
  let best, distance = Infinity;
  for (const x of axes[0]) for (const y of axes[1]) {
    const d = (item.x-x)**2+(item.y-y)**2;
    if (d>=distance) continue;
    const test = bounds({...item,x,y});
    if (!outside(test) && !boxes.some(box=>intersects(box,test))) {
      best={x,y}; distance=d;
    }
  }
  if (!best) return notify('No clear spot found. Try changing the size or angle.');
  record(snapshot());
  Object.assign(item,best);
  render();
  centerSelection();
  persist();
}

const main = $('main');
const list = $('#list');
const mobile = matchMedia('(max-width:860px)');
const nameOf = s => s.text || 'Untitled';
const detailsOf = s => s.date || s.width + ' × ' + s.height + ' mm';
const labelOf = (s,i) => '#' + (i+1) + ' ' + nameOf(s) + ', ' + detailsOf(s);
let loadedSheet, zoom = 0, flagged = [];
const scales = [1,1.5,2,3,4];

function button(label, action) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = label;
  node.onclick = action;
  return node;
}

function span(className,text='') {
  const node = document.createElement('span');
  node.className = className;
  node.textContent = text;
  return node;
}

function identity(s,i,selected=false) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  const copy = span('copy');
  copy.append(span('name',(selected ? '#'+(i+1)+' ' : '')+nameOf(s)),span('detail',detailsOf(s)));
  return [chip,copy];
}

function populate() {
  loadedSheet=sheet;
  $('#project').textContent = project.name;
  $('#project').title = project.name;
  $('#count').textContent = sheet.stickers.length;
  $('#pages').replaceChildren(...project.pages.map(page=>{
    const node = button(page.name,()=> {
      if (sheet!==page) select(page,page.stickers[0]);
      else closeChooser();
      $('#pages').children[project.pages.indexOf(page)].focus({preventScroll:true});
    });
    node.setAttribute('aria-pressed',page===sheet);
    return node;
  }));
  $('#pages [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  list.replaceChildren(...sheet.stickers.map((s,i)=>{
    const row = button('',()=>select(sheet,s));
    row.append(...identity(s,i),span('no','#'+(i+1)));
    return row;
  }));
}

function draw({issues,selected,flagged,boxes}) {
  const guides = svg('g',{'pointer-events':'none',fill:'none'});
  const layer = svg('g');
  const defs = svg('defs');
  const pattern = svg('pattern',{id:'stripes',width:4,height:4,patternUnits:'userSpaceOnUse',patternTransform:'rotate(40)'});
  pattern.append(svg('rect',{width:4,height:4,fill:'#fff',opacity:.5}),svg('rect',{width:1.5,height:4,fill:'#c5310a'}));
  defs.append(pattern);
  const shape = s=>svg('rect',{transform:transform(s),width:s.width,height:s.height});
  sheet.stickers.forEach((s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',labelOf(s,i));
    layer.append(art);
    if (issues[i].hits.length) {
      const clip = svg('clipPath',{id:'clip-'+i});
      clip.append(shape(s));
      defs.append(clip);
      for (const j of issues[i].hits) if (j>i) {
        const g=svg('g',{'clip-path':'url(#clip-'+i+')'});
        g.append(shape(sheet.stickers[j]));
        g.setAttribute('fill','url(#stripes)');
        guides.append(g);
      }
    }
  });
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#7a8496','stroke-width':1,
    'vector-effect':'non-scaling-stroke','stroke-dasharray':'4 3'}));
  sheet.stickers.forEach((s,i)=>{
    if (!issues[i].description) return;
    guides.append(svg('rect',{transform:transform(s),x:.5,y:.5,width:Math.max(s.width-1,.1),height:Math.max(s.height-1,.1),
      stroke:'#ca320d','stroke-width':2,'stroke-dasharray':'5 2','vector-effect':'non-scaling-stroke'}));
  });
  const outline={transform:transform(item),x:-1,y:-1,width:item.width+2,height:item.height+2,rx:1.5,
    'vector-effect':'non-scaling-stroke'};
  guides.append(svg('rect',{...outline,stroke:'#fff','stroke-width':4}),
    svg('rect',{...outline,stroke:'#3049ff','stroke-width':2}));
  // Number problem stickers in the editor only. Opposite corners keep
  // both identities visible when two copies occupy the same rectangle.
  if (flagged.length) {
    const unit = 210 / paper.getBoundingClientRect().width;
    for (const i of flagged) {
      const focus=i===selected;
      const corners=boxes[i].corners;
      const [x,y] = corners.reduce((best,p)=>{
        const earlier=p[0]+p[1] < best[0]+best[1];
        return earlier===focus ? p : best;
      });
      const tagText='#'+(i+1), w=7+6.5*tagText.length;
      const u=Math.min(1.35,unit);
      const tx=Math.max(w*u/2,Math.min(210-w*u/2,x));
      const ty=Math.max(7.5*u,Math.min(297-7.5*u,y));
      const tag=svg('g',{transform:'translate('+tx+' '+ty+') scale('+u+')'});
      tag.append(svg('rect',{x:-w/2,y:-7.5,width:w,height:15,rx:4,fill:focus?'#2036c9':'#b5290a',stroke:'white','stroke-width':1}),
        svg('text',{x:0,y:3.6,fill:'white','text-anchor':'middle','font-weight':700,'font-size':10},tagText));
      guides.append(tag);
    }
  }
  paper.replaceChildren(defs,layer,guides);
}

const statusButton=$('#status');
function feedback(info) {
  const {selected,issues,gap,nearest}=info;
  flagged=info.flagged;
  const count=flagged.length;
  statusButton.disabled = !count;
  statusButton.classList.toggle('problem',!!count);
  statusButton.title = count ? 'Select next flagged sticker' : 'No overlaps or stickers outside the safe area';
  const symbol=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  symbol.append(svg('path',{d:count ? 'M12 3 2 21h20L12 3zm0 6v5m0 3v.25' : 'M4 13l5 5L20 6'}));
  statusButton.replaceChildren(symbol,count ? count+' flagged ›' : 'Ready to print');
  const issue=issues[selected], warning=$('#warning');
  warning.replaceChildren();
  warning.title=issue.description;
  if (issue.description) {
    if (issue.hits.length) {
      const j=issue.hits[0];
      const names=issue.hits.slice(0,3).map(n=>'#'+(n+1)).join(' ');
      const label=(issue.outside ? 'Outside · ' : '')+'Overlaps '+names+(issue.hits.length>3?' +'+(issue.hits.length-3):'');
      const jump=button(label+' ›',()=>select(sheet,sheet.stickers[j]));
      jump.title=issue.description;
      jump.setAttribute('aria-label',issue.description+' Select '+labelOf(sheet.stickers[j],j));
      warning.append(jump);
    } else {
      warning.append(span('outside','Outside 5 mm safe area'));
    }
    const clear=button('Find space',findSpace);
    clear.className='clear';
    clear.title='Move this sticker to a clear spot';
    warning.append(clear);
  } else if (nearest!==undefined) {
    const distance=gap<1e-7 ? '0' : gap<.1 ? '<0.1' : Number(gap.toFixed(2));
    const near = span('clearance',distance+' mm to #'+(nearest+1));
    near.title=labelOf(sheet.stickers[nearest],nearest);
    warning.append(near);
  }
}
statusButton.onclick=()=>{
  const index=flagged.indexOf(sheet.stickers.indexOf(item));
  select(sheet,sheet.stickers[flagged[(index+1)%flagged.length]]);
};

function render(activeField) {
  if (loadedSheet!==sheet) populate();
  const info=inspect();
  $('#undo').disabled = !historyStack.length;
  $('#number').textContent = '#' + (info.selected + 1);
  $('#identity').replaceChildren(...identity(item,info.selected,true));
  $('#identity').title=labelOf(item,info.selected);
  feedback(info);
  draw(info);
  sheet.stickers.forEach((s,i)=>{
    const row=list.children[i], issue=info.issues[i], n=row.lastElementChild;
    row.setAttribute('aria-pressed',s===item);
    row.setAttribute('aria-label',labelOf(s,i)+' '+issue.description);
    row.title=labelOf(s,i)+' '+issue.description;
    row.querySelector('.name').textContent=nameOf(s);
    row.querySelector('.detail').textContent=detailsOf(s);
    n.classList.toggle('flagged',!!issue.description);
    n.textContent=(issue.description ? '! ' : '')+'#'+(i+1);
  });
  for (const f of form.querySelectorAll('input')) if (f!==activeField) f.value=item[f.name];
}

function centerSelection() {
  if (!zoom) return;
  const frame=$('#scroller');
  const view=frame.getBoundingClientRect();
  const b=paper.getBoundingClientRect();
  frame.scrollBy(b.x+(item.x+item.width/2)*b.width/210-view.x-view.width/2,
    b.y+(item.y+item.height/2)*b.height/297-view.y-view.height/2);
}

function setZoom(level) {
  zoom=level;
  paper.style.setProperty('--scale',scales[zoom]);
  $('#less').disabled=zoom===0;
  $('#more').disabled=zoom===scales.length-1;
  $('#fit').textContent=zoom ? scales[zoom]*100+'%' : 'Fit';
  centerSelection();
  if (flagged.length) draw(inspect());
}
$('#less').onclick=()=>setZoom(zoom-1);
$('#more').onclick=()=>setZoom(zoom+1);
$('#fit').onclick=()=>setZoom(0);
setZoom(0);

function closeChooser() {
  main.classList.remove('browsing');
  $('#choose').setAttribute('aria-expanded','false');
}
function revealRow() {
  const row=list.querySelector('[aria-pressed=true]');
  if (row.offsetWidth) row.scrollIntoView({block:'nearest'});
}
$('#choose').onclick=()=>{
  if (main.classList.contains('browsing')) return closeChooser();
  main.classList.add('browsing');
  $('#choose').setAttribute('aria-expanded','true');
  revealRow();
};
$('#mode').onclick=()=>{
  closeChooser();
  const editing=main.classList.toggle('typing');
  $('#mode').setAttribute('aria-pressed',editing);
  $('#mode').textContent=editing ? 'Done' : 'Text';
};

function select(page,s,viaPaper=false,initial=false) {
  const changed=page.id!==sheet?.id;
  closeChooser();
  sheet=page;
  item=s;
  if (changed) { flagged=[]; setZoom(0) }
  render();
  revealRow();
  if (!viaPaper) centerSelection();
  if (!initial) persist();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data, initial=false) {
  project = data.project;
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0],false,initial);
}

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

function persist(manual=false) {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    if (manual) {
      $('#project').classList.remove('dirty');
      notify('Saved in this browser');
    }
  } catch {
    notify('Browser storage unavailable. Export JSON to keep your changes.');
  }
}

function save() { persist(true) }

function rotate(degrees) {
  record(snapshot());
  item.rotation = (item.rotation + degrees) % 360;
  render();
  persist();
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
  persist();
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
  if (!target || e.button !== 0 || gesture) return;
  document.activeElement.blur();
  // A layer chosen from the list remains draggable through a covering
  // sticker. Tapping the shared region cycles through its layers.
  const pointOnPage = point(e);
  const hits = sheet.stickers.filter(s=>{
    const [u,v] = bounds(s).axes;
    const dx = pointOnPage.x-s.x-s.width/2, dy = pointOnPage.y-s.y-s.height/2;
    return Math.abs(dx*u[0]+dy*u[1])<=s.width/2 && Math.abs(dx*v[0]+dy*v[1])<=s.height/2;
  });
  const hitIndex = hits.indexOf(item);
  const selected = hitIndex>=0 ? item : sheet.stickers.find(s => s.id === target.dataset.id);
  const next = hitIndex>=0 && hits.length>1 ? hits[(hitIndex+hits.length-1)%hits.length] : null;
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,true);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),next,clientX:e.clientX,clientY:e.clientY};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (e.pointerType==='touch' && !gesture.moved && Math.hypot(e.clientX-gesture.clientX,e.clientY-gesture.clientY)<2) return;
  gesture.moved=true;
  const p = point(e);
  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
});
paper.addEventListener('pointerup',e=>{
  if (e.pointerId===gesture?.id && !gesture.moved && gesture.next) select(sheet,gesture.next,true);
});
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (gesture.moved && (gesture.x !== item.x || gesture.y !== item.y)) {
    record(gesture.before);
    persist();
  }
  gesture = null;
  paper.classList.remove('dragging');
});
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape') {
    $('details').open = false;
    closeChooser();
    if (e.target.matches('input')) e.target.blur();
  }
  if (!gesture && item && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input')) {
    const arrow = {ArrowLeft:['x',-1],ArrowRight:['x',1],ArrowUp:['y',-1],ArrowDown:['y',1]}[e.key];
    if (arrow) {
      e.preventDefault();
      const [key,sign]=arrow;
      if (!e.repeat) record(snapshot());
      item[key]=Math.round((item[key]+sign*(e.shiftKey ? .1 : 1))*1e8)/1e8;
      render();
      persist();
      return;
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
  if (saved && valid(saved.project)) restore(saved,true);
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    restore({project:sample},true);
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = undo;
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify({...project,page:sheet.id,sticker:item.id},null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot());
      const {page,sticker,...data}=next;
      restore({project:data,page,sticker});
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
  mobile.addEventListener('change',()=>{
    closeChooser();
    revealRow();
    if (flagged.length) draw(inspect());
  });
  if (window.visualViewport) {
    const updateViewport=()=>{
      const view=window.visualViewport;
      if (view.scale!==1) return;
      const keyboard=mobile.matches && view.height<window.innerHeight-80;
      document.body.classList.toggle('keyboard',keyboard && view.height<400);
      if (keyboard) document.body.style.setProperty('--vh',view.height+'px');
      else document.body.style.removeProperty('--vh');
    };
    visualViewport.addEventListener('resize',updateViewport);
  }
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
