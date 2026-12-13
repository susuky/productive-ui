
'use strict';
const $ = selector => document.querySelector(selector);
const safe = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  file:'M3 5h7l2 3h9v12H3ZM3 10h18',
  print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6ZM18 12h.5',
  date:'M3 5H21V21H3ZM3 10h18M8 3v4m8-4v4',
  list:'M9 6h12M9 12h12M9 18h12M3 5h2v2H3zM3 11h2v2H3zM3 17h2v2H3z',
  seed:'M20 10a8 8 0 0 0-14-4l-3 4m0-6v6h6m-5 4a8 8 0 0 0 14 4l3-4m0 6v-6h-6',
  undo:'M8 4L3 9l5 5M4 9h11a5.5 5.5 0 0 1 0 11H9',
  redo:'M16 4l5 5-5 5M20 9H9a5.5 5.5 0 0 0 0 11h6',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',
  swap:'M3 7h17l-4-4M21 17H4l4 4M20 7l-4 4M4 17l4-4',
  pen:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
  close:'M5 5l14 14M19 5L5 19',
  download:'M3 16v5h18v-5M12 3v13m-5-5 5 5 5-5',
  upload:'M3 16v5h18v-5M12 16V3m-5 5 5-5 5 5',
  csv:'M3 4h18v16H3zM3 9h18M3 14h18M10 4v16'
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

