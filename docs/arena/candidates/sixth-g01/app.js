import {atLane, eventRows, scratched, seed, changeStatus, move, timePattern, openCSV, openJSON, exportCSV} from './model.js';

const $ = s => document.querySelector(s);
const paths = {
  undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
  redo:'m15 5 6 6-6 6m5-6H10a6 6 0 0 0-6 6v2',
  import:'M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 3v12m-5-5 5 5 5-5',
  export:'M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 15V3m-5 5 5-5 5 5',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Zm11-2h1',
  check:'m5 12 4 4L19 6',
  date:'M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2',
  people:'M15 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM16 4q7 3 0 7m1 3q5 .5 5 6',
  grid:'M3 4h7v7H3Zm11 0h7v7h-7ZM3 15h7v5H3Zm11 0h7v5h-7Z',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  swap:'M3 7h17l-4-4m5 14H4l4 4',
  seed:'M3 11a9 9 0 0 1 17-3M20 3v5h-5m6 5a9 9 0 0 1-17 3m5 0H4v5',
  edit:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5',
  close:'M6 6l12 12M6 18 18 6',
  file:'M14 2H5v20h14V7Zm0 0v6h5M9 13h6m-6 4h6',
  csv:'M3 4h18v16H3Zm0 6h18M3 15h18M9 10v10',
  scratch:'M15 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM16 10h6',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
  arrow:'m9 5 7 7-7 7'
};
const icon = key => '<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const esc = v => String(v ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const range = n => Array.from({length:n}, (_,i)=>i+1);
const plural = (n,s) => n+' '+(n===1?s:s==='entry'?'entries':s+'s');
const dateLabel = date => new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'long',year:'numeric',day:'numeric'});
const slotLabel = e => e.heat ? 'Heat '+e.heat+' · Lane '+e.lane : 'Unassigned';
const key = 'heat-sheet-v1'+location.pathname.replace(/index\.html$/,'');
let doc, catalog, eventId, view='heats', mode=null, search='', draft=null;
let undo=[], redo=[], pending, messageTimer;
const dialog = $('#details');
const current = () => doc.meet.events.find(e=>e.id===eventId);
const rows = () => eventRows(doc,eventId);
const getRow = id => doc.entries.find(e=>e.entry_id===id);
const original = id => doc.originalEntries.find(e=>e.entry_id===id);

