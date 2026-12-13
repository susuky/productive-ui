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

function button(label, selected, action) {
  const node = document.createElement('button');
  node.textContent = label;
  node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}

const list = $('#list');
const picker = $('#inventory-dialog');
const recent = new WeakMap();
let renderedPage;

// Reuse the print artwork, including its turn. The position on A4 is irrelevant
// here: fit the rotated bounds instead of cropping to the unturned label.
function thumbnail(s) {
  const origin = {...s, x:0, y:0};
  const {corners} = bounds(origin);
  const xs = corners.map(([x])=>x), ys = corners.map(([,y])=>y);
  const x = Math.min(...xs), y = Math.min(...ys);
  const viewBox = [x,y,Math.max(...xs)-x,Math.max(...ys)-y].join(' ');
  const mini = svg('svg',{viewBox,class:'chip','aria-hidden':'true'});
  mini.append(artwork(origin));
  return mini;
}

function numberOf(count, singular) {
  return count + ' ' + singular + (count === 1 ? '' : 's');
}

function stickerLabel(s,i) {
  return ['#' + (i+1),s.text || 'Untitled',s.date,s.width + ' × ' + s.height + ' mm'].filter(Boolean).join(', ');
}

function rebuildPage() {
  $('#project').textContent = project.name;
  $('#project').title = project.name;
  $('#menuName').textContent = project.name;
  const total = project.pages.reduce((sum,p)=>sum+p.stickers.length,0);
  $('#total').textContent = numberOf(project.pages.length,'page') + ' · ' + numberOf(total,'sticker');
  $('#count').textContent = sheet.stickers.length;
  $('#pages').replaceChildren(...project.pages.map((page,i)=>{
    const node = button(page.name || 'Page ' + (i + 1), page === sheet, ()=>{
      const focused = document.activeElement === node;
      select(page,recent.get(page) || page.stickers[0]);
      if (focused) $('#pages').children[i].focus({preventScroll:true});
    });
    node.title = node.textContent + ' · ' + numberOf(page.stickers.length,'sticker');
    return node;
  }));
  const activeTab = $('#pages [aria-pressed=true]');
  if (activeTab) activeTab.scrollIntoView({block:'nearest',inline:'nearest'});
  list.replaceChildren(...sheet.stickers.map((s,i)=>{
    const row = button('',s === item,()=>{
      select(sheet,s);
      if (picker.open) picker.close();
    });
    const copy = document.createElement('span');
    copy.className = 'copy';
    const title = document.createElement('span'), detail = document.createElement('span');
    detail.className = 'detail';
    copy.append(title,detail);
    const badge = document.createElement('span');
    badge.className = 'badge';
    row.append(thumbnail(s),copy,badge);
    return row;
  }));
  renderedPage = sheet;
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  const fresh = renderedPage !== sheet;
  if (fresh) rebuildPage();
  $('#undo').disabled = !historyStack.length;
  $('#number').textContent = '#' + (index + 1);
  $('#status').textContent = count ? numberOf(count,'sticker') + ' flagged' : 'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  $('#warning').textContent = alerts[index];
  const redraw = !gesture && !['x','y'].includes(activeField?.name);
  if (redraw) $('#preview').replaceChildren(thumbnail(item));

  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8591a7','stroke-width':.44,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',stickerLabel(s,i));
    layer.append(art);
    const selected = s === item;
    if (alerts[i] || selected) {
      const rect = {
        transform:transform(s),x:-1.15,y:-1.15,width:s.width+2.3,height:s.height+2.3,rx:1.4,
        'vector-effect':'non-scaling-stroke'
      };
      if (selected) guides.append(svg('rect',{...rect,stroke:'white','stroke-width':4}));
      guides.append(svg('rect',{...rect,stroke:alerts[i] ? '#d83915' : '#264bff',
        'stroke-width':selected ? 2.25 : 1.5, 'stroke-dasharray':selected ? 'none' : '4 3'}));
    }

    const row = list.children[i];
    row.setAttribute('aria-pressed',selected);
    row.setAttribute('aria-label',stickerLabel(s,i) + (alerts[i] ? '. ' + alerts[i] : ''));
    row.title = row.getAttribute('aria-label');
    if (fresh || selected) {
      if (redraw && !fresh) row.firstElementChild.replaceWith(thumbnail(s));
      row.children[1].firstElementChild.textContent = s.text || 'Untitled';
      row.children[1].lastElementChild.textContent = s.date || s.width + ' × ' + s.height + ' mm';
    }
    row.lastElementChild.textContent = alerts[i] ? '!' : '#' + (i+1);
    row.lastElementChild.classList.toggle('problem', !!alerts[i]);
  });
  paper.replaceChildren(layer,guides);
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function revealRow() {
  const row = list.querySelector('[aria-pressed=true]');
  if (row && row.offsetWidth) row.scrollIntoView({block:'nearest'});
}

