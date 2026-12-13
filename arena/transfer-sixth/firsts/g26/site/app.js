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
    const outside = box.corners.some(([x,y])=>x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7);
    const overlaps = [];
    boxes.forEach((other,j)=>{
      if (i !== j && intersects(box,other)) overlaps.push(j);
    });
    return outside || overlaps.length ? {outside, overlaps} : null;
  });
}

// A translation leaves the four axes of each rectangle pair unchanged.
// Along each axis, the two projections overlap for one open interval of moves.
// The nearest free point lies on an edge projection or at two edges' intersection.
function freePosition(gap) {
  const box = bounds(item);
  const range = (b,[x,y]) => {
    const p = b.corners.map(([u,v])=>u*x+v*y);
    return [Math.min(...p), Math.max(...p)];
  };
  const [left,right] = range(box,[1,0]), [top,bottom] = range(box,[0,1]);
  const x0 = 5-left, x1 = 205-right, y0 = 5-top, y1 = 292-bottom;
  const eps = 1e-8;
  if (x1 < x0-eps || y1 < y0-eps) return;
  const lines = [[1,0,x0],[1,0,x1],[0,1,y0],[0,1,y1]];
  const blocked = sheet.stickers.filter(s=>s!==item).map(s=>{
    const other = bounds(s);
    return [...box.axes,...other.axes].map(axis=>{
      const [a,b] = range(box,axis), [c,d] = range(other,axis);
      const min = c-b-gap, max = d-a+gap;
      lines.push([...axis,min],[...axis,max]);
      return [...axis,min,max];
    });
  });
  let best, distance = Infinity;
  function consider(dx,dy) {
    const d = dx*dx + dy*dy;
    if (dx<x0-eps || dx>x1+eps || dy<y0-eps || dy>y1+eps || d>=distance) return;
    if (blocked.some(shape=>shape.every(([x,y,min,max])=>{
      const move = x*dx + y*dy;
      return move>min+eps && move<max-eps;
    }))) return;
    distance = d;
    best = {x:+(item.x+dx).toFixed(8),y:+(item.y+dy).toFixed(8)};
  }
  lines.forEach(([x,y,c],i)=>{
    consider(c*x,c*y);
    for (let j=0; j<i; j++) {
      const [u,v,k] = lines[j];
      const det = x*v-y*u;
      if (Math.abs(det)>1e-12) consider((c*v-y*k)/det,(x*k-c*u)/det);
    }
  });
  return best;
}

function place() {
  const target = freePosition(1) || freePosition(0);
  if (!target) return notify('No room at this size. Reduce the width or height.');
  record(snapshot());
  Object.assign(item,target);
  render();
  if (!compact.matches) $('#list [aria-pressed=true]').focus({preventScroll:true});
  notify('Sticker moved');
}

const compact = matchMedia('(max-width: 800px)');
const selectedOnPage = new Map();
let flags = [], dirty = false;
function html(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text!==undefined) node.textContent=text;
  return node;
}

function chipFor(s) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return chip;
}

function identity(s,i) {
  return '#' + (i+1) + ' ' + (s.text || 'Untitled') + ' · ' + detail(s);
}
function detail(s) {
  return [s.date, s.id].filter(Boolean).join(' · ') || s.width + ' × ' + s.height + ' mm';
}

function showList(open) {
  document.querySelector('main').classList.toggle('listing',open);
  $('#show-list').setAttribute('aria-expanded',open);
  if (open) {
    const current = $('#list [aria-pressed=true]');
    current.scrollIntoView({block:'nearest'});
    current.focus({preventScroll:true});
  } else if (compact.matches) $('#show-list').focus({preventScroll:true});
}
function choose(i) {
  if (compact.matches && $('main').classList.contains('listing')) showList(false);
  select(sheet,sheet.stickers[i]);
}

function updateButtons(container, data, active, action, draw) {
  while (container.childElementCount>data.length) container.lastChild.remove();
  data.forEach((entry,i)=>{
    let button = container.children[i];
    if (!button) {
      button = document.createElement('button');
      button.type='button';
      container.append(button);
    }
    button.setAttribute('aria-pressed',entry===active);
    button.onclick = ()=>action(i);
    draw(button,entry,i);
  });
}

