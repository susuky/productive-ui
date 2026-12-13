'use strict';
const $=s=>document.querySelector(s);
const dlg=$('dialog'), {meet,entries}=original;
const events=meet.events, entry=id=>entries.find(e=>e.entry_id===id), sport=id=>events.find(e=>e.id===id);
const format=/^[0-9]{2}:[0-5][0-9]\.[0-9]{2}$/;
const paths={
 undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12H9',
 redo:'M16 4l5 5-5 5m5-5H10a6 6 0 0 0 0 12h5',
 files:'M3 6V4h7l2 3h9v12H3ZM3 10h18',
 print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Zm11-2h1',
 find:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
 reseed:'M3 11a9 9 0 0 1 15-6l3 3m0-6v6h-6M21 13a9 9 0 0 1-15 6l-3-3m0 6v-6h6',
 swap:'M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4',
 close:'M6 6l12 12M18 6 6 18',
 check:'M20 6 9 17l-5-5',
 date:'M4 5h16v16H4Zm4-2v4m8-4v4M4 10h16',
 pen:'m15 5 3-3 4 4-3 3M15 5 4 16l-1 5 5-1L19 9zm0 0 4 4',
 download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
 upload:'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5'
};
function icon(name){return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`}
const waves=`<svg viewBox="0 0 270 70" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="#4ad9ff" stroke-width="1.7">${Array.from({length:10},(_,i)=>`<path opacity="${.14+i*.03}" d="M 1 ${64+i*4} Q 70 ${-18+i*6} 130 ${27+i*4} T 269 ${-26+i*6}"/>`).join('')}</svg>`;
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const describe=e=>`${esc(e.name)} · ${esc(e.team)} · ${e.swimmer_id}`;
const time=t=>t||'No time';
const place=r=>`Heat ${r.heat} · Lane ${r.lane}`;
const key='riverside.heatSheet.1'+location.pathname.replace(/index\.html$/,'');
const keyFor=e=>e.entry_id;
const byEvent=id=>entries.filter(e=>e.event_id===id);
const heats=id=>Math.ceil(byEvent(id).length/meet.lanes);
const active=(id,rows=work.rows)=>byEvent(id).filter(e=>!rows[keyFor(e)].scratch);
function occupant(event,h,l,rows=work.rows){
 return active(event,rows).find(e=>rows[keyFor(e)].heat===h&&rows[keyFor(e)].lane===l)
}
function seed(rows,event){
 const sorted=active(event,rows).sort((a,b)=>{
  const ta=rows[keyFor(a)].time||'~',tb=rows[keyFor(b)].time||'~';
  return ta<tb?-1:ta>tb?1:keyFor(a).localeCompare(keyFor(b))
 });
 sorted.forEach((e,i)=>Object.assign(rows[keyFor(e)],{
  heat:Math.ceil(sorted.length/6)-Math.floor(i/6),lane:meet.lane_priority[i%6]
 }));
}
function start(){
 const rows=Object.fromEntries(entries.map(e=>[keyFor(e),{time:e.seed_time,scratch:false}]));
 for(const e of events)seed(rows,e.id);
 return {event:events[0].id,rows,drafts:{},past:[],future:[],moving:null,editing:null}
}
function validRows(rows){
 const slots=new Set();
 return rows&&Object.keys(rows).length===entries.length&&entries.every(e=>{
  const r=rows[e.entry_id];
  if(!r||typeof r.scratch!=='boolean'||typeof r.time!=='string'||(r.time&&!format.test(r.time))||
   !Number.isInteger(r.heat)||r.heat<1||r.heat>heats(e.event_id)||!meet.lane_priority.includes(r.lane))return false;
  const slot=[e.event_id,r.heat,r.lane].join('.');
  if(!r.scratch){if(slots.has(slot))return false;slots.add(slot)}
  return true
 })
}
function valid(w){
 return w&&sport(w.event)&&validRows(w.rows)&&w.drafts&&Object.entries(w.drafts).every(([id,v])=>entry(id)&&typeof v==='string')&&
 (!w.editing||entry(w.editing)?.event_id===w.event)&&(!w.moving||(entry(w.moving)?.event_id===w.event&&!w.rows[w.moving].scratch))&&
 [w.past,w.future].every(history=>Array.isArray(history)&&history.every(x=>typeof x.label==='string'&&sport(x.event)&&(!x.id||entry(x.id))&&validRows(x.rows)))
}
let work=start(), saveError=false, timer;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&valid(saved))work=saved}catch{saveError=true}
function save(){
 try{localStorage.setItem(key,JSON.stringify(work));saveError=false}catch{saveError=true}
 savedState()
}
function savedState(){
 $('#failure').hidden=!saveError;
 $('#state').innerHTML=saveError?'':icon('check')+'<span>Saved on device</span>'
}
function notify(msg){
 clearTimeout(timer);$('#flash').textContent=msg;
 timer=setTimeout(()=>$('#flash').textContent='',3200)
}
function setEvent(id){work.event=id;work.moving=null;save();render()}
function change(label,id,apply){
 const rows=structuredClone(work.rows);
 apply(rows);
 if(JSON.stringify(rows)!==JSON.stringify(work.rows)){
  work.past.push({label,id,event:work.event,rows:work.rows});
  work.future=[];work.rows=rows;
 }
 work.moving=work.editing=null;
 if(dlg.open)dlg.close();
 save();render();reveal(id);notify(label)
}
function reveal(id){
 if(!id)return;
 const target=$('#pool [data-id="'+id+'"]')||$('#out [data-id="'+id+'"]');
 if(target){
  target.focus({preventScroll:true});
  const rect=target.getBoundingClientRect();
  if(rect.top<$('header').offsetHeight+10||rect.bottom>innerHeight-20)target.scrollIntoView({block:'center'})
 }
}
function historyStep(redo){
 const from=redo?work.future:work.past,to=redo?work.past:work.future,x=from.pop();
 if(!x)return;
 to.push({...x,rows:work.rows});
 work.event=x.event;work.rows=x.rows;work.moving=null;work.editing=null;
 save();render();reveal(x.id);notify((redo?'Redid · ':'Undid · ')+x.label)
}
const hasDraft=id=>Object.hasOwn(work.drafts,id);
function person(e){
 return `<span class="person">${esc(e.name)}<small>${esc(e.team)} · ${e.swimmer_id}</small></span>`
}
function clock(e){
 const id=keyFor(e),t=work.rows[id].time;
 return `<span class="time ${t?'':'nt'}">${time(t)}${hasDraft(id)?'<small>Draft</small>':''}</span>`
}
function lane(h,l){
 const e=occupant(work.event,h,l),id=e?.entry_id;
 const from=work.moving,selected=from&&from===id;
 const previous=byEvent(work.event).filter(e=>{
  let r=work.rows[keyFor(e)];return r.scratch&&r.heat===h&&r.lane===l
 });
 const name=e?describe(e):'Vacant';
 const content=`<span class="block">${l}</span>${e?person(e)+clock(e):'<span class="person">Vacant'+(previous.length?'<small>Scratch · '+previous.map(p=>esc(p.name)+' '+p.swimmer_id).join(', ')+'</small>':'')+'</span>'}`;
 const target=`Heat ${h} lane ${l} · ${name}`;
 let body;
 if(from){
  const action=selected?'Cancel':e?'Swap':'Move here';
  body=`<button class="edit" data-cmd="place" data-h="${h}" data-l="${l}" title="${action} · ${target}">${content}<span class="target">${action}</span></button>`
 }else if(e){
  body=`<button class="edit" data-cmd="edit" data-id="${id}" title="Edit ${target} · ${time(work.rows[id].time)}${hasDraft(id)?' · Draft':''}">${content}${icon('pen')}</button>
  <button class="swap" data-cmd="swap" data-id="${id}" title="Move or swap lanes" aria-label="Move or swap ${target}">${icon('swap')}</button>`
 }else body=`<div class="slot">${content}</div>`;
 return `<div class="line ${e?'':'empty'} ${selected?'selected':''}">${body}</div>`
}
function render(){
 const ev=work.event,swimmers=active(ev),scratches=byEvent(ev).filter(e=>work.rows[keyFor(e)].scratch);
 savedState();
 for(const [cmd,hist] of [['undo',work.past],['redo',work.future]]){
  const b=$('[data-cmd='+cmd+']'),tip=cmd==='undo'?'Undo':'Redo';
  b.disabled=!hist.length;b.title=tip+(hist.length?' · '+hist.at(-1).label:'');b.setAttribute('aria-label',b.title)
 }
 $('#events').innerHTML=events.map(e=>`<button data-cmd="event" data-id="${e.id}" aria-pressed="${ev===e.id}">${e.name}</button>`).join('');
 $('#details').innerHTML=icon('date')+`<span>Mar 20, 2027</span><span>6 lanes</span><span>${entries.length} entries</span>`;
 $('#pool').innerHTML=Array.from({length:heats(ev)},(_,i)=>{
  let h=i+1,n=swimmers.filter(e=>work.rows[keyFor(e)].heat===h).length;
  return `<section class="heat" aria-labelledby="heat${h}"><h2 id="heat${h}">Heat ${h}${waves}<small>${n} swimmer${n===1?'':'s'}</small></h2>${Array.from({length:6},(_,j)=>lane(h,j+1)).join('')}</section>`
 }).join('');
 $('#out').innerHTML=scratches.length?`<section><h2>Scratches · ${scratches.length}</h2>${scratches.map(e=>`<button class="item" data-cmd="edit" data-id="${keyFor(e)}">${person(e)}<span>${time(work.rows[keyFor(e)].time)}<small>${place(work.rows[keyFor(e)])}${hasDraft(keyFor(e))?' · Draft':''}</small></span></button>`).join('')}</section>`:'';
 $('#move').hidden=!work.moving;
 if(work.moving){
  const e=entry(work.moving);
  $('#move').innerHTML=`<div class="bar"><div><strong>Move ${esc(e.name)} · ${e.swimmer_id}</strong><small>Select a lane to move or swap.</small></div><button data-cmd="cancel">Cancel</button></div>`;
 }
 printView()
}

function modal(title,content){
 dlg.innerHTML=`<div class="bar"><h2 id="caption">${title}</h2><button class="plain close" aria-label="Close" data-cmd="close">${icon('close')}</button></div>${content}`;
 if(!dlg.open)dlg.showModal()
}
function closeDialog(){
 let id=work.editing;work.editing=null;dlg.close();save();render();reveal(id)
}
function edit(id){
 const e=entry(id),r=work.rows[id],draft=work.drafts[id]??r.time;
 work.event=e.event_id;work.moving=null;work.editing=id;save();render();
 modal(esc(e.name),`<p><strong>${esc(e.team)} · ${e.swimmer_id}</strong><br>${sport(e.event_id).name} · ${place(r)}${r.scratch?' · Scratched':''}</p>
 <form id="correct"><label for="clock">Seed time <span>(mm:ss.hh)</span></label>
 <div class="fields"><input id="clock" placeholder="No time" autocomplete="off" value="${esc(draft)}" aria-describedby="hint error" /><button class="primary" type="submit">Save time</button></div>
 <div id="error" class="error" role="alert"></div>
 <p id="hint">Original ${time(e.seed_time)}${e.seed_time!==r.time?' · Current '+time(r.time):''}<br>Leave blank for no time. Lanes stay fixed.</p>
 <button type="button" id="discard" data-cmd="discard" ${hasDraft(id)?'':'hidden'}>Discard draft</button></form>
 <div class="actions">${r.scratch?`<button data-cmd="restore">Restore swimmer</button>`:`<button data-cmd="swap" data-id="${id}">${icon('swap')} Move or swap</button><button data-cmd="scratch" class="red">Scratch</button>`}</div>`);
 const input=$('#clock');
 input.oninput=()=>{
  if(input.value===r.time)delete work.drafts[id];else work.drafts[id]=input.value;
  $('#error').textContent='';input.removeAttribute('aria-invalid');$('#discard').hidden=!hasDraft(id);save()
 };
 $('#correct').onsubmit=ev=>{
  ev.preventDefault();const t=input.value.trim();
  if(t&&!format.test(t)){
   $('#error').textContent='Use mm:ss.hh, such as 00:32.40. Seconds run from 00 to 59.';input.setAttribute('aria-invalid','true');input.focus();return
  }
  delete work.drafts[id];change(`${e.name} · ${e.swimmer_id} · ${time(t)}`,id,rows=>rows[id].time=t)
 };
 input.focus();input.select()
}
function toggleScratch(){
 const id=work.editing,e=entry(id),r=work.rows[id];
 let {heat,lane}=r;
 if(r.scratch&&occupant(work.event,heat,lane)){
  const spots=Array.from({length:heats(work.event)*6},(_,i)=>[1+Math.floor(i/6),1+i%6]);
  [heat,lane]=spots.find(([h,l])=>!occupant(work.event,h,l))
 }
 change(`${r.scratch?'Restored':'Scratched'} ${e.name} · ${e.swimmer_id} · Heat ${heat}, lane ${lane}`,id,rows=>{
  rows[id]={...r,heat,lane,scratch:!r.scratch}
 })
}
function move(id){
 if(dlg.open)dlg.close();
 work.editing=null;work.moving=id;save();render();
 if(!id)return;
 const r=work.rows[id];
 const source=$('[data-h="'+r.heat+'"][data-l="'+r.lane+'"]');
 if(source){source.focus({preventScroll:true});if(source.getBoundingClientRect().top<160)source.scrollIntoView({block:'center'})}
}
function placeAt(heat,lane){
 let from=work.moving,other=occupant(work.event,heat,lane),r=work.rows[from];
 if(other?.entry_id===from)return move(null);
 change(`${other?'Swapped':'Moved'} ${entry(from).name} → Heat ${heat}, lane ${lane}`,from,rows=>{
  if(other)Object.assign(rows[keyFor(other)],{heat:r.heat,lane:r.lane});
  Object.assign(rows[from],{heat,lane})
 })
}
function search(){
 modal('Find swimmer',`<input type="search" id="query" aria-label="Search by name, team or ID" placeholder="Name, team or ID"><div id="results"></div>`);
 const input=$('#query');
 input.oninput=()=>{
  let q=input.value.trim().toLowerCase();
  $('#results').innerHTML=entries.filter(e=>[e.name,e.team,keyFor(e)].join(' ').toLowerCase().includes(q)).map(e=>{
   let id=keyFor(e),r=work.rows[id];
   return `<button class="item" data-cmd="edit" data-id="${id}">${person(e)}<span>${sport(e.event_id).name}<small>${place(r)}<br>${r.scratch?'Scratched · ':''}${time(r.time)}${hasDraft(id)?' · Draft':''}</small></span></button>`
  }).join('')||'<p>No matching swimmers.</p>'
 };
 input.oninput();input.focus()
}
function files(){
 modal('Meet files',`<button class="item" data-cmd="export"><span>Export meet<small>JSON · Both events, drafts and undo history</small></span>${icon('download')}</button>
 <button class="item" data-cmd="load"><span>Import meet<small>Continue from a Heat Sheet JSON file</small></span>${icon('upload')}</button>
 <input hidden type="file" id="upload" accept=".json,application/json"><div class="error" role="alert" id="issue"></div>
 <button class="item" data-cmd="csv"><span>Export CSV<small>All entries, lanes and scratches</small></span>${icon('download')}</button>
 <a class="item" href="entries.csv" download="riverside-original.csv"><span>Original entries<small>Unedited registration CSV</small></span>${icon('download')}</a>`);
 $('#upload').onchange=async ev=>{
  const f=ev.target.files[0];if(!f)return;
  try{
   const data=JSON.parse(await f.text());
   if(data.format!=='Heat Sheet 1'||JSON.stringify(data.original)!==JSON.stringify(original)||!valid(data.work))throw Error();
   if(!dlg.open||!$('#upload'))return;
   modal('Import meet?',`<p>${esc(f.name)} · ${entries.length} entries · ${Object.keys(data.work.drafts).length} drafts</p><p>This replaces both events and their undo history on this device.</p>
   <div class="actions"><button data-cmd="export">Export current meet</button><button id="replace" class="primary">Import meet</button></div>`);
   $('#replace').onclick=()=>{
    work=data.work;dlg.close();save();render();if(work.editing)edit(work.editing);else notify('Imported Riverside Club Meet')
   }
  }catch{if($('#issue')){$('#issue').textContent='Choose an exported Riverside Heat Sheet JSON file.';$('#upload').value=''}}
 }
}
function download(name,body,type){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([body],{type}));
 link.download='riverside-'+name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function csv(){
 const fields=[...Object.keys(entries[0]),'heat','lane','original_seed_time','draft_time','has_draft'];
 const data=entries.map(e=>{
  const id=keyFor(e),r=work.rows[id];
  return {...e,status:r.scratch?'scratched':e.status,seed_time:r.time,heat:r.heat,lane:r.lane,original_seed_time:e.seed_time,draft_time:work.drafts[id]??'',has_draft:hasDraft(id)}
 });
 const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
 download('assignments.csv',[fields.join(','),...data.map(row=>fields.map(k=>quote(row[k])).join(','))].join('\r\n')+'\r\n','text/csv;charset=utf-8')
}

function printView(){
 const row=(l,e,status)=>`<tr><td>${l}</td><td>${e?esc(e.name):''}</td><td>${e?e.swimmer_id:''}</td><td>${e?esc(e.team):''}</td><td>${e?time(work.rows[keyFor(e)].time):''}</td><td>${status}</td></tr>`;
 $('#sheets').innerHTML=events.map(ev=>`<article><h1>${meet.name}</h1><p>March 20, 2027 · 6 lanes</p><h2>${ev.name}</h2>${Array.from({length:heats(ev.id)},(_,i)=>{
  const h=i+1;
  return `<h3>Heat ${h}</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>${Array.from({length:6},(_,j)=>{
   const l=j+1,a=occupant(ev.id,h,l),xs=byEvent(ev.id).filter(e=>{
    const r=work.rows[keyFor(e)];return r.scratch&&r.heat===h&&r.lane===l
   });
   return row(l,a,a?'':'Vacant')+xs.map(e=>row(l,e,'Scratch')).join('')
  }).join('')}</tbody></table>`
 }).join('')}</article>`).join('')
}
for(const [cmd,label] of Object.entries({undo:'',redo:'',files:'Meet files',print:'Print sheets',find:'Find swimmer',reseed:'Reseed'})){
 $('[data-cmd='+cmd+']').innerHTML=icon(cmd)+(label?'<span>'+label+'</span>':'')
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-cmd]');if(!b)return;
 const {cmd,id,h,l}=b.dataset;
 switch(cmd){
  case 'event':setEvent(id);$('[data-id="'+id+'"]').focus();break;
  case 'undo':case 'redo':historyStep(cmd==='redo');break;
  case 'find':search();break;
  case 'edit':edit(id);break;
  case 'discard':delete work.drafts[work.editing];edit(work.editing);break;
  case 'swap':move(id);break;
  case 'scratch':case 'restore':toggleScratch();break;
  case 'cancel':move(null);break;
  case 'place':placeAt(+h,+l);break;
  case 'reseed':modal('Reseed '+sport(work.event).name+'?',`<p>Rebuild lanes from saved times for this event. This resets manual swaps and skips scratches. Draft times stay pending.</p><p>The fastest six swim last. Lane order is 3, 4, 2, 5, 1, 6. Swimmers without times follow all timed entries.</p><div class="actions"><button data-cmd="close">Cancel</button><button class="primary" data-cmd="confirm">Reseed event</button></div>`);break;
  case 'confirm':change('Reseeded '+sport(work.event).name,null,rows=>seed(rows,work.event));break;
  case 'files':files();break;
  case 'load':$('#upload').click();break;
  case 'csv':csv();break;
  case 'export':download('meet.json',JSON.stringify({format:'Heat Sheet 1',original,work},null,2),'application/json');break;
  case 'print':window.print();break;
  case 'retry':save();if(!saveError)notify('Saved on device');break;
  case 'close':closeDialog();break
 }
});
dlg.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
document.addEventListener('keydown',e=>{
 if(dlg.open||e.isComposing||e.target.matches('input,textarea'))return;
 if(e.key==='Escape'&&work.moving)move(null);
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();historyStep(e.shiftKey||e.key.toLowerCase()==='y')
 }
});
render();if(work.editing)edit(work.editing);

