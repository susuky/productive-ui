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

function button(label, selected, action) {
  const node = document.createElement('button');
  node.textContent = label;
  node.setAttribute('aria-pressed',selected);
  node.onclick = action;
  return node;
}

const phone = matchMedia('(max-width:700px)');
const compact = matchMedia('(max-width:880px)');
const redoStack = [];
const draftKey = storage + ':draft';
const names = {x:'X',y:'Y',rotation:'Rotation',width:'Width',height:'Height',text:'Text',date:'Printed date'};
const issue = d=>d.outside.length || d.overlaps.length;
const labelOf = s=>s.text || 'Untitled';
const mm = n=> (Math.abs(n)<.01 && Math.abs(n)>epsilon ? '<0.01' : Number(n.toFixed(2))) + ' mm';
let dirty=false, panelIndex=0, pageNodes, rowNodes, lastSize;
let reviewData;

function span(text,cls) {
  const node=document.createElement('span');
  if(cls) node.className=cls;
  node.textContent=text;
  return node;
}

function icon(d) {
  const g=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  g.append(svg('path',{d}));
  return g;
}

function chip(s) {
  const chip=svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return chip;
}

function identify(i) {
  const s=sheet.stickers[i];
  return '#'+(i+1)+' '+labelOf(s)+(s.date?' · '+s.date:'');
}

function drawRulers(box) {
  const rulers=$('#rulers');
  const width=paper.getBoundingClientRect().width;
  if (!width) return;
  const scale=210/width;
  const nodes=[];
  for(const vertical of [false,true]) {
    const [start,end]=extents(box,vertical?[0,1]:[1,0]);
    const max=vertical?297:210;
    const group=svg('g',{transform:vertical?'matrix(0 1 1 0 0 0)':'',fill:'#526074'});
    for(let i=0;i<=max;i+=10){
      const major=i%50===0;
      group.append(svg('path',{d:'M'+i+' '+(-2*scale)+'v'+(-scale*(major?5:2.6)),
        stroke:i>=start && i<=end?'#253bd6':'#8994a9','stroke-width':scale}));
      if(major && width>=345) group.append(svg('text',{x:i,y:-10*scale,'font-size':12*scale,
        transform:vertical?'translate('+i+' '+(-21*scale)+') matrix(0 1 1 0 0 0) translate('+(-i)+' '+(10*scale)+')':'',
        'text-anchor':'middle','dominant-baseline':vertical?'middle':'auto'},String(i)));
    }
    const a=Math.max(0,start),b=Math.min(max,end);
    if(b>a) group.append(svg('path',{d:'M'+a+' '+(-2*scale)+'H'+b,stroke:'#253bd6','stroke-width':1.8*scale}));
    nodes.push(group);
  }
  rulers.replaceChildren(...nodes);
}

