'use strict';
const $=selector=>document.querySelector(selector);
const key='field-notes:v1', audio=$('#recording'), modal=$('#editor');
const icons={
 open:'M3 18V5h7l2 3h7v2M3 19l3-8h16l-3 8H3Z',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 csv:'M5 3h10l4 4v14H5ZM14 3v5h5M8 12h8M8 16h8M12 12v4',
 undo:'M4 10h10a6 6 0 0 1 0 12h-3M9 5l-5 5 5 5',
 redo:'M20 10H10a6 6 0 0 0 0 12h3M15 5l5 5-5 5',
 search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l5 5',
 add:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5 5 19',
 seek:'M4 5v14M8 12h12m-5-5 5 5-5 5',
 edit:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4',
 delete:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 preview:'M3 5v14M21 5v14M8 6l9 6-9 6Z',
 rewind:'M5 5v14m14-14L8 12l11 7Z',
 play:'M6 4 20 12 6 20Z',pause:'M6 5h4v14H6Zm8 0h4v14h-4Z',
 stop:'M5 5h14v14H5Z',
 sound:'M3 9v6h4l5 4V5L7 9ZM16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14',
 mute:'M3 9v6h4l5 4V5L7 9ZM16 9l6 6m0-6-6 6'
};
function icon(el,name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('width','19');svg.setAttribute('height','19');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');
 for(const [k,v] of Object.entries({d:icons[name],fill:['play','pause','stop'].includes(name)?'currentColor':'none',stroke:'currentColor','stroke-width':1.85,'stroke-linejoin':'round','stroke-linecap':'round'}))path.setAttribute(k,v);
 svg.append(path);
 el.querySelector('svg')?.remove();el.prepend(svg);el.dataset.icon=name;
}
document.querySelectorAll('[data-icon]').forEach(n=>icon(n,n.dataset.icon));
function node(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
function nameControl(el,label){el.title=label;el.setAttribute('aria-label',label)}
function button(name,label,fn){
 const el=node('button');el.type='button';icon(el,name);nameControl(el,label);
 el.onclick=fn;return el;
}
const D=20000;
const msRange=r=>r.startMs+'–'+r.endMs+' ms';
const valid=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<b&&b<=D;
let session,view,editing,draftBase,trigger,statusTimer,persistError=false;
const region=id=>session.regions.find(r=>r.id===id);
const active=()=>region(view.selectedId);
const draftKey=id=>id==null?'new':'region:'+id;
const draft=id=>view.drafts[draftKey(id)];
function say(text='',error=false){
 if(persistError&&!error)return;
 clearTimeout(statusTimer);
 const n=$('#status');n.toggleAttribute('data-error',error);n.toggleAttribute('data-quiet',!text);
 n.textContent=text||'Saved locally';
 if(text&&!error)statusTimer=setTimeout(()=>say(),3500);
}
function persist(message){
 try{
  localStorage.setItem(key,JSON.stringify(session));
  persistError=false;$('#retry').hidden=true;
  if(message!==undefined||$('#status').hasAttribute('data-error'))say(message);
  return true;
 }catch{
  persistError=true;$('#retry').hidden=false;say('Local save failed.',true);return false;
 }
}
$('#retry').onclick=()=>persist('Saved locally');
function loadSession(data,isFile=false){
 if(!data.recording||data.recording.durationMs!==D||!Array.isArray(data.regions)||!Array.isArray(data.history)||
   !data.regions.every(r=>r&&typeof r.id==='string'&&typeof r.label==='string'&&typeof r.note==='string'&&Array.isArray(r.tags)&&valid(r.startMs,r.endMs))){
  throw Error('Choose a Field Notes session with valid regions from 0 to 20,000 ms.');
 }
 stopPreview();audio.pause();audio.currentTime=0;
 session=data;
 view=session.workspace={drafts:{},redo:[],filter:'',...session.workspace};
 if(!active())view.selectedId=session.regions[0]?.id??null;
 if(isFile)view.filter='';
 $('#find').value=view.filter;
 $('#session-title').textContent=session.title;
 $('#summary').textContent=[session.sessionId,(session.recording.sampleRate/1000)+' kHz',session.recording.channels===1?'Mono':'Stereo'].filter(Boolean).join('  ·  ');
 render();
}
function selectionInfo(r){
 $('#active-id').textContent=r?.id??'';
 $('#active-name').textContent=r?.label??'No regions';
 $('#times').textContent=r?msRange(r):'';
 $('#length').textContent=r?((r.endMs-r.startMs)/1000).toFixed(3)+' s':'';
 $('#length').hidden=!r;
 $('#preview').disabled=$('#edit').disabled=!r;
 nameControl($('#edit'),r?'Edit '+r.id+' '+r.label:'Edit region');
 if(!previewing)nameControl($('#preview'),r?'Preview '+r.id+' '+r.label:'Preview region');
}
function historyUI(){
 for(const [id,items] of [['undo',session.history],['redo',view.redo]]){
  const b=$('#'+id), last=items.at(-1);
  b.disabled=!last;
  nameControl(b,(id==='undo'?'Undo':'Redo')+(last?' '+last.type+' '+last.id:''));
 }
}
function markSelection(){
 for(const el of $('#regions').children){
  if(!el.dataset.id)continue;
  const chosen=el.dataset.id===view.selectedId;
  el.toggleAttribute('data-active',chosen);el.querySelector('.row').setAttribute('aria-pressed',chosen);
 }
 selectionInfo(active());
}
function renderRows(){
 const q=$('#find').value.trim().toLocaleLowerCase(),host=$('#regions');
 host.replaceChildren();
 for(const r of session.regions){
  if(q&&![r.id,r.label,r.note,...r.tags,msRange(r)].join(' ').toLocaleLowerCase().includes(q))continue;
  const card=node('article');card.dataset.id=r.id;
  const row=node('button',null,'row'),label=node('span',r.label,'name');
  if(draft(r.id))label.append(node('span','Draft','draft'));
  if(r.tags.length)label.append(node('span',r.tags.join(' · '),'tag'));
  row.append(node('span',r.id,'id'),label,node('span',msRange(r),'meta'),node('span',r.note,'note'));
  row.onclick=()=>choose(r.id,true);
  const actions=node('div',null,'actions');
  const seek=button('seek','Seek to '+r.id,()=>{choose(r.id,true);seekAudio(r.startMs)});
  const editBtn=button('edit','Edit '+r.id,()=>edit(r.id,editBtn));
  const del=button('delete','Delete '+r.id,()=>remove(r.id));
  seek.append(node('span','Seek'));editBtn.append(node('span','Edit'));del.className='icon';
  actions.append(seek,editBtn,del);card.append(row,actions);host.append(card);
 }
 const total=session.regions.length,found=host.childElementCount;
 $('#count').textContent=q?found+' / '+total:total;
 $('#find').placeholder=innerWidth<=375?'Find regions':innerWidth<=760?'Find in '+total+' regions':'Find a region';
 if(!found)host.append(node('p',total?'No matching regions.':'Add a region at the playhead.','empty'));
 $('#add > span').firstChild.nodeValue=draft(null)?'Draft':'Add';
 nameControl($('#add'),draft(null)?'Add region · Resume draft':'Add region');
 markSelection();
}
function render(){
 historyUI();renderRows();drawWave();
}
function choose(id,show=false){
 stopPreview();view.selectedId=id;markSelection();persist();drawWave();
 if(show&&matchMedia('(max-width:760px)').matches){
  const desk=$('.desk');
  if(desk.getBoundingClientRect().top<0)desk.scrollIntoView({block:'start'});
  const row=$('article[data-active]');
  if(row){
   const overflow=row.getBoundingClientRect().bottom-innerHeight+4;
   if(overflow>0){
    const overviewTop=$('#overview').getBoundingClientRect().top;
    const target=overflow<=overviewTop?overviewTop:$('#track').getBoundingClientRect().top;
    window.scrollBy(0,Math.max(0,target-4));
   }
  }
 }
}
function focusResult(id,preferred){
 let row=Array.from($('#regions').children).find(a=>a.dataset.id===id);
 let dest=preferred?.isConnected&&!preferred.disabled?preferred:row?.querySelector('.row')||(!$('#edit').disabled?$('#edit'):$('#add'));
 dest.focus({preventScroll:true});
 const b=dest.getBoundingClientRect();
 if(b.bottom<0||b.top>innerHeight)dest.scrollIntoView({block:'nearest'});
}
// The original history entries stay native. Editing replaces one record so
// each before/after snapshot stays independent of subsequent changes.
function apply(change,forward){
 const {type,id,index,before,after}=change;
 const i=session.regions.findIndex(r=>r.id===id);
 if(type==='edit')session.regions[i]=forward?after:before;
 else if((type==='add')===forward){
  session.regions.splice(index??session.regions.length,0,forward?after:before);
  if(change.pending)view.drafts[draftKey(id)]=change.pending;
 }else{
  if(draft(id))change.pending=draft(id);
  delete view.drafts[draftKey(id)];session.regions.splice(i,1);
 }
 view.selectedId=region(id)?id:session.regions[Math.max(i,0)]?.id??session.regions.at(-1)?.id??null;
}
function commit(change,message,stay=false){
 stopPreview();
 apply(change,true);session.history.push(change);view.redo.length=0;
 persist(message);historyUI();renderRows();
 if(!stay)drawWave();
}
function correct(id,patch,stay=false){
 const before=region(id),after={...before,...patch};
 if(!valid(after.startMs,after.endMs)||Object.keys(patch).every(k=>before[k]===after[k]))return false;
 commit({type:'edit',id,before,after},'Saved '+id,stay);return true;
}
function remove(id){
 const index=session.regions.findIndex(r=>r.id===id);
 commit({type:'delete',id,index,before:region(id)},'Deleted '+id);
 focusResult(view.selectedId);
}
function historyAction(forward){
 const from=forward?view.redo:session.history,to=forward?session.history:view.redo;
 const ch=from.pop();if(!ch)return;
 stopPreview();apply(ch,forward);to.push(ch);
 persist((forward?'Redid ':'Undid ')+ch.type+' '+ch.id);render();
 focusResult(view.selectedId,document.activeElement?.matches('button')?document.activeElement:null);
}
$('#undo').onclick=()=>historyAction(false);$('#redo').onclick=()=>historyAction(true);
$('#find').oninput=e=>{view.filter=e.target.value;renderRows();persist()};
const fields=['label','start','end','note'];
function edit(id,opener){
 trigger=opener;editing=id;
 if(id!=null&&id!==view.selectedId)choose(id);
 const r=region(id),at=Math.min(D-1,Math.floor(audio.currentTime*1000));
 draftBase={label:r?.label??'',start:String(r?.startMs??at),end:String(r?.endMs??Math.min(at+1000,D)),note:r?.note??''};
 $('#edit-title').textContent=r?'Edit '+r.id:'Add region';
 $('#delete').hidden=!r;
 $('#error').textContent='';
 for(const field of fields)$('#'+field).value=draft(id)?.[field]??draftBase[field];
 $('#discard').hidden=!draft(id);
 modal.showModal();$('#label').focus();
}
function updateDraft(){
 const values={};
 for(const field of fields){
  const value=$('#'+field).value;
  if(value!==draftBase[field]||editing===null)values[field]=value;
 }
 if(Object.keys(values).length)view.drafts[draftKey(editing)]=values;
 else delete view.drafts[draftKey(editing)];
 $('#discard').hidden=!draft(editing);
 $('#error').textContent=persist()?'':'Local save failed. Keep this editor open and retry Save region.';
}
function closeEditor(discard=false){
 if(discard){delete view.drafts[draftKey(editing)];persist()}
 modal.close();renderRows();
 focusResult(editing,trigger?.isConnected?trigger:null);
}
$('#form').oninput=updateDraft;
$('#form').onsubmit=e=>{
 e.preventDefault();
 const label=$('#label').value.trim(),startMs=$('#start').valueAsNumber,endMs=$('#end').valueAsNumber,note=$('#note').value;
 if(!label||!valid(startMs,endMs)){
  $('#error').textContent=!label?'Enter a label.':'Use whole milliseconds from 0 to 20,000. Start must come before end.';
  $(!label?'#label':!Number.isInteger(startMs)||startMs<0||startMs>=D?'#start':'#end').focus();return;
 }
 if(persistError&&!persist()){updateDraft();return}
 let id=editing;
 delete view.drafts[draftKey(editing)];
 if(id!=null){
  if(!correct(id,{label,startMs,endMs,note})){persist('No changes to '+id);renderRows()}
 }else{
  let n=1;do{id='R'+String(n++).padStart(2,'0')}while(region(id));
  const after={id,label,startMs,endMs,note,tags:[]};
  commit({type:'add',id,index:session.regions.length,after},'Added '+id);
 }
 modal.close();focusResult(id);
};
$('#close').onclick=$('#cancel').onclick=()=>closeEditor();
modal.oncancel=e=>{e.preventDefault();closeEditor()};
$('#discard').onclick=()=>closeEditor(true);
$('#delete').onclick=()=>{modal.close();remove(editing)};
$('#add').onclick=e=>edit(null,e.currentTarget);
$('#edit').onclick=e=>edit(view.selectedId,e.currentTarget);
function download(name,content,type){
 const a=node('a'),url=URL.createObjectURL(new Blob([content],{type}));
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#save').onclick=()=>download('field-notes.json',JSON.stringify(session,null,2)+'\n','application/json');
$('#csv').onclick=()=>{
 const cols=['id','label','startMs','endMs','note'];
 const quote=v=>typeof v==='number'?v:'"'+v.replaceAll('"','""')+'"';
 const lines=session.regions.map(r=>cols.map(k=>quote(r[k])).join(','));
 download('field-notes.csv',[cols.join(','),...lines].join('\r\n')+'\r\n','text/csv;charset=utf-8');
};
$('#open').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  const value=JSON.parse(await f.text());loadSession(value,true);persist('Opened '+f.name);
 }catch(err){say(err instanceof SyntaxError?'Open a Field Notes JSON session.':err.message,true)}
 e.target.value='';
};
document.addEventListener('keydown',e=>{
 if(modal.open||e.isComposing||e.target.matches('input, textarea, [contenteditable]'))return;
 const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){
  e.preventDefault();historyAction(e.shiftKey||k==='y');
 }else if(e.code==='Space'&&!e.target.matches('button')){
  e.preventDefault();$('#play').click();
 }
});
document.addEventListener('DOMContentLoaded',async()=>{
 try{
  let saved;
  try{saved=localStorage.getItem(key)}catch{}
  const source=saved?JSON.parse(saved):await(await fetch('session.json')).json();
  loadSession(source);persist('');
 }catch(err){say(err.message,true)}
});
