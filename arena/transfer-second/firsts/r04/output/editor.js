const list = $('#list');
const pages = $('#pages');
const selectedOn = new Map();
const redoStack = [];
let savedProject;
const names = {text:'Text',date:'Printed date',x:'X',y:'Y',width:'Width',height:'Height',rotation:'Rotation'};

function part(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function identify(s,i) {
  return ['#' + (i + 1), s.text || 'Untitled', s.date].filter(Boolean).join(' · ');
}

// Ticks stay in physical sheet coordinates. Only the editor contains rulers.
function ruler(vertical, length) {
  const dst = svg('svg', {class: vertical ? 'down' : 'across'});
  for (let mm = 0; mm <= length; mm += 5) {
    const p = mm * 100 / length + '%';
    const d = mm % 50 === 0 ? 8 : mm % 10 === 0 ? 5 : 3;
    const line = vertical ? {x1:27-d,x2:27,y1:p,y2:p} : {y1:21-d,y2:21,x1:p,x2:p};
    dst.append(svg('line', {...line, stroke:'#919bb1'}));
    if (mm > 0 && mm % 50 === 0) {
      const location = vertical ? {x:15,y:p,transform:'rotate(-90 0 0)'} : {x:p,y:10};
      if (vertical) {
        location.x = 17;
        location.dy = 4;
        delete location.transform;
      }
      dst.append(svg('text',{...location, 'text-anchor':vertical?'end':'middle',
        'font-size':11, fill:'#505c74'},mm));
    }
  }
  dst.append(svg('rect',{fill:'#253bd6'}));
  $('#rulers').append(dst);
  return dst.lastChild;
}
const horizontal = ruler(false,210), vertical = ruler(true,297);
function markExtent() {
  const {corners} = bounds(item);
  for (const [axis,el,dimension] of [[0,horizontal,210],[1,vertical,297]]) {
    const values = corners.map(c=>c[axis]);
    const start = Math.max(0, Math.min(...values));
    const finish = Math.min(dimension, Math.max(...values));
    el.setAttribute(axis?'y':'x', start / dimension * 100 + '%');
    el.setAttribute(axis?'height':'width', Math.max(0,finish-start) / dimension * 100 + '%');
    el.setAttribute(axis?'x':'y',axis?24:18);
    el.setAttribute(axis?'width':'height',3);
  }
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  const all = project.pages.length;
  const total = project.pages.reduce((n,p)=>n+p.stickers.length,0);
  $('#project').textContent = project.name || 'Project';
  $('#project-title').textContent = (project.name || 'Project') + ' · ' + all + (all===1?' sheet':' sheets') + ' · ' + total + (total===1?' sticker':' stickers');
  $('#print-note').textContent = 'SVG & Print · ' + sheet.name + ' only. Use A4 at 100% with no margins or headers.';
  $('#download').title = 'Download ' + sheet.name + ' as A4 SVG';
  $('#print').title = 'Print ' + sheet.name + ' · A4 at 100%, no margins';
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = 'Sticker #' + (index+1);
  $('#dimensions').textContent = item.width + ' × ' + item.height + ' mm';
  const status = $('#status');
  status.textContent = count ? count + (count === 1 ? ' sticker flagged' : ' stickers flagged') : 'Ready to print';
  status.classList.toggle('problem',!!count);
  status.disabled = !count;
  status.title = count ? 'Select next flagged sticker' : 'Inside the 5 mm safe area, no overlaps';
  $('#warning').textContent = alerts[index] ? '#' + (index+1) + ' · ' + alerts[index] : '';
  // Reuse interactive elements to retain keyboard focus and scroll position.
  if (pages.children.length !== all) {
    pages.replaceChildren(...project.pages.map((_,i)=>button('',false,()=>{
      const next = project.pages[i];
      select(next,next.stickers.find(s=>s.id === selectedOn.get(next.id)) || next.stickers[0]);
    })));
  }
  project.pages.forEach((p,i)=>{
    const target = pages.children[i];
    const name = p.name || 'Sheet ' + (i+1);
    target.setAttribute('aria-pressed',p===sheet);
    target.setAttribute('aria-label', name);
    target.replaceChildren(document.createTextNode(name),part('span','total',p.stickers.length));
  });
  if (list.children.length !== sheet.stickers.length) {
    list.replaceChildren(...sheet.stickers.map((_,i)=>button('',false,()=>select(sheet,sheet.stickers[i]))));
  }

  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8592ae','stroke-width':.45,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i) => {
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('role','img');
    art.setAttribute('aria-label',identify(s,i));
    layer.append(art);
    if (alerts[i]) guides.append(svg('rect',{
      transform:transform(s),x:-.7,y:-.7,width:s.width+1.4,height:s.height+1.4,rx:1,
      stroke:'#d7390b','stroke-width':2,'vector-effect':'non-scaling-stroke','stroke-dasharray':'4 2'
    }));
    const row = list.children[i];
    row.setAttribute('aria-pressed', s===item);
    row.setAttribute('aria-label', [identify(s,i),s.motif,alerts[i]].filter(Boolean).join(' · '));
    const chip = svg('svg',{viewBox:'0 0 40 40',class:'chip','aria-hidden':'true'});
    chip.append(svg('rect',{width:40,height:40,fill:s.color}),motif(s,20,20,27));
    const copy = part('span','copy');
    copy.append(part('span','',s.text || 'Untitled'),part('span','detail',s.date || s.width + ' × ' + s.height + ' mm'));
    row.title = [identify(s,i),alerts[i]].filter(Boolean).join(' · ');
    row.replaceChildren(chip,copy,part('span',alerts[i]?'index problem':'index',alerts[i]?'!':String(i+1).padStart(2,'0')));
  });
  const ring = {transform:transform(item),x:-1.25,y:-1.25,width:item.width+2.5,height:item.height+2.5,rx:1.7,
    'vector-effect':'non-scaling-stroke'};
  guides.append(svg('rect',{...ring,stroke:'#fff','stroke-width':4}),
    svg('rect',{...ring,stroke:alerts[index]?'#c32f06':'#253bd6','stroke-width':2}));
  paper.replaceChildren(layer,guides);
  const proof = svg('svg',{viewBox:'0 0 '+item.width+' '+item.height});
  proof.append(artwork({...item,x:0,y:0,rotation:0}));
  $('#proof').replaceChildren(proof);
  markExtent();
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
  updateActions();
}

