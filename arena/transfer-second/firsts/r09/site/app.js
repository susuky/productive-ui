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

const inventory = $('.inventory');
const picker = $('#picker');
const compact = matchMedia('(max-width: 930px)');
const phone = matchMedia('(max-width: 710px)');
const remembered = new WeakMap();
let listedSheet, listedProject;

function moveInventory() {
  if (picker.open) picker.close();
  if (compact.matches) picker.append(inventory);
  else $('main').prepend(inventory);
}
function placeWarning() {
  const warning = $('#warning');
  if (phone.matches) $('#status').before(warning);
  else $('#preview').before(warning);
}
placeWarning();
phone.addEventListener('change',placeWarning);
moveInventory();
compact.addEventListener('change', moveInventory);
$('#open-list').onclick = () => {
  picker.showModal();
  $('#list [aria-pressed="true"]').scrollIntoView({block:'nearest'});
};
$('#close-list').onclick = () => picker.close();
picker.onclick = e => {
  if (e.target === picker) picker.close();
};

function chip(s) {
  const icon = svg('svg',{viewBox:'0 0 40 40',class:'chip','aria-hidden':'true'});
  icon.append(svg('rect',{width:40,height:40,fill:s.color}),motif(s,20,20,26));
  return icon;
}
function span(className,text) {
  const node = document.createElement('span');
  node.className = className;
  node.textContent = text;
  return node;
}

function updatePages() {
  if (listedProject !== project) {
    listedProject = project;
    $('#pages').replaceChildren(...project.pages.map((page,i) => {
      const name = page.name || 'Page ' + (i+1);
      const tab = button('',page === sheet,()=>select(page,remembered.get(page) || page.stickers[0]));
      const badge = span('tab-count',page.stickers.length);
      badge.setAttribute('aria-hidden','true');
      tab.append(span('tab-name',name),badge);
      tab.title = name + ' · ' + page.stickers.length + ' stickers';
      return tab;
    }));
  }
  project.pages.forEach((page,i)=>$('#pages').children[i].setAttribute('aria-pressed',page === sheet));
}

function updateInventory(alerts) {
  if (listedSheet !== sheet) {
    listedSheet = sheet;
    $('#list').replaceChildren(...sheet.stickers.map((s,i) => {
      const row = button('',s === item,()=>{
        if (picker.open) picker.close();
        select(sheet,s);
      });
      const copy = span('copy','');
      copy.append(span('title',''),span('detail',''));
      row.append(chip(s),copy,span('flag','!'),span('ordinal','#' + (i+1)));
      return row;
    }));
  }
  sheet.stickers.forEach((s,i)=>{
    const row = $('#list').children[i];
    row.setAttribute('aria-pressed',s === item);
    row.querySelector('.title').textContent = s.text || 'Untitled';
    row.querySelector('.detail').textContent = s.date || s.width + ' × ' + s.height + ' mm';
    row.querySelector('.flag').hidden = !alerts[i];
    row.title = [s.text || 'Untitled',s.date,alerts[i]].filter(Boolean).join(' · ');
  });
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  $('#project').textContent = $('#project-name').textContent = project.name || 'Untitled';
  $('#sheet-count').textContent = project.pages.length + (project.pages.length === 1 ? ' sheet' : ' sheets');
  $('#undo').disabled = !historyStack.length;
  $('#mobile-count').textContent = $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = '#' + (index + 1);
  $('#selected-title').textContent = item.text || 'Untitled';
  $('#selected-detail').textContent = item.date || item.width + ' × ' + item.height + ' mm';
  $('#selected-art').replaceChildren(chip(item));
  const preview = svg('svg',{viewBox:'0 0 ' + item.width + ' ' + item.height});
  const artPreview = artwork(item);
  artPreview.removeAttribute('transform');
  preview.append(artPreview);
  $('#preview').replaceChildren(preview);
  $('#status').textContent = count ? count + (count === 1 ? ' sticker flagged' : ' stickers flagged') : 'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  $('#warning').textContent = alerts[index];
  updatePages();
  updateInventory(alerts);
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8b919a','stroke-width':.42,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',['#'+(i+1),s.text || 'Untitled',s.date,alerts[i]].filter(Boolean).join(' · '));
    layer.append(art);
    if (alerts[i] || s === item) {
      const frame = {transform:transform(s),x:-1.2,y:-1.2,width:s.width+2.4,height:s.height+2.4,rx:1.8};
      if (s === item) guides.append(svg('rect',{...frame,stroke:'white','stroke-width':2}));
      guides.append(svg('rect',{...frame,stroke:alerts[i] ? '#d5380b' : '#253bd6',
        'stroke-width':s === item ? 1.05 : .8,'stroke-dasharray':s === item ? 'none' : '2 1'}));
    }
  });
  paper.replaceChildren(layer,guides);
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function select(page,s) {
  sheet = page;
  item = s;
  remembered.set(page,s);
  render();
  if (!compact.matches) $('#list [aria-pressed="true"]').scrollIntoView({block:'nearest'});
  const active = $('#pages [aria-pressed="true"]');
  const tabs = $('#pages');
  if (active.offsetLeft < tabs.scrollLeft || active.offsetLeft + active.offsetWidth > tabs.scrollLeft + tabs.clientWidth) {
    tabs.scrollLeft = active.offsetLeft - 3;
  }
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

function nudge(dx,dy) {
  record(snapshot());
  if (dx) item.x = +(item.x + dx).toFixed(10);
  if (dy) item.y = +(item.y + dy).toFixed(10);
  render();
}
for (const control of form.querySelectorAll('.nudge button')) {
  control.onclick = ()=>nudge(Number(control.dataset.dx || 0),Number(control.dataset.dy || 0));
}

// Let the sheet scroll away when a phone keyboard shortens the usable viewport.
function keepFieldVisible() {
  const field = document.activeElement;
  if (!phone.matches || !form.contains(field) || !field.matches('input')) return;
  const box = field.getBoundingClientRect();
  const top = window.visualViewport?.offsetTop || 0;
  const bottom = top + (window.visualViewport?.height || innerHeight);
  if (box.bottom > bottom || box.top < top) field.scrollIntoView({block:'center'});
}
window.addEventListener('resize', keepFieldVisible);
window.visualViewport?.addEventListener('resize', keepFieldVisible);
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
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (!target || e.button !== 0 || gesture) return;
  document.activeElement.blur();
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),
    clientX:e.clientX,clientY:e.clientY,threshold:e.pointerType === 'touch' ? 5 : 2};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (Math.hypot(e.clientX - gesture.clientX,e.clientY - gesture.clientY) < gesture.threshold) return;
  gesture.threshold = 0;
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
  if (e.key === 'Escape') $('details').open = false;
  if (!gesture && !picker.open && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input')) {
    const step = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (step && (e.target === document.body || e.target.closest('#list, .nudge'))) {
      e.preventDefault();
      nudge(...step);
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
      notify('Imported ' + $('#sheet-count').textContent);
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('details').open = false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>{
    $('#output').replaceChildren(pageSVG());
    window.print();
  };
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
