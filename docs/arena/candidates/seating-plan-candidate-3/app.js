'use strict';
const $=id=>document.getElementById(id);
const icons={
  undo:'<path d="M9 5 3 11l6 6m-6-6h11q7 0 7 8"/>',
  open:'<path d="M3 18V5h7l2 3h8v3M3 19l3-8h16l-3 8Z"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  arrow:'<path d="m9 6 6 6-6 6"/>',
  add:'<path d="M5 12h14M12 5v14"/>',
  tick:'<path d="m4 12 5 5 11-11"/>',
  guest:'<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20v-1a7 6 0 0 1 14 0v1m4-5v-5m-2.5 2.5h5"/>',
  chair:'<path d="M6 14V5a8 3 0 0 1 12 0v9M4 15a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2H4ZM6 17v4m12-4v4M10 6v4m4-4v4"/>',
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>';
for(const id of ['undo','save','open','close']) $(id).insertAdjacentHTML("afterbegin",icon(id));
const picture={
  W:'<path d="M9 37V20a15 15 0 0 1 30 0v17M13 37V20a11 11 0 0 1 22 0v17M24 9v28M13 23h22M5 37h38v4H5Z"/><path d="M16 18l3-3m10 15 3-3m-15 5 3-3"/>',
  H:'<path d="M5 12h38v5H5Zm3 5v22m32-22v22M14 39V26c5-6 15-6 20 0v13M5 39h38v3H5ZM12 12V6h5v6m12 0V8h5v4M14.5 4V2"/><path fill="#f3c681" stroke="none" d="M23 38q-8-2-3-10l2 4q3-4 2-8 11 14-1 14"/>',
  G:'<path d="M23 40V25m0-21-9 14h5l-9 10h6L6 37q17-3 34 0L30 28h6l-9-10h5ZM11 12v6m-3-3h6M38 5v8m-4-4h8M5 42q14-4 24 0m1-1 12-1"/>'
};
const ornament='<svg class="sprig" viewBox="0 0 88 84" aria-hidden="true" fill="currentColor"><path d="M1 65Q32 69 80 22M8 64Q30 48 35 16M29 59Q48 62 67 48" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M21 54Q9 48 11 28q11 6 10 26M27 43Q14 26 22 16q7 5 5 27M34 29q-3-16 5-24 4 13-5 24M24 53q4-17 20-20-3 11-20 20M39 55q11-17 24-18-5 12-24 18M18 65q16-3 28 10-20 1-28-10M49 58q13-4 27 3-19 7-27-3M58 40q-2-20 8-28 3 16-8 28M68 32q4-14 19-14-6 14-19 14"/><g fill="#efca89"><circle cx="45" cy="24" r="4"/><circle cx="52" cy="30" r="3"/><circle cx="50" cy="16" r="3"/><circle cx="74" cy="45" r="4"/><circle cx="82" cy="50" r="2.5"/><circle cx="51" cy="69" r="3"/></g></svg>';
function runner(t){
  return '<div class="runner">'+ornament+'<div><svg viewBox="0 0 48 48" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+picture[t.id]+'</svg><h3>'+t.name+'</h3></div>'+ornament+'</div>';
}
const storeKey='maple-hall.HALL-17.seating.v1';
let plan,seats,previousEdit,eventTables,guestList,aisles;
let timer;
const placeOf=g=>seats[guestList.indexOf(g)];
const occupant=p=>guestList[seats.indexOf(p)];
const identity=g=>g.name+' · '+g.party;
const where=p=>p?eventTables.find(t=>t.places.includes(p)).name+' '+p:'Waiting';
const allowed=(g,p)=>!g.needsAisle||aisles.includes(p);
const why=g=>g.name+' needs an aisle seat';
const aisle=g=>g.needsAisle?'<span class="need">Needs aisle</span>':'';
function target(g,place) {
  const previous=placeOf(g), other=occupant(place);
  if(previous===place)return 'Current seat';
  if(other&&!previous)return 'Waiting guests need an empty seat';
  if(!allowed(g,place))return why(g);
  if(other&&!allowed(other,previous))return why(other);
  return '';
}
function render(){
  const waiting=guestList.filter(g=>!placeOf(g));
  const seated=guestList.length-waiting.length;
  $('undo').disabled=!previousEdit;
  $('undo').title=previousEdit?'Undo · '+previousEdit.label:'Nothing to undo';
  $('undo').setAttribute('aria-label',previousEdit?'Undo '+previousEdit.label:'Undo last change');
  $('board').innerHTML='<section class="queue" aria-labelledby="wait"><h2 id="wait">Waiting <span>'+waiting.length+'</span></h2><div class="line">'+
  (waiting.map(g=>'<button class="waiting" data-g="'+g.id+'" ><span class="sr">Seat waiting guest </span><span class="person"><b>'+g.name+'</b><span>'+g.party+'</span></span>'+aisle(g)+icon('arrow')+'</button>').join('')||'<span class="done">'+icon('tick')+' Everyone has a seat</span>')+
  '</div></section><section aria-labelledby="map"><div class="section-title"><h2 id="map">Seating plan</h2><span class="counts"><b>'+seated+'</b> seated <i>·</i> <b>'+(plan.tables.flatMap(t=>t.places).length-seated)+'</b> empty</span></div><div class="tables">'+
  eventTables.map(t=>'<section class="table '+t.id+'" aria-label="'+t.name+' table">'+runner(t)+t.places.map((p,i)=>{
    const g=occupant(p), isAisle=aisles.includes(p);
    const label=(g?'Move or swap at ':'Choose a guest for ')+t.name+' ';
    return '<button class="card '+(g?'':'vacant')+'" data-seat="'+p+'" '+(g?'data-g="'+g.id+'"':'')+' ><span class="sr">'+label+'</span><span class="loc"><strong>'+p+'</strong>'+(isAisle?'<span>Aisle</span>':'')+'</span>'+
     (g?'<span class="person"><b>'+g.name+'</b><span>'+g.party+'</span></span>'+aisle(g):'<span class="add">'+icon('add')+' Empty</span>')+'</button>'
  }).join('')+'</section>').join('')+'</div></section>'+
  '<footer><span id="state">'+icon('tick')+' Saved in this browser</span><span id="hint">Choose a guest or an empty place to edit</span></footer>';
}
function option(g,p,bySeat){
  let reason=target(g,p),other=occupant(p);
  const person=bySeat?g:other;
  const title=bySeat?g.name:((!placeOf(g)?where(p):p)+(aisles.includes(p)?' · Aisle':'')+' · '+(other?other.name:'Empty'));
  const detail=person?person.party+(bySeat&&placeOf(g)?' · '+where(placeOf(g)):'')+(person.needsAisle&&!reason?' · Needs aisle':''):'';
  if(!bySeat && other===g) return '<button disabled class="choice"><span><b>'+p+'</b> · Current seat</span></button>';
  const action=other?'Swap':(placeOf(g)?'Move':'Seat');
  return '<button data-person="'+g.id+'" data-place="'+p+'" class="choice" '+(reason?'disabled':'')+'><span><b>'+title+'</b>'+(detail?'<small>'+detail+'</small>':'')+(reason?'<small class="reason">'+reason+'</small>':'')+'</span>'+(reason?'':'<strong>'+action+icon('arrow')+'</strong>')+'</button>'
}
function showEditor(g,p){
  const dialog=$('editor');
  let content='';
  if(g){
    const here=placeOf(g);
    $('who').textContent=g.name;
    $('context').textContent=g.party+' · '+where(here)+(g.needsAisle?' · Needs aisle':'');
    if(g.note)content+='<p class="note">'+g.note+'</p>';
    if(here)content+='<div class="edit-title"><h3>Move or swap</h3><button id="unseat">'+icon('guest')+' Move to waiting</button></div>';
    else content+='<h3>Choose an empty place</h3>';
    if(!here) {
      content+='<p class="help">Occupied places are reserved for swaps.'+(g.needsAisle?' Aisle places are '+aisles.join(', ')+'.':'')+'</p>';
      if(!eventTables.flatMap(t=>t.places).some(q=>!occupant(q)&&allowed(g,q))) content+='<p class="reason">All aisle seats are taken. Move someone from W1, H1 or G1 first.</p>';
      const empty=eventTables.flatMap(t=>t.places).filter(q=>!occupant(q));
      empty.sort((a,b)=>Number(allowed(g,b))-Number(allowed(g,a)));
      content+='<div class="choices open-list">'+empty.map(q=>option(g,q,false)).join('')+'</div>';
    }else for(const t of eventTables){
      const choices=t.places.slice().sort((a,b)=>Number(!!target(g,a))-Number(!!target(g,b)));
      content+='<h4 class="'+t.id+'">'+t.name+'</h4><div class="choices">'+choices.map(q=>option(g,q,false)).join('')+'</div>';
    }
  }else{
    $('who').textContent=where(p);
    $('context').textContent='Empty'+(aisles.includes(p)?' · Aisle':' · Standard place');
    content+='<h3>Choose a guest</h3>';
    for(let seated of [false,true]){
      const list=guestList.filter(person=>!!placeOf(person)===seated);
      if(list.length)content+='<h4>'+(seated?'Move from another table':'Waiting')+'</h4><div class="choices">'+list.map(person=>option(person,p,true)).join('')+'</div>';
    }
  }
  $('options').innerHTML=content;
  if($('unseat'))$('unseat').onclick=()=>change(g,null);
  hideNotice();
  dialog.showModal();
  $('options').scrollTop=0;
}
function hideNotice(){clearTimeout(timer);$('notice').hidden=true}
function notify(message,undoable=false){
  hideNotice();
  $('notice').hidden=false;
  $('reverse').hidden=!undoable;
  $('feedback').textContent=message;
  timer=setTimeout(()=>{if(!$('notice').contains(document.activeElement))hideNotice()},4700);
}
function error(text){
  $('warning').hidden=false;
  $('warning').textContent=text;
}
function persist(){
  $('warning').hidden=true;
  try{localStorage.setItem(storeKey,JSON.stringify({seats,previousEdit}))}
  catch{
    $('state').textContent='Unsaved changes';
    error('Browser storage is unavailable. Download the plan to keep your changes. ');
    const again=document.createElement('button');again.textContent='Retry';again.onclick=()=>{render();persist()};$('warning').append(again);
  }
}
function focusOn(id){
  const el=document.querySelector('[data-g="'+id+'"]');
  if(el){el.focus({preventScroll:true});const r=el.getBoundingClientRect();
  if(r.top<0||r.bottom>innerHeight-76)el.scrollIntoView({block:'center'})}
}
function commit(next,label,id){
  if($('editor').open)$('editor').close();
  if(next.every((p,i)=>p===seats[i])){notify('This plan is already open');return}
  previousEdit={before:seats,label,id};
  seats=next;
  render();persist();notify(label,true);
  if(id)focusOn(id);
}
function change(g,p){
  const prev=placeOf(g);
  if(p&&target(g,p))return;
  const next=[...seats], other=p?occupant(p):null;
  if(other)next[guestList.indexOf(other)]=prev;
  next[guestList.indexOf(g)]=p;
  commit(next,identity(g)+' → '+where(p)+(other?' · '+identity(other)+' → '+where(prev):''),g.id);
}
function undo(){
  if(!previousEdit)return;
  const {before,id}=previousEdit;
  previousEdit=null;
  seats=before;render();persist();
  const g=guestList.find(person=>id===person.id);
  notify(g?'Undone · '+identity(g)+' → '+where(placeOf(g)):'Previous plan restored');
  if(g)focusOn(id);else $('open').focus();
}
function valid(next){
  const all=eventTables.flatMap(t=>t.places),used=new Set();
  return Array.isArray(next)&&next.length===guestList.length&&next.every((p,i)=>{
    if(p===null)return true;
    if(!all.includes(p)||used.has(p)||!allowed(guestList[i],p))return false;
    used.add(p);return true;
  })
}
const exportPlan=xs=>({...plan,guests:guestList.map((g,i)=>({...g,place:xs[i]}))});
function sameData(a,b){
  if(a===b)return true;
  return a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&sameData(a[k],b[k]));
}
function connect(){
  $('board').onclick=e=>{
    const b=e.target.closest('button');
    if(b)showEditor(guestList.find(g=>g.id===b.dataset.g),b.dataset.seat);
  };
  $('close').onclick=()=>$('editor').close();
  $('options').onclick=e=>{
    const b=e.target.closest('[data-person]');
    if(b&&!b.disabled)change(guestList.find(g=>g.id===b.dataset.person),b.dataset.place);
  };
  $('undo').onclick=$('reverse').onclick=undo;
  $('open').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    e.target.value='';
    try {
      const data=JSON.parse(await f.text());
      const next=data.guests.map(g=>g.place);
      if(!sameData(exportPlan(next),data))throw Error();
      if(!valid(next)){error('Seat conflict. Check place IDs, duplicate seats and aisle requirements, then open the file again.');return}
      $('warning').hidden=true;
      commit(next,'Opened '+f.name,null);
    }catch{error('Choose a Maple Hall supper JSON file with the original event, tables and guest list.')}
  };
  $('save').onclick=()=>{
    const link=document.createElement('a');
    const url=URL.createObjectURL(new Blob([JSON.stringify(exportPlan(seats),null,2)+'\n'],{type:'application/json'}));
    link.href=url;link.download='maple-hall-supper.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
}
async function init(){
  try{plan=await (await fetch('./supper.json')).json()}catch{
    error('Could not load supper.json. Reload to retry.');return;
  }
  eventTables=plan.tables;guestList=plan.guests;aisles=plan.aislePlaces;
  seats=guestList.map(g=>g.place);previousEdit=null;
  try {
    const state=JSON.parse(localStorage.getItem(storeKey));
    if(valid(state?.seats)){seats=state.seats;if(valid(state.previousEdit?.before))previousEdit=state.previousEdit}
  }catch{}
  render();connect();persist();
}
init();
