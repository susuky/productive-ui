'use strict';
const key='field-notes:v1', $=s=>document.querySelector(s), clone=x=>JSON.parse(JSON.stringify(x));
const audio=$('#recording'), modal=$('#editor'), maxMs=20000;
const phone=matchMedia('(max-width:640px)');
let session, editing=null, statusTimer, returnControl, move, peaks, previousScroll;
const ui=()=>session.workspace;
const selected=()=>session.regions.find(r=>r.id===ui().selectedId);
const prior=id=>ui().drafts.find(d=>d.id===id);
const byId=id=>session.regions.find(r=>r.id===id);
const valid=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<b&&b<=maxMs;
const range=r=>r.startMs+'–'+r.endMs+' ms';
const names={edit:'edit',add:'addition',delete:'deletion'};
const drawings={
 undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
 redo:'m15 5 6 6-6 6m5-6H10a6 6 0 0 0-6 6v2',
 open:'M3 18V6c0-1 .6-2 2-2h5l2 3h7a2 2 0 0 1 2 2v2M3 19l3-8h16l-3 9H4z',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 csv:'M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8l-6-6Zm0 0v6h6M8 12h8M8 16h8m-5-4v7',
 restart:'M5 5v14M19 5 8 12l11 7Z',
 play:'M6 4a1 1 0 0 1 1.5-.8l13 8a1 1 0 0 1 0 1.6l-13 8A1 1 0 0 1 6 20Z',
 preview:'M3 5v14M21 5v14M8 6l9 6-9 6Z',
 pause:'M6 4h4v16H6ZM14 4h4v16h-4Z',
 plus:'M5 12h14M12 5v14',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 seek:'M4 4v16M9 6l10 6-10 6Z',
 edit:'m15 5 4 4m-15 7 13-13a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1z',
 delete:'M3 6h18m-12 0V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 close:'M5 5l14 14M5 19 19 5',
 more:'M5 12h.1m6.9 0h.1m6.9 0h.1'
};
function rowNode(tag,text,cls){
 const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n
}
function icon(name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 p.setAttribute('d',drawings[name]);p.setAttribute('fill',['play','pause','restart'].includes(name)?'currentColor':'none');
 p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width',name==='more'?3.8:1.85);
 p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');svg.append(p);return svg
}
function nameButton(button,name,tip=name){
 button.setAttribute('aria-label',name);button.title=tip
}
for(const el of document.querySelectorAll('[data-icon]')){
 if(el.tagName==='BUTTON')nameButton(el,el.getAttribute('aria-label')||el.textContent);
 el.prepend(icon(el.dataset.icon))
}
function say(text){
 clearTimeout(statusTimer);$('#status').textContent=text;
 statusTimer=setTimeout(()=>$('#status').textContent='',3300)
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(session));$('#storage').hidden=true;return true}
 catch{$('#storage').hidden=false;return false}
}
$('#retry').onclick=()=>{if(persist())say('Saved locally')};
function setFilter(value){
 if($('#find').value!==value)$('#find').value=value;
 try{sessionStorage.setItem('field-notes:filter',value)}catch{}
}
function load(value){
 const regions=value.regions;
 if(value.recording?.durationMs!==maxMs||!Array.isArray(regions)||!Array.isArray(value.history)||
    !regions.every(r=>typeof r.id==='string'&&typeof r.label==='string'&&valid(r.startMs,r.endMs)&&typeof r.note==='string'&&Array.isArray(r.tags))||
    new Set(regions.map(r=>r.id)).size!==regions.length)throw Error('Open a valid Field Notes session with regions inside 0–20000 ms.');
 const w=value.workspace??={};
 if(!regions.some(r=>r.id===w.selectedId))w.selectedId=regions[0]?.id??null;
 w.drafts??=[];w.redo??=[];
 session=value
}
const tones=[['#69e2c1','#006556'],['#87cfff','#0a5687'],['#ffc66f','#734500'],['#c0acff','#5d4199'],['#ff9fa6','#8c364a'],['#9ce58d','#286128']];
function tint(r){
 const n=Number(r.id.slice(1))||session.regions.indexOf(r)+1;
 return tones[(n-1)%tones.length]||tones[0]
}
function color(el,r){
 const [tone,ink]=tint(r);
 el.style.setProperty('--tone',tone);el.style.setProperty('--ink',ink)
}
const rows=new Map(),clips=new Map();
function makeRow(r,i){
 const id=r.id,card=rowNode('article',''),pick=rowNode('button','','row');
 card.dataset.id=id;
 const fullName=rowNode('span','','name'),title=rowNode('span',r.label);
 fullName.append(rowNode('span',id,'badge'),title);
 const start=rowNode('span',r.startMs,'start-val'),end=rowNode('span',r.endMs,'end-val');
 const duration=rowNode('span','','duration'),time=rowNode('span','','mobile-time'),note=rowNode('span',r.note,'note');
 pick.append(fullName,start,end,duration,time,note);
 pick.onclick=()=>select(id);
 const more=rowNode('button','','more'),actions=rowNode('div','','actions');
 nameButton(more,'Actions for '+id);more.append(icon('more'));
 actions.id='actions-'+id;
 if(phone.matches){actions.setAttribute('popover','auto');more.popoverTargetElement=actions}
 const item={card,pick,title,fullName,start,end,duration,time,note,more,actions};
 actions.addEventListener('toggle',e=>{
  if(e.newState==='open'){
   const rect=more.getBoundingClientRect();
   actions.style.right='8px';actions.style.top=Math.max(6,Math.min(innerHeight-actions.offsetHeight-6,rect.bottom))+'px'
  }
 });
 for(const [key,label,action] of [['seek','Seek',()=>{select(id);seek(byId(id).startMs);say('At '+id)}],
   ['edit','Edit',()=>{select(id);edit(id)}],['delete','Delete',()=>remove(id)]]){
  const btn=rowNode('button','',key);btn.append(icon(key),rowNode('span',label));
  nameButton(btn,label+' '+id);item[key]=btn;
  btn.onclick=()=>{if(actions.matches(':popover-open'))actions.hidePopover();action()};
  actions.append(btn)
 }
 card.append(pick,more,actions);$('#regions').append(card);rows.set(id,item);
 const clip=rowNode('button','','clip');clip.dataset.id=id;clip.dataset.mode='move';clip.append(rowNode('span',id));
 bindGesture(clip);$('#clips').append(clip);clips.set(id,clip)
}
function values(r){
 const item=rows.get(r.id);
 item.start.textContent=r.startMs;item.end.textContent=r.endMs;
 item.duration.textContent=((r.endMs-r.startMs)/1000).toFixed(3)+' s';
 item.time.textContent=range(r);
 item.pick.title='Select '+r.id+' · '+range(r);
 if(r.id===ui().selectedId)$('#inspect .range').textContent=range(r)
}
function filter(){
 const q=$('#find').value.trim().toLocaleLowerCase();let count=0;
 for(const r of session.regions){
  const match=[r.id,r.label,r.note,...r.tags].join(' ').toLocaleLowerCase().includes(q);
  rows.get(r.id).card.hidden=!match;
  if(match)count++
 }
 const total=session.regions.length;
 $('#summary').textContent=q?count+'/'+total:total;
 $('#empty').hidden=!!count;
 $('#empty').firstChild.textContent=total?'No matching regions. ':'No regions yet. ';
 $('#clear').hidden=!q;
 nameButton($('#save'),'Save session','Download JSON · all '+total+' regions, history and drafts');
 nameButton($('#csv'),'Export CSV','Export all '+total+' saved regions as CSV')
}
function render(){
 $('#session-title').textContent=session.title;
 const rec=session.recording;
 $('#audio-meta').textContent=[session.sessionId,rec.sampleRate/1000+' kHz',rec.channels===1?'Mono':'Stereo'].join('   ·   ');
 for(const [id,item] of rows){
  if(!byId(id)){item.card.remove();rows.delete(id);clips.get(id).remove();clips.delete(id)}
 }
 session.regions.forEach((r,i)=>{
  if(!rows.has(r.id))makeRow(r,i);
  const item=rows.get(r.id),on=r.id===ui().selectedId;
  // Keep the native element (and keyboard focus) across changes of selection.
  if($('#regions').children[i]!==item.card)$('#regions').insertBefore(item.card,$('#regions').children[i]);
  item.title.textContent=r.label;item.note.textContent=r.note;item.card.classList.toggle('chosen',on);
  item.pick.setAttribute('aria-pressed',on);
  const draft=prior(r.id),tag=item.fullName.querySelector('.draft');
  if(draft&&!tag)item.fullName.append(rowNode('span','Draft','draft'));
  if(!draft)tag?.remove();
  nameButton(item.edit,'Edit '+r.id,draft?'Continue draft for '+r.id:'Edit '+r.id);
  color(item.card,r);color(clips.get(r.id),r);values(r);
 });
 for(const [cmd,stack] of [['Undo',session.history],['Redo',ui().redo]]){
  const btn=$('#'+cmd.toLowerCase()),op=stack.at(-1);btn.disabled=!op;
  nameButton(btn,op?cmd+' '+names[op.type]+' '+op.id:cmd)
 }
 const addText=prior(null)?'Resume draft':'Add region';
 $('#add span').textContent=addText;nameButton($('#add'),addText);
 $('#add').classList.toggle('pending',!!prior(null));
 const r=selected();
 $('#inspect').hidden=!r;$('#preview').disabled=!r;
 if(r){
  color($('#inspect'),r);$('#inspect .badge').textContent=r.id;$('#inspect strong').textContent=r.label;
  $('#inspect').title='Edit selected '+r.id+' '+r.label+' '+range(r)
 }
 filter();transport();draw()
}
function select(id){
 if(ui().selectedId===id)return;
 if(previewing)stop();
 ui().selectedId=id;persist();render()
}
function nextTo(index){return session.regions[Math.min(index,session.regions.length-1)]?.id??null}
function commit(op){
 session.history.push(op);ui().redo=[];if(previewing)stop();
 if(op.type!=='delete')ui().selectedId=op.id;
 const saved=persist();render();return saved
}
function change(before,after){
 if(!valid(after.startMs,after.endMs))return false;
 const i=session.regions.findIndex(r=>r.id===before.id);
 session.regions[i]=after;
 return commit({type:'edit',id:before.id,before:clone(before),after:clone(after)})
}
function focusRow(id,action='pick'){
 const row=rows.get(id);
 if(row&&!row.card.hidden)row[phone.matches&&action==='edit'?'more':action].focus({preventScroll:true});
 else $('#find').focus({preventScroll:true})
}
function remove(id){
 const index=session.regions.findIndex(r=>r.id===id),before=clone(byId(id)),draft=prior(id);
 session.regions.splice(index,1);clearDraft(id);
 if(ui().selectedId===id)ui().selectedId=nextTo(index);
 commit({type:'delete',id,index,before,...(draft?{draft}:{})});focusRow(nextTo(index));say('Deleted '+id)
}
function undo(redo=false){
 const from=redo?ui().redo:session.history,to=redo?session.history:ui().redo;
 const op=from.pop();if(!op)return;
 const id=op.id,index=session.regions.findIndex(r=>r.id===id);
 if(previewing)stop();
 if(op.type==='edit'){
  session.regions[index]=clone(redo?op.after:op.before);ui().selectedId=id
 }else if((op.type==='add')===redo){
  session.regions.splice(op.index??session.regions.length,0,clone(redo?op.after:op.before));
  ui().selectedId=id;if(op.draft)ui().drafts.push(op.draft)
 }else{
  op.draft=prior(id);clearDraft(id);session.regions.splice(index,1);
  if(ui().selectedId===id)ui().selectedId=nextTo(index)
 }
 to.push(op);persist();render();say((redo?'Redid ':'Undid ')+op.type+' '+id);
 if(document.activeElement===document.body)focusRow(ui().selectedId)
}
function clearDraft(id){ui().drafts=ui().drafts.filter(d=>d.id!==id)}
const fields=['label','start','end','note'];
let base;
function edit(id){
 editing=id;const r=byId(id);
 const now=Math.min(maxMs-1,Math.floor(audio.currentTime*1000));
 base={label:r?.label??'',start:String(r?.startMs??now),end:String(r?.endMs??Math.min(maxMs,now+1000)),note:r?.note??''};
 const draft=prior(id);
 $('#edit-title').textContent=r?'Edit '+r.id:'Add region';
 for(const k of fields)$('#'+k).value=draft?.fields[k]??base[k];
 $('#error').textContent='';returnControl=document.activeElement;previousScroll=scrollY;
 modal.showModal();$('#label').focus()
}
$('#form').oninput=()=>{
 const updated={};let dirty=false;
 for(const k of fields){
  const v=$('#'+k).value;
  if(v!==base[k])dirty=true;
  if(v!==base[k]||editing===null)updated[k]=v
 }
 clearDraft(editing);
 if(dirty)ui().drafts.push({id:editing,fields:updated});
 $('#error').textContent=persist()?'':'Draft is open. Local storage is full.'
};
function closeEditor(saveDraft){
 if(!saveDraft){clearDraft(editing);persist()}
 modal.close();render();
 if(returnControl===$('#inspect')||editing===null)returnControl?.focus({preventScroll:true});
 else focusRow(editing,'edit');
 scrollTo(0,previousScroll);
 if(saveDraft&&prior(editing)&&$('#storage').hidden)say('Kept '+(editing??'new region')+' draft')
}
$('#close').onclick=()=>closeEditor(true);
$('#cancel').onclick=()=>closeEditor(false);
modal.oncancel=e=>{e.preventDefault();closeEditor(true)};
$('#form').onsubmit=e=>{
 e.preventDefault();
 const label=$('#label').value.trim(),start=$('#start').valueAsNumber,end=$('#end').valueAsNumber,note=$('#note').value;
 if(!label||!valid(start,end)){
  const badStart=!Number.isInteger(start)||start<0||start>=maxMs;
  $('#error').textContent=!label?'Enter a label.':end<=start?'End must be after start.':'Use whole milliseconds from 0 to 20000.';
  $(!label?'#label':badStart?'#start':'#end').focus();return
 }
 const r=byId(editing);
 const update={label,startMs:start,endMs:end,note};
 clearDraft(editing);
 let id=editing,saved;
 if(r){
  if(Object.keys(update).some(k=>r[k]!==update[k]))saved=change(r,{...r,...update});
  else saved=persist()
 }else{
  let n=1;while(byId('R'+String(n).padStart(2,'0')))n++;
  id='R'+String(n).padStart(2,'0');const after={id,...update,tags:[]};
  session.regions.push(after);saved=commit({type:'add',id,after:clone(after)})
 }
 modal.close();render();focusRow(id,'edit');
 if(saved)say('Saved '+id+' · '+range(byId(id)))
};
$('#add').onclick=()=>edit(null);
$('#inspect').onclick=()=>edit(ui().selectedId);
$('#undo').onclick=()=>undo();$('#redo').onclick=()=>undo(true);
$('#find').oninput=e=>{setFilter(e.target.value);filter()};
$('#clear').onclick=()=>{setFilter('');filter();$('#find').focus()};
function download(name,content,type){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)
}
$('#save').onclick=()=>{
 download('field-notes.json',JSON.stringify(session,null,2)+'\n','application/json');
 say('Session JSON · all '+session.regions.length+' regions and history')
};
$('#csv').onclick=()=>{
 const keys=['id','label','startMs','endMs','note'];
 const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
 const lines=session.regions.map(r=>keys.map(k=>quote(r[k])).join(','));
 download('field-notes.csv',[keys.join(','),...lines].join('\r\n')+'\r\n','text/csv;charset=utf-8');
 say('CSV · all '+lines.length+' saved regions')
};
$('#open').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  load(JSON.parse(await f.text()));stop();audio.currentTime=0;setFilter('');
  persist();render();say('Opened '+f.name)
 }catch(err){say(err.message)}
 e.target.value=''
};
phone.addEventListener('change',()=>{
 for(const {actions,more} of rows.values()){
  actions.toggleAttribute('popover',phone.matches);
  more.popoverTargetElement=phone.matches?actions:null
 }
});

