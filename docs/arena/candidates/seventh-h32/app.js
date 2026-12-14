'use strict';
const key='field-notes:v1', $=s=>document.querySelector(s), clone=x=>JSON.parse(JSON.stringify(x));
const audio=$('#recording'), wave=$('#waveform'), stage=$('#targets'), dialog=$('#editor'), find=$('#find');
const symbols={
 undo:'M9 5 3 11l6 6 M4 11h10a6 6 0 0 1 6 6v2',
 redo:'M15 5l6 6-6 6 M20 11H10a6 6 0 0 0-6 6v2',
 down:'M6 9l6 6 6-6',
 folder:'M3 19V5a1 1 0 0 1 1-1h6l3 3h6a1 1 0 0 1 1 1v2M3 19l2-9h17l-2 9z',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 table:'M3 4h18v16H3zM3 10h18M3 15h18M9 10v10',
 search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 15l6 6',
 move:'M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5',
 leftGrip:'M16 4H8v16h8M12 9v6',rightGrip:'M8 4h8v16H8m4-11v6',
 play:'M7 4v16l13-8z',pause:'M6 5h4v14H6zm8 0h4v14h-4z',stop:'M6 6h12v12H6z',
 preview:'M5 4H2v16h3M19 4h3v16h-3M9 7l7 5-7 5z',
 audio:'M3 6h4m4 0h10M7 4h4v4H7zM3 17h10m4 0h4m-8-2h4v4h-4z',
 add:'M4 12h16m-8-8v16',edit:'M4 20l1-5L16 4q1-1 2 0l2 2q1 1 0 2L9 19zM14 6l4 4',
 seek:'M5 5v14M19 5 9 12l10 7z',remove:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 close:'M6 6l12 12M6 18 18 6'
};
function icon(node,name){
 const fill=['play','pause','stop'].includes(name)?'currentColor':'none';
 node.setAttribute('aria-hidden','true');
 node.innerHTML='<svg viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[name]+'"/></svg>';
}
for(const node of document.querySelectorAll('[data-icon]'))icon(node,node.dataset.icon);
let session, peaks, editing, formBase, opener, notice, drag, preview, frame, deadline;
const total=()=>session.recording.durationMs, region=id=>session.regions.find(r=>r.id===id), selected=()=>region(session.workspace.selectedId);
const percent=ms=>ms/total()*100+'%', range=r=>r.startMs+'–'+r.endMs+' ms';
const fields=['label','start','end','note'], draftKey=()=>editing||'new';
function elapsed(ms){
 ms=Math.round(ms);
 return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')
}
function rowNode(tag,text,cls){
 const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n
}
function say(text){
 const status=$('#status');clearTimeout(notice);status.textContent=text;
 notice=setTimeout(()=>{status.textContent=''},2400);
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(session));return true}
 catch{say('Device storage full. Use Save session to download your work.');return false}
}
function load(data){
 const first=data.regions[0]?.id||null;
 data.workspace={selectedId:first,filter:'',drafts:{},redo:[],...data.workspace};
 session=data;
 if(!selected())session.workspace.selectedId=first;
 find.value=session.workspace.filter;
 $('#session-title').textContent=session.title;
 document.title=session.title+' · Field Notes';
 const track=session.recording;
 $('#summary').textContent=[session.sessionId,track.sampleRate/1000+' kHz',track.channels===1?'Mono':track.channels+' channels'].join('  ·  ');
 $('#duration').textContent=elapsed(total()).split('.')[0];
 $('#seek').max=total();
 render();clock();
 const resume=session.workspace.editing;
 if(resume&&session.workspace.drafts[resume]&&(resume==='new'||region(resume)))edit(resume==='new'?null:resume);
}
function render(){
 const latest=session.history.at(-1), next=session.workspace.redo.at(-1);
 for(const [id,op] of [['undo',latest],['redo',next]]){
  const btn=$('#'+id);btn.disabled=!op;
  btn.title=(id==='undo'?'Undo':'Redo')+(op?' '+op.type+' '+op.id:'');
 }
 $('#add span').textContent=session.workspace.drafts.new?'Resume draft':'Add region';
 renderRows();renderBands();paintWave();
}
function renderRows(){
 const q=find.value.trim().toLocaleLowerCase(), host=$('#regions');
 host.replaceChildren();
 for(const r of session.regions){
  if(q&&![r.id,r.label,r.note,...r.tags].join(' ').toLocaleLowerCase().includes(q))continue;
  const card=rowNode('article','');card.dataset.id=r.id;
  const pick=rowNode('button','','pick'), name=rowNode('span',r.label,'name');
  const pending=session.workspace.drafts[r.id];
  if(pending)name.append(rowNode('span','Draft','draft'));
  pick.title='Select '+r.id+' · '+r.label;
  const times=rowNode('span','','times');
  times.append(rowNode('span',r.startMs,'start'),rowNode('span',r.endMs,'end'));
  pick.append(rowNode('span',r.id,'id'),name,times,rowNode('span',duration(r),'span'),rowNode('span',r.note,'note'));
  pick.onclick=()=>select(r.id,true);
  const actions=rowNode('div','','row-tools');
  for(const [op,title,fn] of [
   ['seek','Seek',()=>{select(r.id,true);seek(r.startMs);say('At '+r.id+' · '+elapsed(r.startMs))}],
   ['edit','Edit',()=>edit(r.id)],['remove','Delete',()=>remove(r.id)]]){
   const b=rowNode('button','','quiet '+op),i=rowNode('i','');
   b.title=(op==='edit'&&pending?'Resume draft for ':title+' ')+r.id;
   b.setAttribute('aria-label',title+' '+r.id);b.dataset.label=title;
   icon(i,op);b.append(i);b.onclick=fn;actions.append(b);
  }
  card.append(pick,actions);host.append(card);
 }
 $('#count').textContent=(q?host.childElementCount+' / ':'')+session.regions.length;
 if(!host.childElementCount){
  const empty=rowNode('p',q?'No matching regions.':'No regions yet.','empty');
  if(q){
   const clear=rowNode('button','Clear search');
   clear.onclick=()=>{find.value='';find.dispatchEvent(new Event('input'));find.focus()};
   empty.append(clear);
  }
  host.append(empty);
 }
 highlight();
}
function duration(r){return ((r.endMs-r.startMs)/1000).toFixed(3)+' s'}
function cardFor(id){return [...$('#regions').querySelectorAll('article')].find(el=>el.dataset.id===id)}
function highlight(){
 for(const card of $('#regions').querySelectorAll('article')){
  const on=card.dataset.id===session.workspace.selectedId;
  card.classList.toggle('selected',on);card.firstChild.setAttribute('aria-pressed',String(on));
 }
}
function showWave(){
 const deck=$('#deck'), rect=deck.getBoundingClientRect();
 if(rect.top<0||rect.bottom>innerHeight)deck.scrollIntoView({block:'start'});
}
function select(id,reveal=false){
 if(selected()?.id!==id){
  stopPreview();session.workspace.selectedId=id;persist();highlight();position(selected());paintWave();
 }
 if(reveal)showWave();
}
function focusResult(id,action='pick'){
 const btn=cardFor(id)?.querySelector('.'+action);
 (btn||(!$('#detail').disabled?$('#detail'):$('#add'))).focus({preventScroll:true});
 if(btn){
  const rect=btn.getBoundingClientRect();
  if(rect.bottom>innerHeight||rect.top<0)btn.scrollIntoView({block:'nearest'});
 }else showWave();
}