function draw(boxes,details,index,gap){
  const layer=svg('g');
  const guides=svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  const defs=svg('defs');
  const scale=210/Math.max(1,paper.getBoundingClientRect().width);
  const hatch=svg('pattern',{id:'conflict-hatch',patternUnits:'userSpaceOnUse',width:7*scale,height:7*scale,patternTransform:'rotate(38)'});
  hatch.append(svg('rect',{fill:'#fff9f2',opacity:.78,width:4*scale,height:7*scale}),
    svg('rect',{fill:'#bc2605',width:2*scale,height:7*scale}));
  defs.append(hatch);
  const safe=svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8c98aa','stroke-width':scale,'stroke-dasharray':'2 1.7'});
  guides.append(safe);
  const danger=svg('clipPath',{id:'outside'});
  danger.append(svg('path',{d:'M0 0H210V297H0Z M5 5V292H205V5Z','clip-rule':'evenodd'}));
  defs.append(danger);
  function rectangle(s,attrs={}) {return svg('rect',{width:s.width,height:s.height,transform:transform(s),...attrs})}
  function hatchArea(s,clipId) {
    const clipped=svg('g',{'clip-path':'url(#'+clipId+')'});
    clipped.append(rectangle(s,{fill:'url(#conflict-hatch)'}));
    guides.append(clipped);
  }
  sheet.stickers.forEach((s,i)=>{
    const art=artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('role','img');
    art.setAttribute('aria-label',identify(i));
    layer.append(art);
    if(!issue(details[i])) return;
    if(details[i].outside.length) hatchArea(s,'outside');
    if(details[i].overlaps.length){
      const clip=svg('clipPath',{id:'clip-'+i});
      clip.append(rectangle(s));
      defs.append(clip);
      for(const j of details[i].overlaps) if(j>i) hatchArea(sheet.stickers[j],clip.id);
    }
    guides.append(rectangle(s,{stroke:'#fff9ec','stroke-width':3*scale}),
      rectangle(s,{stroke:'#bd2d09','stroke-width':1.8*scale,'stroke-dasharray':4*scale+' '+2*scale}));
  });

  // Register the selected object independently of the striped warnings.
  const selected=svg('g',{transform:transform(item)});
  for(const [width,stroke] of [[3.6,'white'],[1.85,'#253bd6']]){
    selected.append(svg('rect',{x:-scale,y:-scale,width:item.width+2*scale,height:item.height+2*scale,
      rx:2*scale,stroke,'stroke-width':width*scale}));
  }
  for(const x of [-scale,item.width+scale]) for(const y of [-scale,item.height+scale]){
    selected.append(svg('circle',{cx:x,cy:y,r:2.35*scale,fill:'#fff',stroke:'#253bd6','stroke-width':1.5*scale}));
  }
  guides.append(selected);
  if(gap){
    for(const [w,c] of [[4,'white'],[2,'#116950']]){
      guides.append(svg('line',{x1:gap.from[0],y1:gap.from[1],x2:gap.to[0],y2:gap.to[1],stroke:c,'stroke-width':w*scale}));
      for(const [x,y] of [gap.from,gap.to]) guides.append(svg('circle',{cx:x,cy:y,fill:c,r:scale*(w/2+1.3)}));
    }
  }
  paper.replaceChildren(defs,layer,guides);
  drawRulers(boxes[index]);
}

const warningPath='M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3z M12 9v5m0 3v.2';
const arrowPath='M4 12h16m-6-6 6 6-6 6';
function makeRows(){
  const rows=sheet.stickers.map((s,i)=>{
    const row=button('',s===item,()=>{
      select(sheet,s);
      if(compact.matches) closeInventory(true);
    });
    const copy=span('','copy');
    const title=span(''), detail=span('','detail');
    copy.append(title,' ',detail);
    const ordinal=span('#'+(i+1),'ordinal');
    const flag=span('','flag');
    flag.append(icon(warningPath));
    row.append(chip(s),copy,' ',flag,ordinal);
    return {row,flag,title,detail};
  });
  $('#list').replaceChildren(...rows.map(r=>r.row));
  return rows;
}

function renderReview() {
  const {details,index,gap,move,margin}=reviewData;
  const d=details[index];
  const problems=d.overlaps.length + Number(!!d.outside.length);
  panelIndex=problems?panelIndex%problems:0;
  const outside=panelIndex===d.overlaps.length && d.outside.length;
  const partner=d.overlaps[panelIndex]??gap?.index;
  const title=document.createElement('strong');
  const nodes=[title];
  if(outside) {
    title.textContent='Outside the 5 mm safe area';
    const text=d.outside.map(([side,n])=>mm(-n)+' '+side).join(' · ');
    nodes.push(span(move ? text : 'Resize or rotate · '+text));
  } else if(partner!=null) {
    const other=sheet.stickers[partner];
    title.textContent=problems?(d.outside.length?'Overlaps · outside safe area':'Overlaps'):gap.distance<=epsilon?'Touching edges · 0 mm':'Closest gap · '+mm(gap.distance);
    const link=document.createElement('button');
    link.type='button';
    link.setAttribute('aria-label','Select '+identify(partner));
    link.append(chip(other),span(identify(partner),'partner'),icon('m9 6 6 6-6 6'));
    link.onclick=()=>{
      select(sheet,other);
      if(!phone.matches) rowNodes[partner].row.focus({preventScroll:true});
      else $('#choose').focus({preventScroll:true});
    };
    nodes.push(link);
  } else {
    title.textContent='Inside the 5 mm safe area';
  }
  $('#warning').replaceChildren(...nodes);
  $('#safe-distance').hidden=!!problems;
  $('#safe-distance').textContent='Distance to safe line · '+mm(Math.max(0,margin));
  $('.review').classList.toggle('alert',!!problems);
  const more=$('#more');
  more.hidden=problems<2;
  more.textContent=(panelIndex+1)+'/'+problems+' ›';
  more.setAttribute('aria-label','Next issue, '+(panelIndex+1)+' of '+problems);
  const resolve=$('#resolve');
  resolve.hidden=!move;
  if(move) {
    const arrow=icon(arrowPath);
    arrow.style.transform='rotate('+Math.atan2(move.y,move.x)+'rad)';
    resolve.replaceChildren(arrow,'Move '+mm(move.distance));
    resolve.title='Move '+identify(index)+' to X '+mm(item.x+move.x)+', Y '+mm(item.y+move.y);
  }
}

