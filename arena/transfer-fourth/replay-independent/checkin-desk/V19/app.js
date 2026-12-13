'use strict';
const $=id=>document.getElementById(id), KEY='checkin-desk/v1';
const narrow=matchMedia('(max-width:860px)');
const resetFilters=()=>({session:'all',status:'all',query:''});
const editable=x=>({checkedIn:x.checkedIn,notes:x.notes});
const label=x=>x.name+' · '+x.ticket;
const byId=id=>state.attendees.find(x=>x.id===id);
const selected=()=>byId(state.selectedId);
const drafts=new Map(), rows=new Map();
let state,incoming,redo,shown=[];

function valid(data){
  const text=x=>typeof x==='string';
  const change=x=>typeof x?.checkedIn==='boolean' && text(x.notes);
  const f=data?.filters;
  if(data?.format!==KEY || !text(data.event) || !Array.isArray(data.attendees) ||
     !text(f?.session) || !['all','done','waiting'].includes(f.status) || !text(f.query))return false;
  const ids=new Set();
  for(const x of data.attendees){
    if(!change(x) || (!text(x.id) && typeof x.id!=='number') || ids.has(x.id) ||
       ![x.name,x.organization,x.ticket,x.session].every(text))return false;
    ids.add(x.id);
  }
  return (data.selectedId===null||ids.has(data.selectedId)) &&
    (data.undo===null || (ids.has(data.undo?.id) && change(data.undo.previous)));
}

// Keep the last committed version on a failed write. Filters may still be used.
function store(next,error='error',viewOnly=false){
  try{localStorage.setItem(KEY,JSON.stringify(next))}
  catch{
    if(viewOnly)state=next;
    $(error).textContent=viewOnly?'本機未記住這次選取或篩選。':'儲存失敗，請檢查瀏覽器儲存空間後再試一次。';
    return viewOnly;
  }
  state=next;
  $('error').textContent=$(error).textContent='';
  return true;
}

