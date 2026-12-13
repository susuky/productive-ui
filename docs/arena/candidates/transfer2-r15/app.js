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

function inspect(page = sheet) {
  const boxes = page.stickers.map(bounds);
  return boxes.map((box,i) => {
    const alerts = [];
    if (box.corners.some(([x,y])=>x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7)) {
      alerts.push('Outside the 5 mm safe area.');
    }
    boxes.forEach((other,j)=>{
      if (i !== j && intersects(box,other)) alerts.push('Overlaps #' + (j+1) + ' ' + (page.stickers[j].text || 'Untitled') + (page.stickers[j].date ? ' · ' + page.stickers[j].date : '') + '.');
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
const board = $('.board');
const redoStack = [];
const remembered = new Map();
const scales = [1, 1.5, 2, 3, 4];
let scaleIndex = 0;
let savedProject = '';
let activePage;
let rows = [], pageButtons = [];

function plain(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function miniature(s) {
  // The same vector shapes as the print, viewed upright for easier comparison.
  const root = svg('svg', {viewBox:'0 0 '+s.width+' '+s.height, 'aria-hidden':'true'});
  root.append(artwork({...s, x:0, y:0, rotation:0}));
  return root;
}

function identity(s, index) {
  return '#' + (index + 1) + ' ' + (s.text || 'Untitled') + (s.date ? ' · ' + s.date : '');
}

function buildRows() {
  const focusPage = $('#pages').contains(document.activeElement);
  activePage = sheet;
  rows = sheet.stickers.map(s => button('', false, () => select(sheet, s)));
  $('#list').replaceChildren(...rows);
  pageButtons = project.pages.map(p => button(p.name, false, () => {
    const previous = p.stickers.find(s => s.id === remembered.get(p.id));
    select(p, previous || p.stickers[0]);
  }));
  $('#pages').replaceChildren(...pageButtons);
  if (focusPage) pageButtons[project.pages.indexOf(sheet)].focus({preventScroll:true});
  $('#project').textContent = project.name || 'Project';
  $('#projectName').textContent = project.name || 'Project';
  $('summary').setAttribute('aria-label', 'Project · ' + project.name + ' · Import or export JSON');
  const total = project.pages.reduce((n,p) => n+p.stickers.length, 0);
  $('#scope').textContent = project.pages.length + (project.pages.length===1?' sheet':' sheets') + ' · ' + total +
    (total===1?' sticker':' stickers') + ' · ' + project.pages.map(p=>p.name).join(' / ');
  $('#count').textContent = rows.length;
  $('#download').title = 'Download '+sheet.name+' as A4 SVG';
  $('#print').title = 'Print '+sheet.name+' · A4 portrait, 100%, no margins';
}

function updateRow(row,s,i,alert) {
  const text = s.text || 'Untitled';
  const secondary = s.date || s.width+' × '+s.height+' mm';
  row.setAttribute('aria-pressed', s===item);
  row.title = identity(s,i)+' · '+s.width+' × '+s.height+' mm · X '+s.x+', Y '+s.y+(alert?' · '+alert:'');
  const copy = plain('span','copy');
  copy.append(plain('span','name',text), plain('span','detail',secondary));
  row.replaceChildren(miniature(s),copy,alert ? plain('span','flag','!') : plain('span','index',String(i+1).padStart(2,'0')));
}

function drawSheet(alerts) {
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8894aa','stroke-width':.4,'stroke-dasharray':'2 1.7'}));
  const tick = (x,y,X,Y) => 'M'+x+' '+y+'L'+X+' '+Y;
  let ticks='';
  for(let i=10;i<210;i+=10) ticks+=tick(i,0,i,i%50?1.5:2.7);
  for(let i=10;i<297;i+=10) ticks+=tick(0,i,i%50?1.5:2.7,i);
  guides.append(svg('path',{d:ticks,stroke:'#8390a9','stroke-width':.32}));
  sheet.stickers.forEach((s,i) => {
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('role','img');
    art.setAttribute('aria-label',identity(s,i));
    layer.append(art);
    if (alerts[i] || s===item) {
      const props = {transform:transform(s),x:-.95,y:-.95,width:s.width+1.9,height:s.height+1.9,rx:1.4};
      if (s===item) guides.append(svg('rect',{...props,stroke:'#fff','stroke-width':1.8}));
      guides.append(svg('rect',{...props,stroke:alerts[i]?'#cf3716':'#2043e1',
        'stroke-width':s===item?1:.65,'stroke-dasharray':s===item?'none':'2 1'}));
      if (s===item) {
        const corners = svg('g',{transform:transform(s), fill:alerts[i]?'#cf3716':'#2043e1',stroke:'white','stroke-width':.55});
        for(const x of [-.95,s.width+.95]) for(const y of [-.95,s.height+.95]) corners.append(svg('circle',{cx:x,cy:y,r:1.55}));
        guides.append(corners);
      }
    }
  });
  if (gesture?.moved) guides.append(svg('path',{d:tick(0,item.y,item.x,item.y)+tick(item.x,0,item.x,item.y),
    stroke:'#2747cc','stroke-width':.5,'stroke-dasharray':'2 1'}));
  paper.replaceChildren(layer,guides);
}

function updateHistory() {
  for (const [selector,stack,verb,shortcut] of [['#undo',historyStack,'Undo','Z'],['#redo',redoStack,'Redo','Shift + Z']]) {
    const node = $(selector);
    node.disabled = !stack.length;
    node.title = verb + (stack.length?' '+stack.at(-1).name:'')+' (Ctrl or ⌘ + '+shortcut+')';
  }
  const changed = JSON.stringify(project) !== savedProject;
  $('#project').classList.toggle('dirty', changed);
  $('#save').title = (changed?'Unsaved edits · ':'') + 'Save in this browser (Ctrl or ⌘ + S)';
}

function render(activeField) {
  if (sheet !== activePage) buildRows();
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  $('#number').textContent = '#' + (index+1);
  $('#preview').replaceChildren(miniature(item));
  $('#warning').textContent = alerts[index];
  const status = $('#status');
  status.classList.toggle('problem', !!count);
  if(count) {
    const next = button(count+' flagged',false,()=>{
      for(let n=1;n<=rows.length;n++){
        const at=(index+n)%rows.length;
        if(alerts[at]) { select(sheet,sheet.stickers[at]); break; }
      }
    });
    next.removeAttribute('aria-pressed');
    next.title='Select next flagged sticker';
    status.replaceChildren(next);
  } else {
    status.replaceChildren('Ready',plain('span','wide',' to print'));
  }
  pageButtons.forEach((node,i)=>{
    const p=project.pages[i];
    node.setAttribute('aria-pressed',p===sheet);
    const invalid=p===sheet?count:inspect(p).filter(Boolean).length;
    if(invalid) node.title=invalid+' flagged';
    else node.removeAttribute('title');
  });
  drawSheet(alerts);
  rows.forEach((row,i)=>updateRow(row,sheet.stickers[i],i,alerts[i]));
  for (const f of form.querySelectorAll('input')) {
    if (f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
  }
  updateHistory();
}

function reveal(node,host) {
  const el=node.getBoundingClientRect(), box=host.getBoundingClientRect();
  if(el.left<box.left || el.right>box.right) host.scrollLeft+=el.left+el.width/2-box.left-box.width/2;
  if(el.top<box.top || el.bottom>box.bottom) host.scrollTop+=el.top+el.height/2-box.top-box.height/2;
}

function centerSticker() {
  if(!scaleIndex) { board.scrollTo(0,0); return; }
  const r=paper.getBoundingClientRect(), b=board.getBoundingClientRect();
  board.scrollBy(r.left-b.left+r.width*(item.x+item.width/2)/210-board.clientWidth/2,
    r.top-b.top+r.height*(item.y+item.height/2)/297-board.clientHeight/2);
}

function zoom(index) {
  scaleIndex=Math.max(0, Math.min(scales.length-1,index));
  $('#less').disabled=scaleIndex===0;
  $('#more').disabled=scaleIndex===scales.length-1;
  $('#fit').textContent=scaleIndex?scales[scaleIndex]+'×':'Fit';
  $('#stage').style.setProperty('--scale',scales[scaleIndex]);
  centerSticker();
}


function select(page,s,pan=true) {
  sheet=page;
  item=s;
  remembered.set(page.id,s.id);
  render();
  const narrow=matchMedia('(max-width:819px)').matches;
  reveal(rows[sheet.stickers.indexOf(s)],narrow?$('#list'):$('.inventory'));
  reveal(pageButtons[project.pages.indexOf(sheet)],$('#pages'));
  if(pan) centerSticker();
}

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project=data.project;
  const page=project.pages.find(p=>p.id===data.page)||project.pages[0];
  select(page,page.stickers.find(s=>s.id===data.sticker)||page.stickers[0]);
}

function record(before,name) {
  historyStack.push({before,name});
  if(historyStack.length>80) historyStack.shift();
  redoStack.length=0;
  updateHistory();
}

function travel(from,to,verb) {
  if(!from.length || gesture) return;
  const {before,name}=from.pop();
  to.push({before:snapshot(),name});
  restore(before);
  notify(verb+' '+name);
}

function notify(text) {
  const toast=$('#toast');
  toast.hidden=false;
  toast.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,2300);
}

function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    savedProject=JSON.stringify(project);
    updateHistory();
    notify('Saved all sheets in this browser');
  } catch {
    notify('Storage unavailable. Open the project menu to export JSON.');
  }
}

function shortName() {
  return (item.text || 'Untitled').slice(0,30)+' #'+(sheet.stickers.indexOf(item)+1);
}

function rotate(degrees) {
  record(snapshot(),'rotation · '+shortName());
  item.rotation=(item.rotation+degrees)%360;
  render();
}

const moves={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0]};
function nudge(key,step=1) {
  const [dx,dy]=moves[key];
  record(snapshot(),'move · '+shortName());
  if(dx) item.x=Number((item.x+step*dx).toFixed(10));
  if(dy) item.y=Number((item.y+step*dy).toFixed(10));
  render();
}

Object.keys(moves).forEach((key,i)=>{
  const node=button('',false,()=>nudge(key));
  node.type='button';
  node.removeAttribute('aria-pressed');
  node.title='Move '+key.slice(5).toLowerCase()+' 1 mm';
  node.setAttribute('aria-label',node.title);
  const icon=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  icon.append(svg('path',{d:'M5 12h14m-6-6 6 6-6 6',transform:'rotate('+[180,-90,90,0][i]+' 12 12)'}));
  node.append(icon);
  $('#move').append(node);
});

form.addEventListener('focusin',e=>{
  if(e.target.matches('input')) fieldStart=snapshot();
});
form.addEventListener('input',e=>{
  const f=e.target;
  if (!f.validity.valid) return;
  const value=f.type==='number'?f.valueAsNumber:f.value;
  if(item[f.name]===value) return;
  if(fieldStart) {
    record(fieldStart,f.name+' edit · '+shortName());
    fieldStart=null;
  }
  item[f.name]=value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if(f.matches('input')) {
    if(!f.validity.valid) notify('Kept '+f.name+' at '+item[f.name]+(f.min?' · minimum '+f.min+' mm':''));
    f.value=item[f.name];
    if(scaleIndex && f.type==='number') centerSticker();
  }
  fieldStart=null;
});
form.addEventListener('keydown',e=>{
  if(e.key==='Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
form.onsubmit=e=>e.preventDefault();

function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target=e.target.closest('[data-id]');
  if(!target) {
    if(scaleIndex && e.button===0 && !gesture) {
      const x=e.clientX, y=e.clientY, top=board.scrollTop, left=board.scrollLeft;
      paper.setPointerCapture(e.pointerId);
      paper.onpointermove=move=>board.scrollTo(left+x-move.clientX,top+y-move.clientY);
      paper.onlostpointercapture=()=>{paper.onpointermove=null; paper.onlostpointercapture=null};
    }
    return;
  }
  if(e.button!==0 || gesture) return;
  document.activeElement.blur();
  const selected=sheet.stickers.find(s=>s.id===target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  board.focus({preventScroll:true});
  select(sheet,selected,false);
  gesture={id:e.pointerId,start:point(e),cx:e.clientX,cy:e.clientY,x:item.x,y:item.y,before:snapshot(),touch:e.pointerType==='touch'};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id) return;
  if(!gesture.moved && Math.hypot(e.clientX-gesture.cx,e.clientY-gesture.cy)<(gesture.touch?4:1)) return;
  gesture.moved=true;
  const p=point(e);
  const x=Math.round((gesture.x+p.x-gesture.start.x)*10)/10;
  const y=Math.round((gesture.y+p.y-gesture.start.y)*10)/10;
  if(x===item.x && y===item.y) return;
  item.x=x; item.y=y;
  render();
});
paper.addEventListener('pointercancel',e=>{
  if(e.pointerId===gesture?.id) { item.x=gesture.x; item.y=gesture.y; }
});
paper.addEventListener('lostpointercapture',e=>{
  if(e.pointerId!==gesture?.id) return;
  if(gesture.x!==item.x || gesture.y!==item.y) record(gesture.before,'drag · '+shortName());
  gesture=null;
  paper.classList.remove('dragging');
  render();
});
document.addEventListener('keydown',e=>{
  if(e.isComposing || gesture) return;
  if(e.key==='Escape' && $('details').open) {
    $('details').open=false;
    $('summary').focus();
  }
  const modifier=e.ctrlKey||e.metaKey;
  const key=e.key.toLowerCase();
  if(modifier && key==='s') { e.preventDefault(); document.activeElement.blur(); save(); return; }
  if(e.target.matches('input')) return;
  if(modifier && (key==='z'||key==='y')) {
    e.preventDefault();
    if(e.shiftKey||key==='y') travel(redoStack,historyStack,'Redid');
    else travel(historyStack,redoStack,'Undid');
  } else if(!modifier && !e.altKey && e.key in moves && (e.target===board || e.target.closest('#list, #move'))) {
    e.preventDefault();
    nudge(e.key,e.shiftKey ? .1 : 1);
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
  if (saved && valid(saved.project)) { savedProject=JSON.stringify(saved.project); restore(saved); }
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    savedProject=JSON.stringify(sample); restore({project:sample});
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = ()=>travel(historyStack,redoStack,'Undid');
  $('#redo').onclick = ()=>travel(redoStack,historyStack,'Redid');
  $('#less').onclick = ()=>zoom(scaleIndex-1);
  $('#more').onclick = ()=>zoom(scaleIndex+1);
  $('#fit').onclick = ()=>zoom(0);
  zoom(0);
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify(project,null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot(),'import · '+next.name);
      remembered.clear();
      restore({project:next});
      notify('Imported '+project.pages.length+' sheets · Save to keep in this browser');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('details').open = false;
  });
  document.addEventListener('pointerdown',()=>$('#toast').hidden=true);
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
