'use strict';
const key='field-notes:v1', $=s=>document.querySelector(s), clone=x=>JSON.parse(JSON.stringify(x));
const drawings = {
 folder:'M3 18v-13h7l2 3h9v3M3 18l3-7h16l-3 8H3z',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 table:'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 plus:'M12 4v16M4 12h16',close:'M6 6l12 12M18 6 6 18',
 undo:'M9 5 3 11l6 6M4 11h10q6 0 6 7',
 redo:'M15 5l6 6-6 6M20 11H10q-6 0-6 7',
 pencil:'m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
 trash:'M3 6h18m-13 0V3h8v3M5 6l1.5 15h11L19 6m-9 4v7m4-7v7',
 seek:'M5 5v14M20 5 10 12l10 7z',
 move:'M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5',
 play:'M7 4.5v15L20 12Z',pause:'M7 5h3v14H7zM15 5h3v14h-3z',stop:'M6 6h12v12H6z',
 preview:'M3 4v16M21 4v16M9 7l7 5-7 5z',
 volume:'M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zm13 0 6 6m0-6-6 6'
};
function icon(el,name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',drawings[name]);
 if(['play','pause','stop'].includes(name))path.setAttribute('fill','currentColor');
 svg.append(path);el.querySelector('svg')?.remove();el.prepend(svg);
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));

for(const [id,label] of Object.entries({save:'Save',open:'Open',csv:'CSV'}))$('#'+id).dataset.short=label;