function showWarning(alert) {
  const warning = $('#warning');
  warning.replaceChildren();
  warning.classList.toggle('many',!!alert && alert.overlaps.length > 1);
  warning.scrollTop = warning.scrollLeft = 0;
  $('.foot').classList.toggle('problem',!!alert);
  $('#place').hidden = !alert;
  if (!alert) return;
  if (alert.outside) warning.append(html('span','outside','Outside 5 mm safe area'));
  if (alert.overlaps.length) {
    warning.append(html('span','overlaps','Overlaps'));
    alert.overlaps.forEach(i=>{
      const s = sheet.stickers[i];
      const partner = html('button','partner','#'+(i+1));
      partner.append(html('span','partner-name',s.text || 'Untitled'));
      partner.title = identity(s,i);
      partner.setAttribute('aria-label','Select '+identity(s,i));
      partner.onclick = ()=>{
        choose(i);
        $('#status').focus({preventScroll:true});
      };
      warning.append(partner);
    });
  }
}

function drawGuides(guides,s,flagged) {
  const w = s.width, h = s.height;
  const frame = svg('g',{transform:transform(s)});
  if (flagged) {
    frame.append(svg('rect',{x:-.5,y:-.5,width:w+1,height:h+1,rx:.7,class:'flagged'}));
  }
  if (s===item) {
    const k = flagged ? 2 : 1;
    frame.append(svg('rect',{x:-k,y:-k,width:w+2*k,height:h+2*k,rx:.6,class:'selected'}));
    for (const cx of [-k,w+k]) for (const cy of [-k,h+k]) {
      frame.append(svg('circle',{cx,cy,r:compact.matches?2.5:1.35,class:'corner'}));
    }
  }
  guides.append(frame);
}

function render(activeField) {
  const alerts = inspect();
  flags = alerts.flatMap((a,i)=>a?[i]:[]);
  const count = flags.length;
  const index = sheet.stickers.indexOf(item);
  $('#project').textContent = $('#menu-name').textContent = project.name;
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = '#' + (index + 1);
  $('#selected-name').textContent = item.text || 'Untitled';
  $('#swatch').replaceChildren(chipFor(item));
  $('#detail').textContent = detail(item);
  $('#identity').title = identity(item,index);
  const status = $('#status');
  status.disabled = !count;
  status.classList.toggle('problem',!!count);
  status.textContent = count ? count + ' flagged' : 'Ready to print';
  status.title = count ? 'Select next flagged sticker' : 'All stickers are inside the safe area and clear of each other';
  status.setAttribute('aria-label',count ? count + ' flagged. Select next flagged sticker' : 'Ready to print');
  showWarning(alerts[index]);
  updateButtons($('#pages'),project.pages,sheet,i=>{
    const p=project.pages[i];
    select(p,p.stickers.find(s=>s.id===selectedOnPage.get(p.id))||p.stickers[0]);
  },(node,p)=>{
    node.textContent=p.name;
    node.title=p.name;
  });
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,class:'safe'}));
  updateButtons($('#list'),sheet.stickers,item,choose,(row,s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',identity(s,i));
    layer.append(art);
    if (alerts[i] && s!==item) drawGuides(guides,s,true);
    const copy = html('span','copy');
    const title = html('span','row-title');
    title.append(html('span','ordinal','#'+(i+1)),document.createTextNode(s.text||'Untitled'));
    copy.append(title,html('span','detail',detail(s)));
    row.replaceChildren(chipFor(s),copy);
    let label = identity(s,i);
    if (alerts[i]) {
      const flag = html('span','problem','!');
      flag.setAttribute('aria-hidden','true');
      row.append(flag);
      if (alerts[i].outside) label += '. Outside 5 mm safe area';
      if (alerts[i].overlaps.length) label += '. Overlaps '+alerts[i].overlaps.map(j=>'#'+(j+1)).join(', ');
    }
    row.title = label;
    row.setAttribute('aria-label',label);
  });
  drawGuides(guides,item,!!alerts[index]);
  paper.replaceChildren(layer,guides);
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function select(page,s,persist=true) {
  const changed = page!==sheet || s!==item;
  sheet = page;
  item = s;
  selectedOnPage.set(page.id,s.id);
  render();
  if (!changed) return;
  $('#announcer').textContent = page.name + ', ' + identity(s,page.stickers.indexOf(s));
  $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  $('#pages [aria-pressed=true]').scrollIntoView({inline:'nearest',block:'nearest'});
  if (persist && !dirty) {
    try { localStorage.setItem(storage,JSON.stringify(snapshot())); }
    catch { notify('Browser storage unavailable. Export JSON to keep this selection.'); }
  }
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  selectedOnPage.clear();
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  const selection = page.id === data.page && page.stickers.find(s => s.id === data.sticker);
  select(page,selection || page.stickers[0],false);
}