function render(activeField) {
  const boxes=sheet.stickers.map(bounds), details=inspect(boxes);
  const count=details.filter(issue).length;
  const index=sheet.stickers.indexOf(item);
  const gap=issue(details[index])?null:closest(boxes,index);
  const move=issue(details[index])?correction(boxes,index):null;
  reviewData={details,index,gap,move,margin:Math.min(...Object.values(margins(boxes[index])))};
  const status=$('#status');
  status.disabled=!count;
  status.classList.toggle('problem',!!count);
  status.title=count?'Select next flagged sticker':'All stickers fit on this sheet';
  const label=count?count+(count===1?' sticker flagged':' stickers flagged'):'Ready to print';
  status.replaceChildren(icon(count?warningPath:'m4 12 5 5L20 6'),label);
  if(count) status.append(icon('m9 6 6 6-6 6'));
  $('#clearance-key').textContent=count?'Overlap or outside':'Closest gap';
  $('#clearance-key').classList.toggle('problem',!!count);
  $('#project').textContent=project.name;
  $('#project').title=project.name;
  $('#count').textContent=sheet.stickers.length;
  $('#number').textContent='#'+(index+1);
  $('#selected-name').textContent=labelOf(item);
  $('#selected-detail').textContent=item.date||item.width+' × '+item.height+' mm';
  $('#swatch').replaceChildren(chip(item));
  $('#choose').setAttribute('aria-label','Choose sticker, selected '+identify(index));
  pageNodes.forEach((node,i)=>node.setAttribute('aria-pressed',project.pages[i]===sheet));
  rowNodes.forEach(({row,title,detail,flag},i)=>{
    const s=sheet.stickers[i],d=details[i];
    row.setAttribute('aria-pressed',s===item);
    title.textContent=labelOf(s);
    detail.textContent=s.date||s.width+' × '+s.height+' mm';
    flag.hidden=!issue(d);
    row.title=[identify(i),...(d.outside.length?['Outside the 5 mm safe area']:[]),...d.overlaps.map(j=>'Overlaps '+identify(j))].join(' · ');
    if(issue(d)) row.setAttribute('aria-description',row.title);
    else row.removeAttribute('aria-description');
  });
  renderReview();
  draw(boxes,details,index,gap);
  for(const f of form.querySelectorAll('input')) if(f!==activeField && f.value!==String(item[f.name])) f.value=item[f.name];
  syncHistory();
}

function revealSelected(){
  if(!compact.matches || $('#inventory').classList.contains('open')){
    rowNodes[reviewData.index].row.scrollIntoView({block:'nearest'});
  }
  $('#pages [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
}

function select(page,s,persist=true){
  const changedSheet=page!==sheet;
  sheet=page;
  item=s;
  fieldStart=null;
  panelIndex=0;
  if(changedSheet) rowNodes=makeRows();
  if(phone.matches) editWords(false);
  render();
  revealSelected();
  if(persist) remember();
}

function snapshot(){
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data){
  project=data.project;
  const page=project.pages.find(p=>p.id===data.page)||project.pages[0];
  pageNodes=project.pages.map(p=>button(p.name,p===page,()=>{if(p!==sheet) select(p,p.stickers[0]);}));
  $('#pages').replaceChildren(...pageNodes);
  sheet=null;
  select(page,page.stickers.find(s=>s.id===data.sticker)||page.stickers[0],false);
}

function syncHistory() {
  for(const [id,stack,shortcut] of [['Undo',historyStack,'Ctrl or ⌘ + Z'],['Redo',redoStack,'Ctrl or ⌘ + Shift + Z']]){
    const button=$('#'+id.toLowerCase());
    button.disabled=!stack.length;
    button.title=id+(stack.length?' '+stack.at(-1).action:'')+' ('+shortcut+')';
  }
  $('#project').classList.toggle('dirty',dirty);
}

function record(before,label) {
  const object=before.project.pages.find(p=>p.id===before.page).stickers.find(s=>s.id===before.sticker);
  before.action=label==='Import'?label:label+' · '+labelOf(object)+(object.date?' · '+object.date:'');
  historyStack.push(before);
  if(historyStack.length>80) historyStack.shift();
  redoStack.length=0;
  dirty=true;
  syncHistory();
}
function undo(redo=false){
  const stack=redo?redoStack:historyStack;
  if(!stack.length) return;
  const restoreEntry=stack.pop();
  (redo?historyStack:redoStack).push({...snapshot(),action:restoreEntry.action});
  dirty=true;
  restore(restoreEntry);
  remember();
  const focus=redo?'#redo':'#undo';
  $(stack.length?focus:redo?'#undo':'#redo').focus({preventScroll:true});
  notify((redo?'Redid ':'Undid ')+restoreEntry.action);
}
function dismissNotice() {
  if(!$('#toast').hidden) $('#toast').hidden=true;
}
document.addEventListener('pointerdown',dismissNotice,true);
document.addEventListener('keydown',dismissNotice,true);
function notify(text) {
  const toast = $('#toast');
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.hidden = true,3000);
}

