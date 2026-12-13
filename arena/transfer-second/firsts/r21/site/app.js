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

const undoStack = historyStack;
const redoStack = [];
const selections = new Map();
const board = $('.board');
const list = $('#list');
const fields = [...form.querySelectorAll('input')];
let savedProject, zoom = 1;

function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}

function restore(data) {
  project = data.project;
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0],true);
}

function historyUI() {
  const changing = fieldStart && fieldStart.value !== item[fieldStart.name];
  const last = changing ? fieldStart : undoStack.at(-1);
  $('#undo').disabled = !last;
  $('#redo').disabled = !!changing || !redoStack.length;
  $('#undo').title = last ? 'Undo ' + last.action : 'Undo';
  $('#redo').title = !$('#redo').disabled ? 'Redo ' + redoStack.at(-1).action : 'Redo';
  const changed = JSON.stringify(project) !== savedProject;
  $('#project').classList.toggle('dirty',changed);
  $('#save').title = (changed ? 'Unsaved edits. ' : '') + 'Save project and selection in this browser';
}

function record(before,action) {
  undoStack.push({...before,action});
  if (undoStack.length > 80) undoStack.shift();
  redoStack.length = 0;
}

function travel(from,to,verb) {
  if (gesture) return;
  if (fields.includes(document.activeElement)) document.activeElement.blur();
  if (!from.length) return;
  const previous = from.pop();
  to.push({...snapshot(),action:previous.action});
  restore(previous);
  notify(verb + ' ' + previous.action);
}

function notify(message,error = false) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.toggle('error',error);
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,error?5500:2200);
}

function save() {
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    savedProject = JSON.stringify(project);
    historyUI();
    notify('Saved “' + project.name + '” in this browser');
  } catch {
    notify('Save failed. Open the project menu to export JSON.',true);
  }
}

function buildPages() {
  const pageButtons = project.pages.map(page => {
    const tab = button(page.name,page === sheet,()=>{
      if (sheet === page) return;
      select(page,page.stickers.find(s=>s.id===selections.get(page.id)) || page.stickers[0]);
    });
    tab.title = page.name;
    tab.setAttribute('aria-label',page.name);
    return tab;
  });
  $('#pages').replaceChildren(...pageButtons);
}

