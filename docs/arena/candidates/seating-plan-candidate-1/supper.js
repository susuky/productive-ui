const $ = id => document.getElementById(id);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const key = 'maple-hall/HALL-17/seating';
const dialog = $('picker');
let fixture, seats, tables, active, history = [], timer;
const person = (id, list = active) => list.find(g => g.id === id);
const seated = place => active.find(g => g.place === place);
const aisle = place => fixture.aislePlaces.includes(place);
const waiting = () => active.filter(g => !g.place);
const identity = g => g.name+' · '+g.party;
const snapshot = () => active.map(g => g.place);
const restore = places => fixture.guests.map((g,i) => ({...g,place:places[i]}));
const valid = places => Array.isArray(places) && places.length === fixture.guests.length &&
  places.every((p,i)=> p === null || (seats.includes(p) && places.indexOf(p) === i &&
  (!fixture.guests[i].needsAisle || aisle(p))));

function announce(text){
  clearTimeout(timer);
  $('message').textContent = text;
  timer = setTimeout(() => $('message').textContent = '', 3900);
}
function save(){
  try{
    localStorage.setItem(key, JSON.stringify({places:snapshot(), history}));
    $('warning').replaceChildren();
  }catch{
    $('warning').innerHTML='Browser save failed. Download a copy or <button id="retry">Retry save</button>';
    $('retry').onclick=save;
  }
}
function badge(g){
  return g.needsAisle ? '<span class="need">Needs aisle</span>' : '';
}
const code = p => '<span class="code">'+p+(aisle(p)?'<span class="aisle">Aisle</span>':'')+'</span>';
const label = g => '<span class="name">'+g.name+'</span><span class="party">'+g.party+'</span>';
function seat(p){
  const g = seated(p);
  return '<button class="seat '+(g?'occupied':'empty')+'" data-place="'+p+'">'+
    '<span class="line">'+code(p)+(g?badge(g):'')+'</span>'+
    (g?label(g):'<span class="vacant">'+icon('plus')+' Empty</span>')+
    '<span class="sr">'+(g?'Change seat or swap':'Choose guest')+'</span></button>';
}
function queue(g){
  const initials=g.name.split(' ').map(n=>n[0]).join('');
  return '<button class="guest" data-wait="'+g.id+'">'+
    '<span class="initial" aria-hidden="true" data-initials="'+initials+'"></span><span class="who">'+label(g)+'</span>'+
    badge(g)+icon('arrow')+'<span class="sr">Choose a seat</span></button>';
}
function table(t){
  const count=t.places.filter(seated).length;
  const branch='<svg class="branch" viewBox="0 0 98 98" aria-hidden="true"><use href="#sprig"/></svg>';
  return '<section class="table '+t.id+'" aria-labelledby="table-'+t.id+'">'+
    t.places.slice(0,2).map(seat).join('')+'<div class="cloth">'+branch+
    '<div><h3 id="table-'+t.id+'">'+t.name+'</h3><span>'+count+' of 4 seated</span></div>'+branch+'</div>'+
    t.places.slice(2).map(seat).join('')+'</section>';
}
function render(){
  const pending=waiting(), number=active.length-pending.length;
  $('content').innerHTML='<section class="waiting" aria-labelledby="wait"><h2 id="wait">Waiting <span class="count">'+
    pending.length+'</span></h2><div class="queue">'+(pending.length?pending.map(queue).join(''):'<span>Everyone has a seat.</span>')+
    '</div></section><section aria-labelledby="plan"><div class="heading"><h2 id="plan">Seating plan</h2><span>'+
    number+' seated <b>·</b> '+(seats.length-number)+' empty</span></div><div class="room">'+fixture.tables.map(table).join('')+'</div></section>';
  $('reverse').disabled=!history.length;
  $('reverse').title=history.length?'Undo '+history.at(-1).action:'No changes to undo';
  $('reverse').setAttribute('aria-label',$('reverse').title);
  $('content').querySelectorAll('[data-wait]').forEach(b => b.onclick=()=>chooseSeat(person(b.dataset.wait)));
  $('content').querySelectorAll('[data-place]').forEach(b => b.onclick=()=>{
    const p=b.dataset.place;
    seated(p)?chooseSeat(seated(p)):chooseGuest(p);
  });
}
function commit(places,action, target){
  if (!valid(places)) return;
  history.push({places:snapshot(),action});
  active=restore(places);
  save();
  if(dialog.open) dialog.close();
  render();
  announce(action);
  if(target){
    const result=document.querySelector(target);
    result?.focus({preventScroll:true});
    result?.scrollIntoView({block:matchMedia('(max-width: 660px)').matches?'center':'nearest'});
  }
}
function undo(){
  if(!history.length)return;
  const prior=history.pop();
  const focus=document.activeElement.dataset.place;
  active=restore(prior.places);
  save();
  render();
  announce('Undone · '+prior.action);
  if(focus)document.querySelector('[data-place="'+focus+'"]').focus();
  else if($('reverse').disabled)$('upload').focus({preventScroll:true});
}
function blocked(g,p){
  const other=seated(p);
  if(other===g) return 'Current seat';
  if(other&&!g.place) return 'Occupied';
  if(g.needsAisle&&!aisle(p)) return g.name+' needs an aisle';
  if(other?.needsAisle&&!aisle(g.place)) return other.name+' needs an aisle';
  return '';
}
function move(g,p){
  if(p && blocked(g,p))return;
  const other=p && seated(p);
  const text=other?'Swapped '+identity(g)+' → '+p+' and '+identity(other)+' → '+g.place :
    identity(g)+(p?' → '+p:' → Waiting');
  const places = active.map(x=>x===g?p:x===other?g.place:x.place);
  commit(places,text,p?'[data-place="'+p+'"]':'[data-wait="'+g.id+'"]');
}
function sheet(title,sub,body,foot=''){
  dialog.innerHTML='<div class="top"><div><h2 id="title">'+title+'</h2><div class="sub">'+sub+
    '</div></div><button id="close" aria-label="Close" autofocus>'+icon('x')+'</button></div><div class="choices">'+body+
    '</div>'+(foot?'<div class="foot">'+foot+'</div>':'');
  $('close').onclick=()=>dialog.close();
  dialog.showModal();
}
function chooseSeat(g){
  let body='<p class="instruction">'+(g.place?'Move to an empty seat or swap with a guest.':'Choose an empty seat.')+
    (g.needsAisle?' Aisle seats only.':'')+'</p>';
  if(!g.place){
    body+='<div class="options people open-seats">'+seats.filter(p=>!seated(p)).map(p=>{
      const reason=blocked(g,p);
      return '<button data-to="'+p+'" '+(reason?'disabled':'')+'>'+code(p)+
        '<span class="name">'+tables[p]+'</span><span class="verb">'+(reason?'Not an aisle':'Seat here')+'</span></button>';
    }).join('')+'</div>';
  }else for(const t of fixture.tables){
    const places=t.places;
    body+='<h3>'+t.name+'</h3><div class="options">'+places.map(p=>{
      const other=seated(p), reason=blocked(g,p);
      return '<button data-to="'+p+'" '+(reason?'disabled':'')+'>'+code(p)+
        (other?label(other):'<span class="name">Empty</span>')+
        '<span class="verb">'+(reason||(other?'Swap':g.place?'Move here':'Seat here'))+'</span></button>';
    }).join('')+'</div>';
  }
  if(!g.place&&!seats.some(p=>!blocked(g,p))){
    const movable=fixture.aislePlaces.map(seated).filter(x=>!x.needsAisle).map(x=>x.place);
    body=body.replace('Choose an empty seat. Aisle seats only.', 'All aisle seats are taken. Move a guest from '+movable.join(' or ')+' first.');
  }
  if(g.note)body+='<p class="note">'+g.note+'</p>';
  sheet(g.name,g.party+' · '+(g.place||'Waiting'),body,
    g.place?'<button id="unseat">Return to waiting list</button>':'');
  dialog.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>move(g,b.dataset.to));
  if(g.place)$('unseat').onclick=()=>move(g,null);
}
function chooseGuest(p){
  const group=(heading,list)=>list.length?'<h3>'+heading+'</h3><div class="options people">'+list.map(g=>{
    const reason=blocked(g,p);
    return '<button data-from="'+g.id+'" '+(reason?'disabled':'')+'>'+label(g)+'<span class="verb">'+
      (reason?'Needs an aisle':g.place?'Move from '+g.place:'Seat here')+'</span></button>';
  }).join('')+'</div>':'';
  sheet(tables[p]+' · '+p,'Empty seat'+(aisle(p)?' · Aisle':''),group('Waiting',waiting())+
    group('Move a seated guest',active.filter(g=>g.place)));
  dialog.querySelectorAll('[data-from]').forEach(b=>b.onclick=()=>move(person(b.dataset.from),p));
}
// Compared structurally so the order of object keys is immaterial.
const same=(a,b)=>a===b || !!a&&!!b&&typeof a==='object'&&typeof b==='object'&&
  Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&
  Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
