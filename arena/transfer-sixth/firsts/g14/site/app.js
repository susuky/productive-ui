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

// Geometry stays in unrounded A4 millimetres. Editor marks are a separate SVG group.
const canvas = $('#canvas'), main = $('main'), mobile = matchMedia('(max-width:720px)');
const eps=1e-7;
let zoom=1, scale=1, panX=0, panY=0, hand=false, currentAlerts, pageMemory=new Map();
let dirty=false, storedProject, canResume=true, selectedIndex=0;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const dot=([x,y],[u,v])=>x*u+y*v;
const polygon=box=>[0,1,3,2].map(i=>box.corners[i]);
const span=(box,axis)=>{
  const values=box.corners.map(c=>dot(c,axis));
  return [Math.min(...values),Math.max(...values)];
};
function inspect(){
  const boxes=sheet.stickers.map(bounds);
  const alerts=boxes.map(b=>({
    edges:b.corners.some(([x,y])=>x<5-eps || x>205+eps || y<5-eps || y>292+eps),
    others:[]
  }));
  boxes.forEach((box,i)=>{
    for(let j=0;j<i;j++) if(intersects(box,boxes[j])){
      alerts[i].others.push(j);
      alerts[j].others.push(i);
    }
  });
  return {boxes,alerts};
}
const flagged=a=>a.edges || a.others.length>0;
function clipped(a,b){
  let points=polygon(a);
  for(const axis of b.axes){
    const [lo,hi]=span(b,axis);
    for(const [bound,sign] of [[lo,1],[hi,-1]]){
      const next=[];
      points.forEach((p,i)=>{
        const q=points[(i+1)%points.length];
        const dp=(dot(p,axis)-bound)*sign,dq=(dot(q,axis)-bound)*sign;
        if(dp>=0)next.push(p);
        if((dp>=0)!==(dq>=0))next.push(p.map((v,k)=>v+(q[k]-v)*dp/(dp-dq)));
      });
      points=next;
    }
  }
  return points;
}
function separation(a,b){
  let d=Infinity;
  for(const [p,q] of [[polygon(a),polygon(b)],[polygon(b),polygon(a)]])
    for(const [x,y] of p)q.forEach(([u,v],i)=>{
      const dx=q[(i+1)%4][0]-u,dy=q[(i+1)%4][1]-v;
      const r=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy),0,1);
      d=Math.min(d,Math.hypot(x-u-r*dx,y-v-r*dy));
    });
  return d;
}

