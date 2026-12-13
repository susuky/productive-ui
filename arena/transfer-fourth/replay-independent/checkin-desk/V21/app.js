'use strict';
const $=id=>document.getElementById(id), KEY='checkin-desk/v1';
const phone=matchMedia('(max-width:799px)');
const fields=['id','name','organization','session','ticket','checkedIn','notes'];
const statusButtons=[...$('status').querySelectorAll('button')];
const drafts=new Map();
let state, pendingImport, redo, editingId, composing=false;
let records=new Map();
const find=id=>state?.attendees.find(x=>x.id===id);
const selected=()=>find(state?.selectedId);
const work=x=>({checkedIn:x.checkedIn,notes:x.notes});
const same=(a,b)=>a.notes===b.notes&&a.checkedIn===b.checkedIn;
const person=x=>x.name+' '+x.ticket;
const done=x=>x.checkedIn?'已報到':'未報到';

function element(tag,cls,value){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(value!==undefined)el.textContent=value;
  return el;
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#i-'+name);svg.append(use);svg.setAttribute('aria-hidden','true');
  return svg;
}
function say(text){$('announcement').textContent=text}
function message(text,retry,place){
  const dest=place||($('replace').open?'replaceProblem':$('files').open?'fileProblem':
    $('mobileEdit').open?'editProblem':state?'problemHere':'startProblem');
  const el=$('problem');
  $(dest).append(el);
  el.firstElementChild.textContent=text;
  $('retry').hidden=!retry;$('retry').onclick=retry||null;
  el.hidden=false;
}
function clearMessage(){$('problem').hidden=true;$('retry').onclick=null}