// Each 20 ms peak belongs to the recording. Region operations move the annotation only.
function paintWave(r=selected()){
 const canvas=$('#peaks'), width=canvas.clientWidth, height=canvas.clientHeight;
 if(!width||!height)return;
 const ratio=window.devicePixelRatio||1;
 canvas.width=width*ratio;canvas.height=height*ratio;
 const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);
 const step=width>=440?2000:5000, ruler=$('#ruler');
 if(ruler.dataset.step!==String(step)){
  ruler.dataset.step=step;ruler.replaceChildren();
  for(let ms=0;ms<=total();ms+=step)ruler.append(rowNode('span',ms/1000+'s'));
 }
 const mid=height/2;
 for(let ms=0;ms<=total();ms+=250){
  const x=Math.round(ms/total()*width);
  ctx.fillStyle='#43615a';
  ctx.fillRect(x,height-(ms%1000===0?8:4),1,8);
  if(ms%step===0){ctx.fillStyle='#33514c';ctx.fillRect(x,0,1,height)}
 }
 ctx.fillStyle='#496960';ctx.fillRect(0,mid, width,1);
 const pitch=width>=600?3:2;
 const bins=peaks.peaks, unit=total()/peaks.intervalMs/width;
 for(let x=0;x<width;x+=pitch){
  let peak=0;
  for(let i=Math.floor(x*unit);i<Math.min(bins.length,Math.ceil((x+pitch)*unit));i++)peak=Math.max(peak,bins[i]);
  const amp=Math.max(1,Math.round(peak*mid*1.37)), ms=(x+pitch/2)/width*total();
  ctx.fillStyle=r&&ms>=r.startMs&&ms<r.endMs?'#84f4cf':'#abc8c3';
  ctx.fillRect(x,mid-amp,pitch-1,amp*2);
 }
}
function renderBands(){
 const bands=$('#bands'),markers=$('#markers');bands.replaceChildren();markers.replaceChildren();
 for(const r of session.regions){
  const band=rowNode('div','','band');band.dataset.id=r.id;band.style.left=percent(r.startMs);band.style.width=percent(r.endMs-r.startMs);
  const marker=rowNode('button',r.id,'marker');marker.dataset.id=r.id;
  marker.onclick=()=>select(r.id);
  bands.append(band);markers.append(marker);
 }
 position(selected());
}
function position(r){
 const active=Boolean(r), width=wave.clientWidth;
 stage.hidden=$('#selection').hidden=!active;
 $('#preview').disabled=$('#detail').disabled=!active;
 for(const el of $('#bands').children){
  const chosen=el.dataset.id===r?.id;
  el.classList.toggle('chosen',chosen);
  if(chosen){el.style.left=percent(r.startMs);el.style.width=percent(r.endMs-r.startMs)}
 }
 const markers=[...$('#markers').children];
 const ordered=markers.map(el=>{
  const chosen=el.dataset.id===r?.id, row=chosen?r:region(el.dataset.id);
  el.setAttribute('aria-pressed',String(chosen));el.title=row.id+' · '+row.label+' · '+range(row)+' · '+row.note;
  el.setAttribute('aria-label','Select '+el.title);
  return {el,chosen,center:(row.startMs+row.endMs)/2/total()*width};
 });
 // Keep the selected ID visible even when two ranges overlap.
 let used=0;
 const shown=[];
 for(const item of ordered.sort((a,b)=>Number(b.chosen)-Number(a.chosen))){
  item.el.hidden=false;
  item.size=item.el.offsetWidth;
  if(used+item.size>width){item.el.hidden=true;continue}
  used+=item.size+2;shown.push(item);
 }
 let left=0,right=width;
 for(const item of shown.sort((a,b)=>a.center-b.center)){
  item.left=Math.max(left,item.center-item.size/2);
  left=item.left+item.size+2;
 }
 for(const item of shown.reverse()){
  item.left=Math.min(item.left,right-item.size);
  item.el.style.left=(item.left+item.size/2)+'px';
  right=item.left-2;
 }
 if(!active)return;
 const {startMs:a,endMs:b}=r, center=(a+b)/2;
 $('#selection').style.left=percent(a);$('#selection').style.width=percent(b-a);
 const small=width*(b-a)/total()<70||width<540;
 stage.classList.toggle('compact',small);
 for(const [id,value,loc,min,max,title] of [
  ['start',a,a,0,b-1,'Adjust start'],['move',a,center,0,total()-(b-a),'Move region'],['end',b,b,a+1,total(),'Adjust end']]){
  const target=stage.querySelector('[data-handle="'+id+'"]');
  target.style.left='clamp(10px,'+percent(loc)+',calc(100% - 10px))';
  if(id==='move')target.style.width='calc('+percent(b-a)+' - '+(small?0:28)+'px)';
  target.title=title+' '+r.id+' · Drag or use arrows (1 ms, Shift 10 ms)';
  target.setAttribute('aria-label',title+' '+r.id);
  target.setAttribute('aria-valuemin',min);target.setAttribute('aria-valuemax',max);
  target.setAttribute('aria-valuenow',value);target.setAttribute('aria-valuetext',id==='move'?range(r):value+' ms');
 }
 $('#active-id').textContent=r.id;
 $('#active-name').textContent=r.label;$('#active-time').textContent=range(r);
 $('#detail').title='Edit '+r.id+' · '+r.label+' · '+range(r);
 if(!preview)$('#preview').setAttribute('aria-label','Preview '+r.id+' '+r.label);
 const card=cardFor(r.id);
 if(card){card.querySelector('.start').textContent=a;card.querySelector('.end').textContent=b;card.querySelector('.span').textContent=duration(r)}
}
function valid(r){return Number.isInteger(r.startMs)&&Number.isInteger(r.endMs)&&r.startMs>=0&&r.startMs<r.endMs&&r.endMs<=total()}
function shifted(r,part,amount){
 return {...r,startMs:r.startMs+(part==='end'?0:amount),endMs:r.endMs+(part==='start'?0:amount)}
}
function applyDrag(next){
 if(!valid(next)){position(selected());paintWave();say('Range unchanged. Keep start before end within 0–'+total()+' ms.');return}
 const old=region(next.id);
 if(old.startMs===next.startMs&&old.endMs===next.endMs){position(old);paintWave();return}
 saveRegion(next,true);say(next.id+' · '+range(next));
}
stage.addEventListener('pointerdown',e=>{
 const target=e.target.closest('[data-handle]');
 if(!target||drag||!e.isPrimary||e.button!==0)return;
 const before=selected();
 drag={id:e.pointerId,x:e.clientX,part:target.dataset.handle,before,width:wave.getBoundingClientRect().width};
 stage.setPointerCapture(e.pointerId);
 target.focus({preventScroll:true});stopPreview();
});
function requested(x){
 const delta=Math.round((x-drag.x)*total()/drag.width);
 return shifted(drag.before,drag.part,delta)
}
stage.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 const next=requested(e.clientX), result=valid(next)?next:drag.before;
 position(result);paintWave(result);
});
stage.addEventListener('pointerup',e=>{
 if(drag?.id!==e.pointerId)return;
 const next=requested(e.clientX);drag=null;applyDrag(next)
});
function cancelDrag(e){
 if(!drag||e?.pointerId!=null&&e.pointerId!==drag.id)return;
 drag=null;position(selected());paintWave()
}
stage.addEventListener('pointercancel',cancelDrag);
stage.addEventListener('lostpointercapture',cancelDrag);
window.addEventListener('blur',()=>cancelDrag());
stage.addEventListener('keydown',e=>{
 const target=e.target.closest('[data-handle]');if(!target||drag||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Enter'){e.preventDefault();edit(selected().id);return}
 const current=+target.getAttribute('aria-valuenow'), min=+target.getAttribute('aria-valuemin'),max=+target.getAttribute('aria-valuemax');
 const by=e.shiftKey?10:1;
 const diff={ArrowLeft:-by,ArrowRight:by,ArrowUp:by,ArrowDown:-by,PageUp:100,PageDown:-100,Home:min-current,End:max-current}[e.key];
 if(diff===undefined)return;
 e.preventDefault();applyDrag(shifted(selected(),target.dataset.handle,Math.max(min-current,Math.min(max-current,diff))));
});
wave.addEventListener('click',e=>{
 if(e.target.classList.contains('band'))select(e.target.dataset.id);
 else if(e.target===wave)seek(Math.round((e.clientX-wave.getBoundingClientRect().left)/wave.clientWidth*total()));
});


// History keeps the original v1 edit, add and delete records.
function commit(change,id,continuous=false){
 stopPreview();
 session.history.push(change);session.workspace.redo=[];
 session.workspace.selectedId=id;
 if(continuous){
  position(selected());paintWave();$('#undo').disabled=false;$('#undo').title='Undo edit '+id;$('#redo').disabled=true;$('#redo').title='Redo';
 }else render();
 return persist();
}
function saveRegion(after,continuous=false){
 const id=after.id,before=region(id);
 if(!before){
  session.regions.push(after);return commit({type:'add',id,after:clone(after)},id)
 }
 if(['label','startMs','endMs','note'].every(k=>before[k]===after[k])){render();return persist()}
 session.regions[session.regions.indexOf(before)]=after;
 return commit({type:'edit',id,before:clone(before),after:clone(after)},id,continuous);
}
function remove(id){
 const index=session.regions.findIndex(r=>r.id===id),before=clone(session.regions[index]);
 session.regions.splice(index,1);
 const change={type:'delete',id,index,before};
 if(session.workspace.drafts[id]){change.draft=session.workspace.drafts[id];delete session.workspace.drafts[id]}
 const next=selected()?.id||session.regions[Math.min(index,session.regions.length-1)]?.id||null;
 if(commit(change,next))say('Deleted '+id+' · Undo to restore');
 focusResult(next);
}
function undo(redo=false){
 const work=session.workspace;
 const from=redo?work.redo:session.history, to=redo?session.history:work.redo;
 const change=from.pop();if(!change)return;
 stopPreview();to.push(change);
 const {id,type}=change, list=session.regions, index=list.findIndex(r=>r.id===id);
 if(type==='edit')list[index]=clone(redo?change.after:change.before);
 else if(redo?type==='add':type==='delete'){
  list.splice(type==='add'?list.length:change.index,0,clone(redo?change.after:change.before));
  if(change.draft)work.drafts[id]=change.draft;
 }else{
  list.splice(index,1);
  if(work.drafts[id]){change.draft=work.drafts[id];delete work.drafts[id]}
 }
 work.selectedId=region(id)?.id||list[Math.min(index,list.length-1)]?.id||null;
 render();if(persist())say((redo?'Redid ':'Undid ')+type+' · '+id);
 focusResult(work.selectedId);
}

// Store only edited fields. A later move keeps a pending note on its own ID.
function edit(id){
 stopPreview();
 opener=document.activeElement;
 editing=id;
 if(id)select(id);
 const r=region(id), start=Math.min(total()-1,Math.floor(audio.currentTime*1000));
 formBase={label:r?.label||'',start:String(r?.startMs??start),end:String(r?.endMs??Math.min(total(),start+1000)),note:r?.note||''};
 const draft=session.workspace.drafts[draftKey()];
 $('#edit-title').textContent=r?'Edit '+r.id:'Add region';
 for(const k of fields)$('#'+k).value=draft?.[k]??formBase[k];
 $('#draft-state').textContent=draft?'Draft':'';
 $('#error').textContent='';dialog.showModal();$('#label').focus();
 if(draft){session.workspace.editing=draftKey();persist()}
}
function editDraft(){
 const work=session.workspace, draft={};
 for(const k of fields){
  const value=$('#'+k).value;
  if(!editing||value!==formBase[k])draft[k]=value;
 }
 const changed=Object.keys(draft).length>0;
 if(changed){work.drafts[draftKey()]=draft;work.editing=draftKey()}
 else{delete work.drafts[draftKey()];delete work.editing}
 $('#draft-state').textContent=persist()?(changed?'Draft':''):'Storage full';
 $('#error').textContent='';
}
function closeEditor(discard){
 if(discard)delete session.workspace.drafts[draftKey()];
 delete session.workspace.editing;
 dialog.close();persist();render();
 if(opener?.isConnected&&opener!==document.body)opener.focus();
 else if(editing)focusResult(editing,'edit');else $('#add').focus();
}
$('#form').addEventListener('input',editDraft);
$('#form').addEventListener('submit',e=>{
 e.preventDefault();
 const label=$('#label').value.trim(),startMs=$('#start').valueAsNumber,endMs=$('#end').valueAsNumber;
 if(!label||!valid({startMs,endMs})){
  const badStart=!Number.isInteger(startMs)||startMs<0||startMs>=total()||startMs>=endMs;
  $('#error').textContent=!label?'Enter a label.':'Use whole milliseconds from 0 to '+total()+'. Start must be earlier than end.';
  $(!label?'#label':badStart?'#start':'#end').focus();return;
 }
 let id=editing;
 if(!id){
  let n=1;while(region('R'+String(n).padStart(2,'0')))n++;
  id='R'+String(n).padStart(2,'0');
 }
 const after={...(region(id)||{id,tags:[]}),label,startMs,endMs,note:$('#note').value};
 delete session.workspace.drafts[draftKey()];delete session.workspace.editing;
 dialog.close();
 if(saveRegion(after))say('Saved '+id);
 if(opener===$('#detail'))$('#detail').focus();else focusResult(id,editing?'edit':'pick');
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeEditor(false)});
$('#close').onclick=()=>closeEditor(false);
$('#cancel').onclick=()=>closeEditor(true);
$('#detail').onclick=()=>edit(selected().id);
$('#add').onclick=()=>edit(null);
$('#undo').onclick=()=>undo();$('#redo').onclick=()=>undo(true);
find.addEventListener('input',()=>{session.workspace.filter=find.value;renderRows();persist()});

// Both playback modes use the supplied recording and the same playhead.
function playbackUI(){
 const on=!audio.paused, trial=!!preview;
 const action=on?'Pause recording':'Play recording';
 $('#play').setAttribute('aria-label',action);$('#play').title=action+' (Space)';
 icon($('#play i'),on?'pause':'play');
 icon($('#preview i'),trial?'stop':'preview');
 $('#preview span').textContent=trial?'Stop':'Preview';
 $('#preview').setAttribute('aria-label',trial?'Stop preview':'Preview '+(selected()?.id||'region')+' '+(selected()?.label||''));
}
function stopPreview(finish=false){
 if(!preview)return;
 const end=preview.endMs;preview=null;clearTimeout(deadline);
 audio.pause();
 if(finish)audio.currentTime=end/1000;
 playbackUI();clock();
}
function seek(ms){
 stopPreview();audio.currentTime=ms/1000;clock();
}
function clock(){
 const ms=audio.currentTime*1000;
 if(preview&&ms>=preview.endMs){stopPreview(true);return}
 $('#time').textContent=elapsed(ms);$('#seek').value=Math.round(ms);
 $('#seek').setAttribute('aria-valuetext',elapsed(ms));
 $('#playhead').style.left=percent(ms);
}
function tick(){
 clock();if(!audio.paused)frame=requestAnimationFrame(tick);
}
function schedule(){
 clearTimeout(deadline);
 if(!preview||audio.paused)return;
 const remaining=(preview.endMs-audio.currentTime*1000)/audio.playbackRate;
 if(remaining<=1)stopPreview(true);
 else deadline=setTimeout(schedule,remaining);
}
async function play(region=null){
 if(region){preview=region;audio.currentTime=region.startMs/1000}
 else if(audio.ended||audio.currentTime*1000>=total())audio.currentTime=0;
 try{await audio.play();schedule()}
 catch(err){if(err.name!=='AbortError'){stopPreview();say('Playback failed. Try playing the recording again.')}}
}
$('#play').onclick=()=>{if(audio.paused)play();else{stopPreview();audio.pause()}};
$('#preview').onclick=()=>{if(preview)stopPreview();else play(selected())};
$('#seek').oninput=e=>seek(+e.target.value);
audio.addEventListener('play',()=>{playbackUI();cancelAnimationFrame(frame);tick()});
audio.addEventListener('pause',()=>{
 cancelAnimationFrame(frame);
 if(audio.paused){clearTimeout(deadline);preview=null}
 playbackUI();clock();
});
for(const evt of ['timeupdate','seeked','loadedmetadata'])audio.addEventListener(evt,()=>{if(session)clock()});
for(const evt of ['playing','seeked','ratechange'])audio.addEventListener(evt,schedule);
$('#audio-options').onclick=()=>{
 const native=$('#native');native.hidden=!native.hidden;
 $('#audio-options').setAttribute('aria-expanded',String(!native.hidden));
};
document.addEventListener('keydown',e=>{
 if(dialog.open||e.isComposing)return;
 if(e.key==='Escape'){
  cancelDrag();
  if($('#files').getAttribute('aria-expanded')==='true')closeMenu();
 }
 if(drag||e.target.matches('input,textarea,audio'))return;
 if((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='z'){
  e.preventDefault();undo(e.shiftKey);
 }else if(e.code==='Space'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.target.closest('button')){
  e.preventDefault();if(!e.repeat)$('#play').click();
 }
});

// The editable session travels with selection, history, filter and unfinished edits.
function download(name,content,type){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
 closeMenu();
}
const files=$('#files');
function closeMenu(){
 if(files.getAttribute('aria-expanded')==='true'){files.setAttribute('aria-expanded','false');files.focus()}
}
files.onclick=()=>{
 if(files.getAttribute('aria-expanded')==='true')closeMenu();
 else{files.setAttribute('aria-expanded','true');$('#open').focus()}
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.files'))files.setAttribute('aria-expanded','false')});
$('.files').addEventListener('focusout',e=>{
 if(e.relatedTarget&&!$('.files').contains(e.relatedTarget))files.setAttribute('aria-expanded','false');
});
$('#save').onclick=()=>download('field-notes.json',JSON.stringify(session,null,2)+'\n','application/json');
$('#csv').title='Export all saved regions as CSV';
$('#csv').onclick=()=>{
 const columns=['id','label','startMs','endMs','note'];
 const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
 const rows=session.regions.map(r=>columns.map(k=>quote(r[k])).join(','));
 download('field-notes.csv',[columns.join(','),...rows].join('\r\n')+'\r\n','text/csv;charset=utf-8');
};
$('#open').onclick=()=>{closeMenu();$('#file').click()};
$('#file').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  const v=JSON.parse(await f.text());
  if(v.recording?.durationMs!==peaks.durationMs||!Array.isArray(v.regions)||!Array.isArray(v.history)||
    !v.regions.every(r=>typeof r.id==='string'&&typeof r.label==='string'&&typeof r.note==='string'&&Array.isArray(r.tags)&&valid(r)))
   throw new Error();
  stopPreview();audio.pause();audio.currentTime=0;
  load(v);if(persist())say('Opened '+f.name);
 }catch{say('Open a Field Notes JSON session for this recording.')}
 e.target.value='';
});
(async()=>{
 const saved=localStorage.getItem(key);
 const [data,bins]=await Promise.all([saved?JSON.parse(saved):fetch('session.json').then(r=>r.json()),fetch('waveform.json').then(r=>r.json())]);
 peaks=bins;load(data);
 new ResizeObserver(()=>{cancelDrag();position(selected());paintWave()}).observe(wave);
})();
