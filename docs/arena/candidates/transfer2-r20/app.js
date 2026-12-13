(()=>{
'use strict';
const $ = sel => document.querySelector(sel);
const paths = {
 folder:'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
 down:'m6 9 6 6 6-6',
 print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17.5 11.5h.5',
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
 users:'M10 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8ZM3 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 5a3 3 0 0 1 0 6m1 3q4 1 4 6',
 lanes:'M3 4h18M3 12h18M3 20h18M6 8h6m-2-2 2 2-2 2m8 6h-6m2-2-2 2 2 2',
 undo:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12h-3',
 refresh:'M20 4v6h-6M4 20v-6h6M4 9a8.5 8.5 0 0 1 16 1M4 14a8.5 8.5 0 0 0 16 1',
 check:'M4 12l5 5L20 6',
 swap:'M3 7h17l-4-4M21 17H4l4 4',
 close:'M5 5l14 14M19 5 5 19',
 more:'M5 11h.2v.2H5zM12 11h.2v.2H12zM19 11h.2v.2H19z',
 edit:'m4 16 12-12 4 4L8 20l-5 1ZM14 6l4 4',
 upload:'M12 16V3M6 9l6-6 6 6M3 16v5h18v-5',
 download:'M12 3v13M6 10l6 6 6-6M3 16v5h18v-5',
 csv:'M5 3h14v18H5zM5 9h14M5 15h14M12 9v12',
 minus:'M4 12h16',
};
const icon = key => `<svg class="icon ${key}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const {meet, entries:original} = start;
const key='heat-sheet:'+new URL('.',location.href).pathname+meet.name+meet.date;
const lanes=Array.from({length:meet.lanes},(_,i)=>i+1);
const modal=$('#modal');
const copy=structuredClone;
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const nt=t=>t||'NT';
const validTime=t=>typeof t==='string'&&(t===''||/^\d\d:[0-5]\d\.\d\d$/.test(t));
const originalOf=r=>original.find(e=>e.entry_id===r.entry_id);
const active=r=>r.status==='entered';
const duplicateName=r=>original.some(o=>o.event_id===r.event_id&&o.entry_id!==r.entry_id&&o.name===r.name);
const maxHeat=id=>Math.ceil(original.filter(r=>r.event_id===id).length/meet.lanes);
const orderedHeats=id=>Array.from({length:maxHeat(id)},(_,i)=>i+1);
function seed(rows){
 const pool=rows.filter(active).sort((a,b)=>{
  const t=a.seed_time||'~',u=b.seed_time||'~';
  return t===u?a.entry_id.localeCompare(b.entry_id):t<u?-1:1;
 });
 const last=Math.ceil(pool.length/meet.lanes);
 pool.forEach((r,i)=>{
  r.heat=last-Math.floor(i/meet.lanes);
  r.lane=meet.lane_priority[i%meet.lanes];
 });
}
function fresh(){
 const entries=original.map(r=>({...r,heat:null,lane:null,prior_heat:null,prior_lane:null}));
 for(const e of meet.events)seed(entries.filter(r=>r.event_id===e.id));
 return {version:1,meet,original,entries,event:meet.events[0].id,history:[],drafts:{}};
}
let state=fresh(), warning='',timer;
const event=()=>meet.events.find(e=>e.id===state.event);
const rows=(id=state.event)=>state.entries.filter(r=>r.event_id===id);
const byId=id=>state.entries.find(r=>r.entry_id===id);
const at=(h,l,id)=>rows(id).find(r=>active(r)&&r.heat===h&&r.lane===l);
const previous=(h,l,id)=>rows(id).find(r=>!active(r)&&r.prior_heat===h&&r.prior_lane===l);
const shortName=r=>duplicateName(r)?r.name+' · '+r.swimmer_id:r.name;
const where=(h,l)=>h?`Heat ${h} · Lane ${l}`:'Unassigned';
const who=r=>`${r.name} · ${r.team} · ${r.swimmer_id}`;
const count=(n,name)=>`${n} ${name}${n===1?'':'s'}`;
const label=(r,action)=>`${action} ${who(r)} · ${where(r.heat||r.prior_heat,r.lane||r.prior_lane)}`;
function say(message){
 clearTimeout(timer);
 const el=$('#toast');
 el.textContent=message;
 el.classList.toggle('show',!!message);
 timer=setTimeout(()=>el.classList.remove('show'),3400);
}
function save(){
 try{
  localStorage.setItem(key,JSON.stringify(state));
  warning='';
 }catch{warning='Unsaved · export meet'}
 status();
}
function status(){
 const n=Object.keys(state.drafts).length;
 $('#saved').className=warning?'warning':'';
 $('#saved').innerHTML=warning||`${icon('check')}${n?count(n,'draft')+'<span class=local> saved</span>':'Saved<span class=local> locally</span>'}`;
}
function change(description,mutate){
 state.history.push({event:state.event,entries:copy(rows()),description});
 mutate();
 close();
 save();
 render();
 say(description+' · Undo available');
}
const undoIndex=()=>state.history.findLastIndex(record=>record.event===state.event);
function undo(){
 const index=undoIndex();
 if(index<0)return;
 const [last]=state.history.splice(index,1);
 state.entries=state.entries.map(r=>last.entries.find(old=>old.entry_id===r.entry_id)||r);
 save(); render(); say('Undone · '+last.description);
}
function seat(h,l){
 const r=at(h,l),scratch=!r&&previous(h,l),entry=r||scratch;
 const attrs=entry?`data-id="${entry.entry_id}"`:'';
 const open=`data-act="edit" ${attrs}`;
 return `<div class="seat ${r?'':scratch?'scratched':'vacant'}" ${attrs}>
 <div class="lane">${l}</div>
 ${entry?`<button class="person" ${open} aria-label="${label(entry,'Edit')}"><strong>${entry.name}</strong><small>${entry.team} <b>·</b> ${entry.swimmer_id}</small></button>`:'<div class="person">Vacant</div>'}
 ${r?`<button class="clock ${r.seed_time?'':'nt'}" title="Edit seed time" ${open} aria-label="${label(r,'Edit seed time for')}, ${nt(r.seed_time)}">
 ${Object.hasOwn(state.drafts,r.entry_id)?'<em>Draft</em>':''}${nt(r.seed_time)}</button>
 <button class="action" data-act="move" ${attrs} title="Move or swap lanes" aria-label="${label(r,'Move or swap')}">${icon('swap')}</button>
 <button class="action" ${open} title="Edit time or scratch" aria-label="${label(r,'Edit or scratch')}">${icon('more')}</button>`:scratch?`<button class="scratch-note" ${open}>Scratched<small>Lane vacant</small></button>
 <button class="action" ${open} title="Restore entry" aria-label="${label(scratch,'Restore')}">${icon('undo')}</button>`:''}
 </div>`;
}
function heat(h){
 const n=rows().filter(r=>active(r)&&r.heat===h).length;
 return `<section class="heat" aria-label="Heat ${h}">
 <div class="heat-title"><h2>Heat ${h}</h2><span>${count(n,'swimmer')}</span></div>
 <div class="columns"><span>Lane</span><span>Swimmer</span><span>Seed time</span></div>
 ${lanes.map(l=>seat(h,l)).join('')}</section>`;
}
function strip(group,title,action){
 if(!group.length)return '';
 return `<section class="strip"><h3>${title}</h3>${group.map(r=>`<button data-act="${action}" data-id="${r.entry_id}"><span>${r.name}<small>${r.team} · ${r.swimmer_id}</small></span><span>${!active(r)?where(r.prior_heat,r.prior_lane):nt(r.seed_time)}</span>${icon(action==='move'?'swap':'edit')}</button>`).join('')}</section>`;
}
function render(){
 $('#events').innerHTML=meet.events.map((e,i)=>`<button data-act="event" data-id="${e.id}" aria-current="${e.id===state.event}"><span>0${i+1}</span>${e.name}</button>`).join('');
 const last=state.history[undoIndex()];
 $('#undo').disabled=!last;
 $('#undo').title=last?`Undo ${last.description} in ${meet.events.find(e=>e.id===last.event).name}`:'No changes yet';
 const activeHeats=orderedHeats(state.event);
 $('#board').innerHTML=`<div class="heats">${activeHeats.map(heat).join('')}</div>`+
 strip(rows().filter(r=>active(r)&&!r.heat),'Unassigned · choose a lane','move')+
 strip(rows().filter(r=>!active(r)),'Scratches · previous lanes','edit');
 status();
 printPages();
}
function close(){
 if(modal.open)modal.close();
}
function show(title,detail,body,style=''){
 say('');
 modal.className=style;
 modal.innerHTML=`<div class="dlg-top"><h2 id="dialog-title">${title}</h2><button data-act="close" class="action" aria-label="Close">${icon('close')}</button></div>${detail?`<div class="detail">${detail}</div>`:''}${body}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function confirmAction(title,text,action,button,red=false){
 show(title,'',`<p>${text}</p><footer><button data-act="close">Cancel</button><button id="yes" class="${red?'danger':'primary'}">${button}</button></footer>`);
 $('#yes').onclick=action;
}
function edit(r){
 const id=r.entry_id,base=originalOf(r);
 const hasDraft=Object.hasOwn(state.drafts,id);
 show(r.name,`${r.team} · ${r.swimmer_id} <br>${event().name} · ${active(r)?where(r.heat,r.lane):'Scratched'}`,
 active(r)?`<form id="timeForm" novalidate>
 <label for="time">Seed time</label><input id="time" autocomplete="off" placeholder="mm:ss.hh" maxlength="12" aria-describedby="hint error" value="${esc(state.drafts[id]??r.seed_time)}">
 <small id="hint">Use mm:ss.hh or leave blank for no time (NT).</small>
 <div class="error" id="error" role="alert"></div>
 <div class="original">Original ${nt(base.seed_time)} · Current ${nt(r.seed_time)}</div>
 <div class="edit-actions"><button type="button" data-act="move" data-id="${id}">${icon('swap')}Move or swap</button><button type="button" id="scratch">Scratch</button></div>
 <footer><button type="button" id="discard">${hasDraft?'Discard draft':'Cancel'}</button><button class="primary" type="submit">Save time</button></footer></form>`:
 `<p>Previous position: ${where(r.prior_heat,r.prior_lane)}<br>Seed ${nt(r.seed_time)} · Original ${nt(base.seed_time)}</p><p>${r.prior_heat&&!at(r.prior_heat,r.prior_lane)?'Restoring returns this swimmer to the vacant lane.':'Restore to the unassigned list and choose a lane.'}</p>
 <footer><button data-act="close">Cancel</button><button class="primary" id="restore">Restore entry</button></footer>`);
 if(!active(r)){
  $('#restore').onclick=()=>change(`${r.name} restored`,()=>{
   if(r.prior_heat&&!at(r.prior_heat,r.prior_lane)){r.heat=r.prior_heat;r.lane=r.prior_lane}
   r.status='entered';r.prior_heat=r.prior_lane=null;
  });
  return;
 }
 const input=$('#time');
 input.focus();input.select();
 input.oninput=()=>{
  if(input.value===r.seed_time)delete state.drafts[id];
  else state.drafts[id]=input.value;
  $('#discard').textContent=Object.hasOwn(state.drafts,id)?'Discard draft':'Cancel';
  $('#error').textContent='';input.removeAttribute('aria-invalid');save();
 };
 $('#discard').onclick=()=>{delete state.drafts[id];save();close();render()};
 $('#timeForm').onsubmit=e=>{
  e.preventDefault();
  const value=input.value.trim();
  if(!validTime(value)){
   $('#error').textContent='Enter a time like 00:32.40. Seconds must be 00–59.';
   input.setAttribute('aria-invalid','true');input.focus();return;
  }
  delete state.drafts[id];
  if(r.seed_time===value){close();save();render();return}
  change(`${r.name} · ${nt(value)}`,()=>r.seed_time=value);
 };
 $('#scratch').onclick=()=>confirmAction(`Scratch ${r.name}?`,`${r.team} · ${r.swimmer_id} · ${event().name}<br>${r.heat?where(r.heat,r.lane)+' will stay vacant.':'This entry will stay on the scratch list.'}`,
 ()=>change(`${r.name} scratched`,()=>{
  r.status='scratched';r.prior_heat=r.heat;r.prior_lane=r.lane;r.heat=r.lane=null;
 }),'Scratch',true);
}


function move(r){
 show('Move or swap',`${who(r)}<br>${event().name} · ${where(r.heat,r.lane)}`,`<div class="targets">
 ${orderedHeats(state.event).map(h=>`<section><h3>Heat ${h}</h3>${lanes.map(l=>{
 const other=at(h,l);
 return `<button data-h="${h}" data-l="${l}" aria-pressed="false" ${other===r?'disabled':''}><b>${l}</b><span>${other?other.name:'Vacant'}${other&&duplicateName(other)?`<small>${other.team} · ${other.swimmer_id}</small>`:''}</span></button>`;
 }).join('')}</section>`).join('')}</div><div id="preview" aria-live="polite">Choose a destination lane.</div>
 <footer><button data-act="close">Cancel</button><button class="primary" id="apply" disabled>Move</button></footer>`,'wide');
 modal.querySelectorAll('[data-h]').forEach(btn=>btn.onclick=()=>{
  modal.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
  btn.setAttribute('aria-pressed','true');
  const h=+btn.dataset.h,l=+btn.dataset.l,other=at(h,l);
  $('#preview').innerHTML=`${shortName(r)} → ${where(h,l)}${other?`<br>${shortName(other)} → ${where(r.heat,r.lane)}`:''}`;
  $('#apply').disabled=false;
  $('#apply').textContent=other?'Swap lanes':'Move swimmer';
  $('#apply').onclick=()=>change(other?'Lanes swapped':`${r.name} moved`,()=>{
   if(other){other.heat=r.heat;other.lane=r.lane}
   r.heat=h;r.lane=l;
  });
 });
}
function entries(){
 show('Entries',`${event().name} · ${rows().length+' entries'}`,
 `<div class="entries"><div><span>Swimmer</span><span>Original</span><span>Current</span></div>`+
 rows().map(r=>`<button data-act="edit" data-id="${r.entry_id}"><span>${r.name}<small>${r.team} · ${r.swimmer_id}</small></span>
 <span>${nt(originalOf(r).seed_time)}</span><span>${nt(r.seed_time)}<small>${!active(r)?'Scratched':!r.heat?'Unassigned':`H${r.heat} · L${r.lane}`}${Object.hasOwn(state.drafts,r.entry_id)?' · Draft':''}</small></span></button>`).join('')+'</div>','wide');
}
function files(){
 show('Meet file',`${meet.name} · Both events`,
 `<div class="file-actions">
 <button data-act="export">${icon('download')}<span>Export meet (.json)<small>Continue on another device with drafts and undo history.</small></span></button>
 <button data-act="import">${icon('upload')}<span>Import meet (.json)<small>Open a saved copy of this meet.</small></span></button>
 <button data-act="csv">${icon('csv')}<span>Export CSV<small>Current assignments, seed times and scratches.</small></span></button>
 </div><div id="file-error" class="error" role="alert"></div>`);
}
function download(ext,data){
 const file=new Blob([data],{type:ext==='csv'?'text/csv;charset=utf-8':'application/json'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(file);a.download=`Riverside-Club-Meet-${meet.date}.${ext}`;
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 close();
}
function csv(){
 const keys=[...Object.keys(original[0]),'heat','lane','prior_heat','prior_lane','original_seed_time','draft_time'];
 const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"';
 return [keys,...state.entries.map(r=>keys.map(k=>k==='original_seed_time'?originalOf(r).seed_time:k==='draft_time'?state.drafts[r.entry_id]:r[k]))].map(line=>line.map(quote).join(',')).join('\r\n')+'\r\n';
}
function readMeet(data){
 const fail=()=>{throw Error('Invalid meet file')};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(data.version!==1||!same(data.meet,meet)||!same(data.original,original)||!meet.events.some(e=>e.id===data.event))fail();
 function validRows(entries,source){
  if(!Array.isArray(entries)||entries.length!==source.length)fail();
  const occupied=new Set();
  entries.forEach((r,i)=>{
   const base=source[i];
   if(['entry_id','event_id','swimmer_id','name','team','note'].some(k=>r[k]!==base[k])||!validTime(r.seed_time)||!['entered','scratched'].includes(r.status))fail();
   const valid=(h,l)=>h===null&&l===null||orderedHeats(r.event_id).includes(h)&&lanes.includes(l);
   if(!valid(r.heat,r.lane)||!valid(r.prior_heat,r.prior_lane)||(active(r)?r.prior_heat:r.heat))fail();
   if(r.heat){
    const seat=`${r.event_id}-${r.heat}-${r.lane}`;
    if(occupied.has(seat))fail();
    occupied.add(seat);
   }
  });
 }
 validRows(data.entries,original);
 if(!Array.isArray(data.history))fail();
 for(const record of data.history){
  const baseline=original.filter(r=>r.event_id===record.event);
  if(!baseline.length||typeof record.description!=='string')fail();
  validRows(record.entries,baseline);
 }
 if(typeof data.drafts!=='object'||Array.isArray(data.drafts))fail();
 for(const [id,t] of Object.entries(data.drafts))if(!original.some(r=>r.entry_id===id)||typeof t!=='string')fail();
 return data;
}
$('#file').onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 e.target.value='';
 try{
  const replacement=readMeet(JSON.parse(await file.text()));
  confirmAction('Open saved meet?',`Replace both events on this device with ${esc(file.name)}? This file includes ${count(replacement.history.length,'change')} and ${count(Object.keys(replacement.drafts).length,'draft')}.`,()=>{
   state=replacement;close();save();render();say('Meet imported');
  },'Import meet');
 }catch{
  files();
  $('#file-error').textContent='Choose a valid Riverside Club Meet JSON file. Your current meet is unchanged.';
 }
};
function printPages(all=true){
 $('#paper').innerHTML=meet.events.filter(e=>all||e.id===state.event).map(e=>{
  const extras=rows(e.id).filter(r=>!active(r)||!r.heat);
  const table=(h,items)=>`<h3>${h}</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>${items.join('')}</tbody></table>`;
  const line=(l,r,note)=>`<tr><td>${l}</td><td>${r?`${r.name} · ${r.swimmer_id}`:'—'}</td><td>${r?.team||''}</td><td>${r?nt(r.seed_time):''}</td><td>${note}</td></tr>`;
  return `<article><h1>${meet.name}</h1><p>March 20, 2027 · ${meet.lanes} lanes</p><h2>${e.name}</h2>`+
  orderedHeats(e.id).map(h=>table(`Heat ${h}`,lanes.map(l=>{
   const r=at(h,l,e.id);
   const scratch=previous(h,l,e.id);
   return line(l,r,r?'':scratch?'Vacant · scratch':'Vacant');
  }))).join('')+
  (extras.length?table('Scratches and unassigned entries',extras.map(r=>line(r.prior_heat?`H${r.prior_heat} L${r.prior_lane}`:'—',r,active(r)?'Unassigned':'Scratched'))):'')+
  '<p>NT = no seed time</p></article>';
 }).join('');
}
function printOptions(){
 const n=Object.keys(state.drafts).length;
 show('Print heat sheets',`${meet.name} · March 20, 2027`,
 `<div class="ranges"><label><input type="radio" name="scope" value="all" checked>Both events</label><label><input type="radio" name="scope" value="single">${event().name} only</label></div>
 ${n?`<p>${count(n,'draft')} pending. Sheets use the last saved times.</p>`:''}
 <footer><button data-act="close">Cancel</button><button class="primary" id="print">${icon('print')}Print sheets</button></footer>`);
 $('#print').onclick=()=>{
  printPages($('input[name=scope]:checked').value==='all');
  close();window.print();
 };
}
window.addEventListener('afterprint',()=>printPages());
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]');
 if(!btn)return;
 const {act,id}=btn.dataset;
 switch(act){
 case 'close':close();render();break;
 case 'event':state.event=id;save();render();say('');break;
 case 'undo':undo();break;
 case 'entries':entries();break;
 case 'edit':edit(byId(id));break;
 case 'move':move(byId(id));break;
 case 'reseed':confirmAction(`Reseed ${event().name}?`,'Rebuild heats using saved times, fastest swimmers in the final heat. Manual positions will change. Scratched swimmers stay out.',()=>change(`${event().name} reseeded`,()=>seed(rows())),'Reseed event');break;
 case 'files':files();break;
 case 'csv':download('csv',csv());break;
 case 'export':download('json',JSON.stringify(state,null,2));break;
 case 'import':$('#file').click();break;
 case 'print':printOptions();break;
 }
});
modal.addEventListener('cancel',render);
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const b=modal.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom){close();render()}
});
document.addEventListener('keydown',e=>{
 if(!modal.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();undo()}
});
try{
 const stored=localStorage.getItem(key);
 if(stored)state=readMeet(JSON.parse(stored));else save();
}catch{warning='Save unavailable'}
render();
})();
