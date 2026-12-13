'use strict';
const $=id=>document.getElementById(id);
const paths={
undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
redo:'m15 5 6 6-6 6m5-6H10q-7 0-7 8',
open:'M3 19V5h7l2 3h8v3M3 19l3-8h16l-3 8z',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
pool:'M5 13V5a2 2 0 0 1 4 0m4 8V5a2 2 0 0 1 4 0M5 8h8M5 12h8M2 16q2 2 5 0t5 0 5 0 5 0M2 20q2 2 5 0t5 0 5 0 5 0',
check:'m4 12 5 5L20 6',close:'M6 6l12 12M6 18 18 6',
swap:'M3 8h17l-4-4m5 12H4l4 4',
scratch:'M2 20v-1a6 6 0 0 1 6-6h2q6 0 6 7M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 10h6',
reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
edit:'M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
grid:'M3 5h8v14H3zM15 5h6v14h-6z'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const copy=x=>structuredClone(x);
const eventName=id=>meet.events.find(e=>e.id===id).name;
const original=id=>originals.find(e=>e.entry_id===id);
const lanes=Array.from({length:meet.lanes},(_,i)=>i+1);
const clock=/^[0-9]{2}:[0-5][0-9]\.[0-9]{2}$/;
const time=t=>t||'NT';
const active=e=>e.status==='entered';
const nm=e=>e.name+' · '+e.swimmer_id;
const locationText=e=>e.heat?'Heat '+e.heat+' · Lane '+e.lane:'Unassigned';
const heatsFor=entries=>Math.max(1,Math.ceil(entries.filter(active).length/meet.lanes),...entries.filter(active).map(e=>e.heat||0));
function seed(entries){
 const pool=entries.filter(active).sort((a,b)=>(a.seed_time||'Z').localeCompare(b.seed_time||'Z')||a.entry_id.localeCompare(b.entry_id));
 pool.forEach((e,i)=>{
  e.heat=Math.ceil(pool.length/meet.lanes)-Math.floor(i/meet.lanes);
  e.lane=meet.lane_priority[i%meet.lanes];
 });
}
const key='heatsheet.riverside.1.'+location.pathname.replace(/index\.html$/,'');
let state={meet,originalEntries:originals,entries:copy(originals),event:'E50',view:'heats',drafts:{},undo:[],redo:[]};
for(const ev of meet.events) seed(state.entries.filter(e=>e.event_id===ev.id));
const rows=(id=state.event)=>state.entries.filter(e=>e.event_id===id);
const get=id=>state.entries.find(e=>e.entry_id===id);
const placed=(list,h,l)=>list.find(e=>active(e)&&e.heat===h&&e.lane===l);
const scratchedAt=(list,h,l)=>list.filter(e=>!active(e)&&e.heat===h&&e.lane===l);
const board=$('board'), modal=$('popup');
function validEntries(list,expected){
 if(!Array.isArray(list)||list.length!==expected.length) return false;
 const seen=new Set();
 return list.every((e,i)=>{
  const src=expected[i];
  if(!e||['entry_id','event_id','swimmer_id','name','team','note'].some(k=>e[k]!==src[k])||
    typeof e.seed_time!=='string'||e.seed_time&&!clock.test(e.seed_time)||!['entered','scratched'].includes(e.status))return false;
  if(e.heat===null&&e.lane===null)return true;
  if(![1,2].includes(e.heat)||!lanes.includes(e.lane))return false;
  const slot=e.event_id+'-'+e.heat+'-'+e.lane;
  if(active(e)){if(seen.has(slot))return false;seen.add(slot)}
  return true;
 });
}
function valid(s){
 const validEvent=id=>meet.events.some(e=>e.id===id);
 return s&&JSON.stringify(s.meet)===JSON.stringify(meet)&&JSON.stringify(s.originalEntries)===JSON.stringify(originals)&&validEntries(s.entries,originals)&&validEvent(s.event)&&['heats','entries'].includes(s.view)&&s.drafts&&typeof s.drafts==='object'&&Object.entries(s.drafts).every(([id,v])=>original(id)&&typeof v==='string')&&[s.undo,s.redo].every(a=>Array.isArray(a)&&a.every(op=>op&&validEvent(op.event)&&typeof op.message==='string'&&['before','after'].every(k=>validEntries(op[k],originals.filter(e=>e.event_id===op.event)))));
}
function store(){
 try{
  localStorage.setItem(key,JSON.stringify(state));
  $('storage').hidden=true;
  $('status').innerHTML=icon('check')+'Saved locally';
  return true;
 }catch{
  $('status').textContent='Unsaved';
  $('storage').hidden=false;
  return false;
 }
}
let timer;
function note(text){
 clearTimeout(timer);
 const n=$('toast');n.textContent=text;n.hidden=false;
 timer=setTimeout(()=>n.hidden=true,3300);
}
$('retry').onclick=()=>{if(store())note('Meet saved locally')};
function close(){if(modal.open)modal.close()}
function show(content,focus){
 close();
 modal.innerHTML='<button class="close" aria-label="Close" data-action="close">'+icon('close')+'</button>'+content;
 modal.showModal();
 if(focus){$(focus).focus();$(focus).select()}
}
function saved(message,id){
 close();store();render();
 if(id){
  const target=$('edit-'+id)||$('row-'+id);
  if(target){
   target.focus({preventScroll:true});
   const r=target.getBoundingClientRect();
   if(r.top<66||r.bottom>innerHeight-56)target.scrollIntoView({block:'center'});
  }
 }
 note(message);
}
function change(message,id,apply){
 const before=copy(rows());
 apply();
 const after=copy(rows());
 if(JSON.stringify(before)!==JSON.stringify(after)){
  state.undo.push({message,event:state.event,id,before,after});
  state.redo=[];
 }
 saved(message,id);
}
function historyStep(dir){
 const op=state[dir].pop();
 if(!op)return;
 const undo=dir==='undo';
 state[undo?'redo':'undo'].push(op);
 state.event=op.event;
 const data=copy(undo?op.before:op.after);
 state.entries=state.entries.map(e=>e.event_id===op.event?data.find(x=>x.entry_id===e.entry_id):e);
 saved((undo?'Undid ':'Redid ')+op.message,op.id);
}
for(const dir of ['undo','redo'])$(dir).onclick=()=>historyStep(dir);
window.addEventListener('keydown',e=>{
 if(modal.open||!(e.ctrlKey||e.metaKey))return;
 const k=e.key.toLowerCase();
 if(k==='z'||k==='y'){e.preventDefault();historyStep(k==='y'||e.shiftKey?'redo':'undo')}
});
function updateHistory(){
 for(const dir of ['undo','redo']){
  const last=state[dir].at(-1), b=$(dir);
  b.disabled=!last;
  b.title=dir[0].toUpperCase()+dir.slice(1)+(last?' · '+last.message:'');
  b.setAttribute('aria-label',b.title);
 }
}
function editor(e){
 const id=e.entry_id, draft=id in state.drafts;
 const hint=eventName(e.event_id)+' · '+locationText(e);
 show(`<div class="kicker">Edit entry</div><h2 id="dialog-title">${e.name}</h2>
 <p>${e.team} · ${e.swimmer_id}</p><p class="spot">${hint}</p>
 <form id="editor" novalidate>
 <label for="time">Seed time</label><input id="time" name="seed_time" aria-describedby="help error" placeholder="mm:ss.hh" autocomplete="off" value="${esc(draft?state.drafts[id]:e.seed_time)}">
 <small id="help">Use mm:ss.hh or leave blank for unseeded (NT).</small>
 <div id="error" role="alert"></div>
 <div class="baseline">Original ${time(original(id).seed_time)} · Current ${time(e.seed_time)}</div>
 <div class="draftnote" id="draftnote" ${draft?'':'hidden'}>Draft <button type="button" id="discard">Discard draft</button></div>
 <div class="actions"><button type="button" data-action="close">Close</button><button class="primary" type="submit">Save time</button></div></form>
 <div class="more">${active(e)?`<button data-action="move" data-id="${id}">${icon('swap')} Move or swap</button><button class="danger" data-action="scratch" data-id="${id}">${icon('scratch')} Scratch</button>`:`<button data-action="restore" data-id="${id}">Restore swimmer</button>`}</div>`,'time');
 const input=$('time');
 input.oninput=()=>{
  if(input.value===e.seed_time)delete state.drafts[id];else state.drafts[id]=input.value;
  $('error').textContent='';input.removeAttribute('aria-invalid');
  $('draftnote').hidden=!(id in state.drafts);
  store();
 };
 $('discard').onclick=()=>{input.value=e.seed_time;input.oninput();input.focus()};
 $('editor').onsubmit=event=>{
  event.preventDefault();
  const v=input.value.trim();
  if(v&&!clock.test(v)){
   $('error').textContent='Enter a time like 00:32.40. Seconds range from 00 to 59.';
   input.setAttribute('aria-invalid','true');input.focus();return;
  }
  delete state.drafts[id];
  change(nm(e)+' · '+time(e.seed_time)+' → '+time(v),id,()=>e.seed_time=v);
 };
}
function scratch(e){
 change('Scratch · '+nm(e),e.entry_id,()=>e.status='scratched');
}
function restore(e){
 if(e.heat&&(!placed(rows(),e.heat,e.lane))&&e.heat<=heatsFor(rows())){
  change('Restore · '+nm(e),e.entry_id,()=>e.status='entered');
 }else destinations(e);
}
function destinations(e){
 const list=rows();
 const restoring=!active(e);
 const count=restoring?Math.max(heatsFor(list),Math.ceil((list.filter(active).length+1)/6)):heatsFor(list);
 let text=`<div class="kicker">${eventName(state.event)}</div><h2 id="dialog-title">${restoring?'Restore':'Move'} ${e.name}</h2>
 <p>${e.team} · ${e.swimmer_id} · ${locationText(e)}</p>
 <p class="spot">${restoring?'Choose a vacant lane.':'Choose a swimmer to swap, or a vacant lane to move.'}</p><div class="destinations">`;
 for(let h=1;h<=count;h++){
  text+='<section><h3>Heat '+h+'</h3>';
  for(const l of lanes){
   const dest=placed(list,h,l);
   const disabled=dest===e||(dest&&restoring);
   text+=`<button data-action="place" data-id="${e.entry_id}" data-heat="${h}" data-lane="${l}" ${disabled?'disabled':''}><b>${l}</b><span>${dest?dest.name:'Vacant'}<small>${dest?dest.team+' · '+dest.swimmer_id:'Lane '+l}</small></span></button>`;
  }
  text+='</section>';
 }
 show(text+'</div>');
}
function place(e,h,l){
 const dest=placed(rows(),h,l);
 const message=(dest?'Swap · '+e.name+' ↔ '+nm(dest):'Move · '+nm(e))+' · H'+h+' L'+l;
 change(message,e.entry_id,()=>{
  if(dest){dest.heat=e.heat;dest.lane=e.lane}
  Object.assign(e,{heat:h,lane:l,status:'entered'});
 });
}
function reseed(){
 show(`<div class="kicker">Reseed event</div><h2 id="dialog-title">${eventName(state.event)}</h2>
 <p>Rebuild the heats for ${rows().filter(active).length} swimmers using saved seed times? This replaces manual placements in this event. Scratches and time drafts stay on file.</p>
 <div class="actions"><button data-action="close">Cancel</button><button data-action="seed" class="primary">Reseed event</button></div>`);
}
function row(e,l,roster=false){
 const id=e.entry_id,scr=!active(e),draft=id in state.drafts;
 const label=esc(nm(e)+' · '+e.team+' · '+locationText(e));
 const detail=roster?(scr?'Scratched · ':'')+locationText(e)+' · Original '+time(original(id).seed_time):scr?'Vacant · Scratched':'';
 return `<div id="row-${id}" class="row ${scr?'scratched':''}">
 ${roster?'':'<b class="block">'+l+'</b>'}
 <button id="edit-${id}" data-id="${id}" data-action="edit" class="person" title="Edit seed time" >
 <span class="who"><strong>${e.name}</strong><small>${e.team} · ${e.swimmer_id}</small>${detail?'<small class="detail">'+detail+'</small>':''}</span>
 <span class="time ${!e.seed_time?'nt':''}">${time(e.seed_time)}${icon('edit')}${draft?'<small>Draft</small>':''}</span></button>
 <div class="row-actions">${scr?`<button class="restore" data-id="${id}" data-action="restore" aria-label="Restore ${label}">Restore</button>`:
 `<button data-id="${id}" data-action="move" title="Move or swap lanes" aria-label="Move or swap ${label}">${icon('swap')}</button>
 <button class="danger" data-id="${id}" data-action="scratch" title="Scratch swimmer" aria-label="Scratch ${label}">${icon('scratch')}</button>`}</div></div>`;
}
function heat(list,h){
 const taken=list.filter(e=>active(e)&&e.heat===h).length;
 let html=`<section class="heat"><div class="heat-head"><h2>Heat ${h}</h2><span>${taken} of 6 lanes</span></div>
 <div class="columns"><span>Lane</span><span>Swimmer</span><span>Seed time</span><span></span></div>`;
 for(const l of lanes){
  const e=placed(list,h,l)||scratchedAt(list,h,l).at(-1);
  html+=e?row(e,l):'<div class="row empty"><b class="block">'+l+'</b><span>Vacant</span></div>';
 }
 return html+'</section>';
}
function render(){
 updateHistory();
 $('events').innerHTML=meet.events.map((ev,i)=>`<button data-action="event" data-event="${ev.id}" aria-pressed="${state.event===ev.id}"><span>0${i+1}</span>${ev.name}</button>`).join('');
 const list=rows(), roster=state.view==='entries',n=heatsFor(list);
 const inactive=list.filter(e=>!active(e));
 const unplaced=list.filter(e=>active(e)&&!e.heat);
 const rest=inactive.filter(e=>!e.heat||e.heat>n||placed(list,e.heat,e.lane)||scratchedAt(list,e.heat,e.lane).at(-1)!==e);
 const drafts=list.filter(e=>e.entry_id in state.drafts).length;
 board.innerHTML=`<div class="bar"><div class="switch">
 <button data-action="heats" aria-pressed="${!roster}">${icon('pool')}Heats</button>
 <button data-action="entries" aria-pressed="${roster}">${icon('list')}Entries <span>${list.length}</span></button></div>
 <span class="counts">${list.filter(active).length} swimming · ${inactive.length} scratched${drafts?' · '+drafts+' draft'+(drafts>1?'s':''):''}</span>
 <button data-action="reseed" id="reseed">${icon('reset')}Reseed<span> event</span></button></div>
 ${roster?'<section class="heat roster"><div class="heat-head"><h2>All entries</h2><span>'+eventName(state.event)+'</span></div>'+list.map(e=>row(e,null,true)).join('')+'</section>':
 '<div class="sheets">'+Array.from({length:n},(_,i)=>heat(list,i+1)).join('')+'</div>'+
 (rest.length||unplaced.length?'<section class="heat roster"><div class="heat-head"><h2>Off the sheet</h2></div>'+[...unplaced,...rest].map(e=>row(e,null,true)).join('')+'</section>':'')}`;
 $('paper').innerHTML=meet.events.map(ev=>{
  const data=rows(ev.id);
  let s='<article><h1>'+meet.name+'</h1><p>Saturday, March 20, 2027</p><h2>'+ev.name+'</h2>';
  for(let h=1;h<=heatsFor(data);h++){
   s+='<table><caption>Heat '+h+'</caption><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>';
   for(const l of lanes){
    const e=placed(data,h,l);
    const prior=scratchedAt(data,h,l);
    s+='<tr><td>'+l+'</td>'+(e?'<td>'+e.name+'</td><td>'+e.swimmer_id+'</td><td>'+e.team+'</td><td>'+time(e.seed_time)+'</td>':'<td colspan="4">Vacant</td>')+'<td>'+prior.map(x=>'Scratch · '+nm(x)).join(', ')+'</td></tr>';
   }
   s+='</tbody></table>';
  }
  for(const e of data.filter(x=>!active(x)||!x.heat)){
   s+='<p>'+(active(e)?'Unassigned':'Scratched')+' · '+locationText(e)+' · '+nm(e)+' · '+e.team+' · '+time(e.seed_time)+'</p>';
  }
  return s+'<small>NT = no seed time</small></article>';
 }).join('');
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button[data-action]');
 if(!b)return;
 const d=b.dataset,e=get(d.id);
 switch(d.action){
 case 'event':state.event=d.event;store();render();document.querySelector('[data-event="'+d.event+'"]').focus({preventScroll:true});break;
 case 'entries':case 'heats':state.view=d.action;store();render();document.querySelector('[data-action="'+d.action+'"]').focus({preventScroll:true});break;
 case 'edit':editor(e);break;
 case 'close':close();break;
 case 'move':destinations(e);break;
 case 'place':place(e,+d.heat,+d.lane);break;
 case 'scratch':scratch(e);break;
 case 'restore':restore(e);break;
 case 'reseed':reseed();break;
 case 'seed':change('Reseed · '+eventName(state.event),null,()=>seed(rows()));break;
 }
});
modal.addEventListener('close',()=>{
 if(modal.open)return;
 const focus=document.activeElement.id;
 render();
 if(focus)$(focus)?.focus({preventScroll:true});
});
function download(name,type,data){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([data],{type}));
 a.download='riverside-2027-03-20.'+name;
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),15000);
 close();
}
function csv(){
 const headers=['entry_id','event_id','swimmer_id','name','team','seed_time','status','note','heat','lane','original_seed_time','draft_seed_time','has_draft'];
 const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 return [headers.join(','),...state.entries.map(e=>{
  const data={...e,original_seed_time:original(e.entry_id).seed_time,draft_seed_time:state.drafts[e.entry_id],has_draft:e.entry_id in state.drafts};
  return headers.map(k=>quote(data[k])).join(',');
 })].join('\r\n')+'\r\n';
}
$('print').onclick=()=>window.print();
$('export').onclick=()=>{
 show(`<div class="kicker">Both events · 20 entries</div><h2 id="dialog-title">Export meet</h2>
 <button class="option" id="json">${icon('download')}<span>Meet file (.json)<small>Continue on another device with Import. Includes assignments, scratches, originals, drafts and undo history.</small></span></button>
 <button class="option" id="csv">${icon('download')}<span>Spreadsheet (.csv)<small>All entries, times and placements. Scratched entries show their previous lane.</small></span></button>`);
 $('json').onclick=()=>download('json','application/json',JSON.stringify(state,null,2));
 $('csv').onclick=()=>download('csv','text/csv;charset=utf-8',csv());
};
$('open').onclick=()=>{$('file').value='';$('file').click()};
$('file').onchange=async()=>{
 const file=$('file').files[0];
 if(!file)return;
 let next;
 try{next=JSON.parse(await file.text());if(!valid(next))throw Error()}
 catch{show('<h2 id="dialog-title">Could not import meet</h2><p>Choose a Riverside Meet file (.json) from Export. Your current work is unchanged.</p><div class="actions"><button data-action="close">Close</button></div>');return}
 show(`<div class="kicker">Import meet</div><h2 id="dialog-title">${meet.name}</h2><p>${esc(file.name)} · 20 entries · ${Object.keys(next.drafts).length} drafts</p><p>This will replace the current meet, including drafts and undo history.</p>
 <div class="actions"><button data-action="close">Cancel</button><button class="primary" id="accept">Import meet</button></div>`);
 $('accept').onclick=()=>{state=next;saved('Meet imported · '+eventName(state.event));window.scrollTo(0,0)};
};
try{
 const local=localStorage.getItem(key);
 if(local){const s=JSON.parse(local);if(valid(s))state=s}
 store();
}catch{$('storage').hidden=false}
render();