function save() {
  const status = $('#saved');
  try {
    localStorage.setItem(key,JSON.stringify({doc,eventId,view,undo,redo,draft}));
    status.innerHTML=icon('check')+(draft ? 'Draft saved' : 'Saved');
    status.title='Saved on this device';
  } catch {
    status.textContent='Save failed · Export now';
    status.className='error';
  }
}
function notice(text) {
  const el = $('#notice');
  clearTimeout(messageTimer);
  el.textContent=text;
  el.classList.add('visible');
  messageTimer=setTimeout(()=>el.classList.remove('visible'),3100);
}
function snapshot(label) {
  return {doc:structuredClone(doc), eventId, view, label};
}
function commit(label, fn) {
  const action=snapshot(label);
  fn();
  undo.push(action);
  if (undo.length>50) undo.shift();
  redo=[];
  mode=null; draft=null;
  if (dialog.open) dialog.close();
  render();
  notice(label);
}
function historyStep(back) {
  const prev = (back?undo:redo).pop();
  if (!prev) return;
  (back?redo:undo).push(snapshot(prev.label));
  ({doc,eventId,view}=prev);
  mode=null; draft=null; search='';
  render();
  notice((back?'Undone · ':'Redone · ')+prev.label);
}
function render() {
  document.title=doc.meet.name+' · Heat Sheet';
  $('#meet-label').innerHTML='<h1>'+esc(doc.meet.name)+'</h1><div class="meet-meta"><span>'+icon('date')+dateLabel(doc.meet.date)+'</span><span>'+icon('people')+plural(doc.entries.length,'entry')+'</span></div>';
  $('[data-action=undo]').disabled=!undo.length;
  $('[data-action=redo]').disabled=!redo.length;
  toolbar();
  board();
  save();
}
function toolbar() {
  const tab=(event,i)=>'<button data-action="event" data-id="'+esc(event.id)+'" aria-pressed="'+(event.id===eventId)+'"><span class="event-index">'+String(i+1).padStart(2,'0')+'</span>'+esc(event.name)+'</button>';
  const toggle=(id,label,kind)=>'<button data-action="view" data-id="'+id+'" aria-pressed="'+(view===id)+'">'+icon(kind)+label+'</button>';
  const anchor = mode?.source && getRow(mode.source);
  const actionControls = '<div class="segmented">'+toggle('heats','Heats','grid')+toggle('entries','Entries','list')+'</div>'+
    (view==='heats'?'<button class="outline" data-action="swap" '+(!doc.heatCounts[eventId]?'disabled':'')+'>'+icon('swap')+'<span>Swap<span class="long"> lanes</span></span></button>':'')+
    '<button class="outline" data-action="seed">'+icon('seed')+(doc.heatCounts[eventId]?'Reseed':'Seed heats')+'</button>';
  $('#controls').innerHTML='<nav aria-label="Events">'+doc.meet.events.map(tab).join('')+'</nav>'+
    (mode ? '<div class="swap-mode">'+icon('swap')+'<strong>'+(anchor?'H'+anchor.heat+' · L'+anchor.lane+' → Choose a lane':'Select a swimmer to move')+'</strong><button data-action="cancel-swap">Cancel</button></div>' :
      '<div class="actions">'+actionControls+'</div>');
  $('#controls').classList.toggle('choosing',!!mode);
}
function person(e) {
  return '<span class="swimmer"><strong>'+esc(e.name)+'</strong><small><span class="small-team">'+esc(e.team)+' · </span>'+esc(e.swimmer_id)+'</small></span>';
}
function timeCell(e) {
  return e.seed_time?'<span class="time">'+esc(e.seed_time)+'</span>':'<span class="no-time">Unseeded</span>';
}
function laneRow(heat,lane) {
  const e=atLane(doc,eventId,heat,lane);
  const isScratch=scratched(e);
  const isOrigin=e && mode?.source===e.entry_id;
  const laneNumber='<span class="lane-number">'+lane+'</span>';
  const action = mode ? 'choose' : (e?'edit':'vacancy');
  const title = (mode?'Choose ':e?'Edit ':'Assign ')+'Heat '+heat+', Lane '+lane+
    (e?', '+e.name+', '+e.swimmer_id+', '+e.team+(isScratch?', scratched':''):', vacant');
  return '<button class="race-row grid-row'+(!e?' vacant':'')+(isScratch?' scratched':'')+(isOrigin?' selected':'')+'" data-action="'+action+
    '" data-heat="'+heat+'" data-lane="'+lane+'" data-id="'+esc(e?.entry_id)+'" aria-label="'+esc(title)+'">'+laneNumber+
    (e ? person(e)+'<span class="team">'+esc(e.team)+'</span>'+(isScratch?'<span class="scratch-tag">Scratched</span>':timeCell(e))+
      icon(mode && !isOrigin?'swap':isOrigin?'check':'edit') : '<span class="vacant-label">Vacant</span>'+icon(mode?'swap':'arrow'))+'</button>';
}
function heatCard(heat) {
  const lanes=range(doc.meet.lanes);
  const filled=rows().filter(e=>e.heat===heat && !scratched(e));
  const indicators=lanes.map(lane=>'<b class="'+(filled.some(e=>e.lane===lane)?'filled':'')+'"></b>').join('');
  return '<section class="heat card"><div class="card-title"><h2>Heat '+heat+'</h2><span class="count">'+plural(filled.length,'swimmer')+'<span class="occupancy" aria-hidden="true">'+indicators+'</span></span></div>'+
    '<div class="grid-row colnames"><span>Lane</span><span>Swimmer</span><span class="team">Team</span><span>Seed time</span></div>'+
    lanes.map(l=>laneRow(heat,l)).join('')+'</section>';
}
function entryRow(e) {
  const prior = scratched(e) && !e.heat && e.previous_heat;
  const status = prior?'Was H'+e.previous_heat+' · L'+e.previous_lane:slotLabel(e);
  return '<button class="entry-row grid-row'+(scratched(e)?' scratched':'')+'" data-action="edit" data-id="'+esc(e.entry_id)+'">'+
    person(e)+'<span class="team">'+esc(e.team)+'</span>'+timeCell(e)+'<span class="placement">'+esc(status)+(scratched(e)?'<span class="scratch-tag">Scratched</span>':'')+'</span>'+icon('edit')+'</button>';
}
function entryList(entries) {
  return '<div class="grid-row entry-row colnames"><span>Swimmer</span><span class="team">Team</span><span>Seed time</span><span>Placement</span></div>'+
    (entries.length?entries.map(entryRow).join(''):'<p class="empty">No matching entries</p>');
}
function filterRows() {
  const found=rows().filter(e=>[e.name,e.team,e.swimmer_id,e.entry_id].join(' ').toLowerCase().includes(search.toLowerCase().trim()));
  $('#entry-list').innerHTML=entryList(found);
}
function board() {
  const target=$('#board');
  target.setAttribute('aria-busy','false');
  if (view==='entries') {
    target.innerHTML='<section class="card entries"><div class="card-title"><h2>Entries <small>'+rows().length+'</small></h2><label class="search">'+icon('search')+'<input type="search" aria-label="Search swimmers" placeholder="Name, team or ID" value="'+esc(search)+'"></label></div><div id="entry-list"></div></section>';
    filterRows();
    $('.search input').oninput=e=>{search=e.target.value;filterRows();};
    return;
  }
  const extras=rows().filter(e=>!e.heat);
  const n=doc.heatCounts[eventId];
  target.innerHTML='<div class="cards'+(mode?' picking':'')+'">'+range(n).map(heatCard).join('')+'</div>'+
    (!n?'<div class="empty card">No heats for this event. <button data-action="seed" class="outline">Seed heats</button></div>':'')+
    (extras.length?'<section class="card extras"><div class="card-title"><h2>Off the heat sheet</h2></div>'+entryList(extras)+'</section>':'');
}
function startSwap(id=null) {
  mode={source:id};
  toolbar();board();
  if (id) $('.selected')?.focus({preventScroll:true});
  else $('.picking button:not(.vacant):not(.scratched)')?.focus({preventScroll:true});
}
function choose(btn) {
  const source=getRow(mode.source);
  if (!source) {
    if (btn.dataset.id && !scratched(getRow(btn.dataset.id))) startSwap(btn.dataset.id);
    else notice('Select an active swimmer first');
    return;
  }
  if (btn.dataset.id===source.entry_id) {startSwap();return;}
  const isSwap=btn.dataset.id && !scratched(getRow(btn.dataset.id));
  const {heat,lane}=btn.dataset;
  commit(isSwap?'Lanes swapped':source.name+' moved to Heat '+heat+', Lane '+lane,()=>move(doc,source,+heat,+lane));
  focusEntry(source.entry_id);
}
function focusEntry(id) {
  [...document.querySelectorAll('#board button')].find(b=>b.dataset.id===id)?.focus({preventScroll:true});
}