const format='Heat Sheet 1';
const key='heat-sheet:'+new URL('.',location.href).pathname;
const entryById=Object.fromEntries(original.map(r=>[r.entry_id,r]));
const eventById=Object.fromEntries(meet.events.map(e=>[e.id,e]));
const countHeats=id=>Math.ceil(original.filter(r=>r.event_id===id).length/meet.lanes);
const position=(h,l)=>`Heat ${h} · Lane ${l}`;
const at=r=>position(r.heat,r.lane);
const person=r=>`${r.name} · ${r.team} · ${r.swimmer_id}`;
const timeLabel=t=>t||'Unseeded';
const validTime=t=>typeof t==='string' && (!t || /^\d\d:[0-5]\d\.\d\d$/.test(t));
const active=r=>r.status==='entered';
const starts=rows=>rows.filter(active);
const athleteAt=(list,h,l)=>list.find(r=>r.heat===h && r.lane===l && active(r));
const scratchesAt=(list,h,l)=>list.filter(r=>r.heat===h && r.lane===l && !active(r));
const ordered=rows=>[...rows].sort((a,b)=>a.heat-b.heat||a.lane-b.lane||a.status.localeCompare(b.status));
function seed(rows){
  // All valid times are zero-padded. Lexical order preserves hundredths exactly.
  const sorted=starts(rows).sort((a,b)=>{
    if(a.seed_time===b.seed_time)return a.entry_id.localeCompare(b.entry_id);
    return (a.seed_time||'~')<(b.seed_time||'~')?-1:1;
  });
  sorted.forEach((r,i)=>{
    r.heat=Math.ceil(sorted.length/meet.lanes)-Math.floor(i/meet.lanes);
    r.lane=meet.lane_priority[i%meet.lanes];
  });
  return rows;
}
function newState(){
  const events={};
  for(const e of meet.events) events[e.id]={entries:seed(structuredClone(original.filter(r=>r.event_id===e.id))),undo:[],redo:[]};
  return {format,meet,original,events,current:meet.events[0].id,drafts:{},moving:null,editing:null};
}
function readMeet(data){
  if(data?.format!==format || !Object.hasOwn(eventById,data.current)) throw Error('Choose a Heat Sheet meet JSON file.');
  if(!Array.isArray(data.original)||data.original.length!==original.length||data.meet?.name!==meet.name||data.meet.date!==meet.date) throw Error('This file belongs to a different meet.');
  const isOriginal=(a,b)=>a && Object.keys(b).every(k=>a[k]===b[k]);
  for(const row of original) if(!isOriginal(data.original.find(r=>r.entry_id===row.entry_id),row)) throw Error('The starting entries do not match Riverside Club Meet.');
  const valid=id=>Object.hasOwn(entryById,id);
  function checkEntries(rows,id){
    const known=original.filter(r=>r.event_id===id);
    const taken=new Set();
    if(rows.length!==known.length) throw Error('This event has missing or extra entries.');
    for(const orig of known){
      const r=rows.find(v=>v.entry_id===orig.entry_id);
      if(!r||!isOriginal({...r,status:orig.status,seed_time:orig.seed_time},orig)||!validTime(r.seed_time)||!['entered','scratched'].includes(r.status)) throw Error(`Check ${orig.entry_id} and its time.`);
      if(!Number.isInteger(r.heat)||r.heat<1||r.heat>countHeats(id)||!meet.lane_priority.includes(r.lane)) throw Error(`Check the heat and lane for ${orig.entry_id}.`);
      if(active(r)&&taken.has(at(r))) throw Error(`Two swimmers are in ${at(r)}.`);
      if(active(r)) taken.add(at(r));
    }
  }
  for(const {id} of meet.events){
    const event=data.events[id];
    checkEntries(event.entries,id);
    for(const hist of [event.undo,event.redo]){
      if(!Array.isArray(hist)) throw Error('The meet history is incomplete.');
      for(const step of hist){
        if(typeof step.label!=='string'||(step.target&&entryById[step.target]?.event_id!==id)) throw Error('Check the meet history.');
        checkEntries(step.entries,id);
      }
    }
  }
  if(Array.isArray(data.drafts)||Object.entries(data.drafts).some(([id,t])=>!valid(id)||typeof t!=='string')) throw Error('Check the unfinished times.');
  for(const field of ['moving','editing']) if(data[field]&&entryById[data[field]]?.event_id!==data.current) throw Error('Check the current event.');
  return data;
}
let state,failedRead=false;
try{
  const saved=localStorage.getItem(key);
  state=saved?readMeet(JSON.parse(saved)):newState();
}catch{state=newState();failedRead=true}
const current=()=>state.events[state.current];
const rows=()=>current().entries;
const rowById=id=>rows().find(r=>r.entry_id===id);
const dialog=$('#dialog');
const hasDraft=id=>Object.hasOwn(state.drafts,id);
let storageOK=!failedRead;
function indicate(){
  $('#saved').textContent=storageOK?'Saved locally':'Save failed';
  $('#unsaved').hidden=storageOK;
  if($('#localWarning')) $('#localWarning').hidden=storageOK;
}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}
  catch{storageOK=false}
  indicate();
}
$('#retry').onclick=persist;
function focusRow(id,action='edit'){
  const el=id && document.querySelector(`[data-${action}="${id}"]`);
  if(!el)return;
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest'});
}
function finish(label,target){
  dialog.close();
  state.moving=state.editing=null;
  persist();
  render(label);
  focusRow(target);
}
function change(label,target,fn){
  const event=current();
  const before=structuredClone(event.entries);
  fn();
  if(JSON.stringify(event.entries)!==JSON.stringify(before)){
    event.undo.push({label,target,entries:before});
    event.redo=[];
  }else label='No changes to the heat sheet.';
  finish(label,target);
}
function historyStep(type){
  const event=current(),step=event[type].pop();
  if(!step)return;
  const other=type==='undo'?'redo':'undo';
  event[other].push({...step,entries:event.entries});
  event.entries=step.entries;
  finish((type==='undo'?'Undid ':'Redid ')+step.label,step.target);
  if(!step.target) $('#reseed').focus();
}
function render(message=''){
  const moving=rowById(state.moving);
  const event=current();
  $('#events').innerHTML=meet.events.map(e=>{
    const entries=state.events[e.id].entries;
    const pending=entries.filter(r=>hasDraft(r.entry_id)).length;
    return `<button data-event="${e.id}" aria-pressed="${e.id===state.current}" title="${starts(entries).length} swimmers${pending?', '+pending+' draft times':''}">${e.name}<span class="count">${starts(entries).length}</span>${pending?'<span class="draftmark" aria-label="Draft time"></span>':''}</button>`;
  }).join('');
  for(const type of ['undo','redo']){
    const el=$('#'+type),step=event[type].at(-1);
    const label=(type==='undo'?'Undo':'Redo')+(step?' '+step.label:'');
    el.disabled=!step;
    el.title=label;el.setAttribute('aria-label',label);
  }
  $('#swapbar').hidden=!moving;
  $('#swapbar').innerHTML=moving?`<div><b>${person(moving)}</b> · ${at(moving)}<br>Choose a lane to move or swap.</div><button id="cancelMove">Cancel</button>`:'';
  $('#heats').classList.toggle('picking',!!moving);
  $('#heats').innerHTML=Array.from({length:countHeats(state.current)},(_,i)=>{
    const heat=i+1;
    const count=starts(rows()).filter(r=>r.heat===heat).length;
    return `<section class="heat" aria-labelledby="heat${heat}">
      <div class="heathead"><h2 id="heat${heat}">Heat ${heat}</h2><span>${count} swimmer${count===1?'':'s'}</span></div>
      <div class="columns" aria-hidden="true"><span>Lane</span><span>Swimmer</span><span>Seed time</span><span>${moving?'':'Swap'}</span></div>
      ${Array.from({length:meet.lanes},(_,j)=>lane(heat,j+1,moving)).join('')}
    </section>`;
  }).join('');
  $('#feedback').textContent=message||(['undo','redo'].map(type=>{
    const step=event[type].at(-1);
    return step?(type==='undo'?'Last change · ':'Redo · ')+step.label:'';
  }).filter(Boolean).join(' / '));
  drawPaper();
  indicate();
}
function lane(h,l,moving){
  const r=athleteAt(rows(),h,l),id=r?.entry_id,source=!!moving&&moving===r;
  const vacant=!r;
  const draft=r&&hasDraft(id);
  const edited=r&&r.seed_time!==entryById[id].seed_time;

  const action=moving?source?'Cancel move':r?'Swap with':'Move to':'Edit';
  const note=draft?'<span class="draftmark">Draft</span>':'';
  return `<div class="row ${source?'source':''} ${vacant?'vacant':''}" data-h="${h}" data-l="${l}">
    <button class="editrow" ${moving?`data-dest="${h},${l}"`:r?`data-edit="${id}"`:'disabled'}  title="${moving?action:r?'Edit time or scratch '+r.name:'Vacant'}">
      <span class="lane">${l}</span>
      <span class="identity"><strong>${r?r.name:'Vacant'}</strong>${r?`<small>${r.team} · ${r.swimmer_id} ${note}</small>`:''}</span>
      ${moving?`<span class="target">${source?'Selected':r?'Swap':'Move'}</span>`:r?`<span class="timing ${r.seed_time?'':'unseeded'} ${edited?'edited':''}">${timeLabel(r.seed_time)}${icon('pen')}</span>`:''}
      <span class="sr">${action} · ${position(h,l)}${moving&&r?' · '+timeLabel(r.seed_time):''}</span>
    </button>
    ${r&&!moving?`<button class="swap" data-swap="${id}" aria-label="Swap or move ${person(r)}, ${position(h,l)}" title="Swap or move ${r.name}">${icon('swap')}</button>`:''}
    ${scratchesAt(rows(),h,l).map(s=>`<button class="scratch" data-edit="${s.entry_id}" title="Edit or restore ${s.name}"><b>Scratched</b> ${person(s)} · ${timeLabel(s.seed_time)} ${hasDraft(s.entry_id)?'· Draft':''}${icon('pen')}<span class="sr">Edit or restore · ${position(h,l)}</span></button>`).join('')}
  </div>`;
}
function startMove(id){
  state.moving=id;
  persist();render();
  const el=$('#heats .source .editrow');
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest'});
}
function cancelMove(){
  const id=state.moving;
  state.moving=null;persist();render();focusRow(id,'swap');
}
function move(h,l){
  const source=rowById(state.moving),other=athleteAt(rows(),h,l);
  if(other===source)return cancelMove();
  const label=other?`swap ${source.name} (${source.swimmer_id}) with ${other.name} (${other.swimmer_id})`:`move ${source.name} from ${at(source)} to ${position(h,l)}`;
  change(label,source.entry_id,()=>{
    if(other){other.heat=source.heat;other.lane=source.lane}
    source.heat=h;source.lane=l;
  });
}
$('#heats').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const {edit,swap,dest}=button.dataset;
  if(dest)move(...dest.split(',').map(Number));
  if(swap)startMove(swap);
  if(edit)openEditor(edit);
};
$('#swapbar').onclick=e=>{if(e.target.closest('button'))cancelMove()};
$('#events').onclick=e=>{
  const id=e.target.closest('button')?.dataset.event;
  if(!id||id===state.current)return;
  state.current=id;state.moving=null;
  persist();render();
  $(`[data-event="${id}"]`).focus({preventScroll:true});
};
$('#undo').onclick=()=>historyStep('undo');
$('#redo').onclick=()=>historyStep('redo');
document.addEventListener('keydown',e=>{
  if(dialog.open||e.isComposing||e.target.matches('input,textarea,select,[contenteditable]'))return;
  if(e.key==='Escape'&&state.moving){cancelMove();return}
  if(!e.ctrlKey&&!e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='z'||k==='y'){
    e.preventDefault();historyStep(e.shiftKey||k==='y'?'redo':'undo');
  }
});


