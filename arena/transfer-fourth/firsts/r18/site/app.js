'use strict';
const $ = id => document.getElementById(id);
const KEY = 'checkin-desk/v1';
const small = matchMedia('(max-width:860px)');
const keys = ['id','name','organization','session','ticket','checkedIn','notes'];
const fields = ['checkedIn','notes'];
const people = new Map();
const drafts = new Map();
let state, restored, retry, replacement;
const byId = id => state.attendees.find(x=>x.id===id);
const selected = () => byId(state.selectedId);
const personName = x => x.name+' · '+x.ticket;
const statusText = x => x.checkedIn?'已報到':'未報到';
const values = x => ({checkedIn:x.checkedIn,notes:x.notes});

function visible(){
 const f=state.filters,q=f.query.toLocaleLowerCase();
 return state.attendees.filter(x =>
   (f.session==='all'||x.session===f.session) &&
   (f.status==='all'||(f.status==='done')===x.checkedIn) &&
   [x.name,x.organization,x.ticket].some(y=>y.toLocaleLowerCase().includes(q)));
}

function valid(work){
 const edits = x => typeof x?.checkedIn==='boolean' && typeof x.notes==='string';
 if(work?.format!==KEY || typeof work.event!=='string' || !Array.isArray(work.attendees))return false;
 const ids=new Set();
 for(const x of work.attendees){
   if(!edits(x) || !['number','string'].includes(typeof x.id) || ids.has(x.id) ||
      !['name','organization','session','ticket'].every(k=>typeof x[k]==='string'))return false;
   ids.add(x.id);
 }
 const f=work.filters;
 return typeof f?.query==='string' && typeof f.session==='string' &&
   ['all','waiting','done'].includes(f.status) &&
   (work.selectedId===null || ids.has(work.selectedId)) &&
   (work.undo===null || (ids.has(work.undo?.id) && edits(work.undo.previous)));
}

// Publish changes to the UI only after the original v1 storage write succeeds.
function commit(next,after,reason,cancel){
 try {localStorage.setItem(KEY,JSON.stringify(next))}
 catch {
   retry=()=>commit(next,after,reason,cancel);
   $('why').textContent=reason+'。請允許瀏覽器儲存資料或騰出空間，再重試。';
   $('problem').oncancel=()=>cancel?.();
   $('stop').onclick=()=>{$('problem').close();cancel?.()};
   if(!$('problem').open)$('problem').showModal();
   return;
 }
 state=next;
 if($('problem').open)$('problem').close();
 retry=null;
 after();
}
$('retry').onclick=()=>retry?.();

function text(id,value){
 const node=$(id);
 if(node.textContent!==value)node.textContent=value;
}
function el(tag,cls,label){
 const node=document.createElement(tag);
 node.className=cls;
 if(label!=null)node.textContent=label;
 return node;
}
function icon(symbol,cls=''){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const use=document.createElementNS(svg.namespaceURI,'use');
 use.setAttribute('href','#i-'+symbol);
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class',cls);
 svg.append(use);
 return svg;
}