// The v1 object is the commit boundary. A rejected write leaves saved rows and Undo intact.
function commit(next,success,retry,place){
  try{localStorage.setItem(KEY,JSON.stringify(next))}
  catch{
    message('本機儲存失敗，請確認儲存空間後重試。',retry,place);
    return false;
  }
  state=next;clearMessage();success();return true;
}
function matches(f=state.filters){
  const q=f.query.toLocaleLowerCase();
  return state.attendees.filter(x=>(f.session==='all'||f.session===x.session)&&
    [x.name,x.organization,x.ticket].some(v=>v.toLocaleLowerCase().includes(q)));
}
function visible(list=matches()){
  const f=state.filters.status;
  return f==='all'?list:list.filter(x=>x.checkedIn===(f==='done'));
}
function changeFilters(patch){
  const filters={...state.filters,...patch};
  const ok=commit({...state,filters},()=>{
    draw();$('roster').scrollTop=0;
  },()=>changeFilters(patch));
  if(!ok){$('session').value=state.filters.session;$('query').value=state.filters.query}
}
function renderRow(x){
  const row=element('div','item');
  row.dataset.id=x.id;row.setAttribute('role','listitem');
  const open=element('button','open');
  const code=element('span','code');
  code.append(element('b','',x.ticket),element('span','',x.session));
  const details=element('span','details'),name=element('strong','',x.name);
  const hint=icon(x.notes?'note':'pencil');
  hint.classList.add(x.notes?'noted':'editHint');name.append(hint);
  const flag=element('span','draft','未儲存');
  flag.hidden=!drafts.has(x.id);
  name.append(flag);details.append(name,element('span','org',x.organization));
  open.append(code,details);
  if(x.notes){
    const excerpt=x.notes.split('\n').slice(0,2).join('\n').slice(0,60);
    open.append(element('span','note',excerpt+(excerpt!==x.notes?'…':'')));
  }
  open.prepend(element('span','sr','開啟 '));
  open.append(element('span','sr',done(x)+(x.notes?'，有備註':'')));
  open.onclick=()=>openRecord(x.id);
  const action=element('button',x.checkedIn?'checkin done':'checkin primary');
  action.append(icon(x.checkedIn?'check':'enter'),element('span','',x.checkedIn?'已報到':'報到'));
  action.setAttribute('aria-label',(x.checkedIn?'已報到，編輯 ':'報到 ')+person(x)+'，'+x.organization+'，'+x.session);
  action.onclick=()=>x.checkedIn||drafts.has(x.id)?openRecord(x.id,!x.checkedIn):quickCheck(x.id);
  row.append(open,action);records.set(x.id,row);
  return row;
}
function markSelected(){
  for(const [id,row] of records){
    const active=id===state.selectedId;
    row.dataset.selected=String(active);
    row.firstElementChild.setAttribute('aria-current',String(active));
  }
}
function updateCounts(base,filtered){
  const checked=state.attendees.filter(x=>x.checkedIn).length,total=state.attendees.length;
  $('count').textContent='全場報到 '+checked+' / '+total;
  $('fill').style.width=(total?checked/total*100:0)+'%';
  const completed=base.filter(x=>x.checkedIn).length;
  const counts={all:base.length,waiting:base.length-completed,done:completed};
  for(const el of statusButtons){
    const key=el.dataset.status;
    el.setAttribute('aria-pressed',String(state.filters.status===key));
    el.querySelector('span').textContent=counts[key];
  }
  $('summary').textContent=state.event+'，目前名單 '+filtered.length+' 位來賓';
}
function draw(){
  const f=state.filters;
  $('event').textContent=state.event;
  $('session').value=f.session;
  if($('query').value!==f.query)$('query').value=f.query;
  $('clear').hidden=!f.query;
  const base=matches(),filtered=visible(base);
  updateCounts(base,filtered);
  const top=$('roster').scrollTop;
  records=new Map();
  $('rows').replaceChildren(...filtered.map(renderRow));
  markSelected();
  $('empty').hidden=filtered.length>0;
  $('none').textContent=state.attendees.length?'沒有符合條件的來賓':'活動還沒有來賓';
  const wider=!filtered.length&&f.query?matches({session:'all',query:f.query}).length:0;
  $('broaden').hidden=!wider;
  $('broaden').textContent='搜尋全場 · '+wider+' 位符合';
  $('reset').hidden=!state.attendees.length;
  $('roster').scrollTop=top;
  drawEditor();drawCorrection();
}
function drawEditor(){
  const x=selected();
  const shown=!!(x&&records.has(x.id));
  $('noSelection').hidden=shown;
  $('pick').textContent=x?'已選來賓不在目前名單':'選擇一位來賓';
  $('outside').textContent=x?person(x)+' · '+x.organization:'';
  $('reveal').hidden=!x;
  $('editor').hidden=!shown;
  editingId=shown?x.id:null;
  if(!shown)return;
  const current=drafts.get(x.id)||x;
  $('person').textContent=x.name;
  $('ticket').textContent=x.ticket;
  $('period').textContent=x.session;
  $('context').textContent=x.organization;
  $('checked').checked=current.checkedIn;
  if($('notes').value!==current.notes)$('notes').value=current.notes;
  $('discard').hidden=!drafts.has(x.id);
}
function describe(x,previous){
  const action=previous.checkedIn!==x.checkedIn?(x.checkedIn?'已報到':'已取消報到'):'';
  const note=previous.notes!==x.notes?(x.notes?'已更新備註':'已清除備註'):'';
  return [action,note].filter(Boolean).join('、')||done(x);
}
function drawCorrection(){
  const entry=state.undo||redo;
  const x=entry&&find(entry.id);
  $('correction').hidden=!x;
  if(!x)return;
  const action=state.undo?'復原':'重做';
  const text=state.undo?describe(x,entry.previous):'已復原 · '+done(x);
  $('who').replaceChildren(document.createTextNode(x.name),element('span','serial',x.ticket));
  $('what').textContent=text;
  $('undo').classList.toggle('redo',!state.undo);
  $('undo').querySelector('span').textContent=action;
  $('undo').setAttribute('aria-label',action+' '+person(x)+' 的上次修改，'+describe(state.undo?x:entry.previous,state.undo?entry.previous:x));
}
function focusRow(id,action=false){
  const row=records.get(id);
  if(row){
    (action?row.lastElementChild:row.firstElementChild).focus({preventScroll:true});
    row.scrollIntoView({block:'nearest'});
  }else if(!$('correction').hidden)$('undo').focus({preventScroll:true});
  else $('session').focus({preventScroll:true});
}
function syncLayout(){
  if(phone.matches){
    $('mobileEdit').append($('editor'));
  }else{
    if($('mobileEdit').open)$('mobileEdit').close();
    $('side').append($('editor'));
  }
}
function openRecord(id,check=false){
  const show=()=>{
    markSelected();drawEditor();
    if(check){$('checked').checked=true;captureDraft()}
    if(phone.matches){
      $('mobileEdit').showModal();
      $('mobileEdit').scrollTop=0;
    }else if(window.matchMedia('(pointer:fine)').matches){
      $('checked').focus({preventScroll:true});
    }
  };
  if(state.selectedId===id){show();return}
  commit({...state,selectedId:id},show,()=>openRecord(id,check));
}
function showSaveState(){
  $('saved').textContent=drafts.size?drafts.size+' 筆未儲存':'已儲存至本機';
  $('saved').classList.toggle('pending',!!drafts.size);
}
function captureDraft(){
  const x=find(editingId);
  if(!x)return;
  const next={checkedIn:$('checked').checked,notes:$('notes').value};
  const wasDirty=drafts.has(x.id);
  if(same(x,next))drafts.delete(x.id);else drafts.set(x.id,next);
  if(wasDirty!==drafts.has(x.id))showSaveState();
  $('discard').hidden=!drafts.has(x.id);
  const flag=records.get(x.id)?.querySelector('.draft');
  if(flag)flag.hidden=!drafts.has(x.id);
  return next;
}
function updated(id,values,undo){
  return {...state,undo,attendees:state.attendees.map(x=>x.id===id?{...x,...values}:x)};
}
function saveChange(id,values,quick){
  const x=find(id);
  if(!x)return;
  const before=work(x);
  const finish=()=>{
    drafts.delete(id);showSaveState();
    if($('mobileEdit').open)$('mobileEdit').close();
    draw();focusRow(id,quick);
    say(person(x)+'，'+(same(before,values)?'已儲存':describe(values,before)));
  };
  if(same(before,values)){clearMessage();finish();return}
  const next=updated(id,values,{id,previous:before});
  next.selectedId=id;
  commit(next,()=>{redo=null;finish()},()=>quick?quickCheck(id):saveEditor(),quick?'problemHere':'editProblem');
}
function quickCheck(id){
  const x=find(id);
  if(x&&!x.checkedIn)saveChange(id,{...work(x),checkedIn:true},true);
}
function saveEditor(){
  if(editingId===null)return;
  saveChange(editingId,captureDraft(),false);
}
function reverse(){
  const entry=state.undo||redo;
  if(!entry)return;
  const x=find(entry.id),inverse={id:x.id,previous:work(x)};
  const undoing=!!state.undo;
  const next=updated(x.id,entry.previous,undoing?null:inverse);
  commit(next,()=>{
    redo=undoing?inverse:null;
    draw();
    $('undo').focus({preventScroll:true});
    say(person(x)+(undoing?' 已復原，':' 已重做，')+done(entry.previous));
  },reverse);
}
function filesInfo(){
  $('fileEvent').textContent=state.event+' · 已儲存至本機';
  $('allCount').textContent='交班用，含全場 '+state.attendees.length+' 位來賓、備註、篩選、選取和復原紀錄。';
  $('visibleCount').textContent='僅含目前篩選出的 '+visible().length+' 位來賓。';
  $('draftWarn').hidden=!drafts.size;
  $('draftWarn').querySelector('span').textContent='有 '+drafts.size+' 筆未儲存的變更，下載檔案只包含已儲存的內容。';
}
function start(next){
  const hasEvent=!!next;
  state=next;redo=null;drafts.clear();editingId=null;
  $('welcome').hidden=hasEvent;
  $('desk').hidden=!hasEvent;
  $(hasEvent?'fileActions':'startActions').append($('import'),$('sample'));
  $('import').classList.toggle('primary',!hasEvent);
  if(!hasEvent)return;
  document.title=state.event+' · 活動報到台';
  showSaveState();
  const sessions=new Set(state.attendees.map(x=>x.session));
  if(state.filters.session!=='all')sessions.add(state.filters.session);
  $('session').replaceChildren(new Option('全場次','all'),...[...sessions].map(s=>new Option(s,s)));
  draw();$('roster').scrollTop=0;
  const row=records.get(state.selectedId);
  if(row){
    const list=$('roster');
    if(row.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom-8){
      const bottom=row.getBoundingClientRect().bottom;
      let first=row;
      while(first.previousElementSibling&&bottom-first.previousElementSibling.getBoundingClientRect().top<list.clientHeight-16)first=first.previousElementSibling;
      list.scrollTop=first.offsetTop-$('rows').offsetTop;
    }
  }
}
function download(name,value,type){
  const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportWork(){download('checkin.json',JSON.stringify(state,null,2),'application/json')}
function exportList(){
  const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
  const data=[fields.join(','),...visible().map(x=>fields.map(k=>quote(x[k])).join(','))].join('\r\n');
  download('attendees.csv',data,'text/csv;charset=utf-8');
}
function parse(raw){
  const data=JSON.parse(raw),ids=new Set();
  const validWork=x=>x&&typeof x.checkedIn==='boolean'&&typeof x.notes==='string';
  if(data?.format!==KEY||typeof data.event!=='string'||!Array.isArray(data.attendees)
    ||typeof data.filters?.query!=='string'||typeof data.filters.session!=='string'
    ||!['all','waiting','done'].includes(data.filters.status))throw Error();
  for(const x of data.attendees){
    if(!validWork(x)||!['name','organization','session','ticket'].every(k=>typeof x[k]==='string')
      ||!['string','number'].includes(typeof x.id)||ids.has(x.id))throw Error();
    ids.add(x.id);
  }
  if((data.selectedId!==null&&!ids.has(data.selectedId))||
     (data.undo!==null&&(!ids.has(data.undo?.id)||!validWork(data.undo?.previous))))throw Error();
  return data;
}
function accept(){
  const incoming=pendingImport;
  if(!incoming)return;
  commit(incoming,()=>{
    if($('replace').open)$('replace').close();
    if($('files').open)$('files').close();
    pendingImport=null;start(incoming);say('已開啟 '+incoming.event);
    $('handoff').focus({preventScroll:true});
    if(!phone.matches)$('query').focus({preventScroll:true});
  },accept);
}
async function loadActivity(file){
  clearMessage();
  let next;
  try{
    const raw=file?await file.text():await fetch('sample.json').then(r=>r.text());
    next=parse(raw);
  }catch{
    message(file?'請選擇格式正確的活動 JSON 檔。':'無法載入示範活動，請稍後重試。');
    return;
  }
  pendingImport=next;
  if(!state){accept();return}
  $('incoming').textContent='將以「'+next.event+'」的 '+next.attendees.length+' 位來賓及報到進度，取代本機的「'+state.event+'」'+(drafts.size?'和未儲存的變更':'')+'。';
  $('replace').showModal();
}
$('query').addEventListener('compositionstart',()=>{composing=true});
$('query').addEventListener('compositionend',()=>{composing=false;changeFilters({query:$('query').value})});
$('query').addEventListener('input',e=>{
  if(!composing&&!e.isComposing&&e.target.value!==state.filters.query)changeFilters({query:e.target.value});
});
$('query').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&!composing&&phone.matches)e.target.blur();
});
$('clear').onclick=()=>{changeFilters({query:''});$('query').focus()};
$('session').onchange=e=>changeFilters({session:e.target.value});
for(const b of statusButtons)b.onclick=()=>changeFilters({status:b.dataset.status});
$('broaden').onclick=()=>{
  changeFilters({session:'all',status:'all'});
  const first=records.keys().next();
  if(!first.done)focusRow(first.value);
};
$('reset').onclick=()=>{changeFilters({session:'all',status:'all',query:''});$('query').focus({preventScroll:true})};
$('reveal').onclick=()=>{changeFilters({session:'all',status:'all',query:''});focusRow(state.selectedId)};
$('checked').onchange=$('notes').oninput=captureDraft;
$('discard').onclick=()=>{
  drafts.delete(editingId);showSaveState();clearMessage();drawEditor();
  records.get(editingId).querySelector('.draft').hidden=true;
  $('notes').focus();
};
$('editor').onsubmit=e=>{e.preventDefault();saveEditor()};
$('closeEdit').onclick=()=>{$('mobileEdit').close();focusRow(state.selectedId)};
$('mobileEdit').addEventListener('close',()=>{if($('editProblem').contains($('problem')))clearMessage()});
$('undo').onclick=reverse;
$('returnDraft').onclick=()=>{
  const id=drafts.keys().next().value;
  $('files').close();
  if(!records.has(id))changeFilters({session:'all',status:'all',query:''});
  if(records.has(id)){focusRow(id);openRecord(id)}
};
$('handoff').onclick=()=>{filesInfo();$('files').showModal()};
$('closeFiles').onclick=()=>$('files').close();
$('files').onclose=()=>{if($('fileProblem').contains($('problem')))clearMessage()};
$('cancel').onclick=()=>$('replace').close();
$('replace').onclose=()=>{pendingImport=null;if($('replaceProblem').contains($('problem')))clearMessage()};
$('accept').onclick=accept;
$('export').onclick=$('copyCurrent').onclick=exportWork;
$('csv').onclick=exportList;
$('import').onclick=()=>$('file').click();
$('file').onchange=()=>{
  const f=$('file').files[0];$('file').value='';
  if(f)loadActivity(f);
};
$('sample').onclick=()=>loadActivity();
document.addEventListener('keydown',e=>{
  if(!state||e.isComposing||e.target.matches('input,textarea,select')||document.querySelector('dialog[open]'))return;
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('query').focus();$('query').select()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&(e.shiftKey?redo:state.undo)){
    e.preventDefault();reverse();
  }
});
phone.addEventListener('change',syncLayout);
syncLayout();
let initial;
try{const raw=localStorage.getItem(KEY);if(raw)initial=parse(raw)}
catch{message('本機活動無法讀取，請匯入活動檔。')}
start(initial);