function record(before) {
  historyStack.push(before);
  if (historyStack.length > 80) historyStack.shift();
  setDirty(true);
  $('#undo').disabled = false;
}

function undo() {
  if (!historyStack.length) return;
  restore(historyStack.pop());
  setDirty(true);
}

function dismissToast() {
  $('#toast').hidden = true;
  clearTimeout(toastTimer);
}
document.addEventListener('pointerdown',dismissToast,true);
document.addEventListener('keydown',dismissToast,true);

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
    setDirty(false);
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
  if (e.target.matches('input')) {
    fieldStart = snapshot();
    if (e.target.type==='number') e.target.select();
  }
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
  if (f.matches('input')) {
    if (!f.validity.valid) notify(f.min ? 'Enter at least '+f.min+' mm.' : 'Enter a number.');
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
  if ($('main').classList.contains('listing')) showList(false);
  const hit = sheet.stickers.find(s => s.id === target.dataset.id);
  // A list-selected sticker can sit under another. Drag it without changing
  // the print order. A plain tap still selects the top sticker.
  const covered = hit!==item && document.elementsFromPoint(e.clientX,e.clientY)
    .some(node=>node.closest('#paper [data-id]')?.dataset.id===item.id);
  paper.setPointerCapture(e.pointerId);
  if (!covered) select(sheet,hit);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),tap:covered?hit:null};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  const p = point(e);
  if (!gesture.moved && Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)*paper.getScreenCTM().a<3) return;
  gesture.moved=true;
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
  if (!gesture.moved && gesture.tap) select(sheet,gesture.tap);
  gesture = null;
  paper.classList.remove('dragging');
});
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape') {
    if ($('#project-menu').open) {
      $('#project-menu').open = false;
      $('summary').focus();
    } else if ($('main').classList.contains('listing')) showList(false);
    else if (e.target.matches('input')) e.target.blur();
  }
  if (!gesture && !e.ctrlKey && !e.metaKey && !e.altKey &&
      e.target.matches('#paper,#list [aria-pressed=true]') && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
    e.preventDefault();
    const step = e.shiftKey ? 5 : 1;
    record(snapshot());
    if (e.key==='ArrowLeft') item.x-=step;
    if (e.key==='ArrowRight') item.x+=step;
    if (e.key==='ArrowUp') item.y-=step;
    if (e.key==='ArrowDown') item.y+=step;
    render();
    return;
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

function setDirty(value) {
  dirty=value;
  $('#project').classList.toggle('dirty',value);
  $('#save').classList.toggle('dirty',value);
  $('#save').title = (value?'Unsaved changes. ':'') + 'Save in this browser (Ctrl or ⌘ + S)';
}

function portableProject() {
  return {...project,page:sheet.id,sticker:item.id};
}

function setMode(textMode) {
  form.classList.toggle('writing',textMode);
  $('#mode').textContent=textMode ? 'Position' : 'Edit text';
  $('#mode').setAttribute('aria-pressed',textMode);
}

function arrangeTools() {
  const parent = compact.matches ? $('.menu') : $('nav');
  parent.append($('#download'),$('#print'));
  $('#project-menu').open = false;
  $('main').classList.remove('listing');
  $('#show-list').setAttribute('aria-expanded','false');
  setMode(false);
  if (project) render();
}

async function start() {
  let saved;
  try {
    const incoming = JSON.parse(localStorage.getItem(storage));
    if (incoming && valid(incoming.project)) saved=incoming;
  } catch {}
  if (saved) restore(saved);
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    restore({project:sample});
  }
  arrangeTools();
  compact.addEventListener('change',arrangeTools);
  $('#show-list').onclick=()=>showList(true);
  $('#close-list').onclick=()=>showList(false);
  $('#mode').onclick=()=>setMode(!form.classList.contains('writing'));
  $('#status').onclick=()=>{
    const current = sheet.stickers.indexOf(item);
    choose(flags.find(i=>i>current) ?? flags[0]);
  };
  $('#place').onclick=place;
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = undo;
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify(portableProject(),null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot());
      const {page,sticker,...loaded} = next;
      restore({project:loaded,page,sticker});
      if ($('main').classList.contains('listing')) showList(false);
      setMode(false);
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('#project-menu').open = false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
