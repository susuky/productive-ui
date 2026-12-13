'use strict';
const $=id=>document.getElementById(id), KEY='checkin-desk/v1';
const narrow=matchMedia('(max-width: 800px)');
const blank=()=>({format:KEY,event:'',attendees:[],filters:{session:'all',status:'all',query:''},selectedId:null,undo:null});
const columns=['id','name','organization','session','ticket','checkedIn','notes'];
const accents=[['#deebff','#2a58a2'],['#e4f3f0','#246959'],['#f9e8d8','#9a4b26'],['#eee6fc','#7650a8'],['#dfeef9','#245f8d'],['#fbe3e9','#a34161'],['#eaeedc','#5c6e28']];
const states={all:'全部',waiting:'未報到',done:'已報到'};
let state=blank(), demo=false, toastTimer;
const selected=()=>state.attendees.find(x=>x.id===state.selectedId);
const who=x=>x.name+' · '+x.ticket;
const info=x=>[x.name,x.ticket,x.organization,x.session].join(' · ');
const changed=x=>x && ($('checked').checked!==x.checkedIn || $('notes').value!==x.notes.replace(/\r\n?/g,'\n'));
function store(){
  localStorage.setItem(KEY,JSON.stringify(state));
  $('stored').hidden=false;
}
function matches(across=false){
  const f=state.filters,q=f.query.toLocaleLowerCase();
  return state.attendees.filter(x=>(across||f.session==='all'||x.session===f.session) &&
    [x.name,x.organization,x.ticket].some(y=>y.toLocaleLowerCase().includes(q)));
}
function visible(pool=matches()){
  const s=state.filters.status;
  return pool.filter(x=>s==='all'||(s==='done')===x.checkedIn);
}
function element(tag,style,text){
  const el=document.createElement(tag);
  el.className=style;
  if(text!==undefined)el.textContent=text;
  return el;
}
function icon(id){
  const ns='http://www.w3.org/2000/svg';
  const el=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');
  use.setAttribute('href','#'+id+'Icon');
  el.setAttribute('aria-hidden','true');
  el.append(use);
  return el;
}
function avatar(el,x){
  const [tint,fg]=accents[positions.get(x)%accents.length];
  el.style.setProperty('--tint',tint);
  el.style.setProperty('--fg',fg);
  el.setAttribute('aria-hidden','true');
  let name=x.name.trim();
  el.textContent=/^[a-z]/i.test(name)?name.split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase():Array.from(name)[0]||'';
  return el;
}
let positions;
function row(x){
  const li=element('li','guest');
  li.dataset.id=x.id;
  li.dataset.selected=String(x.id===state.selectedId);
  const open=element('button','open');
  open.setAttribute('aria-label','開啟 '+info(x)+' · '+(x.checkedIn?'已報到':'未報到')+(x.notes?' · 有備註':''));
  open.setAttribute('aria-current',li.dataset.selected);
  const label=element('span','name');
  label.append(avatar(element('span','avatar'),x),element('b','',x.name));
  const org=element('span','org');
  org.append(element('span','',x.organization));
  if(x.notes){
    const note=element('span','preview');
    note.append(icon('note'),element('span','',x.notes.split('\n')[0]));
    note.title=x.notes;
    org.append(note);
  }
  const arrow=icon('right');
  arrow.classList.add('arrow');
  open.append(label,org,element('span','slot',x.session),element('span','ticket',x.ticket),arrow);
  open.onclick=()=>showPerson(x);
  li.append(open);
  if(x.checkedIn){
    const done=element('button','done');
    done.setAttribute('aria-label','已報到 · 查看 '+info(x));
    done.onclick=()=>showPerson(x);
    done.append(icon('done'),'已報到');
    li.append(done);
  }else{
    const quick=element('button','quick');
    quick.setAttribute('aria-label','報到 '+info(x));
    quick.append(icon('check'),'報到');
    quick.onclick=()=>quickCheck(x);
    li.append(quick);
  }
  return li;
}
function updateList(){
  const pool=matches(),list=visible(pool);
  const counts={all:pool.length,waiting:pool.filter(x=>!x.checkedIn).length};
  counts.done=counts.all-counts.waiting;
  const {status,query,session}=state.filters;
  for(const btn of $('status').children){
    btn.setAttribute('aria-pressed',String(btn.dataset.status===status));
    btn.querySelector('span').textContent=counts[btn.dataset.status];
  }
  $('summary').textContent=[state.event,session==='all'?'全部場次':session,states[status],list.length+' 位來賓'].join(' · ');
  $('clearQuery').hidden=!query;
  $('rows').replaceChildren(...list.map(row));
  $('empty').hidden=!!list.length;
  const empty=!state.attendees.length;
  $('empty').querySelector('h3').textContent=empty?'尚無來賓':'沒有符合條件的來賓';
  const more=!empty&&!list.length&&query&&matches(true).length;
  $('broaden').hidden=!more;
  if(more){
    $('empty').querySelector('h3').textContent=pool.length?'此報到狀態下查無來賓':'此場次查無來賓';
    $('broaden').textContent=pool.length?'顯示所有報到狀態（'+pool.length+'）':'搜尋全部場次與狀態（'+more+'）';
    $('broaden').onclick=()=>{filter(pool.length?{status:'all'}:{session:'all',status:'all'});syncInputs()};
  }
  $('reset').hidden=empty;
  $('openFile').hidden=!empty;
  const x=selected(),outside=x&&!list.includes(x);
  $('resume').hidden=!(narrow.matches&&outside);
  if(outside)$('resume').querySelector('span').textContent='上次選取　'+who(x)+'（篩選外）';
  $('outside').hidden=!outside;
}
function updateTotals(){
  const total=state.attendees.length,done=state.attendees.filter(x=>x.checkedIn).length;
  $('arrived').textContent=done;
  $('total').textContent=' / '+total;
  $('waiting').textContent='未報到 '+(total-done);
  $('progress').max=total||1;
  $('progress').value=done;
  const x=state.undo&&state.attendees.find(x=>x.id===state.undo.id);
  $('undo').disabled=!x;
  $('undoTicket').textContent=x?x.ticket:'';
  $('undo').title=x?'復原上次修改 · '+info(x):'沒有可復原的修改';
  $('undo').setAttribute('aria-label',$('undo').title);
}
function editControls(){
  const dirty=!!changed(selected());
  $('save').disabled=!dirty;
  $('cancel').disabled=!dirty&&!narrow.matches;
  $('checkedText').textContent=$('checked').checked?'已報到':'未報到';
}
function populateEditor(){
  const x=selected();
  $('placeholder').hidden=!!x;
  $('editor').hidden=!x;
  if(!x)return;
  $('person').textContent=x.name;
  $('context').textContent=x.organization;
  $('ticket').textContent=x.ticket;
  $('slot').textContent=x.session;
  avatar($('avatar'),x);
  $('checked').checked=x.checkedIn;
  $('notes').value=x.notes;
  editControls();
}
function layout(){
  if(!narrow.matches&&$('sheet').open)$('sheet').close();
  (narrow.matches?$('sheet'):$('desk')).append($('editor'));
  (narrow.matches?$('files'):$('csvSpot')).append($('csv'));
  editControls();
  updateList();
}
function syncInputs(){
  for(const k of ['session','query'])$(k).value=state.filters[k];
}
function load(next,preview=false){
  state=next;
  positions=new Map(state.attendees.map((x,i)=>[x,i]));
  demo=preview;
  $('demo').hidden=!demo;
  $('stored').hidden=true;
  $('event').textContent=state.event||'尚未載入活動';
  document.title=state.event?state.event+' · 活動報到台':'活動報到台';
  const sessions=new Set(['上午','下午',...state.attendees.map(x=>x.session),state.filters.session]);
  sessions.delete('all');
  $('session').replaceChildren(new Option('全部場次','all'),...Array.from(sessions,s=>new Option(s,s)));
  syncInputs();
  updateTotals();
  populateEditor();
  updateList();
}
function toast(msg,undo=false){
  clearTimeout(toastTimer);
  $('message').textContent=msg;
  $('toastUndo').hidden=!undo;
  $('toast').hidden=false;
  toastTimer=setTimeout(hideToast,5500);
}
function hideToast(){$('toast').hidden=true}
$('dismiss').onclick=hideToast;
function confirmChange(title,description,action,run){
  $('question').textContent=title;
  $('explain').textContent=description;
  $('continue').textContent=action;
  $('continue').onclick=()=>{$('confirm').close();run()};
  $('back').onclick=()=>$('confirm').close();
  $('confirm').showModal();
}
function leaveDraft(run){
  if(changed(selected())){
    confirmChange('捨棄尚未儲存的變更？',who(selected())+' 的修改尚未儲存。','捨棄變更',()=>{populateEditor();run()});
  }else run();
}
function rowFocus(x){
  const row=Array.from($('rows').children).find(li=>li.dataset.id===String(x.id));
  (row?.firstElementChild||$('undo')).focus({preventScroll:true});
}
function showPerson(x){
  if(!x)return;
  const open=()=>{
    hideToast();
    if(x!==selected()){
      state.selectedId=x.id;
      store();
      populateEditor();
      for(const li of $('rows').children){
        li.dataset.selected=String(li.dataset.id===String(x.id));
        li.firstElementChild.setAttribute('aria-current',li.dataset.selected);
      }
      $('outside').hidden=visible().includes(x);
      $('resume').hidden=!narrow.matches||$('outside').hidden;
    }
    if(narrow.matches){
      $('sheet').showModal();
      $('close').focus();
    }
  };
  if(x===selected())open();else leaveDraft(open);
}
function closeSheet(){if($('sheet').open)$('sheet').close()}
$('close').onclick=()=>leaveDraft(closeSheet);
$('sheet').oncancel=e=>{e.preventDefault();$('close').click()};
$('sheet').onclick=e=>{
  if(e.target===$('sheet')&&e.clientY<$('sheet').getBoundingClientRect().top)$('close').click();
};
$('resume').onclick=()=>showPerson(selected());
$('checked').onchange=editControls;
$('notes').oninput=editControls;
$('cancel').onclick=()=>{populateEditor();closeSheet()};
function markActive(){
  demo=false;
  $('demo').hidden=true;
}
function saveChange(x,checkedIn,notes){
  const previous={checkedIn:x.checkedIn,notes:x.notes};
  if(previous.checkedIn===checkedIn&&previous.notes===notes)return;
  markActive();
  state.undo={id:x.id,previous};
  state.selectedId=x.id;
  Object.assign(x,{checkedIn,notes});
  store();
  closeSheet();
  updateTotals();
  populateEditor();
  updateList();
  const what=previous.checkedIn===checkedIn?'已更新備註':checkedIn?'已報到':'已取消報到';
  toast(who(x)+' '+what,true);
  if(document.activeElement===document.body)rowFocus(x);
}
function quickCheck(x){
  if(x.checkedIn)return;
  leaveDraft(()=>saveChange(x,true,x.notes));
}
$('editor').onsubmit=e=>{
  e.preventDefault();
  const x=selected();
  if(x&&changed(x)){
    const notes=$('notes').value===x.notes.replace(/\r\n?/g,'\n')?x.notes:$('notes').value;
    saveChange(x,$('checked').checked,notes);
  }
};
function undo(){
  if(!state.undo)return;
  leaveDraft(()=>{
    const x=state.attendees.find(x=>x.id===state.undo.id);
    if(!x)return;
    markActive();
    Object.assign(x,state.undo.previous);
    state.undo=null;
    store();
    updateTotals();
    populateEditor();
    updateList();
    toast('已復原 '+who(x)+' · '+(x.checkedIn?'已報到':'未報到'));
  });
}
$('undo').onclick=$('toastUndo').onclick=undo;
function filter(changes){
  Object.assign(state.filters,changes);
  store();
  updateList();
  const top=document.querySelector('.roster').getBoundingClientRect().top;
  const header=document.querySelector('header').getBoundingClientRect().bottom;
  if(top<header-1)scrollBy(0,top-header);
}
$('query').oninput=()=>filter({query:$('query').value});
$('query').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('query').blur()};
$('session').onchange=()=>filter({session:$('session').value});
for(const btn of $('status').children)btn.onclick=()=>filter({status:btn.dataset.status});
$('clearQuery').onclick=()=>{$('query').value='';filter({query:''});$('query').focus()};
$('reset').onclick=()=>{filter({session:'all',query:'',status:'all'});syncInputs();$('query').focus()};