function show(title,body) {
  dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2><button type="button" data-action="close" class="close" aria-label="Close">'+icon('close')+'</button></div>'+body;
  if (!dialog.open) dialog.showModal();
}
const cancel='<button class="cancel" type="button" data-action="close">Cancel</button>';
const errorArea='<p role="alert" id="error" hidden></p>';
function fail(text) {
  $('#error').hidden=false;
  $('#error').textContent=text;
}
function options(n, current, prefix) {
  return range(n).map(num=>'<option value="'+num+'" '+(num===current?'selected':'')+'>'+prefix+num+'</option>').join('');
}
function selectTime(field) {
  field.focus({preventScroll:true});
  field.select();
}
function edit(row, resume=false) {
  const id=row.entry_id;
  const initial=original(id);
  const oldTime=initial.seed_time || 'Unseeded';
  const active=!scratched(row);
  const heatCount=doc.heatCounts[eventId];
  const data=resume?draft:{id, time:row.seed_time,heat:row.heat||0,lane:row.lane||1};
  const menu='<div class="selects"><label>Heat<select id="heat"><option value="0">Unassigned</option>'+options(heatCount,data.heat,'Heat ')+'</select></label>'+
    '<label>Lane<select id="lane">'+options(doc.meet.lanes,data.lane,'Lane ')+'</select></label></div><p id="preview"></p>';
  show(row.name,
    '<p class="sub">'+esc(row.team)+' · '+esc(row.swimmer_id)+' · '+esc(current().name)+'</p>'+
    '<form id="editor"><label class="time-label" for="time">Seed time <span>Original · '+esc(oldTime)+'</span></label>'+
    '<input id="time" name="seed_time" type="text" inputmode="decimal" placeholder="mm:ss.hh" value="'+esc(data.time)+'" autocomplete="off" aria-describedby="time-hint">'+
    '<p class="hint" id="time-hint">Use mm:ss.hh or six digits. Leave blank for unseeded.</p>'+
    (active ? menu : '<div class="scratch-note"><span class="scratch-tag">Scratched</span> '+(row.previous_heat?'Heat '+row.previous_heat+' · Lane '+row.previous_lane:'Unassigned')+'</div>')+
    errorArea+'<div class="dialog-buttons"><button type="button" class="status-action '+(active?'danger':'')+'" data-action="status" data-id="'+esc(id)+'">'+icon(active?'scratch':'undo')+(active?'Scratch':'Restore')+'</button>'+cancel+'<button type="submit" class="primary">Save</button></div></form>');
  const time=$('#time'), heat=$('#heat'), lane=$('#lane');
  const selection=()=>{
    const h=+heat.value, l=+lane.value;
    lane.disabled=!h;
    const to=h && atLane(doc,eventId,h,l);
    let description='';
    if (to && to!==row && !scratched(to)) {
      description=(row.heat?'Swap with ':'Unassign ')+to.name+' · '+to.swimmer_id;
    } else if (to!==row && h) description='Move into vacant lane';
    else if (!h && row.heat) description='Remove from Heat '+row.heat;
    $('#preview').textContent=description;
  };
  if (heat) selection();
  $('#editor').oninput=()=>{
    if (heat) selection();
    draft={id, time:time.value, heat:heat?+heat.value:0, lane:lane?+lane.value:0};
    $('#error').hidden=true;
    save();
  };
  $('#editor').onsubmit=ev=>{
    ev.preventDefault();
    let value=time.value.trim();
    if (/^\d{6}$/.test(value)) value=value.slice(0,2)+':'+value.slice(2,4)+'.'+value.slice(4);
    else if (/^\d{4}\.\d{2}$/.test(value)) value=value.slice(0,2)+':'+value.slice(2);
    if (value && !timePattern.test(value)) {fail('Enter mm:ss.hh with seconds from 00 to 59.');selectTime(time);return;}
    const h=heat?+heat.value||null:row.heat, l=heat?(h?+lane.value:null):row.lane;
    if (value===row.seed_time && h===row.heat && l===row.lane) {dialog.close();return;}
    commit(row.name+' updated',()=>{
      row.seed_time=value;
      if (active && (row.heat!==h || row.lane!==l)) move(doc,row,h,l);
    });
    focusEntry(id);
  };
  if (active && !matchMedia('(pointer: coarse)').matches) selectTime(time);
}
function vacancy(heat,lane) {
  const active=rows().filter(e=>!scratched(e)).sort((a,b)=>Number(!!a.heat)-Number(!!b.heat));
  show('Heat '+heat+' · Lane '+lane,'<p class="sub">Move a swimmer into this vacant lane.</p>'+
    '<label>Swimmer<select id="fill">'+active.map(e=>'<option value="'+esc(e.entry_id)+'">'+esc(e.name)+' · '+esc(e.swimmer_id)+' · '+slotLabel(e)+'</option>').join('')+'</select></label>'+
    '<div class="dialog-buttons">'+cancel+'<button class="primary" data-action="fill" data-heat="'+heat+'" data-lane="'+lane+'" '+(!active.length?'disabled':'')+'>Move here</button></div>');
}
function confirmSeed() {
  const count=rows().filter(e=>!scratched(e)).length;
  show((doc.heatCounts[eventId]?'Reseed ':'Seed ')+current().name+'?',
    '<p class="copy">Place '+plural(count,'swimmer')+' in '+plural(Math.ceil(count/doc.meet.lanes),'heat')+' using current seed times. This replaces manual moves for this event and leaves out scratched swimmers.</p>'+
    '<div class="dialog-buttons">'+cancel+'<button class="primary" data-action="confirm-seed">Seed heats</button></div>');
}

