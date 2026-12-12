const $ = id => document.getElementById(id);
const storageKey = 'maple-hall-17:seating-v1:' + location.pathname.replace(/index\.html$/, '');
const symbols = {
  undo:'M4 10h11a6 6 0 0 1 0 12h-5M9 5l-5 5 5 5',
  open:'M3 19V5h7l2 3h8v3M3 19l3-8h16l-3 8Z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  check:'m4 12 5 5L20 6', plus:'M12 5v14M5 12h14',close:'M6 6l12 12M6 18 18 6',
  back:'M9 5 2 12l7 7M2 12h18',
  'Ceramics club':'M8 3h8M9 4c1 4-5 6-5 10q0 5 4 7h8q4-2 4-7c0-4-6-6-5-10M5 12q7 3 14 0M5 16q7 3 14 0',
  'Choir':'M9 17a3.5 2.8 -20 1 1-7 1a3.5 2.8 -20 1 1 7-1V6l11-3v12a3.5 2.8 -20 1 1-7 1a3.5 2.8 -20 1 1 7-1M9 10l11-3',
  'Hosts':'M3 11 12 3l9 8M5 10v10h14V10M10 20v-7h4v7',
  'Gardeners':'M12 21v-7Q1 14 3 5q8 0 9 9Zm0 2Q10 3 21 3q1 9-9 10M7 9l5 5m0-1 5-6'
};
function icon(type,size=19){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[type]+'"/></svg>';
}
for(const id of ['undo','open','download']){
  $(id).insertAdjacentHTML('afterbegin',icon(id));
  $(id).setAttribute('aria-label', id==='undo'?'Undo last change':id==='open'?'Open plan':'Download plan');
}
let seed, data, previous, last='', saved=true, selected=null, selectedPlace=null;
let fileReading=false, messageTimeout;
const plan = () => data.guests.map(g=>g.place);
const guest = id => data.guests.find(g=>g.id===id);
const occupant = place => data.guests.find(g=>g.place===place);
const table = place => data.tables.find(t=>t.places.includes(place));
const aisle = place => data.aislePlaces.includes(place);
const identity = g => g.name+' ('+g.party+')';
const current = g => g.place || 'waiting';
const locationName = place => table(place).name+' '+place;
const need = g => g.needsAisle?' · Needs aisle':'';
const waiting = () => data.guests.filter(g=>!g.place);
const code = p => '<span class="code">'+p+(aisle(p)?'<span class="aisle">Aisle</span>':'')+'</span>';
const emblem = g => '<span class="emblem '+g.party.split(' ')[0].toLowerCase()+'">'+icon(g.party,21)+'</span>';
const person = g => '<span class="person"><span class="name">'+g.name+'</span><span class="group">'+g.party+'</span></span>';
const badge = g => g?.needsAisle?'<span class="need">Needs aisle</span>':'';
function validPlaces(places){
  if(!Array.isArray(places) || places.length!==seed.guests.length) return false;
  const occupied = new Set();
  return places.every((p,i)=>{
    if(p===null) return true;
    if(occupied.has(p)||!table(p)||(seed.guests[i].needsAisle&&!aisle(p))) return false;
    occupied.add(p);
    return true;
  });
}
function apply(places){ data.guests.forEach((g,i)=>g.place=places[i]); }
function showError(text,retry=false){
  const box=$('error');
  box.textContent=text;
  box.hidden=false;
  const btn=document.createElement('button');
  btn.textContent=retry?'Retry saving':'Dismiss';
  btn.onclick=()=>{box.hidden=true;if(retry){persist();updateMeta()}};
  box.append(btn);
  if(!retry)box.scrollIntoView({block:'nearest'});
}
function persist(){
  try{
    localStorage.setItem(storageKey,JSON.stringify({places:plan(),previous,last}));
    saved=true;
    $('error').hidden=true;
  }catch{
    saved=false;
    showError('Changes are in this tab only. Download the plan to keep them.',true);
  }
}
function updateMeta(){
  $('undo').disabled=!previous;
  $('undo').title=previous?'Undo · '+last:'Nothing to undo';
  $('undo').setAttribute('aria-label',previous?'Undo '+last:'Undo last change');
  $('save').innerHTML=saved?icon('check',17)+'Saved in this browser':'Unsaved · download to keep changes';
  $('last').textContent=last;
}
function announce(message){$('announce').textContent=message}
function explain(g,destination){
  const other=occupant(destination);
  if(g.place===destination)return 'This is '+g.name+'’s current place.';
  if(g.needsAisle&&!aisle(destination))return g.name+' needs an aisle place. '+destination+' is not on the aisle.';
  if(!g.place&&other)return destination+' is occupied by '+identity(other)+'. Choose an empty place.';
  if(other?.needsAisle&&!aisle(g.place))return other.name+' needs an aisle place. '+g.place+' is not on the aisle.';
  return '';
}
function command(g,destination){
  if(occupant(destination))return 'Swap';
  return g.place?'Move':'Seat';
}
function placeButton(p){
  const g=occupant(p), a=guest(selected);
  const same=!!g&&a===g, reason=a&&!same?explain(a,p):'';
  const blocked=reason?(a.needsAisle&&!aisle(p)?'Off aisle':!a.place?'Occupied':'Needs aisle'):'';
  const action=a&&!same&&!reason?command(a,p):'';
  const intent=same?'Cancel selection':reason|| (a?action+' '+identity(a)+(g?' with '+identity(g):' at '+p):'');
  const body=g?emblem(g)+person(g):'<span class="label">'+icon('plus',17)+'Empty</span>';
  return '<button class="seat '+(g?'filled':'empty')+(same?' selected':'')+(action?' valid':'')+'" data-place="'+p+'"'+(same?' aria-pressed="true"':'')+(reason?' aria-disabled="true" title="'+reason+'"':'')+'>'+code(p)+body+
    (action?'<span class="verb">'+action+'</span>':same?icon('check'):blocked?'<span class="need">'+blocked+'</span>':badge(g))+'<span class="sr"> · '+table(p).name+' '+intent+'</span></button>';
}
function render(){
  const list=waiting();
  $('queue').innerHTML='<h2 id="waiting">Waiting <b>'+list.length+'</b></h2>'+
    (list.length?'<div class="waiters">'+list.map(g=>'<button data-guest="'+g.id+'" aria-pressed="'+(selected===g.id)+'" class="waiter '+(selected===g.id?'selected':'')+'">'+emblem(g)+person(g)+badge(g)+(selected===g.id?icon('check',17):'')+'</button>').join('')+'</div>':'<p>Everyone has a seat.</p>');
  const n=data.guests.length-list.length;
  $('count').textContent=n+' seated · '+(data.tables.flatMap(t=>t.places).length-n)+' empty';
  $('board').innerHTML=data.tables.map(t=>'<section class="table" aria-labelledby="table-'+t.id+'"><div class="tablehead '+t.id+'"><div><h3 id="table-'+t.id+'">'+t.name+'</h3><small>'+t.places.filter(occupant).length+' of '+t.places.length+' seated</small></div></div><div class="seats">'+t.places.map(placeButton).join('')+'</div></section>').join('');
  $('hint').textContent=selected?'Choose a highlighted place':'Select a guest to seat, move or swap';
  updateMeta();
  showSelection();
}
function showSelection(){
  const g=guest(selected), box=$('action');
  box.hidden=!g;
  if(!g){box.innerHTML='';return}
  const valid=data.tables.flatMap(t=>t.places).filter(p=>!explain(g,p));
  const options=valid.filter(p=>!occupant(p));
  const intro=g.needsAisle?'Aisle only. ':'';
  const info=(intro+(g.place?'Choose a place to move or swap.':'Choose an empty place.'));
  const single=options.length===1?options[0]:null;
  const action=single?'<button id="shortcut">'+(g.place?'Move to ':'Seat at ')+locationName(single)+'</button>':'';
  const unseat=g.place?'<button id="unseat" aria-label="Unseat '+identity(g)+' and return to waiting">Unseat</button>':'';
  box.innerHTML='<div class="action-top">'+emblem(g)+'<div class="person"><strong>'+g.name+' · '+(g.place||'Waiting')+'</strong><span class="group">'+g.party+need(g)+'</span></div>'+unseat+'<button id="cancel" aria-label="Cancel selection">'+icon('close')+'</button></div><div class="context"><p id="why"></p>'+action+'</div>';
  $('why').textContent=valid.length?info:'No eligible places. Free an aisle place first.';
  $('cancel').onclick=cancelSelection;
  if(g.place)$('unseat').onclick=()=>move(g,null);
  if(single)$('shortcut').onclick=()=>move(g,single);
  announce(identity(g)+' selected. '+$('why').textContent);
}
const seatSelector = p => '[data-place="'+p+'"]';
const guestSelector = g => g.place?seatSelector(g.place):'[data-guest="'+g.id+'"]';
function restoreFocus(selector,scroll=false){
  const el=document.querySelector(selector);
  if(!el)return;
  el.focus({preventScroll:true});
  if(scroll)el.scrollIntoView({block:'nearest'});
}
function select(g){
  $('toast').hidden=true;
  if(selected===g.id)return cancelSelection();
  selected=g.id;
  render();
  restoreFocus(guestSelector(g),true);
}
function cancelSelection(){
  if(!selected)return;
  const g=guest(selected);
  selected=null;
  render();
  restoreFocus(guestSelector(g),true);
  announce('Selection cancelled.');
}
function commit(before,message,focusTarget){
  previous=before;
  last=message;
  selected=null;
  persist();
  render();
  restoreFocus(focusTarget,true);
  notify(message);
}
function notify(message){
  const box=$('toast');
  clearTimeout(messageTimeout);
  box.hidden=false;
  box.textContent=message;
  announce(message);
  messageTimeout=setTimeout(()=>box.hidden=true,4200);
}
function move(g,destination){
  if(destination===g.place)return cancelSelection();
  const reason=destination&&explain(g,destination);
  if(reason){
    $('why').textContent=reason;
    $('why').classList.add('blocked');
    announce(reason);
    return;
  }
  const before=plan(), from=g.place, other=destination?occupant(destination):null;
  if(other)other.place=from;
  g.place=destination;
  const message=other?identity(g)+' → '+destination+' · '+identity(other)+' → '+from:
    identity(g)+' · '+(from||'Waiting')+' → '+(destination||'Waiting');
  if($('picker').open)$('picker').close();
  commit(before,message,guestSelector(g));
}
function pick(place){
  selectedPlace=place;
  const d=$('picker');
  let html='<div class="pick-head"><h2 id="pick-title">'+locationName(place)+(aisle(place)?' · Aisle':'')+'</h2><button id="close" aria-label="Close guest list">'+icon('close')+'</button></div>';
  for(const [heading,list] of [['Seat from waiting',waiting()],['Move from a table',data.guests.filter(g=>g.place)]]){
    if(!list.length)continue;
    html+='<h3>'+heading+'</h3>';
    for(const g of list){
      const reason=explain(g,place);
      html+='<button class="choice" data-pick="'+g.id+'" '+(reason?'disabled':'')+'>'+emblem(g)+person(g)+(g.place?code(g.place):'')+
        (reason?'<span class="need">Needs aisle</span>':'<span class="verb">'+command(g,place)+'</span>')+'</button>';
    }
  }
  d.innerHTML=html;
  $('close').onclick=()=>d.close();
  d.showModal();
  d.scrollTop=0;
}
$('picker').onclick=e=>{
  const btn=e.target.closest('[data-pick]');
  if(btn)move(guest(btn.dataset.pick),selectedPlace);
};
$('queue').onclick=e=>{
  const btn=e.target.closest('[data-guest]');
  if(btn)select(guest(btn.dataset.guest));
};
$('board').onclick=e=>{
  const btn=e.target.closest('[data-place]');
  if(!btn)return;
  const p=btn.dataset.place;
  if(selected)move(guest(selected),p);
  else if(occupant(p))select(occupant(p));
  else pick(p);
};
$('undo').onclick=()=>{
  if(!previous)return;
  const changed=data.guests.find((g,i)=>g.place!==previous[i]);
  apply(previous);
  previous=null;
  selected=null;
  last='Undid '+last;
  persist();
  render();
  if(changed)restoreFocus(guestSelector(changed),true);
  notify(last);
};
document.addEventListener('keydown',e=>{
  if($('picker').open||e.isComposing)return;
  if(e.key==='Escape')cancelSelection();
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();$('undo').click()}
});
$('download').onclick=()=>{
  const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download='maple-hall-2027-01-23.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
};
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const f=e.target.files[0];
  if(!f||fileReading)return;
  fileReading=true;
  e.target.value='';
  try{
    const parsed=JSON.parse(await f.text());
    const places=parsed.guests.map(g=>g.place);
    if(!validPlaces(places))throw Error();
    const matches=(a,b)=>a===b || (a && b && typeof a==='object' && typeof b==='object' &&
      Array.isArray(a)===Array.isArray(b) && Object.keys(a).length===Object.keys(b).length &&
      Object.keys(a).every(k=>Object.hasOwn(b,k)&&matches(a[k],b[k])));
    parsed.guests.forEach((g,i)=>g.place=seed.guests[i].place);
    if(!matches(parsed,seed))throw Error();
    const before=plan();
    $('error').hidden=true;
    if(places.every((p,i)=>p===before[i])){
      persist();updateMeta();notify('Plan opened · seating unchanged');
    }else{
      apply(places);
      commit(before,'Opened seating plan','#open');
    }
  }catch{showError('Could not open this plan. Choose a Maple Hall JSON file with valid places. Your seating is unchanged.')}
  finally{fileReading=false}
};
const toast=document.createElement('div');
toast.id='toast';toast.hidden=true;
document.body.append(toast);
new ResizeObserver(([entry])=>{
  document.documentElement.style.setProperty('--reserve',selected&&getComputedStyle(entry.target).position==='fixed'?entry.target.offsetHeight+25+'px':'0px');
}).observe($('action'));
async function start(){
  seed=await (await fetch('./supper.json')).json();
  data=structuredClone(seed);
  try{
    const stored=JSON.parse(localStorage.getItem(storageKey));
    if(stored&&validPlaces(stored.places)){
      apply(stored.places);
      if(validPlaces(stored.previous))previous=stored.previous;
      last=stored.last||'';
    }
  }catch{saved=false}
  render();
}
start().catch(()=>showError('Could not load the supper list. Reload this page to try again.'));