function visible(f=state.filters){
  const q=f.query.toLocaleLowerCase();
  return state.attendees.filter(x=>(f.session==='all'||x.session===f.session) &&
    (f.status==='all'||(f.status==='done')===x.checkedIn) &&
    [x.name,x.organization,x.ticket].some(y=>y.toLocaleLowerCase().includes(q)));
}
function part(tag,c='',text=''){
  const el=document.createElement(tag);
  el.className=c;el.textContent=text;
  return el;
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('class','icon');svg.setAttribute('aria-hidden','true');
  use.setAttribute('href','#i-'+name);svg.append(use);
  return svg;
}
function makeRow(x){
  const li=part('li','record'),open=part('button','open'),action=part('button','act');
  li.dataset.id=x.id;
  const stub=part('span','stub'),identity=part('span','identity'),memo=part('span','memo');
  stub.append(part('b','',x.ticket),part('span','',x.session));
  identity.append(part('strong','',x.name),part('small','',x.organization));
  const status=part('span','sr');
  open.append(part('span','sr','開啟 '),stub,identity,memo,icon('arrow'),status);
  open.onclick=()=>openPerson(x.id);
  action.onclick=()=>{
    const current=byId(x.id);
    if(current.checkedIn||drafts.has(x.id))openPerson(x.id);
    else save(current,{checkedIn:true,notes:current.notes},true);
  };
  li.append(open,action);
  rows.set(x.id,{li,open,action,memo,status});
  return li;
}
function paintRow(x){
  const {li,open,action,memo,status}=rows.get(x.id);
  const pending=drafts.has(x.id),current=x.id===state.selectedId;
  li.dataset.selected=current;
  open.setAttribute('aria-current',String(current));
  const context=[x.name,x.ticket,x.organization,x.session].join(' ');
  const note=pending?'未儲存':x.notes;
  memo.classList.toggle('unsaved',pending);
  memo.replaceChildren();
  if(note)memo.append(icon('note'),part('span','',note));
  status.textContent=x.checkedIn?'已報到':'未報到';
  action.classList.toggle('done',x.checkedIn&&!pending);
  const text=pending?'續編':x.checkedIn?'已報到':'報到';
  action.replaceChildren();
  if(x.checkedIn&&!pending)action.append(icon('check'));
  action.append(text);
  action.setAttribute('aria-label',text+' '+context+(x.checkedIn&&!pending?'，編輯報到資料':''));
}
function paintRecovery(){
  const step=state.undo||redo;
  $('undo').hidden=!step;
  if(!step)return;
  const x=byId(step.id);
  const [before,after]=state.undo?[step.previous,x]:[x,step.previous];
  const action=before.checkedIn===after.checkedIn?'備註修改':before.notes!==after.notes?'修改':after.checkedIn?'報到':'取消報到';
  $('undo').classList.toggle('redo',!state.undo);
  $('reverse').textContent=(state.undo?'復原':'重做')+action;
  $('target').textContent=label(x);
  $('undo').title=label(x)+' · '+x.organization+' · '+x.session+'，'+
    (step.previous.checkedIn?'改回已報到':'改回未報到')+(before.notes!==after.notes?'，還原備註':'');
}
function render(){
  const f=state.filters;
  if($('query').value!==f.query)$('query').value=f.query;
  $('session').value=f.session;
  $('clear').hidden=!f.query;
  $('reset').hidden=!f.query&&f.status==='all'&&f.session==='all';
  const group=visible({...f,status:'all'}),done=group.filter(x=>x.checkedIn).length;
  const counts={all:group.length,done,waiting:group.length-done};
  for(const button of $('status').querySelectorAll('[data-status]')){
    const value=button.dataset.status;
    button.setAttribute('aria-pressed',String(value===f.status));
    button.firstElementChild.textContent=counts[value];
  }
  shown=visible();
  const active=new Set(shown.map(x=>x.id));
  for(const x of state.attendees){
    rows.get(x.id).li.hidden=!active.has(x.id);
    if(active.has(x.id))paintRow(x);
  }
  const total=state.attendees.length,checked=state.attendees.filter(x=>x.checkedIn).length;
  $('total').textContent='全場已報到 '+checked+' / '+total;
  $('bar').style.width=(total?checked/total*100:0)+'%';
  $('summary').textContent='目前名單 '+shown.length+' 位來賓';
  $('empty').hidden=shown.length>0;
  if(!shown.length){
    $('missing').textContent=total?'找不到符合的來賓':'這場活動還沒有來賓';
    const all=visible({...resetFilters(),query:f.query}).length;
    $('extend').hidden=!(all&&f.query);
    $('extend').textContent='搜尋全場（'+all+' 位）';
    $('resetEmpty').hidden=!total;
  }
  paintRecovery();
  paintEditor();
  headerSize();
}
function headerSize(){
  const h=document.querySelector('header');
  document.documentElement.style.setProperty('--head',h.offsetHeight+'px');
  h.classList.toggle('tall',h.offsetHeight>innerHeight*.34);
}
new ResizeObserver(headerSize).observe(document.querySelector('header'));

function show(data){
  state=data;
  drafts.clear();rows.clear();redo=incoming=null;
  $('start').hidden=true;$('desk').hidden=false;
  $('event').textContent=state.event||'活動報到台';
  document.title=$('event').textContent+' · 活動報到台';
  $('session').replaceChildren(new Option('全部場次','all'));
  const sessions=new Set(state.attendees.map(x=>x.session));
  sessions.add(state.filters.session);
  for(const s of sessions)if(s!=='all')$('session').append(new Option(s||'未分場次',s));
  const list=document.createDocumentFragment();
  for(const x of state.attendees)list.append(makeRow(x));
  $('rows').replaceChildren(list);
  render();window.scrollTo(0,0);
}

function setFilters(changes){
  store({...state,filters:{...state.filters,...changes}},'error',true);
  render();window.scrollTo(0,0);
}
$('query').oninput=()=>setFilters({query:$('query').value});
$('query').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&shown.length){
    e.preventDefault();focusRow(shown[0].id);
  }
};
$('clear').onclick=()=>{setFilters({query:''});$('query').focus()};
$('session').onchange=()=>setFilters({session:$('session').value});
for(const button of $('status').querySelectorAll('[data-status]')){
  button.onclick=()=>setFilters({status:button.dataset.status});
}
$('reset').onclick=$('resetEmpty').onclick=()=>{setFilters(resetFilters());$('query').focus()};
$('extend').onclick=()=>{setFilters({...resetFilters(),query:state.filters.query});focusRow(shown[0].id)};
$('resume').onclick=()=>{setFilters(resetFilters());focusRow(state.selectedId)};