const recording=$('#recording'), find=$('#find'), editor=$('#editor'), form=$('#form');
const total=20000;
let session, editing=null, statusTimer;
const byId=id=>session.regions.find(r=>r.id===id);
const selected=()=>byId(session.workspace.selected);
const duration=r=>r.endMs-r.startMs;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pad=n=>String(n).padStart(2,'0');
const seconds=n=>(n/1000).toFixed(3);
const valid=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<b&&b<=total;
function say(text,keep=false) {
 clearTimeout(statusTimer);$('#status').textContent=text;
 if(!keep)statusTimer=setTimeout(()=>$('#status').textContent='',2500);
}
function rowNode(tag,text,cls){
 const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;
}
function prepare(v){
 if(v.recording?.durationMs!==total || v.recording.file!=='recording.wav' || !Array.isArray(v.regions) ||
    !Array.isArray(v.history) || !v.regions.every(r=>r.id&&typeof r.label==='string'&&valid(r.startMs,r.endMs)) ||
    new Set(v.regions.map(r=>r.id)).size!==v.regions.length)throw Error('Choose a Field Notes session for this 20-second recording.');
 const w=v.workspace={filter:'',drafts:{},redo:[],positionMs:0,...v.workspace};
 if(!v.regions.some(r=>r.id===w.selected))w.selected=v.regions[0]?.id??null;
 return v;
}
function persist(next=session) {
 try{localStorage.setItem(key,JSON.stringify(next));session=next;return true}
 catch{
  const message='Local save failed. Free space and retry.';
  if(editor.open)$('#error').textContent=message;else say(message,true);return false;
 }
}
function retain(patch){
 Object.assign(session.workspace,patch);
 return persist();
}
function select(id,show=false){
 if(!byId(id))return;
 if(id!==session.workspace.selected){
  stopPreview();retain({selected:id});highlight();drawWave();
 }
 if(show&&phone.matches){
  const top=window.scrollY+$('#ticks').getBoundingClientRect().top-6;
  const end=window.scrollY+$('.table').getBoundingClientRect().bottom-window.innerHeight+8;
  window.scrollTo(0,Math.max(0,Math.min(top,end)));
 }else if(show&&$('#track').getBoundingClientRect().top<0)$('#session-title').scrollIntoView({block:'start'});
}
function highlight(){
 for(const article of document.querySelectorAll('#regions article')){
  const active=article.dataset.id===session.workspace.selected;
  article.classList.toggle('active',active);
  article.querySelector('.row-select').setAttribute('aria-pressed',String(active));
 }
}
function makeRow(r) {
 const card=document.createElement('article');card.dataset.id=r.id;
 const btn=rowNode('button','','row-select');
 btn.addEventListener('click',()=>select(r.id,true));
 const name=rowNode('span','','name');
 name.append(rowNode('span',r.id,'badge'),rowNode('strong',r.label));
 if(session.workspace.drafts[r.id])name.append(rowNode('small','Draft','draft'));
 const start=rowNode('span',r.startMs,'start-cell'),end=rowNode('span',r.endMs,'end-cell');
 start.append(rowNode('span',' ms','sr'));end.append(rowNode('span',' ms','sr'));
 const note=rowNode('span',r.note||'—','note-cell');
 btn.append(name,start,end,rowNode('span',seconds(duration(r))+' s','duration-cell'),note);
 const actions=rowNode('div','','actions');
 for(const [label,shape,fn] of [
  ['Seek','seek',()=>{select(r.id,true);seekTo(r.startMs);say('At '+r.id+' · '+r.startMs+' ms')}],
  ['Edit','pencil',()=>edit(r.id)],['Delete','trash',()=>remove(r.id)]
 ]){
  const b=rowNode('button','','action-'+shape);icon(b,shape);
  b.title=label+' '+r.id;b.setAttribute('aria-label',label+' '+r.id);
  if(label!=='Delete')b.append(rowNode('span',label));
  b.addEventListener('click',fn);actions.append(b);
 }
 card.append(btn,actions);return card;
}
function matches(r){
 const query=find.value.trim().toLocaleLowerCase();
 return !query||[r.id,r.label,r.note,...(r.tags||[]),r.startMs,r.endMs].join(' ').toLocaleLowerCase().includes(query);
}
function renderList(){
 const host=$('#regions'),visible=session.regions.filter(matches),count=session.regions.length;
 const prev=document.activeElement,origin=prev?.closest('article');
 host.replaceChildren(...visible.map(makeRow));
 if(!visible.length)host.append(rowNode('p',find.value?'No matching regions.':'Add a region at the playhead.','empty'));
 $('#clear').hidden=!find.value;
 $('#summary').textContent=(find.value?visible.length+' / ':'')+count;
 $('#summary').setAttribute('aria-label',visible.length+' of '+count+' regions');
 const w=session.workspace;
 $('#add').dataset.short=w.drafts.new?'Draft':'Add';
 $('#add span').textContent=w.drafts.new?'Resume draft':'Add region';
 $('#add').setAttribute('aria-label',w.drafts.new?'Add region · Resume draft':'Add region');
 for(const [id,changes] of [['undo',session.history],['redo',w.redo]]){
  const last=changes.at(-1),btn=$('#'+id);
  const action=id==='undo'?'Undo':'Redo';
  btn.disabled=!last;btn.title=last?action+' '+last.type+' '+last.id:action;
  btn.setAttribute('aria-label',btn.title);
 }
 highlight();
 if(origin){
  const row=[...host.children].find(n=>n.dataset.id===origin.dataset.id)||host.querySelector('.active');
  (row?.querySelector('.'+prev.classList[0])||find).focus({preventScroll:true});
 }
}
function render(){
 $('#session-title').textContent=session.title;
 $('#metadata').textContent=session.sessionId+'   /   '+session.recording.sampleRate/1000+' kHz   /   '+(session.recording.channels===1?'Mono':'Stereo');
 find.value=session.workspace.filter;
 renderList();drawWave();
}
function replaceValue(before,after,index) {
 const regions=session.regions.slice();
 if(before)regions.splice(regions.findIndex(r=>r.id===before.id),1,...(after?[after]:[]));
 else regions.splice(index??regions.length,0,after);
 return regions;
}
// The original edit, add and delete records remain the source of undo history.
function apply(change,direction='edit',draftKey){
 const isUndo=direction==='undo',isRedo=direction==='redo';
 const from=isUndo?change.after:change.before, to=isUndo?change.before:change.after;
 const regions=replaceValue(from,to,change.index);
 const history=isUndo?session.history.slice(0,-1):[...session.history,change];
 const w=session.workspace,drafts={...w.drafts};
 if(draftKey)delete drafts[draftKey];
 if(!to)delete drafts[change.id];
 const redo=isUndo?[...w.redo,change]:isRedo?w.redo.slice(0,-1):[];
 const id=to?.id??(w.selected!==change.id?w.selected:null)??regions[Math.min(change.index??0,regions.length-1)]?.id??null;
 const next={...session,regions,history,workspace:{...w,drafts,selected:id,redo}};
 if(!persist(next))return false;
 stopPreview();render();
 const action=isUndo?'Undid '+change.type:isRedo?'Redid '+change.type:to?'Saved':'Deleted';
 say(action+' '+change.id+(to?' · '+to.startMs+'–'+to.endMs+' ms':''));
 return true;
}
function changeRange(before,a,b){
 if(!valid(a,b))return false;
 if(before.startMs===a&&before.endMs===b)return true;
 return apply({type:'edit',id:before.id,before,after:{...before,startMs:a,endMs:b}});
}
function remove(id){
 const before=byId(id),index=session.regions.indexOf(before);
 apply({type:'delete',id,index,before});
}
function undo(){
 const change=session.history.at(-1);if(change)apply(change,'undo');
}
function redo(){
 const change=session.workspace.redo.at(-1);if(change)apply(change,'redo');
}
const fields=['label','start','end','note'];
let baseline;
function edit(id){
 if(id)select(id);
 editing=id||'new';
 const r=byId(id),draft=session.workspace.drafts[editing];
 const at=clamp(Math.floor(recording.currentTime*1000),0,total-1);
 baseline={label:r?.label??'',start:String(r?.startMs??at),end:String(r?.endMs??Math.min(total,at+1000)),note:r?.note??''};
 $('#edit-title').textContent=r?'Edit '+r.id:'Add region';
 for(const f of fields)$('#'+f).value=draft?.[f]??baseline[f];
 $('#error').textContent='';$('#discard').hidden=!draft;
 editor.showModal();$('#label').focus();$('#label').select();
}
function capture(){
 const data={};
 let dirty=false;
 for(const f of fields){
  const value=$('#'+f).value;
  if(value!==baseline[f])dirty=true;
  if(editing==='new'||value!==baseline[f])data[f]=value;
 }
 if(dirty)session.workspace.drafts[editing]=data;
 else delete session.workspace.drafts[editing];
 $('#discard').hidden=!dirty;
 return persist();
}
function closeEditor(){
 if(!capture())return;
 const draft=!!session.workspace.drafts[editing];
 editor.close();renderList();if(draft)say('Draft kept · '+(editing==='new'?'New region':editing));
}
form.addEventListener('input',()=>{$('#error').textContent='';capture()});
editor.addEventListener('cancel',e=>{e.preventDefault();closeEditor()});
editor.addEventListener('click',e=>{if(e.target===editor)closeEditor()});
$('#close').onclick=$('#cancel').onclick=closeEditor;
$('#discard').onclick=()=>{
 const drafts={...session.workspace.drafts};delete drafts[editing];
 if(persist({...session,workspace:{...session.workspace,drafts}})){editor.close();renderList();say('Draft discarded')}
};
form.addEventListener('submit',e=>{
 e.preventDefault();
 const startMs=$('#start').valueAsNumber,endMs=$('#end').valueAsNumber,label=$('#label').value.trim(),note=$('#note').value;
 if(!label||!valid(startMs,endMs)){
  $('#error').textContent=!label?'Enter a label.':'Use whole milliseconds from 0 to 20000, with start before end.';
  $(!label?'#label':!Number.isInteger(startMs)||startMs<0||startMs>=endMs?'#start':'#end').focus();
  return;
 }
 let change;
 const before=byId(editing);
 if(before){
  const after={...before,label,startMs,endMs,note};
  if(['label','startMs','endMs','note'].every(f=>before[f]===after[f])){
   capture();editor.close();renderList();say('No changes to '+editing);return;
  }
  change={type:'edit',id:editing,before,after};
 }else{
  let n=1;while(byId('R'+pad(n)))n++;
  const id='R'+pad(n),after={id,label,startMs,endMs,note,tags:[]};
  change={type:'add',id,after};
 }
 if(apply(change,'edit',editing))editor.close();
});
$('#add').onclick=()=>edit(null);
$('#details').onclick=()=>edit(session.workspace.selected);
$('#undo').onclick=undo;$('#redo').onclick=redo;
find.addEventListener('input',()=>{retain({filter:find.value});renderList()});
$('#clear').onclick=()=>{find.value='';find.dispatchEvent(new Event('input'));find.focus()};
document.addEventListener('keydown',e=>{
 if(editor.open||e.target.matches('input,textarea,[contenteditable]'))return;
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();e.shiftKey?redo():undo();
 }else if(e.code==='Space'&&!e.target.closest('button')){
  e.preventDefault();if(!e.repeat)$('#play').click();
 }
});
function download(name,text,type){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type}));
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
$('#save').onclick=()=>{
 session.workspace.positionMs=Math.round(recording.currentTime*1000);
 download('field-notes.json',JSON.stringify(session,null,2)+'\n','application/json');
 say('Session JSON · All '+session.regions.length+' regions and history');
};
$('#csv').onclick=()=>{
 const fields=['id','label','startMs','endMs','note'];
 const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
 const rows=session.regions.map(r=>fields.map(f=>quote(r[f])).join(','));
 download('field-notes.csv',[fields.join(','),...rows].join('\r\n')+'\r\n','text/csv;charset=utf-8');
 say('CSV · All '+rows.length+' saved regions');
};
$('#open').onclick=()=>$('#file').click();
$('#file').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const v=prepare(JSON.parse(await file.text()));
  recording.pause();stopPreview();
  if(!persist(v)){e.target.value='';return;}
  render();seekTo(v.workspace.positionMs);
  say('Opened '+file.name+' · '+v.regions.length+' regions');
 }catch(err){say('Could not open session. '+err.message,true)}
 e.target.value='';
});