function reveal() {
  for (const group of [pages,list]) {
    const selected = group.querySelector('[aria-pressed=true]');
    const rect = selected.getBoundingClientRect(), area = group.getBoundingClientRect();
    if (rect.left<area.left || rect.right>area.right) {
      group.scrollLeft += rect.left - area.left - (area.width-rect.width)/2;
    }
    if (group===list && matchMedia('(min-width:821px)').matches) {
      const pane = group.parentElement, box = pane.getBoundingClientRect();
      if(rect.top < box.top) pane.scrollTop += rect.top-box.top-6;
      if(rect.bottom > box.bottom) pane.scrollTop += rect.bottom-box.bottom+6;
    }
  }
}
function select(page,s) {
  sheet = page;
  item = s;
  selectedOn.set(sheet.id,item.id);
  render();
  reveal();
}
function snapshot() {
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data) {
  project = data.project;
  const page = project.pages.find(p => p.id === data.page) || project.pages[0];
  select(page,page.stickers.find(s => s.id === data.sticker) || page.stickers[0]);
}
function updateActions() {
  const pending = fieldStart && fieldStart.value !== item[fieldStart.key];
  const dirty = savedProject !== JSON.stringify(project);
  $('#project').classList.toggle('dirty',dirty);
  $('#save').classList.toggle('changed',dirty);
  $('#undo').disabled = !pending && !historyStack.length;
  $('#redo').disabled = !!pending || !redoStack.length;
  $('#undo').title = 'Undo ' + (pending ? names[fieldStart.key] : historyStack.at(-1)?.action || '') + ' (Ctrl or ⌘ + Z)';
  $('#redo').title = 'Redo ' + (redoStack.at(-1)?.action || '') + ' (Ctrl or ⌘ + Shift + Z)';
}
function record(before,action) {
  historyStack.push({...before,action});
  if (historyStack.length > 80) historyStack.shift();
  redoStack.length = 0;
  updateActions();
}
function travel(redo=false) {
  const source = redo ? redoStack : historyStack;
  if (!source.length) return;
  const before = source.pop();
  const after = snapshot();
  if (before.action !== 'Import') {
    after.page = before.page;
    after.sticker = before.sticker;
  }
  (redo?historyStack:redoStack).push({...after,action:before.action});
  restore(before);
  notify((redo?'Redid ':'Undid ') + before.action + ' · ' + sheet.name + ' #' + (sheet.stickers.indexOf(item)+1));
}
function undo() {travel()}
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
    savedProject = JSON.stringify(project);
    updateActions();
    notify('Saved in this browser · ' + project.pages.length + (project.pages.length===1?' sheet':' sheets'));
  } catch {
    notify('Browser storage unavailable. Use Project → Export JSON.');
  }
}
function rotate(degrees) {
  const before = snapshot();
  item.rotation = (item.rotation + degrees) % 360;
  record(before,'Rotation');
  render();
}
function nudge(dx,dy) {
  const before = snapshot();
  if (dx) item.x += dx;
  if (dy) item.y += dy;
  record(before,'Move');
  render();
}
$('#nudge').addEventListener('click',e=>{
  const b = e.target.closest('button');
  if (b) nudge(...b.dataset.step.split(',').map(Number));
});
$('#status').onclick = ()=>{
  const problems = inspect();
  const start = sheet.stickers.indexOf(item);
  for(let offset=1; offset<=problems.length; offset++) {
    const i = (start+offset) % problems.length;
    if(problems[i]) {select(sheet,sheet.stickers[i]); break}
  }
};
form.addEventListener('focusin',e=>{
  const f = e.target;
  if (f.matches('input')) fieldStart = {before:snapshot(),key:f.name,value:item[f.name]};
});
form.addEventListener('input',e=>{
  const f = e.target;
  if (!f.validity.valid) return;
  const value = f.type === 'number' ? f.valueAsNumber : f.value;
  if (item[f.name] === value) return;
  item[f.name] = value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f = e.target;
  if (!f.matches('input')) return;
  if (!f.validity.valid) notify('Kept ' + names[f.name] + ' at ' + item[f.name] + (f.min?' · Minimum 0.1 mm':''));
  f.value = item[f.name];
  const start = fieldStart;
  fieldStart = null;
  if (start && start.value !== item[f.name]) record(start.before,names[f.name]);
});
form.addEventListener('keydown',e=>{
  if (e.key === 'Enter' && !e.isComposing && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
