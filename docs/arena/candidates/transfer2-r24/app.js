
'use strict';
const $=s=>document.querySelector(s), modal=$('#modal');
const paths={
 undo:'M8 4 3 9l5 5M3 9h10a6 6 0 1 1 0 12h-3',
 redo:'M16 4l5 5-5 5m5-5H11a6 6 0 1 0 0 12h3',
 folder:'M2 7V5a2 2 0 0 1 2-2h5l3 4h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
 print:'M6 9V3h12v6m-12 9H3a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-3M6 14h12v7H6zM18 12h1',
 calendar:'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM8 2v5m8-5v5M3 10h18M7 14h2m3 0h2m-7 3h2',
 people:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2m20 0v-2a5 5 0 0 0-4-5m-3-11a4 4 0 0 1 0 8M8.5 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8Z',
 reseed:'M21 3v6h-6m6 0A9 9 0 0 0 4 7m-1 14v-6h6m-6 0a9 9 0 0 0 17 2',
 swap:'M3 8h17l-4-4m5 12H4l4 4',
 close:'M5 5l14 14M5 19 19 5', done:'m4 13 5 5L20 6',
 down:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
 up:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5'
};
const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="${paths[n]}"/></svg>`;
const lanes=Array.from({length:meet.lanes},(_,i)=>i+1);
const storageKey='heatSheet:v1:'+new URL('.',location.href).pathname;
const isIn=r=>r.status==='entered';
const at=(r,h,l)=>r.heat===h&&r.lane===l;
const assignment=r=>r.heat?`Heat ${r.heat} · Lane ${r.lane}`:'Unassigned';
const clock=r=>r.seed_time||'NT';
const validTime=v=>typeof v==='string'&&(!v||/^\d\d:[0-5]\d\.\d\d$/.test(v));
const heatNumbers=list=>Array.from({length:Math.max(1,...list.filter(isIn).map(r=>r.heat))},(_,i)=>i+1);
function seed(entries) {
 const active=entries.filter(isIn).sort((a,b)=>{
   const left=a.seed_time||'NT', right=b.seed_time||'NT';
   return left===right?a.entry_id.localeCompare(b.entry_id):left<right?-1:1;
 });
 const count=Math.ceil(active.length/meet.lanes);
 active.forEach((r,i)=>{r.heat=count-Math.floor(i/meet.lanes);r.lane=meet.lane_priority[i%meet.lanes]});
}
function initial() {
 const entries=structuredClone(original);
 meet.events.forEach(ev=>seed(entries.filter(r=>r.event_id===ev.id)));
 return {format:'HeatSheet/1',meet,originalEntries:original,entries,eventId:meet.events[0].id,drafts:{},history:[],future:[]};
}
let state=initial();
const current=()=>meet.events.find(ev=>ev.id===state.eventId);
const listFor=(ev=current())=>state.entries.filter(r=>r.event_id===ev.id);
const find=id=>state.entries.find(r=>r.entry_id===id);
const source=r=>original.find(x=>x.entry_id===r.entry_id);
function checkFile(data) {
 const eventOK=id=>meet.events.some(e=>e.id===id);
 if(data.format!=='HeatSheet/1'||!eventOK(data.eventId)||!Array.isArray(data.history)||!Array.isArray(data.future)
    ||!data.drafts||Array.isArray(data.drafts)||typeof data.drafts!=='object')throw Error();
 for(const [id,draft] of Object.entries(data.drafts)) {
   if(!original.some(r=>r.entry_id===id)||typeof draft!=='string')throw Error();
 }
 function checkRows(rows) {
   if(rows.length!==original.length)throw Error();
   const assigned=new Set();
   for(const [i,r] of rows.entries()){
    const o=original[i];
    if(Object.keys(o).some(k=>!['status','seed_time'].includes(k)&&r[k]!==o[k])||
      !validTime(r.seed_time)||!['entered','scratched'].includes(r.status)||
      !lanes.includes(r.lane)||![1,2].includes(r.heat))throw Error();
    if(isIn(r)){
      const key=[r.event_id,r.heat,r.lane].join('/');
      if(assigned.has(key))throw Error();
      assigned.add(key);
    }
   }
 }
 checkRows(data.entries);
 for(const change of [...data.history,...data.future]){
    if(!eventOK(change.eventId)||typeof change.label!=='string')throw Error();
    checkRows(change.entries);
 }
 data.meet=meet;data.originalEntries=original;
 return data;
}
function persist(){
 try{
   localStorage.setItem(storageKey,JSON.stringify(state));
   $('#failure').hidden=true;
   $('#stored').innerHTML=icon('done')+'Saved locally';
   return true;
 }catch{
   $('#failure').hidden=false;
   $('#stored').textContent='Unsaved';
   return false;
 }
}
let timer;
function notify(message,undo=true){
 clearTimeout(timer);
 $('#note').textContent=message;
 $('#rollback').hidden=!undo;
 $('.message').hidden=false;
 timer=setTimeout(()=>$('.message').hidden=true,4500);
}
function openDialog(title,body,subtitle=''){
 $('.message').hidden=true;
 modal.innerHTML=`<div class="dialog-head"><div><h2 id="dialog-title">${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div><button class="close" aria-label="Close">${icon('close')}</button></div>${body}`;
 $('.close').onclick=()=>modal.close();
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function focusEntry(id){
 const button=document.querySelector(`[data-edit="${CSS.escape(id||'')}"]`);
 if(button){
  button.focus({preventScroll:true});
  button.scrollIntoView({block:'nearest'});
  const row=button.parentElement;
  row.classList.add('changed');setTimeout(()=>row.classList.remove('changed'),1800);
 }
}
function checkpoint(label,id){return {entries:structuredClone(state.entries),eventId:state.eventId,label,id}}
function commit(label,id,mutate){
 const prev=checkpoint(label,id);
 mutate();
 const changed=JSON.stringify(prev.entries)!==JSON.stringify(state.entries);
 if(changed){state.history.push(prev);state.future=[]}
 modal.close();persist();render();focusEntry(id);
 notify(changed?label:'No changes',changed);
}
function travel(reverse=false){
 if(modal.open)return;
 const from=reverse?state.future:state.history,to=reverse?state.history:state.future;
 const change=from.pop();
 if(!change)return;
 state.eventId=change.eventId;
 to.push(checkpoint(change.label,change.id));
 state.entries=change.entries;
 persist();render();focusEntry(change.id);
 notify((reverse?'Redid · ':'Undid · ')+change.label,false);
}
function laneRow(rows,h,l){
 const occupant=rows.find(r=>isIn(r)&&at(r,h,l));
 const r=occupant||rows.find(r=>!isIn(r)&&at(r,h,l));
 const tile=`<span class="lane">${l}</span>`;
 if(!r)return `<div class="row vacant">${tile}<span>Vacant</span></div>`;
 const id=r.entry_id,title=`${r.name}, ${r.team}, ${r.swimmer_id}`,draft=id in state.drafts;
 return `<div class="row${occupant?'':' vacant'}">
   <button class="person" data-edit="${id}"><span class="sr">${occupant?'Edit':'Restore'} lane</span>
    ${tile}<span class="who"><strong>${occupant?r.name:'Vacant'}</strong><small>${occupant?`${r.team} <b>·</b> ${r.swimmer_id}`:`${r.name} · ${r.swimmer_id} scratched`}</small></span>
    <span class="time">${occupant?clock(r):'Restore'}${draft?'<small>Draft</small>':''}</span>
   </button>${occupant?`<button class="swap" aria-label="Move or swap ${title}" title="Move or swap lanes" data-move="${id}">${icon('swap')}</button>`:''}
  </div>`;
}
function render(){
 const rows=listFor(),out=rows.filter(r=>!isIn(r));
 document.querySelectorAll('[data-event]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.event===state.eventId));
 for(const [sel,stack,verb] of [['#undo',state.history,'Undo'],['#redo',state.future,'Redo']]){
  const btn=$(sel);btn.disabled=!stack.length;
  if(sel==='#redo')btn.hidden=!stack.length;
  btn.title=stack.length?verb+' '+stack.at(-1).label:verb;
  btn.setAttribute('aria-label',btn.title);
 }
 $('#board').innerHTML=heatNumbers(rows).map(h=>{
   const n=rows.filter(r=>isIn(r)&&r.heat===h).length;
   return `<section class="heat" aria-label="${current().name} heat ${h}">
    <div class="heat-head"><h2>Heat ${h}</h2><span>${n} swimmer${n===1?'':'s'}</span></div>
    <div class="legend" aria-hidden="true"><span>Lane</span><span>Swimmer</span><span>Seed time</span></div>
    ${lanes.map(l=>laneRow(rows,h,l)).join('')}</section>`;
 }).join('');
 $('#scratches').hidden=!out.length;
 $('#scratches').innerHTML=`<h2>Scratches (${out.length})</h2>`+out.map(r=>`<button class="scratch-row" data-edit="${r.entry_id}"><span><strong>${r.name}</strong><small>${r.team} · ${r.swimmer_id} · ${clock(r)}${r.entry_id in state.drafts?' · Draft':''}</small></span><span>${assignment(r)}</span><b>Restore</b></button>`).join('');
 printSheets();
}


function edit(id){
 const r=find(id),o=source(r);
 openDialog(r.name,`<p class="place">${current().name} · ${assignment(r)}${isIn(r)?'':' · Scratched'}</p>
   <form id="editor">
    <label for="time">Seed time <span>mm:ss.hh</span></label>
    <div class="field"><input id="time" type="text" placeholder="Unseeded" autocomplete="off" spellcheck="false" aria-describedby="error help"><button type="button" id="clear">Clear</button></div>
    <p id="error" role="alert" hidden></p>
    <p id="help">Original ${clock(o)} · Leave blank for no time (NT).</p>
    <p id="draft" role="status"></p>
    <div class="buttons"><button type="button" id="discard">Cancel</button><button class="primary" type="submit">Save time</button></div>
   </form>
   <div class="extras">${isIn(r)?`<button id="change">${icon('swap')}Move / swap</button><button id="scratch" class="danger">Scratch swimmer</button>`:`<button class="primary" id="restore">Restore swimmer</button>`}</div>`,`${r.team} · ${r.swimmer_id}`);
 const field=$('#time');
 field.value=state.drafts[id]??r.seed_time;
 const displayDraft=()=>$('#draft').textContent=id in state.drafts?($('#failure').hidden?'Draft saved · Cancel to discard':'Draft unsaved · Retry after closing'):'';
 displayDraft();
 field.oninput=()=>{
  if(field.value===r.seed_time)delete state.drafts[id];
  else state.drafts[id]=field.value;
  $('#error').hidden=true;field.removeAttribute('aria-invalid');
  persist();displayDraft();
 };
 $('#clear').onclick=()=>{field.value='';field.oninput();field.focus()};
 $('#discard').onclick=()=>{delete state.drafts[id];persist();modal.close()};
 $('#editor').onsubmit=e=>{
   e.preventDefault();const value=field.value.trim();
   if(!validTime(value)){
     $('#error').hidden=false;
     $('#error').textContent='Use mm:ss.hh, for example 00:32.40. Seconds must be 00–59.';
     field.setAttribute('aria-invalid','true');field.focus();return;
   }
   delete state.drafts[id];
   commit(`${r.name} ${r.swimmer_id} · ${value||'NT'}`,id,()=>r.seed_time=value);
 };
 if(isIn(r)){
   $('#scratch').onclick=()=>commit(`Scratched ${r.name} ${r.swimmer_id} · ${assignment(r)}`,id,()=>r.status='scratched');
   $('#change').onclick=()=>move(id);
 }else{
   $('#restore').onclick=()=>{
     const rows=listFor();
     if(rows.some(x=>isIn(x)&&at(x,r.heat,r.lane))||r.heat>heatNumbers(rows).length)move(id);
     else commit(`Restored ${r.name} ${r.swimmer_id}`,id,()=>r.status='entered');
   };
 }
}
function move(id){
 const r=find(id),restoring=!isIn(r),rows=listFor(),heats=heatNumbers(rows);
 if(restoring&&rows.filter(isIn).length===heats.length*meet.lanes)heats.push(heats.length+1);
 openDialog(restoring?'Restore swimmer':'Move or swap lanes',`<p class="place">${current().name} · ${assignment(r)}</p>
   <p>${restoring?'Select a vacant lane.':'Pick a swimmer to swap with or a vacant lane to move into.'}</p>
   <div class="destinations">${heats.map(h=>`<section><h3>Heat ${h}</h3>${lanes.map(l=>{
    const other=rows.find(x=>isIn(x)&&at(x,h,l));
    return `<button data-heat="${h}" data-lane="${l}" ${other&&(restoring||other===r)?'disabled':''}><span class="sr">Heat ${h} lane</span><b>${l}</b><span>${other?.name||'Vacant'}${other?`<small>${other.team} · ${other.swimmer_id}</small>`:''}</span></button>`;
   }).join('')}</section>`).join('')}</div>`,`${r.name} · ${r.team} · ${r.swimmer_id}`);
 modal.querySelectorAll('[data-heat]').forEach(btn=>btn.onclick=()=>{
  const heat=+btn.dataset.heat,lane=+btn.dataset.lane;
  const other=rows.find(x=>isIn(x)&&at(x,heat,lane));
  const message=other?`Swapped ${r.name} ${r.swimmer_id} ↔ ${other.name} ${other.swimmer_id}`:`${restoring?'Restored':'Moved'} ${r.name} · Heat ${heat}, lane ${lane}`;
  commit(message,id,()=>{
    if(other)Object.assign(other,{heat:r.heat,lane:r.lane});
    Object.assign(r,{heat,lane,status:'entered'});
  });
 });
}
function printSheets(){
 $('#sheets').innerHTML=meet.events.map(ev=>{
   const rows=listFor(ev),out=rows.filter(r=>!isIn(r));
   return `<article><h1>${meet.name}</h1><p>${meet.date} · ${ev.name} · ${ev.id}</p>${heatNumbers(rows).map(h=>`<section><h2>Heat ${h}</h2><table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Finish</th></tr></thead><tbody>${lanes.map(l=>{
      const r=rows.find(x=>isIn(x)&&at(x,h,l));
      return `<tr><td>${l}</td>${r?`<td>${r.name}</td><td>${r.swimmer_id}</td><td>${r.team}</td><td>${clock(r)}</td><td></td>`:`<td colspan="5">Vacant ${out.some(x=>at(x,h,l))?'(scratch)':''}</td>`}</tr>`;
    }).join('')}</tbody></table></section>`).join('')}
   <p>NT = no time${out.length?' · Scratches':''}</p>${out.map(r=>`<p>${assignment(r)} · ${r.name} (${r.swimmer_id}) · ${r.team} · ${clock(r)} · Scratched</p>`).join('')}</article>`;
 }).join('');
}
function download(data,type,name){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
 a.href=url;a.download='Riverside-2027-03-20'+name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
}
const exportMeet=()=>download(JSON.stringify(state,null,2),'application/json','.json');
function exportCSV(){
 const keys=[...Object.keys(original[0]),'heat','lane','original_seed_time','event'];
 const quote=v=>/[",\r\n]/.test(v)?`"${String(v).replaceAll('"','""')}"`:v;
 const rows=state.entries.map(r=>({...r,original_seed_time:source(r).seed_time,event:meet.events.find(e=>e.id===r.event_id).name}));
 download([keys.join(','),...rows.map(r=>keys.map(k=>quote(r[k]??'')).join(','))].join('\r\n')+'\r\n','text/csv;charset=utf-8','-entries.csv');
}
function files(){
 openDialog('Meet file',`<div class="menu">
  <button id="export">${icon('down')}<span>Export meet · JSON<small>Both events, original entries, drafts and undo history</small></span></button>
  <button id="import">${icon('up')}<span>Import meet · JSON<small>Continue from a Heat Sheet file</small></span></button>
  <input type="file" accept=".json,application/json" id="load" hidden>
  <button id="csv">${icon('down')}<span>Export CSV<small>All 20 entries, saved times, lanes and scratches</small></span></button>
  <p id="error" role="alert" hidden></p>
 </div>`,`${meet.name} · ${Object.keys(state.drafts).length} time drafts`);
 $('#export').onclick=exportMeet;
 $('#csv').onclick=exportCSV;
 $('#import').onclick=()=>$('#load').click();
 $('#load').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   try{
     const next=checkFile(JSON.parse(await file.text()));
     if(!modal.open||!e.target.isConnected)return;
     openDialog('Replace this meet?',`<p>Import ${next.entries.length} entries with ${next.entries.filter(r=>!isIn(r)).length} scratches and ${Object.keys(next.drafts).length} time drafts. This replaces the current meet and its undo history on this device.</p>
       <button class="link" id="keep">Export current meet first</button><div class="buttons"><button id="cancel">Cancel</button><button class="primary" id="apply">Import meet</button></div>`,meet.name);
     $('#cancel').onclick=()=>modal.close();$('#keep').onclick=exportMeet;
     $('#apply').onclick=()=>{state=next;persist();modal.close();render();notify('Imported Riverside Club Meet',false)};
   }catch{
     if(!e.target.isConnected)return;
     e.target.value='';$('#error').hidden=false;$('#error').textContent='Choose a complete Riverside Club Meet JSON exported from Heat Sheet. Your current meet is unchanged.';
   }
 };
}
function entries(){
 const rows=listFor();
 openDialog('Original entries',`<div class="roster">${rows.map(r=>`<button data-edit="${r.entry_id}"><span>${r.name}<small>${r.team} · ${r.swimmer_id}</small></span><span>${clock(source(r))}<small>${isIn(r)?assignment(r):'Scratched'}${r.entry_id in state.drafts?' · Draft':''}</small></span></button>`).join('')}</div>
  <a href="entries.csv" download>Download original CSV · both events</a>`,`${current().name} · Original times and current lanes`);
}
function reseed(){
 const rows=listFor(),next=structuredClone(rows);seed(next);
 const changes=next.filter((r,i)=>!at(rows[i],r.heat,r.lane)).length;
 openDialog('Reseed this event?',`<p>Reassign ${rows.filter(isIn).length} swimmers by saved seed time, replacing manual swaps. Scratches stay out. The fastest six swim last, in lanes ${meet.lane_priority.join(', ')}.</p>
   <p class="place">${changes} lane assignments will change.</p>
   <div class="buttons"><button id="cancel">Cancel</button><button id="apply" class="primary">Reseed event</button></div>`,current().name);
 $('#cancel').onclick=()=>modal.close();
 $('#apply').onclick=()=>commit(`Reseeded ${current().name}`,null,()=>seed(rows));
}
$('#undo').insertAdjacentHTML('afterend','<button id="redo" data-icon="redo" aria-label="Redo" hidden></button>');
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
$('#events').innerHTML=meet.events.map(ev=>`<button data-event="${ev.id}">${ev.name}</button>`).join('');
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.event){state.eventId=b.dataset.event;persist();render();$('.message').hidden=true}
 if(b.dataset.edit)edit(b.dataset.edit);
 if(b.dataset.move)move(b.dataset.move);
});
modal.addEventListener('close',()=>{
 if($('#editor')||$('.destinations')){
   const id=document.activeElement?.dataset.edit;
   render();
   if(id)document.querySelector(`[data-edit="${id}"]`)?.focus({preventScroll:true});
 }
});
document.addEventListener('keydown',e=>{
 if(!modal.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();travel(e.shiftKey)}
});
$('#undo').onclick=$('#rollback').onclick=()=>travel();
$('#redo').onclick=()=>travel(true);
$('#files').onclick=files;$('#entries').onclick=entries;$('#reseed').onclick=reseed;
$('#retry').onclick=persist;$('#backup').onclick=exportMeet;$('#print').onclick=()=>window.print();
try{
 const stored=localStorage.getItem(storageKey);
 if(stored)state=checkFile(JSON.parse(stored));
 persist();
}catch{$('#failure').hidden=false;$('#stored').textContent='Unsaved'}
render();

