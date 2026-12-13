'use strict';

const $ = selector => document.querySelector(selector);
const paper = $('#paper');
const form = $('#edit');
const storage = 'paperform:' + location.pathname;
const ns = 'http://www.w3.org/2000/svg';
const measure = document.createElement('canvas').getContext('2d');
measure.font = 'bold 100px Arial, sans-serif';
const historyStack = [];
const selectedByPage = new Map();
const board = $('.board');
const scales = [1, 1.25, 1.5, 2, 2.5, 3];
let zoom = 0;

function focusSticker() {
  if (!zoom) return;
  board.scrollLeft = 16 + (item.x + item.width/2) * paper.clientWidth / 210 - board.clientWidth/2;
  board.scrollTop = 10 + (item.y + item.height/2) * paper.clientHeight / 297 - board.clientHeight/2;
}

function setZoom(level) {
  zoom = level;
  paper.style.setProperty('--zoom',scales[level]);
  $('#smaller').disabled = !level;
  $('#larger').disabled = level === scales.length - 1;
  $('#fit').textContent = level ? scales[level]*100 + '%' : 'Fit';
  focusSticker();
}

function stickerNumber(index) {
  return '#' + String(index + 1).padStart(2,'0');
}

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
      if (i !== j && intersects(box,other)) alerts.push('Overlaps ' + stickerNumber(j) + ' ' + (sheet.stickers[j].text || 'Untitled') + '.');
    });
    return alerts.join(' ');
  });
}

function button(label, selected, action) {
  const node = document.createElement('button');
  node.textContent = label;
  node.setAttribute('aria-pressed',selected);
  node.onclick = e=>{
    const container = node.parentElement;
    action();
    if (e.detail === 0) container.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  return node;
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  const projectName = document.createElement('span');
  projectName.textContent = project.name;
  $('#project').replaceChildren(projectName);
  $('#project').title = project.name;
  const totalStickers = project.pages.reduce((sum,p)=>sum+p.stickers.length,0);
  $('#scope').textContent = project.pages.length + (project.pages.length === 1 ? ' page' : ' pages') +
    ' · ' + totalStickers + (totalStickers === 1 ? ' sticker' : ' stickers');
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = stickerNumber(index);
  const preview = svg('svg',{viewBox:'0 0 ' + item.width + ' ' + item.height,'aria-hidden':true});
  preview.append(artwork({...item,x:0,y:0,rotation:0}));
  $('#preview').replaceChildren(preview);
  $('#status').textContent = count ? count + ' flagged' : 'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  $('#warning').textContent = alerts[index];
  $('#status').disabled = !count;
  $('#status').title = count ? 'Select next flagged sticker' : 'Print at 100% on A4, without margins';
  $('#status').onclick = ()=>{
    for (let offset = 1; offset <= alerts.length; offset++) {
      const j = (index + offset) % alerts.length;
      if (alerts[j]) {
        select(sheet, sheet.stickers[j]);
        break;
      }
    }
  };
  $('#pages').replaceChildren(...project.pages.map(page => {
    const tab = button(page.name,page === sheet,()=>{
      const previous = selectedByPage.get(page.id);
      select(page,page.stickers.find(s=>s.id === previous) || page.stickers[0]);
    });
    const total = document.createElement('span');
    total.textContent = page.stickers.length;
    total.setAttribute('aria-hidden','true');
    tab.append(total);
    return tab;
  }));
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#929cae','stroke-width':.35,'stroke-dasharray':'2 1.7'}));
  const rows = sheet.stickers.map((s,i) => {
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',[stickerNumber(i),s.text || 'Untitled',s.date].filter(Boolean).join(' · '));
    layer.append(art);
    if (alerts[i] || s === item) guides.append(svg('rect',{
      transform:transform(s),x:-.85,y:-.85,width:s.width+1.7,height:s.height+1.7,rx:1,
      stroke:alerts[i] ? '#e13712' : '#344aff','stroke-width':s === item ? .9 : .58,
      'stroke-dasharray': s === item ? 'none' : '2 1'
    }));
    const row = button('',s === item,()=>select(sheet,s));
    const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
    chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
    const copy = document.createElement('span');
    copy.className = 'copy';
    const title = document.createElement('span'), detail = document.createElement('span');
    title.textContent = s.text || 'Untitled';
    detail.className = 'detail';
    detail.textContent = s.date || s.width + ' × ' + s.height + ' mm';
    copy.append(title,detail);
    const order = document.createElement('span');
    order.className = 'order';
    order.textContent = stickerNumber(i);
    row.append(chip,copy,order);
    row.setAttribute('aria-label',[title.textContent,detail.textContent,order.textContent,alerts[i]].filter(Boolean).join(' · '));
    row.title = [order.textContent,title.textContent,s.date,s.width + ' × ' + s.height + ' mm'].filter(Boolean).join(' · ');
    if (alerts[i]) {
      const flag = document.createElement('span');
      flag.className = 'problem';
      flag.textContent = '!';
      row.title += " · " + alerts[i];
      row.append(flag);
    }
    return row;
  });
  paper.replaceChildren(layer,guides);
  $('#list').replaceChildren(...rows);
  if (activeField) revealRow();
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function revealRow() {
  const list = $('#list');
  const active = list.querySelector('[aria-pressed=true]');
  const pane = list.parentElement;
  const box = active.getBoundingClientRect();
  const visible = pane.getBoundingClientRect();
  if (box.right > visible.right - 8) list.scrollLeft += box.right - visible.right + 8;
  if (box.left < visible.left + 8) list.scrollLeft += box.left - visible.left - 8;
  if (box.bottom > visible.bottom) pane.scrollTop += box.bottom - visible.bottom + 8;
  if (box.top < visible.top) pane.scrollTop += box.top - visible.top - 8;
}

function select(page,s,fromPaper=false) {
  const changedPage = sheet !== page;
  sheet = page;
  item = s;
  selectedByPage.set(page.id,s.id);
  render();
  revealRow();
  if (changedPage) {
    setZoom(0);
    const tab = $('#pages [aria-pressed=true]');
    const rect = tab.getBoundingClientRect();
    const tabs = $('#pages').getBoundingClientRect();
    if (rect.left < tabs.left || rect.right > tabs.right) $('#pages').scrollLeft += rect.left - tabs.left;
  } else if (!fromPaper) focusSticker();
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
  gesture = {id:e.pointerId,px:e.clientX,py:e.clientY,start:point(e),x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX - gesture.px,e.clientY - gesture.py) < 3) return;
  gesture.moved = true;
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
  $('#smaller').onclick = ()=>setZoom(zoom-1);
  $('#larger').onclick = ()=>setZoom(zoom+1);
  $('#fit').onclick = ()=>setZoom(0);
  for (const control of form.querySelectorAll('[data-axis]')) {
    control.onclick = ()=>{
      const axis = control.dataset.axis;
      record(snapshot());
      item[axis] = Number((item[axis] + Number(control.dataset.step)).toFixed(10));
      render();
    };
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = undo;
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>{
    download(project.name + '.json','application/json',JSON.stringify(project,null,2));
    notify('Exported ' + $('#scope').textContent);
  };
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot());
      selectedByPage.clear();
      restore({project:next});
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
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
