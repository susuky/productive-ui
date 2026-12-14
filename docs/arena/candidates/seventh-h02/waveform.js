'use strict';
const track=$('#track'),wave=$('#wave'),overview=$('#overview'),selection=$('#selection');
const phone=matchMedia('(max-width: 760px)');
const handles=[...selection.querySelectorAll('[data-part]')];
const px=n=>n+'px';
const pct=n=>(n*100)+'%';
let peaks,msPerPeak,peakMax,frame,drag,preview,timer,raf;
function bounds(r){
 if(!phone.matches||!r)return {a:0,b:total,span:total};
 const span=Math.min(total,Math.max(300,Math.round(duration(r)*2.65)));
 const a=clamp(Math.round((r.startMs+r.endMs-span)/2),0,total-span);
 return {a,b:a+span,span};
}
const relative=ms=>(ms-frame.a)/frame.span;
function drawBars(r){
 const width=wave.clientWidth,height=wave.clientHeight,scale=window.devicePixelRatio||1;
 wave.width=Math.round(width*scale);wave.height=Math.round(height*scale);
 const g=wave.getContext('2d');
 g.scale(scale,scale);
 const center=height/2,step=phone.matches?2:2.7;
 for(let x=0;x<width;x+=step){
  const ms=frame.a+x*frame.span/width;
  const end=Math.ceil((ms+step*frame.span/width)/msPerPeak);
  let peak=0;
  for(let k=Math.floor(ms/msPerPeak);k<Math.min(end,peaks.length);k++)peak=Math.max(peak,peaks[k]);
  const on=r&&ms>=r.startMs&&ms<r.endMs;
  const h=Math.max(1,peak/peakMax*height*.47);
  g.fillStyle=on?'#ffba64':'#70cfbf';
  g.fillRect(x,center-h,step*.64,h*2);
 }
}
function updateOverview(r){
 if(!phone.matches)return;
 const el=[...overview.children].find(b=>b.dataset.id===r.id);
 if(el){
  el.style.left=pct((r.startMs+r.endMs)/(2*total));
  el.style.setProperty('--width',px(duration(r)/total*overview.clientWidth));
 }
}
function makeMarks(){
 const focused=document.activeElement,host=phone.matches?overview:$('#marks');
 const focusId=focused?.closest('#overview,#marks')?focused.dataset.id:null;
 $('#marks').replaceChildren();overview.replaceChildren();
 for(const r of session.regions){
  const active=selected()===r;
  const mark=rowNode('button','','mark');
  mark.dataset.id=r.id;
  mark.setAttribute('aria-pressed',String(active));
  mark.setAttribute('aria-label','Select '+r.id+' '+r.label+' · '+r.startMs+'–'+r.endMs+' ms');
  mark.title=r.id+' · '+r.label+' · '+r.note;
  mark.append(rowNode('span',r.id));
  host.append(mark);
  if(phone.matches)updateOverview(r);
  else{
   mark.style.left=pct(relative(r.startMs));mark.style.width=pct(duration(r)/total);
   if(active)mark.tabIndex=-1;
  }
  mark.onclick=()=>select(r.id);
 }
 alignLabels();
 labelObserver.disconnect();
 if(phone.matches&&overview.firstElementChild)labelObserver.observe(overview.firstElementChild.firstElementChild);
 if(focusId){
  const restore=(!phone.matches&&selected()?.id===focusId)?$('.move'):[...host.children].find(b=>b.dataset.id===focusId);
  restore?.focus({preventScroll:true});
 }
}
function alignLabels(){
 if(phone.matches){
  const items=[...overview.children].sort((a,b)=>a.offsetLeft-b.offsetLeft);
  items.forEach(el=>el.classList.remove('shift'));
  let split=false;
  for(let i=1;i<items.length;i++){
   const prev=items[i-1],el=items[i];
   if(el.offsetLeft-prev.offsetLeft<Math.max(39,el.firstChild.offsetWidth+3)){
    split=true;el.classList.toggle('shift',!prev.classList.contains('shift'));
   }
  }
  overview.classList.toggle('stagger',split);
 }
}
const labelObserver=new ResizeObserver(alignLabels);
function ruler(){
 const ticks=$('#ticks'),w=track.clientWidth;
 const interval=frame.span/(w/Math.max(55,parseFloat(getComputedStyle(ticks).fontSize)*3.6));
 const step=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000].find(n=>n>=interval)||total;
 ticks.replaceChildren();
 for(let ms=Math.ceil(frame.a/(step/5))*(step/5);ms<=frame.b;ms+=step/5){
  const major=ms%step===0,x=relative(ms),tick=rowNode('span','',major?'major':'');
  tick.style.left=pct(x);
  if(major&&((x*w>16&&x*w<w-16)||ms===0||ms===total)){
   const time=rowNode('b',+(ms/1000).toFixed(3)+'s');
   if(!ms)time.style.transform='none';if(ms===total)time.style.transform='translateX(-100%)';
   tick.append(time);
  }
  ticks.append(tick);
 }
}
function place(r){
 const w=track.clientWidth,left=relative(r.startMs)*w,right=relative(r.endMs)*w;
 const displayLeft=clamp(left,0,w),displayRight=clamp(right,0,w);
 selection.style.left=px(displayLeft);
 selection.style.width=px(displayRight-displayLeft);
 selection.classList.toggle('narrow',displayRight-displayLeft<48);
 selection.classList.toggle('at-start',displayLeft<40);
 selection.classList.toggle('at-end',displayRight>w-40);
 selection.hidden=right<0||left>w;
 selection.dataset.id=r.id;
 for(const el of handles){
  const part=el.dataset.part;
  const isEnd=part==='end',move=part==='move';
  const name=move?'Move '+r.id:('Adjust '+part+' of '+r.id);
  const now=isEnd?r.endMs:r.startMs;
  el.setAttribute('aria-label',name);
  el.setAttribute('aria-valuenow',now);
  el.setAttribute('aria-valuemin',isEnd?r.startMs+1:0);
  el.setAttribute('aria-valuemax',move?total-duration(r):isEnd?total:r.endMs-1);
  el.setAttribute('aria-valuetext',(move?r.startMs+' to '+r.endMs:now)+' milliseconds');
  el.title=name+' · '+el.getAttribute('aria-valuetext');
 }
 $('#current-id').textContent=r.id;
 $('#current-label').textContent=r.label;
 $('#range').textContent=r.startMs+'–'+r.endMs+' ms';
 $('#details').setAttribute('aria-label','Edit '+r.id+' '+(phone.matches?'':r.label+' ')+$('#range').textContent);
 $('#details').title='Edit '+r.id+' '+r.label+' · '+r.note;
 updateOverview(r);
}
function drawWave(){
 if(!peaks||!session)return;
 const r=selected();
 frame=bounds(r);
 $('#info').hidden=selection.hidden=!r;
 overview.hidden=!r||!phone.matches;
 makeMarks();ruler();drawBars(r);
 if(r)place(r);
 transport();paintTime();
}
function moved(r,part,delta){
 let {startMs:a,endMs:b}=r;
 if(part==='move'){
  const d=clamp(delta,-a,total-b);a+=d;b+=d;
 }else if(part==='start')a=Math.max(0,a+delta);
 else b=Math.min(total,b+delta);
 if(!valid(a,b))return null;
 return {...r,startMs:a,endMs:b};
}
function begin(e){
 if(drag||!e.isPrimary||e.button!==0)return;
 const target=e.target.closest('[data-part],.mark');
 if(!target){
  if(e.currentTarget===overview){const box=overview.getBoundingClientRect();seekTo(Math.round(total*(e.clientX-box.left)/box.width))}
  else if(e.currentTarget===track){
   const rect=track.getBoundingClientRect();seekTo(Math.round(frame.a+(e.clientX-rect.left)*frame.span/rect.width));
  }
  return;
 }
 const mini=e.currentTarget===overview,part=target.dataset.part||'move';
 if(!target.dataset.part&&e.pointerType==='mouse'&&mini)e.preventDefault();
 const surface=e.currentTarget;
 surface.setPointerCapture(e.pointerId);
 if(target.dataset.id)select(target.dataset.id);
 const r=selected();
 if(!r)return;
 drag={r,part,mini,surface,id:e.pointerId,x:e.clientX,rate:(mini?total:frame.span)/surface.clientWidth,pending:r,active:false};
}
function adjust(e){
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x;
 if(!drag.active&&Math.abs(dx)<3)return;
 if(!drag.active){stopPreview();drag.active=true;document.body.classList.add('dragging')}
 drag.pending=moved(drag.r,drag.part,Math.round(dx*drag.rate));
 const r=drag.pending||drag.r;
 if(drag.mini){frame=bounds(r);ruler();paintTime()}
 drawBars(r);place(r);
 selection.classList.toggle('invalid',!drag.pending);
 if(!drag.pending)$('#range').textContent='Start before end';
}
function finish(e,cancel=false){
 if(!drag||e&&e.pointerId!==drag.id)return;
 if(!cancel&&e)adjust(e);
 const {surface,id,r,pending,active}=drag;
 drag=null;
 if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
 document.body.classList.remove('dragging');selection.classList.remove('invalid');
 if(!active)return;
 if(!cancel&&pending&&changeRange(r,pending.startMs,pending.endMs)){
  if(pending.startMs===r.startMs&&pending.endMs===r.endMs)drawWave();
 }else{
  drawWave();
  if(!cancel&&!pending)say('Unchanged · Start must be before end');
 }
}
for(const surface of [track,overview]){
 surface.addEventListener('pointerdown',begin);
 surface.addEventListener('pointermove',adjust);
 surface.addEventListener('pointerup',e=>finish(e));
 surface.addEventListener('pointercancel',e=>finish(e,true));
 surface.addEventListener('lostpointercapture',e=>finish(e,true));
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag)finish(null,true)});
for(const el of handles)el.addEventListener('keydown',e=>{
 if(!selected()||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 e.preventDefault();
 const delta=e.key==='Home'||e.key==='End'?Number(el.getAttribute(e.key==='Home'?'aria-valuemin':'aria-valuemax'))-Number(el.getAttribute('aria-valuenow')):
 (['ArrowRight','ArrowUp'].includes(e.key)?1:-1)*(e.shiftKey?100:1);
 const r=moved(selected(),el.dataset.part,delta);
 if(r)changeRange(selected(),r.startMs,r.endMs);
});
function paintTime(){
 const ms=clamp(Math.round(recording.currentTime*1000),0,total);
 const pos=relative(ms);
 $('#elapsed').textContent=phone.matches?seconds(ms)+' s':'00:'+seconds(ms).padStart(6,'0');
 $('#seek').min=frame.a;$('#seek').max=frame.b;$('#seek').value=clamp(ms,frame.a,frame.b);
 $('#playhead').hidden=pos<0||pos>1;
 $('#playhead').style.left=pct(clamp(pos,0,1));
 overview.style.setProperty('--cursor',pct(ms/total));
}
function transport(){
 const playing=!recording.paused;
 const play=$('#play'),clip=$('#preview'),r=selected();
 icon(play,playing?'pause':'play');
 play.title=playing?'Pause recording':'Play recording';play.setAttribute('aria-label',play.title);
 icon(clip,preview?'stop':'preview');clip.querySelector('span').textContent=preview?'Stop':'Preview';
 clip.title=preview?'Stop preview':'Preview '+(r?.id||'region')+' from start to end';
 clip.setAttribute('aria-label',clip.title);
}
function stopPreview(){
 if(!preview)return;
 preview=null;clearTimeout(timer);recording.pause();transport();
}
function seekTo(ms){
 stopPreview();recording.currentTime=clamp(ms,0,total)/1000;paintTime();
 retain({positionMs:Math.round(recording.currentTime*1000)});
}
function tick(){
 paintTime();
 if(preview&&recording.currentTime*1000>=preview.endMs-1){
  const ms=preview.endMs;stopPreview();seekTo(ms);
 }else if(!recording.paused)raf=requestAnimationFrame(tick);
}
function endAtBoundary(){
 if(!preview)return;
 const wait=preview.endMs-recording.currentTime*1000;
 if(wait<=2){const end=preview.endMs;stopPreview();seekTo(end)}
 else timer=setTimeout(endAtBoundary,wait);
}
async function play(){
 try{await recording.play()}
 catch(err){if(err.name!=='AbortError'){stopPreview();say('Playback failed. Try playing again.')}} 
}
$('#preview').onclick=()=>{
 if(preview){stopPreview();return}
 const r=selected();if(!r)return;
 seekTo(r.startMs);preview=r;transport();play();timer=setTimeout(endAtBoundary,duration(r));
};
$('#play').onclick=()=>{if(!recording.paused){stopPreview();recording.pause()}else {if(recording.ended)seekTo(0);play()}};
$('#mute').onclick=()=>{
 recording.muted=!recording.muted;const b=$('#mute');
 icon(b,recording.muted?'mute':'volume');b.title=recording.muted?'Unmute recording':'Mute recording';b.setAttribute('aria-label',b.title);
};
$('#seek').addEventListener('input',e=>seekTo(e.target.valueAsNumber));
recording.addEventListener('play',()=>{transport();cancelAnimationFrame(raf);tick()});
recording.addEventListener('pause',()=>{
 cancelAnimationFrame(raf);paintTime();transport();
 if(session)retain({positionMs:Math.round(recording.currentTime*1000)});
});
recording.addEventListener('timeupdate',()=>{if(frame)paintTime()});
window.addEventListener('pagehide',()=>{if(session)retain({positionMs:Math.round(recording.currentTime*1000)})});
new ResizeObserver(()=>{if(!drag)drawWave()}).observe(track);
(async()=>{
 const saved=localStorage.getItem(key);
 const [source,signal]=await Promise.all([saved?JSON.parse(saved):fetch('session.json').then(r=>r.json()),fetch('waveform.json').then(r=>r.json())]);
 peaks=signal.peaks;msPerPeak=signal.intervalMs;peakMax=Math.max(...peaks);
 session=prepare(source);render();
 recording.currentTime=session.workspace.positionMs/1000;paintTime();
})().catch(err=>say('Could not load recording. '+err.message,true));
