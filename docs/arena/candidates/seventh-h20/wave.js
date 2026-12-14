'use strict';
const track=$('#track'),selection=$('#selection'),overview=$('#overview'),ruler=$('#ruler');
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const pct=(v,span)=>100*v/span+'%';
let peaks,origin=0,span=D,gesture,previewing,animationFrame,edgeFrame;
const clockText=ms=>'00:'+String(Math.floor(ms/1000)).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
const phone=()=>getComputedStyle(overview).display!=='none';
const within=(t,r)=>r.startMs<=t&&t<r.endMs;
function centerWindow(r){
 span=phone()&&r?Math.min(D,Math.max(5000,Math.ceil((r.endMs-r.startMs)/1000)*1000+2000)):D;
 origin=span===D?0:clamp(Math.round(((r.startMs+r.endMs-span)/2)/1000)*1000,0,D-span);
}
function paint(canvas,from,length,selected,mini=false){
 if(!peaks)return;
 const ratio=window.devicePixelRatio||1,w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 const c=canvas.getContext('2d');
 c.scale(ratio,ratio);
 if(!mini){
  c.fillStyle='#3e535e';c.fillRect(0,Math.floor(h/2),w,1);
  const tick=length<=6000?100:200;
  for(let ms=Math.ceil(from/tick)*tick;ms<=from+length;ms+=tick){
   const x=Math.round((ms-from)*w/length);
   if(ms%1000===0){c.fillStyle='#2a404b';c.fillRect(x,0,1,h)}
   c.fillStyle=ms%1000===0?'#8198a1':'#4c616c';c.fillRect(x,h,1,ms%1000===0?-7:-4);
  }
 }
 const step=mini?2.4:w<500?3:3.6;
 c.lineCap='round';c.lineWidth=step*.59;
 for(let x=step/2;x<w;x+=step){
  const t=from+length*x/w;
  const sample=peaks.peaks[Math.min(peaks.peaks.length-1,Math.floor(t/peaks.intervalMs))];
  const amp=Math.max(.8,sample*(h-5)*.755);
  c.strokeStyle=selected&&within(t,selected)?'#d6fe7d':mini?'#93adba':'#9fc3d5';
  c.beginPath();c.moveTo(x,h/2-amp);c.lineTo(x,h/2+amp);c.stroke();
 }
}
function plot(r){
 paint($('#peaks'),origin,span,r);
 if(phone()){
  paint($('#mini'),0,D,r,true);
  $('#window').style.left=pct(origin,D);$('#window').style.width=pct(span,D);
 }
}
function scale(){
 ruler.replaceChildren();
 const large=parseFloat(getComputedStyle(track).fontSize)>22;
 const step=span<=6000?(large?2000:1000):span<=10000||track.clientWidth>=700?2000:5000;
 const addTick=t=>{
  const n=node('span',t/1000+'s');
  n.style.left=pct(t-origin,span);ruler.append(n);
 };
 addTick(origin);
 for(let t=origin+step;t<origin+span;t+=step){
  if((origin+span-t)*track.clientWidth/span>=(large?85:40))addTick(t);
 }
 addTick(origin+span);
}
function placeBands(){
 const bands=$('#bands');
 bands.replaceChildren();
 for(const r of session.regions){
  if(r.id===view.selectedId||r.endMs<=origin||r.startMs>=origin+span)continue;
  const start=Math.max(r.startMs,origin),end=Math.min(r.endMs,origin+span),width=(end-start)*track.clientWidth/span;
  const b=node('button');b.dataset.id=r.id;
  nameControl(b,'Select '+r.id+' '+r.label+', '+msRange(r));
  b.style.left=pct(start-origin,span);b.style.width=pct(end-start,span);
  if(width>=35)b.append(node('span',r.id));
  b.onclick=e=>{choose(r.id);if(e.detail===0)$('#move').focus({preventScroll:true})};
  bands.append(b);
 }
}
function slider(n,label,now,min,max,text){
 nameControl(n,label+' · Drag or use arrow keys');
 for(const [key,val] of Object.entries({min,max,now,text}))n.setAttribute('aria-value'+key,val);
}
function positionSelection(r){
 selection.hidden=!r;
 if(!r)return;
 const {startMs:start,endMs:end,id}=r,w=track.clientWidth;
 const left=(start-origin)*w/span,right=(end-origin)*w/span;
 selection.style.left=pct(start-origin,span);
 selection.style.width=pct(end-start,span);
 $('#move span').textContent=id;
 selection.dataset.id=id;
 // A narrow interval keeps its center grip. At the ends of the recording
 // the edge grips come forward into the track, inside the touch surface.
 const extra=Math.max(0,30-(right-left))/2;
 $('#left').style.right='calc(100% - '+Math.max(5-extra,16-left)+'px)';
 $('#right').style.left='calc(100% - '+Math.max(5-extra,16-(w-right))+'px)';
 slider($('#left'),'Adjust start of '+id,start,0,end-1,start+' ms');
 slider($('#move'),'Move '+id+' '+r.label,start,0,D-(end-start),msRange(r));
 slider($('#right'),'Adjust end of '+id,end,start+1,D,end+' ms');
}
function spaceLabels(){
 const box=track.getBoundingClientRect(),occupied=[];
 // Give the current grip priority when two intervals coincide.
 for(const label of document.querySelectorAll('#move span, #bands span')){
  label.style.transform='';label.style.visibility='';
 }
 const labels=[$('#move span'),...document.querySelectorAll('#bands span')];
 for(const label of labels){
  const b=label.getBoundingClientRect();
  if(!b.width)continue;
  const starts=[b.left,...occupied.flatMap(rect=>[rect.right+4,rect.left-b.width-4])];
  const start=starts.map(x=>clamp(x,box.left,box.right-b.width))
   .filter(x=>occupied.every(r=>x+b.width<=r.left-3||x>=r.right+3))
   .sort((a,b2)=>Math.abs(a-b.left)-Math.abs(b2-b.left))[0];
  if(start==null||Math.abs(start-b.left)>b.width+8){label.style.visibility='hidden';continue}
  label.style.transform='translateX('+(start-b.left)+'px)';
  occupied.push({left:start,right:start+b.width});
 }
}
function drawWave(){
 if(!session||gesture)return;
 const r=active();
 centerWindow(r);scale();placeBands();plot(r);positionSelection(r);spaceLabels();updateClock();
}
new ResizeObserver(()=>{if(!gesture)drawWave()}).observe(track);
fetch('waveform.json').then(r=>r.json()).then(data=>{peaks=data;drawWave()}).catch(()=>say('Waveform could not load.',true));
function patchFor(r,action,delta){
 return {startMs:r.startMs+(action==='end'?0:delta),endMs:r.endMs+(action==='start'?0:delta)};
}
function paintDrag(clientX){
 const g=gesture;if(!g)return;
 g.x=clientX;
 const delta=Math.round((clientX-g.from)*span/g.rect.width)+origin-g.origin;
 const patch=patchFor(g.before,g.action,delta);
 const ok=valid(patch.startMs,patch.endMs);
 g.patch=ok?patch:null;
 selection.toggleAttribute('data-invalid',!ok);
 const r=ok?{...g.before,...patch}:g.before;
 plot(r);positionSelection(r);spaceLabels();selectionInfo(r);
 if(!ok)$('#times').textContent='Invalid range';
}
function pan(now){
 const g=gesture;
 if(!g)return;
 const speed=g.x<g.rect.left+14?-1:g.x>g.rect.right-14?1:0;
 if(now-g.lastPan>=70&&speed){
  g.lastPan=now;
  const next=clamp(origin+speed*200,0,D-span);
  if(next!==origin){
   origin=next;scale();placeBands();paintDrag(g.x);updateClock();
  }
 }
 edgeFrame=requestAnimationFrame(pan);
}
selection.onpointerdown=e=>{
 const control=e.target.closest('[data-action]');
 if(!control||gesture||!e.isPrimary||e.button!==0)return;
 e.preventDefault();stopPreview();
 control.focus({preventScroll:true});control.setPointerCapture(e.pointerId);
 gesture={before:active(),action:control.dataset.action,id:e.pointerId,rect:track.getBoundingClientRect(),
  x:e.clientX,from:e.clientX,origin,lastPan:performance.now()+230};
 selection.dataset.active=gesture.action;
 if(span<D)edgeFrame=requestAnimationFrame(pan);
};
selection.onpointermove=e=>{
 if(gesture?.id===e.pointerId)paintDrag(e.clientX);
};
function finishDrag(e,commit){
 if(!gesture||gesture.id!==e.pointerId)return;
 if(commit)paintDrag(e.clientX);
 const {before,patch}=gesture;
 gesture=null;cancelAnimationFrame(edgeFrame);
 selection.removeAttribute('data-active');selection.removeAttribute('data-invalid');
 if(commit&&patch)correct(before.id,patch,true);
 selectionInfo(active());drawWave();
}
selection.onpointerup=e=>finishDrag(e,true);
selection.onlostpointercapture=selection.onpointercancel=e=>finishDrag(e,false);
function deltaFor(e,now,min,max){
 const step=e.shiftKey?100:1;
 const change={ArrowLeft:-step,ArrowDown:-step,ArrowRight:step,ArrowUp:step,PageUp:1000,PageDown:-1000,Home:min-now,End:max-now}[e.key];
 if(change===undefined)return;
 e.preventDefault();return change;
}
selection.onkeydown=e=>{
 const b=e.target;
 if(gesture||!b.dataset.action)return;
 const delta=deltaFor(e,+b.getAttribute('aria-valuenow'),+b.getAttribute('aria-valuemin'),+b.getAttribute('aria-valuemax'));
 if(delta===undefined)return;
 const r=active();correct(r.id,patchFor(r,b.dataset.action,delta));
};
function locationMs(e,area,from,length){
 const rect=area.getBoundingClientRect();
 return clamp(Math.round(from+(e.clientX-rect.left)*length/rect.width),0,D);
}
function scrub(area,from,length){
 let pointer;
 area.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('#selection, #bands'))return;
  pointer=e.pointerId;
  area.setPointerCapture(pointer);
  if(area===overview){
   const t=locationMs(e,area,0,D),r=session.regions.find(r=>within(t,r));
   if(r)choose(r.id);
  }
  seekAudio(locationMs(e,area,from(),length()));
 });
 area.addEventListener('pointermove',e=>{
  if(e.pointerId===pointer)seekAudio(locationMs(e,area,from(),length()));
 });
 area.addEventListener('lostpointercapture',()=>pointer=null);
}
scrub(track,()=>origin,()=>span);scrub(overview,()=>0,()=>D);
ruler.onkeydown=e=>{
 const now=Math.round(audio.currentTime*1000),delta=deltaFor(e,now,0,D);
 if(delta!==undefined)seekAudio(clamp(now+delta,0,D));
};
function updateClock(){
 const t=clamp(Math.round(audio.currentTime*1000),0,D);
 $('#time').textContent=clockText(t);
 ruler.setAttribute('aria-valuenow',t);ruler.setAttribute('aria-valuetext',clockText(t));
 $('#overview .head').style.left=pct(t,D);
 const head=$('#track .head');
 head.hidden=t<origin||t>origin+span;head.style.left=pct(t-origin,span);
}
function updateTransport(){
 const playing=!audio.paused;
 icon($('#play'),playing?'pause':'play');
 nameControl($('#play'),playing?'Pause recording':'Play recording');
 icon($('#preview'),previewing?'stop':'preview');
 $('#preview span').textContent=previewing?'Stop':'Preview';
 nameControl($('#preview'),previewing?'Stop preview':active()?'Preview '+active().id+' '+active().label:'Preview region');
}
function stopPreview(atEnd=false){
 if(!previewing)return;
 const end=previewing.endMs;
 previewing=null;audio.pause();
 if(atEnd)audio.currentTime=end/1000;
 updateClock();updateTransport();
}
function seekAudio(t){stopPreview();audio.currentTime=t/1000;updateClock()}
function tick(){
 cancelAnimationFrame(animationFrame);
 if(previewing&&audio.currentTime*1000>=previewing.endMs)stopPreview(true);
 updateClock();
 if(!audio.paused)animationFrame=requestAnimationFrame(tick);
}
function startAudio(){
 audio.play().catch(error=>{
  if(error.name!=='AbortError'){stopPreview();say('Playback failed. Try Play again.',true)}
 });
 updateTransport();tick();
}
audio.onplay=audio.onpause=()=>{updateTransport();tick()};
audio.ontimeupdate=tick;
audio.onended=()=>stopPreview(true);
$('#play').onclick=()=>{
 if(!audio.paused){audio.pause();stopPreview();return}
 if(audio.currentTime*1000>=D)seekAudio(0);startAudio();
};
$('#preview').onclick=()=>{
 if(previewing){stopPreview();return}
 const r=active();if(!r)return;
 previewing=r;audio.currentTime=r.startMs/1000;startAudio();
};
$('#rewind').onclick=()=>seekAudio(0);
$('#sound').onclick=()=>{audio.muted=!audio.muted;if(!audio.volume){audio.volume=1;audio.muted=false}};
$('#volume').oninput=e=>{audio.volume=Number(e.target.value)/100;audio.muted=false};
audio.onvolumechange=()=>{
 const muted=audio.muted||!audio.volume;
 icon($('#sound'),muted?'mute':'sound');nameControl($('#sound'),muted?'Unmute recording':'Mute recording');
 $('#volume').value=muted?0:audio.volume*100;
};