function buildLists() {
  list.replaceChildren(...sheet.stickers.map((s,i)=>{
    const row = button('',s===item,()=>select(sheet,s));
    const chip = svg('svg',{viewBox:'0 0 40 40',class:'chip','aria-hidden':'true'});
    chip.append(svg('rect',{width:40,height:40,fill:s.color}),motif(s,20,20,27));
    const copy = document.createElement('span');
    copy.className = 'copy';
    const title = document.createElement('span'), detail = document.createElement('span');
    detail.className = 'detail';
    copy.append(title,detail);
    const number = document.createElement('span');
    number.className = 'index';
    number.setAttribute('aria-hidden','true');
    row.append(chip,copy,number);
    return row;
  }));
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  $('#project').textContent = project.name || 'Project';
  $('summary').setAttribute('aria-label','Project menu, ' + project.name);
  $('#scope').textContent = project.pages.length + (project.pages.length===1?' sheet':' sheets');
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = '#' + (index+1);
  $('#status').textContent = count ? count + (count===1?' sticker flagged':' stickers flagged') : 'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  $('#warning').textContent = alerts[index];
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#939cb0','stroke-width':1,'stroke-dasharray':'2 1.7','vector-effect':'non-scaling-stroke'}));
  sheet.stickers.forEach((s,i) => {
    const selected = s === item;
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    const name = [s.text||'Untitled',s.date,'#'+(i+1),alerts[i]].filter(Boolean).join(', ');
    art.setAttribute('aria-label',name);
    art.setAttribute('role','img');
    layer.append(art);
    if (alerts[i] || selected) {
      const line = alerts[i] ? '#bf3515' : '#2945ef';
      const g=svg('g',{transform:transform(s),stroke:line,'stroke-width':selected?1.7:1.3});
      g.append(svg('rect',{x:-1,y:-1,width:s.width+2,height:s.height+2,rx:1.2,
        'vector-effect':'non-scaling-stroke','stroke-dasharray':selected?'none':'3 1.5'}));
      if(selected) {
        for (const x of [-1,s.width+1]) for (const y of [-1,s.height+1]) {
          g.append(svg('circle',{cx:x,cy:y,r:1.22,fill:'white','vector-effect':'non-scaling-stroke'}));
        }
      }
      guides.append(g);
    }
    const row=list.children[i];
    row.setAttribute('aria-pressed',selected);
    row.setAttribute('aria-description','#'+(i+1)+' '+alerts[i]);
    row.title=name;
    row.querySelector('.copy span').textContent = s.text || 'Untitled';
    row.querySelector('.detail').textContent = s.date || s.width+' × '+s.height+' mm';
    row.querySelector('.index').textContent = alerts[i]?'!':String(i+1).padStart(2,'0');
    row.classList.toggle('flagged',!!alerts[i]);
  });
  paper.replaceChildren(layer,guides);
  const proof = $('#proof');
  proof.setAttribute('viewBox','0 0 '+item.width+' '+item.height);
  proof.replaceChildren(artwork({...item,x:0,y:0,rotation:0}));
  for (const f of fields) if (f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
  $('#download').title=$('#vector').title='Download '+sheet.name+' as SVG';
  $('#print').title='Print '+sheet.name+' at actual size';
  historyUI();
}

// Scroll only the local strip or canvas. Keep the surrounding workspace still.
function reveal(strip,child) {
  const r=child.getBoundingClientRect(), frame=strip.getBoundingClientRect();
  if (r.left<frame.left) strip.scrollLeft+=r.left-frame.left-6;
  else if (r.right>frame.right) strip.scrollLeft+=r.right-frame.right+6;
  if (r.top<frame.top) strip.scrollTop+=r.top-frame.top-6;
  else if (r.bottom>frame.bottom) strip.scrollTop+=r.bottom-frame.bottom+6;
}

function centerSelection() {
  if (zoom===1) {board.scrollTo(0,0);return;}
  const x=(item.x+item.width/2)/210, y=(item.y+item.height/2)/297;
  const frame=board.getBoundingClientRect(), rect=paper.getBoundingClientRect();
  board.scrollBy(rect.left-frame.left+x*rect.width-board.clientWidth/2,
    rect.top-frame.top+y*rect.height-board.clientHeight/2);
}

function select(page,s,rebuild=false,fromPaper=false) {
  const changeSheet = page!==sheet;
  sheet=page;
  item=s;
  selections.set(page.id,s.id);
  if (rebuild) buildPages();
  if (rebuild||changeSheet) {
    buildLists();
    [...$('#pages').children].forEach((tab,i)=>tab.setAttribute('aria-pressed',project.pages[i]===sheet));
  }
  render();
  reveal(list,list.querySelector('[aria-pressed=true]'));
  reveal($('#pages'),$('#pages [aria-pressed=true]'));
  if (!fromPaper) centerSelection();
}

function scaleSheet(level) {
  zoom=level;
  board.classList.toggle('zoomed',level===2);
  $('#fit').setAttribute('aria-pressed',level===1);
  $('#zoom').setAttribute('aria-pressed',level===2);
  centerSelection();
}

function describe(action) {
  return action+' · '+sheet.name+' #'+(sheet.stickers.indexOf(item)+1);
}

function rotate(degrees) {
  record(snapshot(),describe('rotation'));
  item.rotation = (item.rotation + degrees) % 360;
  render();
}

function nudge(dx,dy) {
  record(snapshot(),describe('move'));
  if(dx) item.x+=dx;
  if(dy) item.y+=dy;
  render();
}

form.addEventListener('focusin',e=>{
  const f=e.target;
  if (fields.includes(f)) fieldStart={before:snapshot(),name:f.name,value:item[f.name],action:describe(f.name)};
});
form.addEventListener('input',e=>{
  const f=e.target;
  if (!fields.includes(f)||!f.validity.valid) return;
  const value = f.type==='number'?f.valueAsNumber:f.value;
  if (item[f.name]===value) return;
  item[f.name]=value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if (!fields.includes(f)) return;
  if (!f.validity.valid) notify('Kept '+f.name+' at '+item[f.name]+(f.name==='rotation'?'°':' mm')+'. '+(f.min?'Minimum 0.1 mm.':'Enter a number.'),true);
  f.value=item[f.name];
  if (fieldStart && item[f.name]!==fieldStart.value) record(fieldStart.before,fieldStart.action);
  fieldStart=null;
  historyUI();
});
form.addEventListener('keydown',e=>{
  if (!e.isComposing && e.key==='Enter' && fields.includes(e.target)) {
    e.preventDefault();
    e.target.blur();
  }
});

paper.addEventListener('pointerdown',e=>{
  const target=e.target.closest('[data-id]');
  if (!target||e.button!==0||gesture) return;
  const selected=sheet.stickers.find(s=>s.id===target.dataset.id);
  document.activeElement.blur();
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected,false,true);
  gesture={id:e.pointerId,startX:e.clientX,startY:e.clientY,scale:paper.getScreenCTM().a,x:item.x,y:item.y,before:snapshot(),touch:e.pointerType==='touch'};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId!==gesture?.id) return;
  const dx=e.clientX-gesture.startX,dy=e.clientY-gesture.startY;
  if (!gesture.moving && Math.hypot(dx,dy)<(gesture.touch?4:1)) return;
  gesture.moving=true;
  const shifted=(v,d)=>d===0?v:Math.round((v+d/gesture.scale)*10)/10;
  const x=shifted(gesture.x,dx),y=shifted(gesture.y,dy);
  if(x===item.x && y===item.y) return;
  item.x=x;
  item.y=y;
  render();
});
paper.addEventListener('lostpointercapture',e=>{
  if(e.pointerId!==gesture?.id) return;
  if(gesture.x!==item.x||gesture.y!==item.y) record(gesture.before,describe('drag'));
  gesture=null;
  paper.classList.remove('dragging');
  historyUI();
});

