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
    e.preventDefault();nudge(e.key.slice(5),e.shiftKey?10:e.altKey?.1:1);return;
  }
  if(!(e.ctrlKey||e.metaKey)||!['z','s'].includes(e.key.toLowerCase()))return;
  e.preventDefault();document.activeElement.blur();
  if(e.key.toLowerCase()==='s')save();else undo();
});