// A shortest legal move ends on a contact line, or at the intersection of two.
// Contacts include the safe inset and projections of both stickers' local axes.
function nearestClear(){
  const {boxes}=currentAlerts, a=boxes[selectedIndex];
  const [l,r]=span(a,[1,0]), [t,b]=span(a,[0,1]);
  const lines=[[1,0,5-l],[1,0,205-r],[0,1,5-t],[0,1,292-b]];
  const others=[];
  boxes.forEach((box,i)=>{
    if(i===selectedIndex)return;
    others.push([...a.axes,...box.axes].map(axis=>{
      const [low,high]=span(a,axis), [min,max]=span(box,axis);
      lines.push([...axis,min-high],[...axis,max-low]);
      return [axis,min-high,max-low];
    }));
  });
  let best=Infinity, move;
  function consider(x,y){
    const d=x*x+y*y;
    if(d>=best || l+x<5-eps || r+x>205+eps || t+y<5-eps || b+y>292+eps)return;
    if(others.some(axes=>axes.every(([[u,v],min,max])=>{
      const shift=x*u+y*v; return shift>min+eps && shift<max-eps;
    })))return;
    best=d;move=[x,y];
  }
  lines.forEach(([x,y,d],i)=>{
    consider(x*d,y*d);
    for(let j=0;j<i;j++){
      const [u,v,e]=lines[j],det=x*v-y*u;
      if(Math.abs(det)>1e-12)consider((d*v-e*y)/det,(x*e-u*d)/det);
    }
  });
  if(!move)return notify('No room at this size. Reduce the width or height.');
  change({x:+(item.x+move[0]).toFixed(9),y:+(item.y+move[1]).toFixed(9)},'Move clear');
  reveal();
}
function labelOf(s){return s.text||'Untitled'}
function detailOf(s){return s.date||s.width+' × '+s.height+' mm'}
function identity(s,i){return '#'+(i+1)+' '+labelOf(s)+(s.date?' · '+s.date:'')}
function describe(a){
  return [a.edges?'Outside the 5 mm safe area.':'',...a.others.map(j=>'Overlaps '+identity(sheet.stickers[j],j)+'.')].filter(Boolean).join(' ');
}
function el(tag,text,cls){
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function icon(d){
  const n=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  n.append(svg('path',{d}));return n;
}
function chip(s){
  const n=svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  n.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));return n;
}
function makeCopy(s,i,selected=false){
  const title=el('span',labelOf(s)),copy=el('div',undefined,'copy');
  if(selected){
    const number=el('b','#'+(i+1));number.id='number';title.prepend(number);
  }
  copy.append(title,el('span',detailOf(s),'detail'));
  return copy;
}
function draw(){
  if(!sheet||!scale)return;
  const {boxes,alerts}=currentAlerts;
  const layer=svg('g'), guides=svg('g',{'pointer-events':'none','aria-hidden':'true',fill:'none'});
  const pattern=svg('pattern',{id:'collision',width:7/scale,height:7/scale,patternUnits:'userSpaceOnUse',patternTransform:'rotate(35)'});
  pattern.append(svg('rect',{width:7/scale,height:7/scale,fill:'#fff',opacity:.50}),
    svg('rect',{width:3/scale,height:7/scale,fill:'#cf2a11',opacity:.86}));
  const defs=svg('defs');defs.append(pattern);
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8995ab','stroke-width':1/scale,'stroke-dasharray':3/scale+' '+2/scale}));
  sheet.stickers.forEach((s,i)=>{
    const art=artwork(s);
    art.setAttribute('data-id',s.id);art.setAttribute('role','img');
    art.setAttribute('aria-label',identity(s,i)+' '+describe(alerts[i]));
    layer.append(art);
    for(const j of alerts[i].others)if(j<i){
      const points=clipped(boxes[i],boxes[j]);
      guides.append(svg('polygon',{points:points.map(p=>p.join(',')).join(' '),fill:'url(#collision)',stroke:'#ce3711','stroke-width':1/scale}));
    }
    if(flagged(alerts[i])){
      const edge={transform:transform(s),width:s.width,height:s.height,stroke:'#ce3513','stroke-width':2/scale,'stroke-dasharray':4/scale+' '+2/scale};
      guides.append(svg('rect',{...edge,stroke:'white','stroke-width':3/scale}),svg('rect',edge));
    }
  });
  const pad=2.5/scale;
  const frame={transform:transform(item),x:-pad,y:-pad,width:item.width+2*pad,height:item.height+2*pad,rx:3/scale};
  guides.append(svg('rect',{...frame,stroke:'white','stroke-width':4/scale}),
    svg('rect',{...frame,stroke:'#253bd6','stroke-width':2/scale}));
  const [x,y]=boxes[selectedIndex].corners.reduce((p,q)=>p[1]+p[0]*.4<q[1]+q[0]*.4?p:q);
  const num='#'+(selectedIndex+1), w=num.length*7+8;
  const bx=clamp(x*scale-4,1,210*scale-w-1),by=clamp(y*scale-17,1,297*scale-19);
  const badge=svg('g',{transform:'translate('+bx/scale+' '+by/scale+') scale('+1/scale+')'});
  badge.append(svg('rect',{width:w,height:17,rx:4,fill:'#253bd6',stroke:'#fff','stroke-width':1}),
    svg('text',{x:w/2,y:12,'text-anchor':'middle',fill:'white','font-size':12,'font-weight':700,'font-family':'Arial, sans-serif'},num));
  if(boxes[selectedIndex].corners.some(([u,v])=>u>=0&&u<=210&&v>=0&&v<=297))guides.append(badge);
  paper.replaceChildren(defs,layer,guides);
}
function spacing(){
  const {boxes,alerts}=currentAlerts,a=alerts[selectedIndex],box=boxes[selectedIndex];
  const warning=$('#warning');
  warning.replaceChildren();
  warning.parentNode.classList.toggle('problem',flagged(a));
  $('#clear').hidden=!flagged(a);
  function related(j){
    const other=sheet.stickers[j],link=el('button'),dot=el('i');
    dot.style.setProperty('--color',other.color);
    link.append(dot,el('span','#'+(j+1)+' '+labelOf(other)));
    link.title='Select '+identity(other,j);
    link.setAttribute('aria-label',link.title);
    link.onclick=()=>select(sheet,other);
    warning.append(link);
  }
  if(a.edges)warning.append(el('strong',a.others.length && mobile.matches?'Outside 5 mm':'Outside 5 mm safe area'));
  if(a.others.length){
    warning.append(el('strong',a.edges && mobile.matches?' + overlaps':'Overlaps'));
    a.others.forEach(related);
  }
  if(!flagged(a)){
    let nearest=-1,gap=Infinity;
    boxes.forEach((b,i)=>{
      if(i===selectedIndex)return;
      const d=separation(box,b);
      if(d<gap){gap=d;nearest=i}
    });
    if(nearest!==-1){
      const mm=gap<eps?'0':gap<.01?'<0.01':String(+gap.toFixed(2));
      warning.append(el('strong',mm+' mm gap to'));
      related(nearest);
    }else warning.append(el('strong','Inside the 5 mm safe area'));
  }
  warning.title=describe(a);
}
function populate(){
  const list=$('#list');
  list.replaceChildren(...sheet.stickers.map((s,i)=>{
    const row=el('button');
    row.onclick=()=>select(sheet,s);
    row.dataset.index=i;
    return row;
  }));
  $('#pages').replaceChildren(...project.pages.map(page=>{
    const b=el('button',page.name);
    b.onclick=()=>{
      const target=page.stickers.find(s=>s.id===pageMemory.get(page.id))||page.stickers[0];
      select(page,target);
      $('#pages').children[project.pages.indexOf(page)].focus({preventScroll:true});
    };
    return b;
  }));
}
function render(activeField){
  currentAlerts=inspect();
  const {alerts}=currentAlerts, count=alerts.filter(flagged).length;
  selectedIndex=sheet.stickers.indexOf(item);
  $('#project').textContent=$('#mobileTitle').textContent=project.name;
  $('#count').textContent=sheet.stickers.length;
  const status=$('#status');
  status.disabled=!count;
  status.classList.toggle('problem',!!count);
  status.title=count?'Select the next flagged sticker':'Ready to print';
  status.setAttribute('aria-label',count?count+' flagged. Select next flagged sticker':'Ready to print');
  status.replaceChildren(icon(count?'M12 8v5m0 4v.2M12 2 1.5 21h21Z':'m4 12 5 5L20 6'),
    document.createTextNode(count?count+' flagged':mobile.matches?'Ready':'Ready to print'));
  if(!activeField && !gesture)for(const f of form.elements)if(f.matches('input'))f.value=item[f.name];
  if(gesture)for(const key of ['x','y'])form.elements[key].value=item[key];
  $('#selected').replaceChildren(chip(item),makeCopy(item,selectedIndex,true));
  $('#selected').title=identity(item,selectedIndex);
  for(const id of ['prev','next'])$('#'+id).disabled=sheet.stickers.length===1;
  for(const [i,btn] of Array.from($('#pages').children).entries())btn.setAttribute('aria-pressed',project.pages[i]===sheet);
  for(const [i,row] of Array.from($('#list').children).entries()){
    const s=sheet.stickers[i],bad=flagged(alerts[i]);
    row.setAttribute('aria-pressed',s===item);
    row.setAttribute('aria-description',describe(alerts[i]));
    row.title=identity(s,i)+(bad?' · '+describe(alerts[i]):'');
    row.replaceChildren(chip(s),makeCopy(s,i),el('span',(bad?'! ':'')+'#'+(i+1),bad?'order flag':'order'));
  }
  spacing();draw();
}
function listing(on){
  main.classList.toggle('listing',on);
  $('#openList').setAttribute('aria-expanded',on);
  if(on){
    writing(false);
    $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  }
}
function writing(on){
  main.classList.toggle('writing',on);
  $('#rename').setAttribute('aria-pressed',on);
  if(on)$('#text').focus();
}
function select(page,s,center=true){
  const changed=sheet!==page;
  listing(false);
  if(changed){
    zoom=1;panX=panY=0;
    sheet=page;populate();
  }
  item=s;
  pageMemory.set(sheet.id,item.id);
  render();
  if(changed)layout();
  if(center)reveal();
  if(!matchMedia('(max-width:950px)').matches)
    $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  savePlace();
}
function snapshot(){
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data){
  project=data.project;
  sheet=project.pages.find(p=>p.id===data.page)||project.pages[0];
  item=sheet.stickers.find(s=>s.id===data.sticker)||sheet.stickers[0];
  pageMemory=new Map([[sheet.id,item.id]]);
  populate();
  listing(false);
  render();layout();reveal();
  $('#pages [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
}
function historyUI(){
  const previous=historyStack.at(-1);
  $('#undo').disabled=!previous;
  $('#undo').title=previous?'Undo '+previous.action+' (Ctrl or ⌘ + Z)':'Undo (Ctrl or ⌘ + Z)';
  $('#undo').setAttribute('aria-label',previous?'Undo '+previous.action:'Undo');
  $('#project').classList.toggle('dirty',dirty);
  document.body.classList.toggle('dirty',dirty);
}
function record(before,action){
  historyStack.push({...before,action});
  if(historyStack.length>80)historyStack.shift();
  dirty=true;historyUI();
}
function change(values,action){
  if(Object.keys(values).every(k=>values[k]===item[k]))return;
  record(snapshot(),action+' · #'+(selectedIndex+1));
  Object.assign(item,values);
  render();
}
function undo(){
  const before=historyStack.pop();
  if(!before)return;
  if(sheet.id!==before.page||before.action==='Import'){zoom=1;panX=panY=0}
  restore(before);
  dirty=JSON.stringify(project)!==JSON.stringify(storedProject);
  canResume=!dirty || (canResume && before.action!=='Import');
  savePlace();historyUI();notify('Undid '+before.action);
}
function savePlace(){
  if(!canResume || !storedProject)return;
  const page=storedProject.pages.find(p=>p.id===sheet.id);
  if(!page?.stickers.some(s=>s.id===item.id))return;
  try {localStorage.setItem(storage,JSON.stringify({project:storedProject,page:sheet.id,sticker:item.id}))} catch {}
}
function notify(text){
  const toast=$('#toast');
  toast.hidden=false;toast.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,2400);
}
function save(){
  try {
    const data=snapshot();
    localStorage.setItem(storage,JSON.stringify(data));
    storedProject=data.project;dirty=false;canResume=true;historyUI();
    notify('Saved · '+sheet.name+' · #'+(selectedIndex+1));
  }catch{notify('Storage unavailable. Use Project → Export JSON.')}
}
// Position the real A4 SVG. All pointer coordinates are converted through its CTM.
function layout(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const old=scale;
  scale=zoom*Math.min((w-18)/210,(h-14)/297);
  if(!(scale>0))return;
  if(old!==scale){panX*=scale/old;panY*=scale/old}
  const overflowX=Math.max(0,(scale*210-w)/2+8),overflowY=Math.max(0,(scale*297-h)/2+7);
  panX=clamp(panX,-overflowX,overflowX);panY=clamp(panY,-overflowY,overflowY);
  Object.assign(paper.style,{width:210*scale+'px',height:297*scale+'px',
    left:((w-scale*210)/2+panX)+'px',top:((h-scale*297)/2+panY)+'px'});
  if(zoom===1)hand=false;
  canvas.classList.toggle('panning',hand);
  canvas.classList.toggle('zoomed',zoom>1);
  $('#pan').disabled=$('#zoomOut').disabled=zoom===1;
  $('#zoomIn').disabled=zoom>=8;
  $('#pan').setAttribute('aria-pressed',hand);
  $('#fit span').textContent=zoom===1?'Fit':Math.round(zoom*100)+'%';
  $('#fit').title='Fit sheet · '+Math.round(zoom*100)+'%';
  if(old!==scale)draw();
}
function reveal(force=false){
  if(zoom===1||!item)return;
  const x=(item.x+item.width/2-105)*scale,y=(item.y+item.height/2-148.5)*scale;
  if(force||Math.abs(x+panX)>canvas.clientWidth*.35||Math.abs(y+panY)>canvas.clientHeight*.39){
    panX=-x;panY=-y;layout();
  }
}
function setZoom(value){
  zoom=clamp(value,1,8);
  panX=panY=0;layout();reveal(true);
}
$('#zoomIn').onclick=()=>setZoom(zoom*1.5);
$('#zoomOut').onclick=()=>setZoom(zoom/1.5);
$('#fit').onclick=()=>setZoom(1);
$('#pan').onclick=()=>{hand=!hand;layout()};
new ResizeObserver(layout).observe(canvas);
const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
function contains(s,p){
  const delta=[p.x-s.x-s.width/2,p.y-s.y-s.height/2];
  const axes=bounds(s).axes;
  return Math.abs(dot(delta,axes[0]))<=s.width/2 && Math.abs(dot(delta,axes[1]))<=s.height/2;
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0 || gesture || !sheet)return;
  document.activeElement.blur();
  canvas.focus({preventScroll:true});
  const start=point(e),target=e.target.closest('[data-id]');
  canvas.setPointerCapture(e.pointerId);
  const init={id:e.pointerId,start,left:e.clientX,top:e.clientY};
  if(hand||!target){
    gesture={...init,pan:true,x:panX,y:panY};
  }else{
    const hits=sheet.stickers.filter(s=>contains(s,start)).reverse();
    const selected=hits.includes(item)?item:sheet.stickers.find(s=>s.id===target.dataset.id);
    const cycle=selected===item&&hits.length>1?hits[(hits.indexOf(item)+1)%hits.length]:null;
    select(sheet,selected,false);
    gesture={...init,cycle,x:item.x,y:item.y,before:snapshot()};
  }
  canvas.classList.add('dragging');
});
canvas.addEventListener('pointermove',e=>{
  const g=gesture;
  if(e.pointerId!==g?.id)return;
  const dx=e.clientX-g.left,dy=e.clientY-g.top;
  if(!g.moved && Math.hypot(dx,dy)<2)return;
  g.moved=true;
  if(g.pan){panX=g.x+dx;panY=g.y+dy;layout();return}
  const p=point(e);
  const x=Math.round((g.x+p.x-g.start.x)*10)/10,y=Math.round((g.y+p.y-g.start.y)*10)/10;
  if(item.x===x&&item.y===y)return;
  item.x=x;item.y=y;render();
});
function finishGesture(e,cancel){
  const g=gesture;
  if(!g || (e&&g.id!==e.pointerId))return;
  gesture=null;canvas.classList.remove('dragging');
  if(g.pan)return;
  if(cancel){item.x=g.x;item.y=g.y;render();return}
  if(g.x!==item.x || g.y!==item.y)record(g.before,'Drag · #'+(selectedIndex+1));
  else if(!g.moved && g.cycle)select(sheet,g.cycle,false);
}
canvas.addEventListener('pointerup',e=>finishGesture(e,false));
canvas.addEventListener('pointercancel',e=>finishGesture(e,true));
canvas.addEventListener('lostpointercapture',e=>finishGesture(e,true));