function modal(title,content,kicker='',cls=''){
  dialog.className=cls;
  dialog.innerHTML=`<div class="dialhead"><div>${kicker?`<div class="kicker">${kicker}</div>`:''}<h2 id="dialogtitle">${title}</h2></div><button class="flat" aria-label="Close" id="close">${icon('close')}</button></div>${content}`;
  $('#close').onclick=closeModal;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function closeModal(){
  const id=state.editing;
  if(id)finish(hasDraft(id)?`Draft kept for ${person(rowById(id))}`:'',id);
  else dialog.close();
}
dialog.oncancel=e=>{e.preventDefault();closeModal()};
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeModal();
};
function openEditor(id){
  const r=rowById(id),orig=entryById[id];
  state.editing=id;
  state.moving=null;
  persist();
  const scratched=!active(r);
  const occupied=scratched && athleteAt(rows(),r.heat,r.lane);
  const free=Array.from({length:countHeats(state.current)},(_,i)=>Array.from({length:meet.lanes},(_,j)=>[i+1,j+1])).flat().filter(([h,l])=>!athleteAt(rows(),h,l));
  modal(r.name,`
    <p class="muted">${r.team} · ${r.swimmer_id} · ${r.entry_id}</p>
    ${scratched?`<p class="warning"><strong>Scratched</strong> · ${at(r)} ${occupied?'now has '+occupied.name:'is vacant'}.</p>`:''}
    <form>
      <label for="clock">Seed time</label>
      <input id="clock" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="mm:ss.hh" aria-describedby="tip error">
      <div class="muted" id="tip">Use mm:ss.hh or leave blank for unseeded.<br>Original ${timeLabel(orig.seed_time)} · Current ${timeLabel(r.seed_time)}</div>
      <div class="between" id="draftline" hidden><span class="warning" id="drafttext">Draft</span><button id="discard" type="button">Discard draft</button></div>
      <div role="alert" class="error" id="error"></div>
      <p class="warning" id="localWarning" hidden>Local save failed. Retry by saving the time again.</p>
      ${occupied?`<label for="free">Restore to a vacant lane</label><select id="free">${free.map(([h,l])=>`<option value="${h},${l}">${position(h,l)}</option>`).join('')}</select>`:''}
      <div class="edits">
        <button type="button" id="scratch" class="${scratched?'':'warning'}">${scratched?'Restore':'Scratch'}</button>
        <button type="button" class="flat" id="done">Close</button>
        <button class="primary" type="submit">Save time</button>
      </div>
    </form>`,`${eventById[state.current].name} · ${at(r)}`);
  const input=$('#clock');
  input.value=state.drafts[id]??r.seed_time;
  function updateDraft(){
    if(input.value===r.seed_time)delete state.drafts[id];
    else state.drafts[id]=input.value;
    $('#error').textContent='';
    input.removeAttribute('aria-invalid');
    persist();
    $('#draftline').hidden=!hasDraft(id);
    $('#drafttext').textContent=storageOK?'Draft saved':'Draft pending';
    $('#done').textContent=hasDraft(id)?'Keep draft':'Close';
  }
  updateDraft();
  input.oninput=updateDraft;
  $('#discard').onclick=()=>{input.value=r.seed_time;updateDraft();input.focus();input.select()};
  $('#done').onclick=closeModal;
  $('dialog form').onsubmit=e=>{
    e.preventDefault();
    const t=input.value.trim();
    if(!validTime(t)){
      $('#error').textContent='Enter a time like 01:08.35. Seconds must be 00–59.';
      input.setAttribute('aria-invalid','true');input.focus();return;
    }
    delete state.drafts[id];
    change(`${r.name} (${r.swimmer_id}) · ${timeLabel(r.seed_time)} → ${timeLabel(t)}`,id,()=>r.seed_time=t);
  };
  $('#scratch').onclick=()=>{
    const action=scratched?'restore':'scratch';
    const [h,l]=occupied?$('#free').value.split(',').map(Number):[r.heat,r.lane];
    change(`${action} ${r.name} (${r.swimmer_id}) · ${position(h,l)}`,id,()=>{
      r.status=scratched?'entered':'scratched';r.heat=h;r.lane=l;
    });
  };
  input.focus();input.select();
}
$('#entries').onclick=()=>{
  modal('Starting entries',`<p class="muted">Original seed times and current assignments</p>
    ${rows().map(r=>`<button class="record" data-open="${r.entry_id}">
      <span>${r.name} <small>${r.team} · ${r.swimmer_id}</small></span>
      <span>${timeLabel(entryById[r.entry_id].seed_time)} <small>${!active(r)?'Scratched · ':''}H${r.heat} L${r.lane}${hasDraft(r.entry_id)?' · Draft':''}</small></span>
    </button>`).join('')}`,eventById[state.current].name,'roster');
  dialog.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>openEditor(el.dataset.open));
};
$('#rules').onclick=()=>modal('Club seeding rules',`
  <p>Each event starts with the fastest six swimmers in the last heat. The next six go in the preceding heat. Lanes fill from fastest to slowest in this order.</p>
  <p><strong>3 → 4 → 2 → 5 → 1 → 6</strong></p>
  <p>Blank times come last. Entry ID breaks ties. The slowest heat swims first.</p>
  <p>Tap a swimmer to change a time or mark a scratch. Use the swap arrows to choose another lane in either heat. An occupied lane swaps both swimmers.</p>
  <p>Time changes keep assignments in place. Reseed rebuilds the selected event using saved times. Scratch records stay at their previous lanes.</p>`);