function focusRow(id,key='open'){
  const row=rows.get(id);
  if(!row||row.li.hidden)return;
  row[key].focus({preventScroll:true});
  row.li.scrollIntoView({block:'nearest'});
}
function openPerson(id){
  store({...state,selectedId:id},'error',true);
  render();
  if(narrow.matches){
    $('sheet').append($('editor'));
    $('sheet').showModal();
    $('sheet').scrollTop=0;
    $('close').focus({preventScroll:true});
  }else{
    const control=$(selected().checkedIn?'checked':'waiting');
    control.focus({preventScroll:true});
    control.scrollIntoView({block:'nearest'});
  }
}
function closeSheet(){
  if(!$('sheet').open)return;
  $('sheet').close();
  $('detail').append($('editor'));
}
function back(){
  closeSheet();
  focusRow(state.selectedId);
}
$('close').onclick=back;
$('sheet').oncancel=e=>{e.preventDefault();back()};
narrow.onchange=()=>{
  if($('sheet').open)back();
  else if(narrow.matches&&selected()&&drafts.has(state.selectedId))focusRow(state.selectedId);
};
function paintEditor(){
  const x=selected(), active=x&&!rows.get(x.id).li.hidden;
  $('editor').hidden=!active;$('none').hidden=!!active;
  $('saveError').textContent='';
  if(!active){
    $('prompt').textContent=x?label(x)+' 不在目前的名單中':'選取姓名，查看報到資料與備註';
    $('resume').hidden=!x;
    return;
  }
  $('person').textContent=x.name;$('context').textContent=x.organization;
  $('ticket').textContent=x.ticket;$('slot').textContent=x.session;
  const value={...x,...drafts.get(x.id)};
  $('checked').checked=value.checkedIn;$('waiting').checked=!value.checkedIn;
  if($('notes').value!==value.notes)$('notes').value=value.notes;
  dirtyState(x);
}
function dirtyState(x){
  const pending=drafts.has(x.id);
  $('dirty').textContent=pending?'尚未儲存':'';
  $('save').disabled=!pending;
  $('cancel').disabled=!pending&&!narrow.matches;
}
function updateDraft(){
  const x=selected();
  if(!x)return;
  const delta={};
  if($('checked').checked!==x.checkedIn)delta.checkedIn=$('checked').checked;
  if($('notes').value!==x.notes.replace(/\r\n?/g,'\n'))delta.notes=$('notes').value;
  const had=drafts.has(x.id);
  if(Object.keys(delta).length)drafts.set(x.id,delta);
  else drafts.delete(x.id);
  if(had!==drafts.has(x.id)){dirtyState(x);paintRow(x)}
}
$('editor').oninput=updateDraft;
$('cancel').onclick=()=>{
  const x=selected();
  drafts.delete(x.id);paintRow(x);paintEditor();back();
};
$('editor').onsubmit=e=>{
  e.preventDefault();
  updateDraft();
  const x=selected();
  if(x&&drafts.has(x.id))save(x,{...editable(x),...drafts.get(x.id)},false);
};