// Row buttons retain their identity through selection, edits and undo.
function makeRow(x){
 const {id}=x,li=el('li','row'),open=el('button','open'),action=el('button','action');
 li.dataset.id=id;
 const number=el('span','number'),bio=el('span','bio'),note=el('span','annotation');
 number.append(el('b','',x.ticket),el('span','',x.session));
 bio.append(el('span','name',x.name),el('span','organization',x.organization),note);
 const status=el('span','sr');
 open.append(el('span','sr','開啟 '),number,bio,icon('right','arrow'),status);
 open.onclick=()=>openRecord(id);
 action.onclick=()=>{
   const current=byId(id);
   if(current.checkedIn||drafts.has(id))openRecord(id);
   else save(current,{checkedIn:true,notes:current.notes},true);
 };
 li.append(open,action);
 const row={li,open,action,note,status};
 people.set(id,row);
 return row;
}
function paintRow(x){
 const row=people.get(x.id)||makeRow(x);
 const {li,open,action,note}=row;
 const isSelected=x.id===state.selectedId,dirty=drafts.has(x.id);
 li.dataset.selected=String(isSelected);
 open.setAttribute('aria-current',String(isSelected));
 row.status.textContent=' '+statusText(x);
 const label=dirty?'續編':x.checkedIn?'已報到':'報到';
 action.className='action '+(dirty?'plain':x.checkedIn?'finished':'primary');
 action.setAttribute('aria-label',label+' '+personName(x)+(x.checkedIn?'，開啟修正':''));
 action.replaceChildren();
 if(x.checkedIn&&!dirty)action.append(icon('check'));
 action.append(label);
 note.hidden=!x.notes&&!dirty;
 if(!note.hidden){
   let preview=x.notes.split('\n').slice(0,2).join('\n');
   if(preview.length>55||preview!==x.notes)preview=Array.from(preview).slice(0,55).join('')+'…';
   note.replaceChildren(icon(dirty?'edit':'note'),el('span','',dirty?'尚未儲存':preview));
 }
 return li;
}
function updateFilters(){
 for(const k of ['session','status','query']){
   const node=$(k),value=state.filters[k];
   if(node.value!==value)node.value=value;
   if(k!=='query')node.parentElement.classList.toggle('active',value!=='all');
 }
 $('clear').hidden=!state.filters.query;
}
function renderList(){
 const rows=visible(),total=state.attendees.length,done=state.attendees.filter(x=>x.checkedIn).length;
 text('totalDone',String(done));text('total',String(total));
 $('bar').style.width=(total?done/total*100:0)+'%';
 text('summary',rows.length+' 位');
 updateFilters();
 const list=$('rows');
 let cursor=list.firstElementChild;
 for(const x of rows){
   const node=paintRow(x);
   if(node===cursor)cursor=cursor.nextElementSibling;
   else list.insertBefore(node,cursor);
 }
 while(cursor){const next=cursor.nextElementSibling;cursor.remove();cursor=next}
 $('noResults').hidden=!!rows.length;
 $('reset').hidden=!total;
 text('emptyText',total?'沒有符合條件的來賓':'活動名單目前是空的');
 $('outside').hidden=state.selectedId===null||rows.some(x=>x.id===state.selectedId);
}

function dirtyState(dirty){
 $('dirty').hidden=!dirty;
 $('discard').hidden=!dirty;
}
function renderEditor(){
 const x=selected();
 $('none').hidden=!!x;
 $('editor').hidden=!x;
 if(!x)return;
 text('person',x.name);
 text('time',x.session);
 text('ticket',x.ticket);
 text('context',x.organization);
 text('savedStatus',statusText(x));
 $('savedStatus').classList.toggle('done',x.checkedIn);
 const next={...x,...drafts.get(x.id)};
 $('checked').checked=next.checkedIn;
 if($('notes').value!==next.notes)$('notes').value=next.notes;
 dirtyState(drafts.has(x.id));
}
function openRecord(id){
 function show(){
   renderList();renderEditor();
   if(small.matches){
     $('sheet').append($('editor'));
     $('sheet').showModal();
     $('sheet').scrollTop=0;
   }else $('checked').focus();
 }
 if(id===state.selectedId)show();
 else commit({...state,selectedId:id},show,'未能記住所選來賓 '+personName(byId(id)));
}
function focusRecord(id,button='open'){
 const target=people.get(id)?.[button];
 if(target?.isConnected){
   target.focus({preventScroll:true});
   const r=target.getBoundingClientRect();
   const bottom=small.matches&&!$('receipt').hidden?$('receipt').getBoundingClientRect().top:innerHeight;
   if(r.bottom>bottom||r.top<0)target.scrollIntoView({block:'nearest'});
 }else if(!$('receipt').hidden){
   ($('undo').hidden?$('showRecent'):$('undo')).focus();
 }else $('query').focus();
}
function closeSheet(){
 if($('sheet').open){
   $('sheet').close();
   $('slot').append($('editor'));
   focusRecord(state.selectedId);
 }
}
$('back').onclick=closeSheet;
$('sheet').oncancel=e=>{e.preventDefault();closeSheet()};
$('sheet').onclick=e=>{if(e.target===$('sheet'))closeSheet()};
small.onchange=()=>{
 if(!small.matches&&$('sheet').open){closeSheet();$('checked').focus()}
};