function optionButton(action,image,title,copy) {
  return '<button class="option" data-action="'+action+'">'+icon(image)+'<span><strong>'+title+'</strong><small>'+copy+'</small></span>'+icon('arrow')+'</button>';
}
function exportDialog() {
  show('Export meet','<p class="sub">'+esc(doc.meet.name)+' · All events</p>'+
    optionButton('json','file','Meet file · JSON','Hand off the original entries, corrections, lanes and scratches. Open with Import.')+
    optionButton('csv','csv','Entries & lanes · CSV','All entries with current heat, lane, status and seed time.'));
}
function download(json) {
  const content=json?JSON.stringify({...doc,currentEvent:eventId},null,2):exportCSV(doc);
  const url=URL.createObjectURL(new Blob([content],{type:json?'application/json':'text/csv;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=doc.meet.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+(json?'.json':'.csv');
  document.body.append(a);
  a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
  dialog.close();
}
function importDialog() {
  pending=null;
  show('Import meet','<p class="sub">Open a Heat Sheet JSON file or a CSV of entries.</p>'+
    '<label class="file-picker">'+icon('import')+'Choose file<input type="file" id="load-file" accept=".json,.csv,application/json,text/csv"></label>'+
    '<p class="hint">CSV entries without heat and lane columns will be seeded by time.</p>'+errorArea+
    '<div class="reset-option">'+optionButton('original','undo','Starting entries','Reopen the original Riverside Club Meet.')+'</div>');
  $('#load-file').onchange=async e=>{
    const file=e.target.files[0];
    if (!file) return;
    try {
      const text=await file.text();
      pending=/\.csv$/i.test(file.name)?openCSV(text,catalog.meet):openJSON(text);
      previewImport(file.name);
    } catch (error) {
      fail(error instanceof SyntaxError?'This file contains invalid JSON.':error.message);
      e.target.value='';
    }
  };
}
function previewImport(filename) {
  const n=pending.entries.filter(scratched).length;
  show('Open '+pending.meet.name+'?',
    '<p class="sub">'+esc(filename)+'</p><p class="copy">'+pending.entries.length+' entries · '+pending.meet.events.length+' events · '+n+' scratched</p>'+
    '<p class="copy">This replaces the current meet on this device. You can undo the import.</p>'+
    '<div class="dialog-buttons">'+cancel+'<button class="primary" data-action="confirm-import">Import meet</button></div>');
}
function preparePrint() {
  if (!doc) return;
  const {meet,heatCounts}=doc;
  const title='<header><h1>'+esc(meet.name)+'</h1><p>'+dateLabel(meet.date)+'</p></header>';
  $('#printout').innerHTML=meet.events.map(evt=>{
    const event=eventRows(doc,evt.id);
    const extra=event.filter(e=>!e.heat);
    const table=(title,items)=>'<section><h3>'+esc(title)+'</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+
      items.map(({lane,e})=>'<tr><td>'+esc(lane)+'</td><td>'+(e?esc(e.name)+' <small>('+esc(e.swimmer_id)+')</small>':'Vacant')+'</td><td>'+esc(e?.team)+'</td><td>'+(e?esc(e.seed_time)||'Unseeded':'')+'</td><td>'+(scratched(e)?'<b>SCRATCH</b>':!e?'Open':'')+'</td></tr>').join('')+
      '</tbody></table></section>';
    return '<article>'+title+'<h2>'+esc(evt.name)+'</h2>'+
      range(heatCounts[evt.id]).map(h=>table('Heat '+h,range(meet.lanes).map(lane=>({lane,e:atLane(doc,evt.id,h,lane)})))).join('')+
      (extra.length?table('Unassigned & scratches',extra.map(e=>({e,lane:e.previous_heat?'Was H'+e.previous_heat+' L'+e.previous_lane:'—'}))):'')+
      '</article>';
  }).join('');
}
window.addEventListener('beforeprint',preparePrint);
dialog.addEventListener('close',()=>{
  if (dialog.open) return;
  dialog.replaceChildren();
  if (draft) {draft=null;save();}
});
dialog.addEventListener('click',ev=>{
  if (ev.target!==dialog) return;
  const r=dialog.getBoundingClientRect();
  if (ev.clientX<r.left || ev.clientX>r.right || ev.clientY<r.top || ev.clientY>r.bottom) dialog.close();
});
document.addEventListener('click',ev=>{
  const button=ev.target.closest('button[data-action]');
  if (!button || button.disabled || !doc) return;
  const {action,id,heat,lane}=button.dataset;
  switch (action) {
    case 'event':
      if (id===eventId) return;
      eventId=id; mode=null; search=''; render();
      document.querySelectorAll('[data-action=event]')[doc.meet.events.indexOf(current())].focus({preventScroll:true});
      break;
    case 'view':
      view=id; search=''; mode=null; render();
      $('[data-action=view][aria-pressed=true]').focus({preventScroll:true}); break;
    case 'undo': historyStep(true); break;
    case 'redo': historyStep(false); break;
    case 'close': dialog.close(); break;
    case 'edit': edit(getRow(id)); break;
    case 'vacancy': vacancy(+heat,+lane); break;
    case 'fill': {
      const e=getRow($('#fill').value);
      commit(e.name+' moved to Heat '+heat+', Lane '+lane,()=>move(doc,e,+heat,+lane));
      focusEntry(e.entry_id); break;
    }
    case 'status': {
      const e=getRow(id);
      commit(e.name+(scratched(e)?' restored':' scratched'),()=>changeStatus(doc,e));
      focusEntry(id); break;
    }
    case 'swap': startSwap(); break;
    case 'choose': choose(button); break;
    case 'cancel-swap':
      mode=null;toolbar();board();$('[data-action=swap]').focus({preventScroll:true});break;
    case 'seed': confirmSeed(); break;
    case 'confirm-seed':
      commit(current().name+' seeded',()=>{seed(doc,eventId);view='heats';search='';});
      $('[data-action=seed]').focus({preventScroll:true});break;
    case 'export': exportDialog(); break;
    case 'json': case 'csv': download(action==='json'); break;
    case 'import': importDialog(); break;
    case 'original': pending=structuredClone(catalog); previewImport('Starting entries'); break;
    case 'confirm-import':
      commit('Meet imported',()=>{
        doc=pending; pending=null;
        eventId=doc.meet.events.some(e=>e.id===doc.currentEvent)?doc.currentEvent:doc.meet.events[0].id;
        search=''; view='heats';
      });
      break;
    case 'print': preparePrint();window.print();break;
  }
});
document.addEventListener('keydown',event=>{
  if (!doc || dialog.open || event.target.closest('input,select')) return;
  if (event.key==='Escape' && mode) $('[data-action=cancel-swap]').click();
  if (event.metaKey || event.ctrlKey) {
    const k=event.key.toLowerCase();
    if (k==='z' || k==='y') {
      event.preventDefault();
      historyStep(k==='z' && !event.shiftKey);
    }
  }
});

async function start() {
  const [meet,csv]=await Promise.all([
    fetch('./data/meet.json').then(r=>r.json()),
    fetch('./data/entries.csv').then(r=>r.text())
  ]);
  catalog=openCSV(csv,meet);
  const saved=localStorage.getItem(key);
  if (saved) ({doc,eventId,view,undo,redo,draft}=JSON.parse(saved));
  else {doc=structuredClone(catalog); eventId=doc.meet.events[0].id;}
  render();
  if (draft) edit(getRow(draft.id),true);
}
start().catch(error=>{$('#board').innerHTML='<p class="error">'+esc(error.message)+'</p>';});