$('#reseed').onclick=()=>{
  const next=seed(structuredClone(rows()));
  const changed=next.filter(r=>at(r)!==at(rowById(r.entry_id)));
  const pending=rows().filter(r=>hasDraft(r.entry_id)).length;
  modal('Reseed this event?',`<p>${changed.length?`${changed.length} swimmers will change lanes or heats. This replaces manual assignments using saved times.`:'The current lanes already match the club order.'}</p>
    ${pending?`<p class="warning">${pending} draft time${pending===1?' is':'s are'} excluded until saved.</p>`:''}
    ${rows().some(r=>!active(r))?'<p>Scratches keep their original lane records. Open lanes may be filled.</p>':''}
    <p class="muted">Fastest six in the last heat · Lane order 3, 4, 2, 5, 1, 6 · Unseeded last</p>
    <div class="edits"><button id="cancel">Cancel</button><button id="confirm" class="primary">Reseed</button></div>`,eventById[state.current].name);
  $('#cancel').onclick=closeModal;
  $('#confirm').onclick=()=>change('reseed '+eventById[state.current].name,null,()=>current().entries=next);
};
function drawPaper(){
  $('#paper').innerHTML=meet.events.map(e=>{
    const list=state.events[e.id].entries;
    const printEntry=r=>`<tr><td>${r.lane}</td><td>${r.name}</td><td>${r.swimmer_id}</td><td>${r.team}</td><td>${timeLabel(r.seed_time)}</td><td>${active(r)?'':'Scratched'}</td></tr>`;
    return `<article class="sheet"><h1>${meet.name}</h1>${meet.date} · ${starts(list).length} swimmers<h2>${e.name} · ${e.id}</h2>
      ${Array.from({length:countHeats(e.id)},(_,i)=>{
        const h=i+1;
        return `<section><h3>Heat ${h}</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead>
        <tbody>${Array.from({length:meet.lanes},(_,j)=>{
          const l=j+1,r=athleteAt(list,h,l);
          return (r?printEntry(r):`<tr><td>${l}</td><td colspan="5">Vacant</td></tr>`)+scratchesAt(list,h,l).map(printEntry).join('');
        }).join('')}</tbody></table></section>`;
      }).join('')}</article>`;
  }).join('');
}
$('#print').onclick=()=>{
  const count=Object.keys(state.drafts).length;
  if(!count){window.print();return}
  modal('Print both events?',`<p>The sheets use saved times. ${count} unfinished time${count===1?' stays':'s stay'} in this meet as drafts.</p>
    <div class="edits"><button id="cancel">Cancel</button><button class="primary" id="confirm">Print sheets</button></div>`);
  $('#cancel').onclick=closeModal;
  $('#confirm').onclick=()=>{dialog.close();window.print()};
};
function download(file,content,type){
  const url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;a.download=file;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function csv(){
  const fields=[...Object.keys(original[0]),'event_name','heat','lane','original_seed_time','has_draft','draft_seed_time'];
  const all=meet.events.flatMap(e=>ordered(state.events[e.id].entries).map(r=>({...r,event_name:e.name,original_seed_time:entryById[r.entry_id].seed_time,has_draft:hasDraft(r.entry_id),draft_seed_time:state.drafts[r.entry_id]??''})));
  const quote=v=>/[",\r\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
  return [fields,...all.map(r=>fields.map(k=>r[k]))].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
}
function files(){
  modal('Meet files',`
    <p class="muted">${meet.name} · ${meet.events.length} events · ${original.length} entries</p>
    <div class="files">
      <button id="export">${icon('download')}<span>Export meet · JSON<small>Continue on another device with all entries, assignments, scratches, history and drafts.</small></span></button>
      <label class="btn">${icon('upload')}<span>Import meet · JSON<small>Open a saved Heat Sheet meet.</small></span><input type="file" id="import" accept=".json,application/json"></label>
      <button id="csv">${icon('csv')}<span>Export CSV<small>Both events with original and current times, lanes, scratches and drafts.</small></span></button>
    </div>
    <p class="error" role="alert" id="problem"></p>
    <a href="entries.csv" download="riverside-starting-entries.csv">Download starting entries</a>`);
  $('#export').onclick=()=>download('riverside-meet.json',JSON.stringify(state,null,2),'application/json');
  $('#csv').onclick=()=>download('riverside-heats.csv',csv(),'text/csv');
  $('#import').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    e.target.value='';
    try{
      const next=readMeet(JSON.parse(await file.text()));
      if(!dialog.open||!$('#import'))return;
      const scratches=meet.events.flatMap(e=>next.events[e.id].entries.filter(r=>!active(r))).length;
      modal('Import this meet?',`<p>${safe(file.name)}</p>
        <p>${original.length} entries · ${scratches} scratches · ${Object.keys(next.drafts).length} draft times</p>
        <p>This replaces the meet and undo history on this device.</p>
        <div class="edits"><button id="cancel">Cancel</button><button class="primary" id="confirm">Import meet</button></div>`,meet.name);
      $('#cancel').onclick=files;
      $('#confirm').onclick=()=>{
        dialog.close();state=next;persist();render('Imported '+file.name);
        if(state.editing)openEditor(state.editing);
      };
    }catch(err){
      if($('#problem'))$('#problem').textContent=(err instanceof SyntaxError||err instanceof TypeError)?'Invalid file. Choose an exported Heat Sheet meet JSON.':err.message;
    }
  };
}
$('#files').onclick=files;
if(!failedRead)persist();
render();
if(state.editing)openEditor(state.editing);