const directions={Left:[-1,0],Up:[0,-1],Down:[0,1],Right:[1,0]};
function nudge(dir,amount=1){
  const [dx,dy]=directions[dir];
  change({x:+(item.x+dx*amount).toFixed(10),y:+(item.y+dy*amount).toFixed(10)},'Move '+dir.toLowerCase());
  reveal();
}
for(const [dir,[x,y]] of Object.entries(directions)){
  const b=el('button');b.type='button';
  b.title='Move '+dir.toLowerCase()+' 1 mm';b.setAttribute('aria-label',b.title);
  const a=icon('M4 12h16m-6-6 6 6-6 6');
  a.style.transform='rotate('+Math.atan2(y,x)+'rad)';
  b.append(a);b.onclick=()=>nudge(dir);$('#arrows').append(b);
}
function rotate(d){change({rotation:(item.rotation+d)%360},'Rotate')}
function next(step){
  const all=sheet.stickers;
  select(sheet,all[(selectedIndex+step+all.length)%all.length]);
}
$('#left').onclick=()=>rotate(-90);
$('#right').onclick=()=>rotate(90);
$('#prev').onclick=()=>next(-1);
$('#next').onclick=()=>next(1);
$('#clear').onclick=nearestClear;
$('#openList').onclick=()=>listing(!main.classList.contains('listing'));
$('#closeList').onclick=()=>{listing(false);$('#openList').focus()};
$('#rename').onclick=()=>writing(!main.classList.contains('writing'));
$('#done').onclick=()=>writing(false);
$('#status').onclick=()=>{
  for(let i=1;i<=sheet.stickers.length;i++){
    const j=(selectedIndex+i)%sheet.stickers.length;
    if(flagged(currentAlerts.alerts[j])){select(sheet,sheet.stickers[j]);break}
  }
};
form.addEventListener('focusin',e=>{
  if(e.target.matches('input'))fieldStart={data:snapshot(),value:item[e.target.name]};
});
form.addEventListener('input',e=>{
  const f=e.target;
  if(!f.validity.valid)return;
  const value=f.type==='number'?f.valueAsNumber:f.value;
  if(item[f.name]===value)return;
  if(!fieldStart)fieldStart={data:snapshot(),value:item[f.name]};
  if(!fieldStart.recorded){
    record(fieldStart.data,'Edit '+f.name+' · #'+(selectedIndex+1));fieldStart.recorded=true;
  }
  item[f.name]=value;
  render(f);
});
form.addEventListener('focusout',e=>{
  const f=e.target;
  if(!f.matches('input'))return;
  if(!f.validity.valid)notify(f.min?'Minimum size is 0.1 mm':'Enter a number');
  f.value=item[f.name];
  if(fieldStart?.recorded&&fieldStart.value===item[f.name]){
    historyStack.pop();
    dirty=JSON.stringify(project)!==JSON.stringify(storedProject);historyUI();
  }
  fieldStart=null;
  if(['x','y','height','width'].includes(f.name))reveal();
});
form.addEventListener('keydown',e=>{
  if(e.key==='Enter' && e.target.matches('input')&&!e.isComposing){e.preventDefault();e.target.blur()}
});
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){
    finishGesture(null,true);
    $('#tools').open=false;listing(false);writing(false);hand=false;layout();
  }
  if(gesture)return;
  if(e.target===canvas && e.key.startsWith('Arrow')){
    e.preventDefault();nudge(e.key.slice(5),e.shiftKey ? 10 : e.altKey ? .1 : 1);return;
  }
  if(!(e.ctrlKey||e.metaKey)||!['z','s'].includes(e.key.toLowerCase()))return;
  e.preventDefault();document.activeElement.blur();
  if(e.key.toLowerCase()==='s')save();else undo();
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