// The original path and save envelope are shared with previous versions.
// The separate draft leaves the explicit save intact until Save succeeds.
function remember() {
  try{
    localStorage.setItem(dirty?draftKey:storage,JSON.stringify({project,page:sheet.id,sticker:item.id}));
  } catch {
    notify('Storage unavailable. Export JSON to keep your changes.');
  }
}
function save(){
  try {
    localStorage.setItem(storage,JSON.stringify(snapshot()));
    localStorage.removeItem(draftKey);
    dirty=false;
    syncHistory();
    notify('Saved in this browser');
  } catch {
    notify('Browser storage unavailable. Export JSON to keep your changes.');
  }
}
function change(label,values){
  if(Object.keys(values).every(k=>values[k]===item[k])) return;
  record(snapshot(),label);
  Object.assign(item,values);
  panelIndex=0;
  render();
  remember();
}

form.addEventListener('focusin',e=>{
  if(e.target.matches('input')) fieldStart=snapshot();
});
form.addEventListener('input',e=>{
  const f=e.target;
  if(!f.validity.valid) return;
  const value=f.type==='number'?f.valueAsNumber:f.value;
  if(item[f.name]===value) return;
  if(fieldStart) {
    record(fieldStart,names[f.name]);
    fieldStart=null;
  }
  item[f.name]=value;
  panelIndex=0;
  render(f);
  remember();
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if(f.matches('input')){
    if(!f.validity.valid) notify(names[f.name]+' kept at '+item[f.name]+(f.min?' · Minimum '+f.min+' mm':''));
    f.value=item[f.name];
  }
  fieldStart=null;
});
form.addEventListener('keydown',e=>{
  if(e.isComposing || !e.target.matches('input')) return;
  if(e.key==='Enter'){
    e.preventDefault();
    e.target.blur();
  }
  if(['ArrowUp','ArrowDown'].includes(e.key) && e.target.type==='number'){
    e.preventDefault();
    const f=e.target;
    const delta=(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:e.altKey ? .1 : 1);
    const value=Number((item[f.name]+delta).toFixed(10));
    f.value=f.min?Math.max(Number(f.min),value):value;
    f.dispatchEvent(new Event('input',{bubbles:true}));
  }
});

function point(e){
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target=e.target.closest('[data-id]');
  if(!target || e.button!==0 || gesture) return;
  document.activeElement.blur();
  const selected=sheet.stickers.find(s=>s.id===target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture={id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id) return;
  const p=point(e);
  const x=Math.round((gesture.x+p.x-gesture.start.x)*10)/10;
  const y=Math.round((gesture.y+p.y-gesture.start.y)*10)/10;
  if(x===item.x && y===item.y) return;
  item.x=x; item.y=y;
  render();
});
paper.addEventListener('lostpointercapture',e=>{
  if(e.pointerId!==gesture?.id) return;
  if(gesture.x!==item.x || gesture.y!==item.y) {
    record(gesture.before,'Move');
    remember();
  }
  gesture=null;
  paper.classList.remove('dragging');
});