// One audio element owns both the full transport and the bounded preview.
let previewing=false,frame=0,timer=0;
const timeLabel=ms=>'00:'+String(Math.floor(ms/1000)).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
function clock(){
 const ms=Math.round(audio.currentTime*1000);
 $('#playhead').style.left=ms/maxMs*100+'%';
 $('#scrub').value=ms;$('#scrub').setAttribute('aria-valuetext',timeLabel(ms));
 $('#time').classList.toggle('dragging',!!move?.active);
 $('#time').textContent=move&&move.active?range(move.next):timeLabel(ms)
}
function transport(){
 const r=selected(),playing=!audio.paused;
 nameButton($('#play'),playing?'Pause recording':'Play recording');
 $('#play').replaceChildren(icon(playing?'pause':'play'));
 const label=previewing?'Stop':'Preview',id=r?.id??'';
 $('#preview').replaceChildren(icon(previewing?'pause':'preview'),label+(innerWidth<=640&&r?' '+id:''));
 nameButton($('#preview'),label+' '+id, r?label+' '+id+' · '+range(r):'Select a region to preview');
 $('#preview').setAttribute('aria-pressed',previewing);
 clock()
}
function stop(at){
 cancelAnimationFrame(frame);clearTimeout(timer);previewing=false;
 audio.pause();if(at!==undefined)audio.currentTime=at/1000;
 transport()
}
function checkEnd(){
 if(!previewing)return;
 const end=selected().endMs,remaining=end-audio.currentTime*1000;
 if(remaining<=1){stop(end);return}
 clearTimeout(timer);timer=setTimeout(checkEnd,Math.max(1,remaining))
}
function tick(){
 if(previewing&&audio.currentTime*1000>=selected().endMs){stop(selected().endMs);return}
 clock();if(!audio.paused)frame=requestAnimationFrame(tick)
}
async function play(region){
 if(region){audio.currentTime=region.startMs/1000;previewing=true}
 else if(audio.ended||audio.currentTime>=20)audio.currentTime=0;
 try{
  await audio.play();transport();cancelAnimationFrame(frame);tick();if(region)checkEnd()
 }catch(e){if(e.name!=='AbortError'){stop();say('Could not play '+session.recording.file)}}
}
function seek(ms){
 if(previewing)stop();
 audio.currentTime=ms/1000;clock()
}
audio.onended=()=>stop(maxMs);
audio.ontimeupdate=()=>{if(previewing&&audio.currentTime*1000>=selected().endMs)stop(selected().endMs);else clock()};
$('#play').onclick=()=>audio.paused?play():stop();
$('#preview').onclick=()=>previewing?stop():play(selected());
$('#rewind').onclick=()=>seek(0);
$('#scrub').oninput=e=>seek(e.target.valueAsNumber);
$('#track').onclick=e=>{
 if(e.target!==$('#track'))return;
 const rect=e.target.getBoundingClientRect();seek(Math.round((e.clientX-rect.left)/rect.width*maxMs))
};