function updateDraft(){
 const x=selected();
 if(!x)return;
 const patch={};
 if($('checked').checked!==x.checkedIn)patch.checkedIn=$('checked').checked;
 if($('notes').value!==x.notes.replace(/\r\n?/g,'\n'))patch.notes=$('notes').value;
 const wasDirty=drafts.has(x.id);
 if(Object.keys(patch).length)drafts.set(x.id,patch);
 else drafts.delete(x.id);
 if(wasDirty!==drafts.has(x.id)){
   dirtyState(!wasDirty);
   if(people.has(x.id))paintRow(x);
 }
}
$('notes').oninput=updateDraft;
$('checked').onchange=updateDraft;
$('discard').onclick=()=>{
 const x=selected();
 drafts.delete(x.id);renderEditor();paintRow(x);$('notes').focus();
};
window.addEventListener('beforeunload',e=>{
 if(drafts.size){e.preventDefault();e.returnValue=true}
});
function receipt(){
 const u=state.undo;
 const x=u?byId(u.id):restored?.person;
 $('receipt').hidden=!x;
 $('undo').hidden=!u;
 $('showRecent').hidden=!!u;
 if(!x)return;
 const previous=u?u.previous:restored.before;
 const statusChanged=x.checkedIn!==previous.checkedIn,notesChanged=x.notes!==previous.notes;
 const detail=[];
 if(statusChanged)detail.push(x.checkedIn?'已報到':'未報到');
 if(notesChanged)detail.push(u?'已更新備註':'已還原備註');
 text('recentName',personName(x));
 text('result',(u?'上次儲存':'已復原')+(detail.length?' · '+detail.join('、'):''));
 if(u){
   const target=(statusChanged?'恢復為'+statusText(previous):'')+(notesChanged?' 還原備註':'');
   $('undo').setAttribute('aria-label','復原上次修改 '+personName(x)+' '+target);
   $('undo').title=target;
 }
}
function updatePerson(x,changes){
 return state.attendees.map(a=>a.id===x.id?{...a,...changes}:a);
}
function save(x,next,quick=false){
 if(!fields.some(k=>next[k]!==x[k])){
   closeSheet();
   return;
 }
 const work={...state,attendees:updatePerson(x,next),selectedId:x.id,undo:{id:x.id,previous:values(x)}};
 commit(work,()=>{
   drafts.delete(x.id);
   restored=null;
   renderList();renderEditor();receipt();
   if($('sheet').open)closeSheet();
   else if(quick)focusRecord(x.id,'action');
   else if(!small.matches&&!$('outside').hidden)$('undo').focus();
 },personName(x)+' 的修改尚未儲存');
}
$('editor').onsubmit=e=>{
 e.preventDefault();
 if(!selected())return;
 updateDraft();
 const x=selected();
 save(x,{...values(x),...drafts.get(x.id)});
};
$('undo').onclick=()=>{
 const u=state.undo;
 if(!u)return;
 const x=byId(u.id),next=values(u.previous);
 commit({...state,attendees:updatePerson(x,next),undo:null},()=>{
   const patch=drafts.get(x.id);
   if(patch){
     for(const k of fields)if(patch[k]===next[k])delete patch[k];
     if(!Object.keys(patch).length)drafts.delete(x.id);
   }
   restored={person:byId(x.id),before:values(x)};
   renderList();
   if(x.id===state.selectedId)renderEditor();
   receipt();
   focusRecord(x.id);
 },'尚未復原 '+personName(x)+' 的修改');
};
$('showRecent').onclick=()=>openRecord(restored.person.id);
function filter(changes,focus=false){
 const filters={...state.filters,...changes};
 if(Object.keys(changes).every(k=>state.filters[k]===changes[k]))return;
 commit({...state,filters},()=>{
   renderList();
   if(focus)$('query').focus();
 },'尚未儲存篩選條件',updateFilters);
}
for(const k of ['session','status'])$(k).onchange=()=>filter({[k]:$(k).value});
$('query').oninput=e=>{if(!e.isComposing)filter({query:$('query').value})};
$('query').addEventListener('compositionend',()=>filter({query:$('query').value}));
$('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('query').blur()};
$('clear').onclick=()=>filter({query:''},true);
$('reset').onclick=()=>filter({session:'all',status:'all',query:''},true);

function displayWork(){
 $('start').hidden=true;$('desk').hidden=false;
 $('fileSlot').append($('fileActions'));
 $('fileError').hidden=true;
 people.clear();drafts.clear();restored=null;
 text('event',state.event||'活動報到台');
 const sessions=new Set(state.attendees.map(x=>x.session));
 if(state.filters.session!=='all')sessions.add(state.filters.session);
 $('session').replaceChildren(new Option('全部場次','all'));
 for(const name of sessions)$('session').add(new Option(name,name));
 renderList();renderEditor();receipt();
}
function download(name,value,type){
 const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');
 a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
$('export').onclick=()=>download('checkin.json',JSON.stringify(state,null,2),'application/json');
$('csv').onclick=()=>{
 const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
 download('attendees.csv',[keys.join(','),...visible().map(x=>keys.map(k=>quote(x[k])).join(','))].join('\r\n'),'text/csv;charset=utf-8');
};
$('handoff').onclick=()=>{
 text('fileEvent',state.event+' · 已儲存至本機');
 text('exportCount',state.attendees.length+' 位');
 text('csvCount',visible().length+' 位');
 $('fileError').hidden=true;
 $('draftCount').hidden=!drafts.size;
 text('draftCount',drafts.size+' 位尚未儲存。匯出僅包含已儲存的內容。');
 $('draftLinks').replaceChildren();
 const resume=(id,label)=>{
   const link=el('button','plain',label+' '+personName(byId(id)));
   link.onclick=()=>{$('files').close();openRecord(id)};
   $('draftLinks').append(link);
 };
 for(const id of drafts.keys())resume(id,'續編');
 if(small.matches&&selected()&&!drafts.has(state.selectedId))resume(state.selectedId,'回到所選來賓');
 $('files').showModal();
};
$('closeFiles').onclick=()=>$('files').close();
$('files').onclick=e=>{
 if(e.target===$('files')){
   const r=$('files').getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('files').close();
 }
};
function replaceWork(work){
 commit(work,()=>{
   replacement=null;
   if($('confirm').open)$('confirm').close();
   if($('files').open)$('files').close();
   displayWork();
   window.scrollTo(0,0);
   if(!small.matches)$('query').focus({preventScroll:true});
 },'未匯入「'+work.event+'」');
}
async function readWork(source){
 $('fileError').hidden=true;
 $('sample').disabled=$('import').disabled=true;
 let work;
 try{
   work=await source();
   if(!valid(work))throw Error();
 }catch{
   if(state&&!$('files').open)$('handoff').click();
   text('fileError','無法開啟活動。請重新選取完整的報到台 JSON 檔。');
   $('fileError').hidden=false;
   return;
 }finally{
   $('sample').disabled=$('import').disabled=false;
 }
 if(state){
   replacement=work;
   text('replaceText','匯入「'+work.event+'」共 '+work.attendees.length+' 位，會取代本機的「'+state.event+'」'+(drafts.size?'與 '+drafts.size+' 位來賓的草稿':'')+'。如需保留，請先下載完整活動。');
   $('confirm').showModal();
 }else replaceWork(work);
}
$('accept').onclick=()=>replaceWork(replacement);
$('cancel').onclick=()=>$('confirm').close();
$('confirm').onclose=()=>{replacement=null};
$('import').onclick=()=>$('file').click();
$('file').onchange=()=>{
 const file=$('file').files[0];
 $('file').value='';
 if(file)readWork(async()=>JSON.parse(await file.text()));
};
$('sample').onclick=()=>readWork(async()=>(await fetch('sample.json')).json());
try{
 const raw=localStorage.getItem(KEY);
 if(raw){
   const existing=JSON.parse(raw);
   if(!valid(existing))throw Error();
   state=existing;
 }
}catch{
 text('intro','無法讀取本機活動。請匯入完整活動檔，接續報到。');
}
if(state)displayWork();
else $('start').hidden=false;