async function openPlan(){
  const file=$('file').files[0];
  if(!file)return;
  $('file').value='';
  $('upload').disabled=true;
  try{
    const plan=JSON.parse(await file.text());
    const places=plan.guests.map(g=>g.place);
    if(!valid(places)||!same(plan,{...fixture,guests:restore(places)}))throw Error();
    if(same(places,snapshot())){announce('This plan is already open.');return;}
    sheet('Open this plan?', 'Maple Hall winter supper',
      '<p>'+places.filter(Boolean).length+' seated · '+places.filter(p=>!p).length+' waiting</p><p>This replaces the current seating. You can undo the change.</p>',
      '<button id="accept" class="primary">Open plan</button>');
    $('accept').onclick=()=>commit(places,'Opened plan · '+places.filter(Boolean).length+' seated','#upload');
  }catch{
    sheet('Couldn’t open plan','Choose a Maple Hall supper JSON file.',
      '<p>Use the original guest list and table order, one guest per seat and an aisle for anyone who needs one.</p>',
      '<button id="again">Choose another file</button>');
    $('again').onclick=()=>{dialog.close();$('file').click();};
  }finally{$('upload').disabled=false;}
}
function download(){
  const data=JSON.stringify({...fixture,guests:active},null,2);
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  link.download='maple-hall-supper.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
}
async function setup(){
  fixture=await (await fetch('supper.json')).json();
  seats=fixture.tables.flatMap(t=>t.places);
  tables=Object.fromEntries(fixture.tables.flatMap(t=>t.places.map(p=>[p,t.name])));
  active=fixture.guests;
  try{
    const local=JSON.parse(localStorage.getItem(key));
    if(local&&valid(local.places)){
      active=restore(local.places);
      history=local.history.filter(h=>valid(h.places));
    }
  }catch{$('warning').textContent='Browser storage unavailable. Download your plan to keep a copy.';}
  $('reverse').onclick=undo;
  $('upload').disabled=$('download').disabled=false;
  $('upload').onclick=()=>$('file').click();
  $('file').onchange=openPlan;
  $('download').onclick=download;
  document.addEventListener('keydown', e=>{
    if(!dialog.open&&(e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){
      e.preventDefault();undo();
    }
  });
  render();
}
setup().catch(()=>{$('content').innerHTML='Couldn’t load supper.json. <button onclick="location.reload()">Retry</button>';});