// Store exactly one native undo step. Replay stays available until another edit.
function applyChange(x,value,undo,selection,error){
  const attendees=state.attendees.map(person=>person.id===x.id?{...person,...value}:person);
  return store({...state,attendees,selectedId:selection,undo},error);
}
function save(x,value,quick){
  const position=shown.findIndex(item=>item.id===x.id);
  const previous=editable(x);
  if(!applyChange(x,value,{id:x.id,previous},x.id,quick?'error':'saveError'))return;
  drafts.delete(x.id);redo=null;
  closeSheet();render();
  const result=value.checkedIn!==previous.checkedIn?(value.checkedIn?'已報到':'已取消報到'):'備註已儲存';
  $('notice').textContent=label(x)+' '+result;
  if(!rows.get(x.id).li.hidden)focusRow(x.id,quick?'action':'open');
  else if(shown.length)focusRow(shown[Math.min(position,shown.length-1)].id);
  else $('undo').focus({preventScroll:true});
}
$('undo').onclick=()=>{
  const reversing=!!state.undo,step=state.undo||redo;
  if(!step)return;
  const x=byId(step.id),inverse={id:x.id,previous:editable(x)};
  if(!applyChange(x,step.previous,reversing?null:inverse,state.selectedId,'error'))return;
  redo=reversing?inverse:null;
  const pending=drafts.get(x.id);
  if(pending){
    for(const key of Object.keys(pending))if(pending[key]===step.previous[key])delete pending[key];
    if(!Object.keys(pending).length)drafts.delete(x.id);
  }
  render();
  $('notice').textContent=(reversing?'已復原 ':'已重做 ')+label(x)+(step.previous.checkedIn?'，已報到':'，未報到');
  focusRow(x.id);
};

window.addEventListener('beforeunload',e=>{
  if(!drafts.size)return;
  e.preventDefault();e.returnValue=true;
});
function download(name,value,type){
  const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');
  a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
$('files').onclick=()=>{
  $('pending').hidden=!drafts.size;
  $('pending').textContent='有 '+drafts.size+' 位來賓尚在編輯。檔案只包含已儲存的資料。';
  $('nativeScope').textContent='JSON · 全場 '+state.attendees.length+' 位，含篩選、選取與復原紀錄';
  $('csvScope').textContent='CSV · 篩選結果 '+shown.length+' 位';
  $('fileError').textContent='';
  $('menu').showModal();
};
$('hideMenu').onclick=()=>$('menu').close();
$('export').onclick=()=>{
  download('checkin.json',JSON.stringify(state,null,2),'application/json');
  $('menu').close();
};
$('csv').onclick=()=>{
  const keys=['id','name','organization','session','ticket','checkedIn','notes'];
  const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
  const lines=visible().map(x=>keys.map(k=>quote(x[k])).join(','));
  download('attendees.csv',[keys.join(','),...lines].join('\r\n'),'text/csv;charset=utf-8');
  $('menu').close();
};
function useIncoming(){
  if(!store(incoming,$('replace').open?'replaceError':'initialError'))return;
  $('replace').close();$('menu').close();show(state);
  if(!narrow.matches)$('query').focus({preventScroll:true});
  $('notice').textContent='已開啟 '+state.event+'，全場 '+state.attendees.length+' 位來賓';
}
async function load(file){
  const error=$(state?'fileError':'initialError');
  error.textContent='';
  let data;
  try{
    data=file?JSON.parse(await file.text()):await fetch('sample.json').then(r=>r.json());
    if(!valid(data))throw new Error('format');
  }catch{
    error.textContent=file?'無法匯入，請重新選擇報到台下載的 JSON 活動檔。':'無法載入示範活動，請再試一次。';
    return;
  }
  incoming=data;
  if(!state)return useIncoming();
  $('replaceBody').textContent='以'+(file?'':'示範活動')+'「'+data.event+'」（'+data.attendees.length+
    ' 位）取代本機的「'+state.event+'」？原有進度'+(drafts.size?'和未儲存的變更':'')+'將被覆蓋。';
  $('replaceError').textContent='';
  $('replace').showModal();
}
$('stay').onclick=()=>$('replace').close();
$('accept').onclick=useIncoming;
$('import').onclick=$('begin').onclick=()=>$('file').click();
$('file').onchange=()=>{
  const file=$('file').files[0];
  $('file').value='';
  if(file)load(file);
};
$('sample').onclick=$('preview').onclick=()=>load();

$('start').hidden=false;
try{
  const existing=JSON.parse(localStorage.getItem(KEY)||'null');
  if(existing&&valid(existing))show(existing);
}catch{
  $('initialError').textContent='無法讀取本機紀錄，請匯入活動檔。';
}