// Every shape and hit area uses the same projection of milliseconds onto this track.
const track=$('#track'),startHandle=$('#trim-start'),endHandle=$('#trim-end');
const px=n=>n+'px';
let lastWidth=0;
function draw(){
 if(!session||!peaks)return;
 const width=track.clientWidth,height=track.clientHeight,dpr=devicePixelRatio;
 if(!width)return;
 const canvas=$('#peaks'),ctx=canvas.getContext('2d');
 const x=ms=>width*ms/maxMs;
 const active=move?.next||selected();
 const records=session.regions.filter(r=>r.id!==active?.id);
 if(active)records.push(active);
 if(width!==lastWidth){
  lastWidth=width;$('#ruler').replaceChildren();
  for(let t=0;t<=20;t+=width<640?5:2){
   const tick=rowNode('span','0:'+String(t).padStart(2,'0'));
   tick.style.left=t*5+'%';$('#ruler').append(tick)
  }
 }
 canvas.width=width*dpr;canvas.height=height*dpr;ctx.scale(dpr,dpr);
 for(let i=0;i<=40;i++){
  ctx.fillStyle=i%2?'#ffffff0a':'#ffffff19';
  ctx.fillRect(Math.floor(i*width/40),0,1,height)
 }
 ctx.fillStyle='#ffffff20';ctx.fillRect(0,Math.floor(height/2),width,1);
 const pitch=width<520?2.5:3.25;
 for(let p=0;p<width;p+=pitch){
  const i=Math.floor(p/width*peaks.length),j=Math.max(i+1,Math.floor((p+pitch)/width*peaks.length));
  let peak=0;for(let k=i;k<Math.min(j,peaks.length);k++)peak=Math.max(peak,peaks[k]);
  const ms=(p+pitch/2)*maxMs/width;
  const sound=records.findLast(r=>ms>=r.startMs&&ms<r.endMs);
  const size=Math.max(2,peak*(height-49)/.60);
  ctx.fillStyle=sound?tint(sound)[0]:'#94aabd';
  ctx.fillRect(p,(height-size)/2,pitch*.64,size)
 }
 for(const r of records){
  const el=clips.get(r.id),on=r.id===active?.id,w=x(r.endMs-r.startMs);
  const hit=Math.max(w,width<640?40:32),extra=(hit-w)/2;
  el.style.left=px(x(r.startMs)-extra);el.style.width=px(hit);el.style.setProperty('--inset',px(extra));
  el.setAttribute('aria-pressed',on);
  el.style.setProperty('--shift',x(r.startMs)<16?'10px':'0px');
  el.style.setProperty('--limit',px(width-x(r.startMs)+extra-2));
  nameButton(el,'Move '+r.id+' '+r.label+', '+range(r),r.id+' · '+r.label+' · '+range(r)+' · Drag or use ← → to move');
  el.firstChild.hidden=records.some(other=>other.id!==r.id&&other===active&&Math.abs(x(other.startMs+other.endMs-r.startMs-r.endMs)/2)<27)
 }
 for(const handle of [startHandle,endHandle]){
  handle.hidden=!active;
  if(!active)continue;
  const left=handle===startHandle,pos=x(left?active.startMs:active.endMs);
  const edge=left?pos<16:pos>width-16;
  handle.style.left=px(edge?pos-19:left?pos-36:pos-2);handle.classList.toggle('edge',edge);
  const text='Adjust '+(left?'start':'end')+' of '+active.id;
  nameButton(handle,text,text+' · '+(left?active.startMs:active.endMs)+' ms · ← → 10 ms · Shift 100 ms · Alt 1 ms');
  color(handle,active)
 }
}
function offset(before,mode,delta){
 const startMs=before.startMs+(mode==='end'?0:delta);
 const endMs=before.endMs+(mode==='start'?0:delta);
 if(!valid(startMs,endMs))return null;
 return {...before,startMs,endMs}
}
function keyboardMove(e){
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();
 const el=e.currentTarget,mode=el.dataset.mode;
 if(mode==='move')select(el.dataset.id);
 const r=selected();if(!r)return;
 let delta=(e.shiftKey?100:e.altKey?1:10)*(e.key==='ArrowLeft'?-1:1);
 if(e.key==='Home')delta=mode==='end'?r.startMs-r.endMs+1:-r.startMs;
 if(e.key==='End')delta=mode==='start'?r.endMs-r.startMs-1:maxMs-r.endMs;
 const after=offset(r,mode,delta);
 if(!after){say('Keep start before end, inside 0–20000 ms.');return}
 if(delta){change(r,after);say(r.id+' · '+range(after))}
}
function bindGesture(el){
 el.onkeydown=keyboardMove;
 el.onclick=e=>{
  e.stopPropagation();
  if(el.dataset.mode==='move')select(el.dataset.id);
  else if(!e.detail)edit(ui().selectedId)
 };
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||move)return;
  if(el.dataset.mode==='move')select(el.dataset.id);
  const before=selected();if(!before)return;
  if(previewing)stop();
  el.setPointerCapture(e.pointerId);
  move={el,pointer:e.pointerId,x:e.clientX,width:track.clientWidth,before,next:before,mode:el.dataset.mode,active:false};
  if(e.pointerType==='mouse')el.focus({preventScroll:true})
 };
 el.onpointermove=e=>{
  if(!move||move.pointer!==e.pointerId)return;
  const diff=e.clientX-move.x;
  if(!move.active&&Math.abs(diff)<3)return;
  move.active=true;
  const next=offset(move.before,move.mode,Math.round(diff*maxMs/move.width));
  move.invalid=!next;move.next=next||move.before;
  values(move.next);draw();clock()
 };
 el.onpointerup=e=>{
  if(!move||move.pointer!==e.pointerId)return;
  el.onpointermove(e);
  const {before,next,active,invalid}=move;
  move=null;
  if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
  if(!active)return;
  if(invalid){render();say('Unchanged · keep start before end within 0–20000 ms.');return}
  if(before.startMs===next.startMs&&before.endMs===next.endMs){render();return}
  change(before,next);say(next.id+' · '+range(next))
 };
 el.onlostpointercapture=el.onpointercancel=e=>{if(move?.pointer===e.pointerId)cancelMove()}
}
function cancelMove(){
 if(!move)return;
 const {el,pointer}=move;move=null;
 if(el.hasPointerCapture(pointer))el.releasePointerCapture(pointer);
 render()
}
bindGesture(startHandle);bindGesture(endHandle);
document.addEventListener('keydown',e=>{
 if(e.isComposing||modal.open||e.target.matches('input,textarea,[contenteditable]'))return;
 if(e.key==='Escape')cancelMove();
 if(move)return;
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();undo(e.shiftKey||e.key.toLowerCase()==='y')
 }else if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();$('#play').click()}
});
window.addEventListener('resize',()=>{if(session){cancelMove();transport();draw()}});
(async()=>{
 const saved=localStorage.getItem(key);
 const initial=saved?JSON.parse(saved):await(await fetch('session.json')).json();
 peaks=(await(await fetch('waveform.json')).json()).peaks;
 load(initial);
 try{$('#find').value=sessionStorage.getItem('field-notes:filter')||''}catch{}
 render()
})();