document.addEventListener('keydown',e=>{
  if(gesture || e.isComposing) return;
  if(e.key==='Escape' && $('details').open) {
    $('details').open=false;
    $('summary').focus();
  }
  const key=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey) {
    if(!['z','y','s'].includes(key)) return;
    if(key!=='s' && fields.includes(e.target) && document.queryCommandEnabled(key==='z'&&!e.shiftKey?'undo':'redo')) return;
    e.preventDefault();
    document.activeElement.blur();
    if(key==='s') save();
    else if(key==='y'||e.shiftKey) $('#redo').click();
    else $('#undo').click();
    return;
  }
  if(e.target.closest('#list button') && ['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key)) {
    e.preventDefault();
    const delta=e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1;
    const next=list.children[sheet.stickers.indexOf(item)+delta];
    if(next) {next.click();next.focus({preventScroll:true});}
  }
});
document.addEventListener('pointerdown',()=>$('#toast').hidden=true);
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
  try { saved=JSON.parse(localStorage.getItem(storage)); } catch {}
  if (!saved || !valid(saved.project)) {
    const response=await fetch('./sample.json');
    const sample=await response.json();
    if(!valid(sample)) throw Error('Invalid sample');
    saved={project:sample};
  }
  savedProject=JSON.stringify(saved.project);
  restore(saved);
  $('#left').onclick=()=>rotate(-90);
  $('#right').onclick=()=>rotate(90);
  for (const btn of document.querySelectorAll('[data-move]')) {
    btn.title=btn.getAttribute('aria-label');
    btn.onclick=()=>nudge(...btn.dataset.move.split(' ').map(Number));
  }
  $('#fit').onclick=()=>scaleSheet(1);
  $('#zoom').onclick=()=>scaleSheet(2);
  const observer=new ResizeObserver(()=>{
    if(!gesture && !fields.includes(document.activeElement)) {
      centerSelection();
      reveal(list,list.querySelector('[aria-pressed=true]'));
    }
  });
  observer.observe(board);
  $('#save').onclick=save;
  $('#undo').onclick=()=>travel(undoStack,redoStack,'Undid');
  $('#redo').onclick=()=>travel(redoStack,undoStack,'Redid');
  $('#download').onclick=$('#vector').onclick=()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick=()=>download(project.name+'.json','application/json',JSON.stringify(project,null,2));
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file) return;
    try {
      const next=JSON.parse(await file.text());
      if(!valid(next)) throw Error('Invalid project');
      record(snapshot(),'import');
      selections.clear();
      restore({project:next});
      notify('Imported “'+project.name+'” · '+$('#scope').textContent);
    } catch {
      notify('Import failed. Choose a Paperform project JSON file.',true);
    }
    e.target.value='';
  };
  document.addEventListener('click',e=>{
    if(!e.target.closest('summary')) $('details').open=false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick=()=>window.print();
}
start().catch(error=>{
  console.error(error);
  $('#status').textContent='Could not load sample.json';
  $('#status').classList.add('problem');
});