function adjustTools(){
  const dest=mobile.matches?$('.menu'):$('nav');
  dest.append($('#download'),$('#print'));
  if(!mobile.matches){writing(false);listing(false)}
  if(sheet)render(document.activeElement.matches('input')?document.activeElement:null);
}
function readDocument(raw){
  if(!valid(raw))throw Error('Invalid project');
  const {selection,...data}=raw;
  return {project:data,page:selection?.page,sticker:selection?.sticker};
}
async function start(){
  let saved;
  try{
    const data=JSON.parse(localStorage.getItem(storage));
    if(data&&valid(data.project))saved=data;
  }catch{}
  if(!saved){
    const r=await fetch('./sample.json');
    saved=readDocument(await r.json());
  }
  adjustTools();
  mobile.addEventListener('change',adjustTools);
  storedProject=structuredClone(saved.project);
  restore(saved);historyUI();
  $('#save').onclick=save;$('#undo').onclick=undo;
  $('#download').onclick=()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick=()=>{
    const portable={...project,selection:{page:sheet.id,sticker:item.id}};
    download(project.name+'.json','application/json',JSON.stringify(portable,null,2));
  };
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    try{
      const next=readDocument(JSON.parse(await file.text()));
      record(snapshot(),'Import');
      canResume=false;zoom=1;panX=panY=0;
      writing(false);restore(next);
      notify('Imported · '+sheet.name+' · #'+(selectedIndex+1)+' · Save to keep');
    }catch{notify('Choose a Paperform project JSON file.')}
    e.target.value='';
  };
  document.addEventListener('click',e=>{
    if(!e.target.closest('summary'))$('#tools').open=false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick=()=>window.print();
}
start().catch(err=>{
  $('#status').textContent='Could not load sample.json';
  $('#status').classList.add('problem');
  console.error(err);
});