function hideMenu(){$('filesButton').setAttribute('aria-expanded','false')}
$('filesButton').onclick=()=>{
  const open=$('filesButton').getAttribute('aria-expanded')==='true';
  $('filesButton').setAttribute('aria-expanded',String(!open));
};
document.addEventListener('click',e=>{if(!e.target.closest('#filesButton'))hideMenu()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('filesButton').getAttribute('aria-expanded')==='true'){hideMenu();$('filesButton').focus()}
});
$('files').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.relatedTarget.closest('#files,#filesButton'))hideMenu()});
function download(name,value,type){
  const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportSaved(run){
  if(!changed(selected()))return run();
  confirmChange('一併儲存變更？',who(selected())+' 的修改將儲存至活動並匯出。','儲存並匯出',()=>{$('editor').requestSubmit();run()});
}
$('export').onclick=()=>exportSaved(()=>download('checkin.json',JSON.stringify(state,null,2),'application/json'));
$('csv').onclick=()=>exportSaved(()=>{
  const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
  download('attendees.csv',[columns.join(','),...visible().map(x=>columns.map(k=>quote(x[k])).join(','))].join('\r\n'),'text/csv;charset=utf-8');
});
$('openFile').onclick=$('import').onclick=()=>$('file').click();
function replace(next,example){
  const apply=()=>{
    load(next,example);
    store();
    scrollTo(0,0);
    toast((example?'已載入示範活動':'已匯入 ' + state.event)+' · '+state.attendees.length+' 位來賓');
  };
  if((!demo&&state.attendees.length)||changed(selected())){
    confirmChange(example?'載入示範活動？':'匯入「'+next.event+'」？',
      '這會取代此裝置的「'+state.event+'」與目前的修改。需要保留時，請先下載活動。',example?'載入示範活動':'匯入活動',apply);
  }else apply();
}
$('file').onchange=async()=>{
  const f=$('file').files[0];
  if(!f)return;
  $('file').value='';
  try{
    const data=JSON.parse(await f.text());
    if(data.format!==KEY||typeof data.event!=='string'||!Array.isArray(data.attendees)||
        !data.attendees.every(x=>columns.every(k=>typeof x[k]===(k==='checkedIn'?'boolean':'string')))||
        typeof data.filters?.query!=='string'||typeof data.filters.session!=='string'||!Object.hasOwn(states,data.filters.status))throw Error();
    replace(data,false);
  }catch{toast('無法匯入，請選擇活動 JSON 檔。原有活動已保留。')}
};
async function sample(){
  const response=await fetch('./sample.json');
  return response.json();
}
$('sample').onclick=async()=>replace(await sample(),true);
async function start(){
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved){
    load(saved);
    $('stored').hidden=false;
  }else{
    load(await sample(),true);
  }
  layout();
  narrow.addEventListener('change',()=>{hideMenu();layout()});
}
start();