const board = $('.board');
const zoom = $('#zoom');

function centerSelection() {
  if (!board.classList.contains('zoomed')) return;
  const scale = paper.getScreenCTM().a;
  board.scrollTo((item.x + item.width / 2) * scale - board.clientWidth / 2,
    (item.y + item.height / 2) * scale - board.clientHeight / 2);
}

function select(page,s,fromCanvas = false) {
  sheet = page;
  item = s;
  recent.set(page,s);
  render();
  if (!fromCanvas) centerSelection();
  revealRow();
}

function moveBy(x,y) {
  record(snapshot());
  item.x += x;
  item.y += y;
  render();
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

// The SVG is the stable capture target while sticker artwork is redrawn.
// A drag on blank paper pans an enlarged page without editing a sticker.
let pan;
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (e.button !== 0 || gesture || pan) return;
  if (!target) {
    if (board.classList.contains('zoomed')) {
      pan = {id:e.pointerId,x:board.scrollLeft + e.clientX,y:board.scrollTop + e.clientY};
      paper.setPointerCapture(e.pointerId);
    }
    return;
  }
  const scale = paper.getScreenCTM().a;
  document.activeElement.blur();
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,true);
  gesture = {id:e.pointerId,scale,startX:e.clientX,startY:e.clientY,x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId === pan?.id) board.scrollTo(pan.x - e.clientX,pan.y - e.clientY);
  if (e.pointerId !== gesture?.id) return;
  const dx = e.clientX - gesture.startX, dy = e.clientY - gesture.startY;
  if (!gesture.moving && Math.hypot(dx,dy) < (e.pointerType === 'touch' ? 4 : 1)) return;
  gesture.moving = true;
  const x = Math.round((gesture.x + dx / gesture.scale)*10)/10;
  const y = Math.round((gesture.y + dy / gesture.scale)*10)/10;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
});
paper.addEventListener('lostpointercapture',e=>{
  if (e.pointerId === pan?.id) pan = null;
  if (e.pointerId !== gesture?.id) return;
  if (gesture.x !== item.x || gesture.y !== item.y) record(gesture.before);
  gesture = null;
  paper.classList.remove('dragging');
});
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape') $('details').open = false;
  if (picker.open || !item) return;
  if (!gesture && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input')) {
    const step = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (step) {
      e.preventDefault();
      moveBy(...step);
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
  if (saved && valid(saved.project)) restore(saved);
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    restore({project:sample});
  }
  zoom.onclick = ()=>{
    const enlarged = board.classList.toggle('zoomed');
    zoom.title = enlarged ? 'Fit whole A4 page' : 'Zoom in on selected sticker';
    zoom.setAttribute('aria-label',zoom.title);
    zoom.setAttribute('aria-pressed',enlarged);
    centerSelection();
  };
  $('#picker').onclick = ()=>{
    picker.append($('#collection'));
    picker.showModal();
    list.querySelector('[aria-pressed=true]').focus();
    revealRow();
  };
  $('#close').onclick = ()=>picker.close();
  picker.addEventListener('click', e=>{
    if (e.target === picker) picker.close();
  });
  picker.addEventListener('close', ()=>{
    $('.inventory').append($('#collection'));
    revealRow();
  });
  matchMedia('(min-width: 961px)').addEventListener('change', e=>{
    if (picker.open && e.matches) picker.close();
  });
  for (const arrow of document.querySelectorAll('.arrows button')) {
    arrow.onclick = ()=>moveBy(Number(arrow.dataset.x),Number(arrow.dataset.y));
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
      record(snapshot());
      restore({project:next});
      notify('Imported ' + $('#total').textContent);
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
