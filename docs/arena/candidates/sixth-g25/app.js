'use strict';
const $ = sel => document.querySelector(sel);
const dialog = $('#dialog');
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const times = (n, fn) => Array.from({length:n}, (_,i)=>fn(i+1)).join('');
const title = id => meet.events.find(e => e.id===id).name;
const active = row => row.status==='entered';
const assigned = row => row.heat!=null && row.lane!=null;
const eventRows = (data,id) => data.entries.filter(row => row.event_id===id);
const seat = (rows,h,l) => rows.find(row => row.heat===h && row.lane===l && active(row));
const prior = (rows,h,l) => rows.find(row => row.heat===h && row.lane===l && !active(row));
const current = () => eventRows(state,state.activeEvent);
const get = id => state.entries.find(row => row.entry_id===id);
const pad = n => String(n).padStart(2,'0');
const timeLabel = row => row.seed_time || 'Unseeded';
const eventDate = new Date(meet.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const lanes = meet.lane_priority;
const storeKey = 'heat-sheet-v1:'+new URL('.',location.href).pathname;
const initial = {activeEvent:meet.events[0].id,entries:structuredClone(originals),heatCounts:{}};
const validClock = value => value==='' || /^[0-9]{2}:[0-5][0-9]\.[0-9]{2}$/.test(value);
function clock(raw){
  const s=raw.trim();
  if(!s) return '';
  const match=s.match(/^(?:(\d{1,2}):)?([0-5]?\d)(?:\.(\d{1,2}))?$/);
  if(!match) return null;
  return pad(match[1]||0)+':'+pad(match[2])+'.'+(match[3]||'').padEnd(2,'0');
}
function seed(data,id){
  const rows=eventRows(data,id).filter(active);
  rows.sort((a,b)=>{
    const x=a.seed_time||'~', y=b.seed_time||'~';
    return x===y?a.entry_id.localeCompare(b.entry_id):x<y?-1:1;
  });
  const count=data.heatCounts[id]=Math.max(1,Math.ceil(rows.length/lanes.length));
  rows.forEach((row,idx)=>{
    row.heat=count-Math.floor(idx/lanes.length);
    row.lane=lanes[idx%lanes.length];
  });
}
for (const e of meet.events) seed(initial,e.id);
let state=initial, past=[], future=[], draft=null, incoming, notifyTimer;
try {
  const saved = JSON.parse(localStorage.getItem(storeKey));
  if(saved) ({state,past,future,draft}=saved);
} catch {}
function persist(){
  let message=icon('check')+'Saved on this device';
  try {
    localStorage.setItem(storeKey,JSON.stringify({state,past,future,draft}));
  } catch {
    message='Storage unavailable. Export to keep changes.';
  }
  $('#saved').innerHTML=message;
  $('#mobileSaved').innerHTML=message.includes('unavailable')?'Unsaved':icon('check')+'Saved';
}
function notify(text){
  clearTimeout(notifyTimer);
  const toast=$('#toast');
  toast.textContent=text;
  toast.hidden=false;
  notifyTimer=setTimeout(()=>toast.hidden=true,3000);
}
function dismiss(){
  if(dialog.open) dialog.close();
  if(draft){draft=null;persist()}
}
function change(reason,fn){
  dismiss();
  past.push({snapshot:state,reason});
  if(past.length>80) past.shift();
  future=[];
  state=structuredClone(state);
  fn();
  refresh();
  notify(reason);
}
function rollback(redo=false){
  const source=redo?future:past;
  if(!source.length)return;
  const {snapshot,reason}=source.pop();
  (redo?past:future).push({snapshot:state,reason});
  state=snapshot;
  clearFind();
  refresh();
  notify((redo?'Redone · ':'Undone · ')+reason);
}
function refresh(){
  $('#events').innerHTML=meet.events.map(e=>`<button data-act="event" data-id="${e.id}" aria-pressed="${state.activeEvent===e.id}">${e.name.replace(' Freestyle','<b> Freestyle</b>')}<span>${eventRows(state,e.id).filter(active).length}</span></button>`).join('');
  document.querySelector('[data-act=undo]').disabled=!past.length;
  document.querySelectorAll('[data-act=redo]').forEach(el=>el.disabled=!future.length);
  renderBoard();
  $('#pages').innerHTML=meet.events.map(printSheet).join('');
  persist();
}
function switchEvent(id){
  state.activeEvent=id;
  $('#toast').hidden=true;
  clearFind();
  refresh();
}
function clearFind(){
  $('#query').value='';
  $('#toolbar').classList.remove('searching');
}
function wordMatch(row,term){
  return !term || [row.name,row.team,row.swimmer_id,row.entry_id].some(k=>k.toLowerCase().includes(term));
}
function renderBoard(){
  const id=state.activeEvent, rows=current(), term=$('#query').value.trim().toLowerCase();
  const visible=new Set();
  let html=times(state.heatCounts[id],heat=>{
    let matches=0;
    const laneRows=times(meet.lanes,lane=>{
      const row=seat(rows,heat,lane)||prior(rows,heat,lane);
      if(row)visible.add(row.entry_id);
      if(term && (!row || !wordMatch(row,term)))return '';
      matches++;
      return renderRow(row,heat,lane);
    });
    if(!matches) return '';
    const count=rows.filter(r=>r.heat===heat&&active(r)).length;
    return `<section class="board" aria-label="${title(id)}, Heat ${heat}">
        <div class="heatHead"><h2>${icon('pool')}Heat ${heat}</h2><span>${count} of ${meet.lanes} lanes</span></div>
        <div class="grid labels" aria-hidden="true"><span>Lane</span><span>Swimmer</span><span>Seed time</span><span class="long">Actions</span></div>
        ${laneRows}
      </section>`;
  });
  const parked=rows.filter(r=>!visible.has(r.entry_id)&&wordMatch(r,term));
  if(parked.length)html+=`<section class="board bench"><div class="heatHead"><h2>${parked.some(active)?'Off the board':'Scratches'}</h2></div>${parked.map(r=>renderRow(r,r.heat,r.lane,true)).join('')}</section>`;
  $('#boards').innerHTML=html||'<div class="empty">No matching swimmers. <button data-act="closeFind">Clear search</button></div>';
}
function renderRow(row,h,l,bench=false){
  const lane=`<span class="lane">${l||'–'}</span>`;
  if(!row)return `<div class="grid row vacant">${lane}<span>Vacant</span><span>—</span></div>`;
  const scratched=!active(row), detail=`${row.name}, ${row.team}, ${row.swimmer_id}`;
  const aria=`${detail}, ${h?'Heat '+h+' lane '+l:'unassigned'}, ${timeLabel(row)}`;
  const action=scratched?'restore':'scratch';
  const actionText=scratched?'Restore':'Scratch';
  const description=bench?(assigned(row)?'Was H'+h+' · L'+l:'Unassigned'):(scratched?'Vacant':'');
  return `<div class="grid row ${scratched?'scratched':''}" data-row="${row.entry_id}">
    <button class="entry" data-act="edit" aria-label="Edit ${aria}${scratched?', scratched':''}">
      ${lane}<span class="who"><strong>${row.name}</strong><small>${row.team} <b>·</b> ${row.swimmer_id}</small></span>
      <span class="clock">${scratched?`<em>Scratched</em><small>${description}</small>`:timeLabel(row)+icon('pencil')}</span>${icon('more')}
    </button>
    ${!scratched?`<button class="move" data-act="move" title="Move or swap lanes" aria-label="Move or swap lanes for ${detail}">${icon('swap')}</button>`:''}
    <button class="status" data-act="${action}" aria-label="${actionText} ${detail}">${actionText}</button>
  </div>`;
}
function printSheet(e){
  const rows=eventRows(state,e.id), included=new Set();
  const body=times(state.heatCounts[e.id],h=>`<section><h3>Heat ${h}</h3><table>
    <thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead>
    <tbody>${times(meet.lanes,l=>{
      const r=seat(rows,h,l)||prior(rows,h,l);
      if(r)included.add(r.entry_id);
      return `<tr><td>${l}</td><td>${r?.name||'Vacant'}</td><td>${r?.swimmer_id||''}</td><td>${r?.team||''}</td><td>${r?timeLabel(r):''}</td><td>${r&&!active(r)?'<b>Scratched · vacant</b>':''}</td></tr>`;
    })}</tbody></table></section>`);
  const extras=rows.filter(r=>!included.has(r.entry_id)).map(r=>`<p>${active(r)?'Unassigned':'Scratched'} ${assigned(r)?'· previously Heat '+r.heat+', lane '+r.lane:''} · ${r.name} (${r.swimmer_id}) · ${r.team} · ${timeLabel(r)}</p>`).join('');
  return `<article><div>${meet.name} · ${eventDate}</div><h2>${e.name}</h2>${body}${extras}</article>`;
}
function pop(heading,body,kind=''){
  $('#toast').hidden=true;

  dialog.className=kind;
  dialog.innerHTML=`<div class="dialogHead"><h2 id="dialogTitle">${heading}</h2><button class="x" aria-label="Close" data-act="close">${icon('close')}</button></div>${body}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('button').focus({preventScroll:true});
}
function actions(text,act){
  return `<div class="actions"><button type="button" data-act="close">Cancel</button><button class="primary" ${act?'type="button" data-act="'+act+'"':'type="submit"'}>${text}</button></div>`;
}
function edit(row){
  const scratched=!active(row);
  pop(row.name,`<p class="byline">${row.team} · ${row.swimmer_id}<br>${title(row.event_id)} · ${assigned(row)?'Heat '+row.heat+' · Lane '+row.lane:'Unassigned'}${scratched?' · Scratched':''}</p>
    <form id="timeForm" data-row="${row.entry_id}">
      <label for="time">Seed time</label>
      <div class="field"><input id="time" aria-describedby="hint err" type="text" placeholder="mm:ss.hh" autocomplete="off" spellcheck="false"><button type="button" data-act="clear" aria-label="Clear time">${icon('close')}</button></div>
      <small id="hint">Use mm:ss.hh or leave blank for unseeded.</small>
      <p role="alert" id="err"></p>
      ${actions('Save time')}
    </form>
    <div class="edits" data-row="${row.entry_id}">
      ${scratched?`<button data-act="restore">${icon('undo')}Restore swimmer</button>`:
        `<button data-act="move">${icon('swap')}Move / swap</button><button class="danger" data-act="scratch">${icon('minus')}Scratch</button>`}
    </div>`);
  const input=$('#time');
  input.value=draft?.entry_id===row.entry_id?draft.value:row.seed_time;
  function typing(){
    draft=input.value===row.seed_time?null:{entry_id:row.entry_id,value:input.value};
    $('#err').textContent='';
    input.removeAttribute('aria-invalid');
    dialog.querySelectorAll('.edits button').forEach(el=>el.disabled=!!draft);
    persist();
  }
  input.oninput=typing;
  typing();
  if(matchMedia('(pointer:fine)').matches){input.focus();input.select()}
  $('#timeForm').onsubmit=ev=>{
    ev.preventDefault();
    const value=clock(input.value);
    if(value===null){
      $('#err').textContent='Enter a time like 01:09.80. Seconds must be 00–59.';
      input.setAttribute('aria-invalid','true');
      input.focus();return;
    }
    if(value===row.seed_time){dismiss();return}
    change(`${row.name} · ${value||'Unseeded'}`,()=>get(row.entry_id).seed_time=value);
    returnToRow(row.entry_id,'edit');
  };
}
function move(row,restoring=false){
  const id=row.event_id, rows=current();
  const count=state.heatCounts[id];
  const full=rows.filter(active).length>=count*meet.lanes;
  const choices=times(count+(restoring&&full?1:0),h=>{
    const cells=times(meet.lanes,l=>{
      const other=seat(rows,h,l);
      const lock=other===row||restoring&&other;
      return `<button data-act="place" data-h="${h}" data-l="${l}" ${lock?'disabled':''} aria-label="Heat ${h} lane ${l} · ${other?other.name+' '+other.swimmer_id:'Vacant'}">
        <span class="lane">${l}</span><span>${other?other.name:'Vacant'}${other?'<small>'+other.swimmer_id+'</small>':''}</span></button>`;
    });
    return `<section><h3>Heat ${h}</h3>${cells}</section>`;
  });
  pop(restoring?'Restore swimmer':'Move or swap lanes',`<p class="byline"><strong>${row.name}</strong> · ${row.swimmer_id}${assigned(row)?' · H'+row.heat+' L'+row.lane:''}<br>${restoring?'Choose a vacant lane.':'Choose a vacant lane or tap a swimmer to swap.'}</p>
    <div class="picks" data-row="${row.entry_id}">${choices}</div>`,'moveDialog');
}
function place(row,h,l){
  const other=seat(current(),h,l);
  const verb=active(row)?(other?'Swapped':'Moved'):'Restored';
  change(`${verb} ${row.name} · Heat ${h}, lane ${l}`,()=>{
    if(other) Object.assign(get(other.entry_id),{heat:row.heat,lane:row.lane});
    Object.assign(get(row.entry_id),{heat:h,lane:l,status:'entered'});
    state.heatCounts[row.event_id]=Math.max(h,state.heatCounts[row.event_id]);
  });
}
function restore(row){
  if(assigned(row)&&!seat(current(),row.heat,row.lane))place(row,row.heat,row.lane);
  else move(row,true);
}
function askReseed(){
  const id=state.activeEvent,count=current().filter(active).length;
  pop('Reseed '+title(id)+'?',`<p>Reassign all ${count} active swimmers by seed time. The fastest swim in the last heat, starting in lane 3. This replaces manual moves for this event.</p>
    <p>Scratched swimmers stay out. Ties and blank times use entry ID order.</p>${actions('Reseed event','applySeed')}`);
}

function exportsMenu(includeImport){
  pop(includeImport?'Meet files':'Export meet',`<div class="choices">
    <button data-act="json">${icon('export')}<span>Download meet (.json)<small>Continue on another device with Import. Includes original entries, times, lanes and scratches for both events.</small></span></button>
    <button data-act="csv">${icon('export')}<span>Download lanes (.csv)<small>Current assignments for every entry in both events.</small></span></button>
    ${includeImport?`<button data-act="import">${icon('import')}<span>Import meet (.json)<small>Open a saved Heat Sheet file.</small></span></button>`:''}
    </div>`);
}
function download(type){
  const csv=type==='csv';
  let contents;
  if(csv){
    const keys=[...Object.keys(originals[0]),'heat','lane','original_seed_time','previous_heat','previous_lane'];
    const field=v=>/[",\r\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v??'');
    const rows=state.entries.map(row=>{
      const r={...row,original_seed_time:originals.find(o=>o.entry_id===row.entry_id).seed_time};
      if(!active(r)){
        r.previous_heat=row.heat;r.previous_lane=row.lane;
        if(seat(eventRows(state,r.event_id),r.heat,r.lane)||r.heat>state.heatCounts[r.event_id])r.heat=r.lane=null;
      }
      return keys.map(k=>field(r[k])).join(',');
    });
    contents=[keys.join(','),...rows].join('\r\n')+'\r\n';
  }else{
    contents=JSON.stringify({format:'heat-sheet',version:1,meet,originalEntries:originals,...state},null,2);
  }
  const a=document.createElement('a');
  a.download='riverside-'+meet.date+'.'+type;
  a.href=URL.createObjectURL(new Blob([contents],{type:(csv?'text/csv':'application/json')+';charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  dismiss();
}
function readMeet(file){
  const requireValue=ok=>{if(!ok) throw Error('Invalid file')};
  requireValue(file.format==='heat-sheet' && file.version===1 && file.meet.name===meet.name && file.meet.date===meet.date);
  requireValue(meet.events.some(e=>e.id===file.activeEvent));
  requireValue(file.entries.length===originals.length && file.originalEntries.length===originals.length);
  const heatCounts={}, used=new Set();
  for(const e of meet.events){
    const n=file.heatCounts[e.id];
    requireValue(Number.isInteger(n)&&n>=1&&n<=Math.ceil(eventRows(initial,e.id).length/meet.lanes));
    heatCounts[e.id]=n;
  }
  const entries=originals.map(o=>{
    const origin=file.originalEntries.find(r=>r.entry_id===o.entry_id);
    requireValue(origin&&Object.keys(o).every(k=>o[k]===origin[k]));
    const row=file.entries.find(r=>r.entry_id===o.entry_id);
    requireValue(row && row.swimmer_id===o.swimmer_id && row.event_id===o.event_id);
    const {seed_time,status,heat,lane}=row;
    requireValue(typeof seed_time==='string' && validClock(seed_time) && ['entered','scratched'].includes(status));
    if(assigned(row)){
      requireValue(Number.isInteger(heat)&&heat>=1&&heat<=Math.ceil(eventRows(initial,o.event_id).length/meet.lanes)&&lanes.includes(lane));
      if(active(row)){
        const pos=o.event_id+'/'+heat+'/'+lane;
        requireValue(heat<=heatCounts[o.event_id]&&!used.has(pos));used.add(pos);
      }
    }else requireValue(heat===null&&lane===null);
    return {...o,seed_time,status,heat,lane};
  });
  return {entries,heatCounts,activeEvent:file.activeEvent};
}
$('#upload').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  try{
    incoming=readMeet(JSON.parse(await file.text()));
    const scratched=incoming.entries.filter(row=>!active(row)).length;
    pop('Import this meet?',`<p><strong>${meet.name}</strong><br>${incoming.entries.length} entries · ${scratched} scratched · ${meet.events.length} events</p><p>This replaces your current assignments and times. You can undo the import.</p>${actions('Import meet','accept')}`);
  }catch{
    pop('Could not import',`<p>Choose a Heat Sheet JSON file for ${meet.name}. Your current meet is unchanged.</p>${actions('Choose file','import')}`);
  }
};
function returnToRow(id,act){
  const area=document.querySelector(`[data-row="${id}"]`);
  (area?.querySelector(`[data-act="${act}"]`)||area?.querySelector('button'))?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if(!button||button.disabled)return;
  const {act,id,h,l}=button.dataset;
  const row=get(button.closest('[data-row]')?.dataset.row);
  switch(act){
    case 'edit': edit(row);break;
    case 'move': move(row);break;
    case 'place': place(row,+h,+l);break;
    case 'scratch': change(row.name+' scratched · Lane '+row.lane+' vacant',()=>get(row.entry_id).status='scratched');break;
    case 'restore': restore(row);break;
    case 'undo': rollback();break;
    case 'redo': rollback(true);break;
    case 'reseed': askReseed();break;
    case 'applySeed':
      clearFind();
      change(title(state.activeEvent)+' reseeded',()=>seed(state,state.activeEvent));break;
    case 'event':
      switchEvent(id);
      document.querySelector('#events [aria-pressed=true]').focus({preventScroll:true});
      break;
    case 'find': $('#toolbar').classList.add('searching');$('#query').focus();break;
    case 'closeFind': clearFind();renderBoard();$('.searchToggle').focus();break;
    case 'print': window.print();break;
    case 'export':exportsMenu(false);break;
    case 'files':exportsMenu(true);break;
    case 'import': dismiss();$('#upload').click();break;
    case 'accept': clearFind();change('Meet imported',()=>state=incoming);break;
    case 'json':case 'csv':download(act);break;
    case 'close':dismiss();break;
    case 'clear':$('#time').value='';$('#time').oninput();$('#time').focus();break;
  }
  if(row&&!dialog.open)returnToRow(row.entry_id,act);
});
dialog.oncancel=e=>{e.preventDefault();dismiss()};
document.onkeydown=e=>{
  if(dialog.open||e.target.matches('input,select'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();
    rollback(e.shiftKey);
  }
};
$('#query').oninput=renderBoard;
$('#query').onkeydown=e=>{if(e.key==='Escape'){clearFind();renderBoard()}};
refresh();
if(draft)edit(get(draft.entry_id));