function editWords(on) {
  $('#words').classList.toggle('editing',on);
  $('#edit-words').setAttribute('aria-expanded',on);
  if(on) $('#text').focus({preventScroll:true});
}
function closeInventory(focus=false) {
  $('#inventory').classList.remove('open');
  $('#choose').setAttribute('aria-expanded',false);
  if(focus) $('#choose').focus({preventScroll:true});
}
function adapt(){
  closeInventory();
  editWords(false);
  $('details').open=false;
  $(phone.matches?'#project-actions':'nav').append($('#page-actions'));
  if(project) {render();revealSelected()}
}
document.addEventListener('keydown',e=>{
  if(e.isComposing || !project) return;
  if(e.key==='Escape'){
    if($('details').open){$('details').open=false;$('#project-menu').focus();}
    else if($('#inventory').classList.contains('open')) closeInventory(true);
    else if($('#words').classList.contains('editing')) {editWords(false);$('#edit-words').focus();}
    return;
  }
  if(gesture || !(e.ctrlKey || e.metaKey) || !['z','s','y'].includes(e.key.toLowerCase())) return;
  const key=e.key.toLowerCase();
  if(key!=='s' && e.target.matches('input[type=text]')) return;
  e.preventDefault();
  document.activeElement.blur();
  if(key==='s') save();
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

function readSaved(key){
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if(valid(data?.project)) return data;
  } catch {}
}
async function start(){
  adapt();
  const draft=readSaved(draftKey);
  dirty=!!draft;
  const saved=draft||readSaved(storage);
  if(saved) restore(saved);
  else{
    const response=await fetch('./sample.json');
    const sample=await response.json();
    if(!valid(sample)) throw Error('Invalid sample');
    restore({project:sample});
  }
  phone.onchange=adapt;
  compact.onchange=adapt;
  new ResizeObserver(()=>{
    const width=paper.getBoundingClientRect().width;
    if(width===lastSize || !width) return;
    lastSize=width;
    const active=document.activeElement;
    render(active?.matches('input')?active:null);
  }).observe(paper);
  $('#left').onclick=()=>change('Rotate',{rotation:(item.rotation-90)%360});
  $('#right').onclick=()=>change('Rotate',{rotation:(item.rotation+90)%360});
  $('#status').onclick=()=>{
    const {details,index}=reviewData;
    for(let k=1;k<=details.length;k++){
      const i=(index+k)%details.length;
      if(issue(details[i])) {select(sheet,sheet.stickers[i]);break;}
    }
  };
  $('#more').onclick=()=>{panelIndex++;renderReview()};
  $('#resolve').onclick=()=>{
    const {move}=reviewData;
    if(!move) return;
    const adjust=(n,d)=>Math.abs(d)<1e-12?n:Number((n+d).toFixed(9));
    change('Move',{x:adjust(item.x,move.x),y:adjust(item.y,move.y)});
    (phone.matches?$('#choose'):form.elements.x).focus({preventScroll:true});
  };
  $('#edit-words').onclick=()=>editWords(true);
  $('#done').onclick=()=>{editWords(false);$('#edit-words').focus()};
  $('#choose').onclick=()=>{
    $('#inventory').classList.add('open');
    $('#choose').setAttribute('aria-expanded',true);
    rowNodes[reviewData.index].row.focus({preventScroll:true});
    revealSelected();
  };
  $('#close-list').onclick=()=>closeInventory(true);
  $('#save').onclick=save;
  $('#undo').onclick=()=>undo();
  $('#redo').onclick=()=>undo(true);
  $('#download').onclick=()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick=()=>{
    const selection={page:sheet.id,sticker:item.id};
    download(project.name+'.json','application/json',JSON.stringify({...project,selection},null,2));
  };
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file) return;
    try{
      const next=JSON.parse(await file.text());
      if(!valid(next)) throw Error('Invalid project');
      const {selection,...data}=next;
      record(snapshot(),'Import');
      restore({project:data,page:selection?.page,sticker:selection?.sticker});
      remember();
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value='';
  };
  document.addEventListener('click',e=>{
    if(!e.target.closest('summary')) $('details').open=false;
  });
  document.addEventListener('pointerdown',e=>{
    if($('#inventory').classList.contains('open') && !e.target.closest('#inventory,#choose')){
      closeInventory(true);
      e.preventDefault();
      e.stopPropagation();
    }
  },true);
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick=()=>window.print();
}
start().catch(err=>{
  console.error(err);
  $('#status').textContent='Could not load sample.json';
  $('#status').classList.add('problem');
});
