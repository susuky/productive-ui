(() => {
'use strict';
const { meet, entries: originals } = source;
const $ = id => document.getElementById(id);
const modal = $('modal');
const slug = 'riverside-' + meet.date;
const key = 'heat-sheet/' + location.pathname.replace(/index\.html$/, '') + slug;
const format = 'Heat Sheet 1';
const eventById = id => meet.events.find(e => e.id === id);
const lanes = Array.from({length: meet.lanes}, (_,i) => i + 1);
const clock = /^\d\d:[0-5]\d\.\d\d$/;
const validTime = time => typeof time === 'string' && (!time || clock.test(time));
const displayTime = row => row.seed_time || 'Unseeded';
const scratch = row => row.status === 'scratched';
const compare = (a,b) => {
  // Fixed-width minutes, seconds and hundredths sort without floating-point conversion.
  const ta = a.seed_time || '~', tb = b.seed_time || '~';
  return ta < tb ? -1 : ta > tb ? 1 : a.entry_id.localeCompare(b.entry_id);
};
function seed(state, id) {
  const entries = state.entries.filter(r => r.event_id === id);
  const sorted = entries.filter(r => !scratch(r)).sort(compare);
  const count = Math.max(1, Math.ceil(sorted.length / meet.lanes));
  state.heat_counts[id] = count;
  sorted.forEach((row,index) => {
    row.heat = count - Math.floor(index / meet.lanes);
    row.lane = meet.lane_priority[index % meet.lanes];
  });
  for (const row of entries.filter(scratch)) {
    row.heat = row.lane = null;
    if (row.prior_heat <= count && !entries.some(r => r.heat === row.prior_heat && r.lane === row.prior_lane)) {
      row.heat = row.prior_heat;
      row.lane = row.prior_lane;
    }
  }
}
function initial() {
  const state = {
    entries: originals.map(r => ({...r, heat:null, lane:null, prior_heat:null, prior_lane:null})),
    selected_event: meet.events[0].id, heat_counts: {}
  };
  for (const event of meet.events) seed(state, event.id);
  return state;
}
function validState(state) {
  if (!state || !Array.isArray(state.entries) || state.entries.length !== originals.length ||
      !eventById(state.selected_event) || !state.heat_counts) return false;
  const seen = new Set(), positions = new Set();
  for (const e of meet.events) {
    const n = state.heat_counts[e.id];
    if (!Number.isInteger(n) || n < 1 || n > originals.length) return false;
  }
  for (const row of state.entries) {
    const original = originals.find(r => r.entry_id === row.entry_id);
    if (!original || seen.has(row.entry_id) || !validTime(row.seed_time) ||
        !['entered','scratched'].includes(row.status) ||
        ['name','event_id','swimmer_id','team','note'].some(k => row[k] !== original[k])) return false;
    seen.add(row.entry_id);
    if (scratch(row) && !(row.prior_heat===null && row.prior_lane===null && row.heat===null) &&
        (!Number.isInteger(row.prior_heat) || row.prior_heat < 1 || !lanes.includes(row.prior_lane))) return false;
    if (row.heat === null && row.lane === null) continue;
    const pos = [row.event_id,row.heat,row.lane].join('/');
    if (!Number.isInteger(row.heat) || row.heat < 1 || row.heat > state.heat_counts[row.event_id] ||
        !lanes.includes(row.lane) || positions.has(pos)) return false;
    positions.add(pos);
  }
  return true;
}
function parseFile(text) {
  const file = JSON.parse(text);
  if (file.format !== format || file.meet.name !== meet.name || file.meet.date !== meet.date ||
      !validState(file) || !Array.isArray(file.original_entries) || file.original_entries.length !== originals.length ||
      !originals.every(row => file.original_entries.some(copy => Object.keys(row).every(k => row[k] === copy[k])))) throw Error('Invalid meet');
  const {entries,selected_event,heat_counts} = file;
  return {entries,selected_event,heat_counts};
}
let state = initial(), undo = [], redo = [], draft = null, warning = '';
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const saved = JSON.parse(raw);
    if (!validState(saved.state) || ![...saved.undo,...saved.redo].every(x => validState(x.state))) throw Error('Unreadable saved meet');
    ({state,undo,redo,draft} = saved);
  }
} catch {
  warning = 'Could not reopen this device’s copy. The original entries are shown. Open a meet file to recover edits.';
}
const paths = {
  folder:'M3 18V5a1 1 0 0 1 1-1h5l3 3h7a1 1 0 0 1 1 1v2M3 19l3-8h16l-3 9H3z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1',
  calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
  undo:'m9 4-6 6 6 6m-5-6h11a6 6 0 0 1 0 12',
  redo:'m15 4 6 6-6 6m5-6H9a6 6 0 0 0 0 12',
  seed:'M20 10a8 8 0 0 0-14-3L3 10m0-6v6h6m-5 4a8 8 0 0 0 14 3l3-3m0 6v-6h-6',
  swap:'M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4',
  edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  check:'m4 12 5 5L20 6',
  close:'M5 5l14 14M19 5 5 19',
  minus:'M3 12h18M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  right:'m9 5 7 7-7 7',
  file:'M5 3h9l5 5v13H5zM13 3v6h6m-10 4h6m-6 4h4',
  table:'M3 4h18v16H3zM3 9h18m-12 0v11M3 14h18'
};
function ico(id) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(node => node.outerHTML = ico(node.dataset.icon));
const date = new Date(meet.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
$('name').textContent = meet.name;
$('date').textContent = date;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({state,undo,redo,draft}));
    warning = '';
  } catch {
    warning = 'Device storage is unavailable. Export a meet file before closing.';
  }
  status();
}
function status() {
  $('warning').hidden = !warning;
  $('warning').textContent = warning;
  $('saveMini').innerHTML = warning ? 'Unsaved' : ico('check')+' Saved';
  $('saved').innerHTML = warning ? 'Unsaved' : ico('check')+' Saved locally';
}
const rows = (id=state.selected_event) => state.entries.filter(r => r.event_id === id);
const current = () => eventById(state.selected_event);
const byId = id => state.entries.find(r => r.entry_id === id);
const place = (heat,lane,id=state.selected_event) => rows(id).find(r => r.heat === heat && r.lane === lane);
const heats = (id=state.selected_event) => Array.from({length: state.heat_counts[id]}, (_,i) => i+1);
const label = r => r.name + ' · ' + r.swimmer_id;
const locationName = r => r.heat ? `Heat ${r.heat}, lane ${r.lane}` : 'Unassigned';
const earlier = r => !r.prior_heat ? 'Unassigned' : `Heat ${r.prior_heat}, lane ${r.prior_lane}`;
function counts(list) {
  const active = list.filter(r=>!scratch(r)).length;
  const out = list.length - active;
  return active + (active===1?' swimmer':' swimmers') + (out?' · '+out+' scratched':'');
}
let timer;
function announce(text, reversible=false) {
  clearTimeout(timer);
  const node = $('message');
  node.textContent = text;
  if (reversible) {
    const action = document.createElement('button');
    action.textContent = 'Undo';
    action.setAttribute('aria-label','Undo last change');
    action.onclick = () => historyStep(false);
    node.append(action);
  }
  timer = setTimeout(()=>node.replaceChildren(),3500);
}
window.addEventListener('scroll',()=>{ if ($('message').firstChild) $('message').replaceChildren(); },{passive:true});
function close() {
  if (modal.open) modal.close();
  if (draft) { draft=null; save(); }
}
function commit(action,fn,ids=[]) {
  close();
  const before = structuredClone(state);
  fn();
  undo.push({state:before,action});
  if (undo.length>50) undo.shift();
  redo=[];
  save();
  render(ids);
  if (ids.length && matchMedia('(pointer:fine)').matches) {
    document.querySelector(`[data-edit="${ids[0]}"]`)?.focus({preventScroll:true});
  }
  announce(action,true);
}
function historyStep(forward) {
  const src = forward?redo:undo;
  if (!src.length) return;
  const previous = src.pop();
  (forward?undo:redo).push({state,action:previous.action});
  state = previous.state;
  save();
  render();
  announce((forward?'Redid · ':'Undid · ')+previous.action);
}

function rowView(row,lane) {
  const number = `<span class="lane">${lane}${row && scratch(row) ? '<small>Vacant</small>' : ''}</span>`;
  if (!row) return `<div class="line empty">${number}<span>Vacant</span></div>`;
  const out = scratch(row);
  const prefix = out?'Scratched · Vacant · ':'';
  const title = `${prefix}${label(row)} · ${row.team} · ${locationName(row)} · ${displayTime(row)}`;
  return `<div class="line ${out?'out':''}" data-entry="${row.entry_id}">
    <button class="edit" data-edit="${row.entry_id}" title="Edit ${title}" aria-label="Edit ${title}">
      ${number}
      <span class="identity ${row.team.length>12?'wide-team':''}">
        <span class="person">${row.name}</span>
        <span class="detail">${row.team} <span class="code">${row.swimmer_id}</span></span>
      </span>
      <span class="clock ${row.seed_time?'':'blank'}">${displayTime(row)}${out?'<span>Scratched</span>':''}</span>
      <span class="pencil">${ico('edit')}</span>
    </button>
    <button class="swap" data-move="${row.entry_id}" title="${out?'Restore swimmer':'Move or swap lanes'}" aria-label="${out?'Restore':'Move or swap'} ${title}">${ico(out?'undo':'swap')}</button>
  </div>`;
}
function heatView(h) {
  const list = rows().filter(r => r.heat===h && !scratch(r));
  return `<section class="heat" aria-label="Heat ${h}">
    <div class="band"><h2>Heat ${h}</h2><span>${counts(list)}</span></div>
    <div class="labels"><span>Lane</span><span>Swimmer</span><span>Seed time</span><span class="editLabel">Edit</span><span class="swapLabel">Swap</span></div>
    ${lanes.map(l => rowView(place(h,l),l)).join('')}
  </section>`;
}
function render(highlight=[]) {
  const selected = state.selected_event;
  $('events').innerHTML = meet.events.map((e,index) => `<button data-event="${e.id}" aria-pressed="${e.id===selected}">
    <span class="eventNo">0${index+1}</span>${e.name}</button>`).join('');
  $('total').textContent = counts(rows());
  $('undo').disabled = undo.length===0;
  $('redo').disabled = redo.length===0;
  const reserve = rows().filter(r => !r.heat);
  $('board').innerHTML = `<div class="heats">${heats().map(heatView).join('')}</div>` +
    (reserve.length ? `<section class="reserve"><h2>Scratches &amp; unassigned entries</h2>${reserve.map(r =>
      `<button data-edit="${r.entry_id}"><span>${label(r)} · ${r.team}</span><span>${scratch(r)?'Scratched · '+earlier(r):'Unassigned'}</span>${ico('right')}</button>`).join('')}</section>` : '');
  highlight.forEach(id => document.querySelector(`[data-entry="${id}"]`)?.classList.add('changed'));
  buildPaper();
}
$('events').onclick = event => {
  const target = event.target.closest('[data-event]');
  if (!target || state.selected_event===target.dataset.event) return;
  state.selected_event = target.dataset.event;
  save();
  render();
  document.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  $('message').replaceChildren();
};
$('undo').onclick = () => historyStep(false);
$('redo').onclick = () => historyStep(true);
document.addEventListener('keydown', e => {
  if (modal.open || !(e.metaKey || e.ctrlKey) || e.altKey) return;
  if (['z','y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    historyStep(e.shiftKey || e.key.toLowerCase()==='y');
  }
});
function dialog(heading,body,context='') {
  $('message').replaceChildren();
  modal.innerHTML = `<div class="dialog-head"><div>${context?'<div class="eyebrow">'+context+'</div>':''}<h2 id="heading">${heading}</h2></div>
  <button class="close" aria-label="Close" data-close>${ico('close')}</button></div>${body}`;
  modal.classList.remove('picker');
  if (!modal.open) modal.showModal();
  modal.scrollTop=0;
  modal.querySelectorAll('[data-close]').forEach(button => button.onclick=close);
}
modal.addEventListener('cancel', event => {event.preventDefault(); close()});
modal.addEventListener('click',e=>{
  if (e.target!==modal) return;
  const rect=modal.getBoundingClientRect();
  if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) close();
});
function edit(row, pending=row.seed_time) {
  const out = scratch(row);
  const original = originals.find(r=>r.entry_id===row.entry_id);
  const position = out ? 'Scratched · '+earlier(row)+' vacated' : locationName(row);
  dialog(row.name,`
    <p class="idline">${row.team} · ${row.swimmer_id} · ${position}</p>
    <form id="timeform" novalidate>
      <label for="seed">Seed time <span>mm:ss.hh</span></label>
      <div class="field"><input id="seed" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Unseeded" aria-describedby="hint error"><button class="primary" type="submit">Save time</button></div>
      <div id="error" role="alert"></div>
      <div id="hint">Leave blank for unseeded. Original time · ${displayTime(original)}</div>
    </form>
    <div class="actions">
      ${out?'':`<button id="goMove">${ico('swap')}${row.heat?'Move or swap lanes':'Assign a lane'}${ico('right')}</button>`}
      <button id="goScratch" class="${out?'restore':'danger'}">${ico(out?'undo':'minus')}${out?'Restore swimmer':'Scratch swimmer'}</button>
    </div>`, current().name);
  const input = $('seed');
  input.value = pending;
  function changing() {
    const dirty = input.value.trim()!==row.seed_time;
    $('error').textContent = '';
    input.removeAttribute('aria-invalid');
    $('hint').textContent = dirty ? 'Save the time first, or close to discard this edit.' : 'Leave blank for unseeded. Original time · '+displayTime(original);
    modal.querySelectorAll('.actions button').forEach(b => b.disabled=dirty);
    draft = dirty ? {id:row.entry_id,value:input.value} : null;
    save();
  }
  input.oninput = changing;
  if (pending!==row.seed_time) changing();
  $('timeform').onsubmit = e => {
    e.preventDefault();
    const value = input.value.trim();
    if (!validTime(value)) {
      input.setAttribute('aria-invalid','true');
      $('error').textContent='Use mm:ss.hh, for example 00:32.05. Seconds run from 00 to 59. Clear for unseeded.';
      input.focus();
      return;
    }
    if (row.seed_time===value) return close();
    commit(label(row)+' · '+(value || 'Unseeded'),()=>{row.seed_time=value},[row.entry_id]);
  };
  if (!out) $('goMove').onclick=()=>move(row);
  $('goScratch').onclick = () => {
    if (out) return restore(row);
    commit('Scratched '+label(row),()=>{
      row.status='scratched';
      row.prior_heat=row.heat;
      row.prior_lane=row.lane;
    },[row.entry_id]);
  };
  if (matchMedia('(pointer:fine)').matches) { input.focus(); input.select(); }
}
function restore(row) {
  if (!row.prior_heat) return move(row);
  const original = place(row.prior_heat,row.prior_lane);
  if (row.prior_heat>state.heat_counts[row.event_id] || (original && original!==row)) return move(row);
  assign(row,row.prior_heat,row.prior_lane);
}
function assign(row,h,l) {
  const other = place(h,l);
  const hadLane = row.heat && !scratch(row);
  const swap = other && other!==row && !scratch(other);
  const action = swap ? 'Swapped '+label(row)+' and '+label(other) :
    (scratch(row)?'Restored ':'Moved ')+label(row)+' · Heat '+h+', lane '+l;
  commit(action,()=>{
    if (other && other!==row) {
      other.heat=swap?row.heat:null;
      other.lane=swap?row.lane:null;
    }
    row.heat=h;
    row.lane=l;
    row.status='entered';
    row.prior_heat=row.prior_lane=null;
    if (!hadLane && h>state.heat_counts[row.event_id]) state.heat_counts[row.event_id]=h;
  },[row.entry_id,other?.entry_id].filter(Boolean));
}
function move(row) {
  const unplaced = scratch(row) || !row.heat;
  const available = heats();
  if (unplaced && rows().filter(r => r.heat && !scratch(r)).length===available.length*meet.lanes) available.push(available.length+1);
  const title = unplaced?'Choose a vacant lane':'Move or swap lanes';
  dialog(title,`<p class="idline">${label(row)} · ${scratch(row)?'Scratched':locationName(row)}</p>
    <div class="targets">${available.map(h=>`<section><h3>Heat ${h}</h3>${lanes.map(l=>{
      const r=place(h,l);
      const occupied=r && !scratch(r);
      const disabled = r===row || (unplaced && occupied);
      const action = occupied ? 'Swap with '+label(r) : 'Move to vacant';
      return `<button data-target="${h},${l}" aria-label="${action} · Heat ${h}, lane ${l}" ${disabled?'disabled':''}>
        <span class="lane">${l}</span><span>${occupied?r.name:'Vacant'}<small>${occupied?r.swimmer_id:r?'Scratch':'Open'}</small></span>
      </button>`;
    }).join('')}</section>`).join('')}</div>`,current().name);
  modal.classList.add('picker');
  modal.querySelectorAll('[data-target]').forEach(button=>{
    const [h,l]=button.dataset.target.split(',').map(Number);
    button.onclick=()=>assign(row,h,l);
  });
}
$('board').onclick = e => {
  const b=e.target.closest('button');
  if (!b) return;
  if (b.dataset.edit) return edit(byId(b.dataset.edit));
  const row=byId(b.dataset.move);
  return scratch(row) ? restore(row) : move(row);
};
$('reseed').onclick = () => {
  dialog('Reseed '+current().name+'?',`
    <p>Rebuild this event from current seed times and replace manual lane changes. Scratched swimmers stay out.</p>
    <p>The fastest six swim in the last heat. Lane order is 3, 4, 2, 5, 1, 6. Unseeded swimmers come last, with ties settled by entry ID.</p>
    <div class="confirm"><button data-close>Cancel</button><button class="primary" id="confirmSeed">Reseed event</button></div>`);
  $('confirmSeed').onclick=()=>commit('Reseeded '+current().name,()=>seed(state,state.selected_event));
};

function download(name,text,mime) {
  const url = URL.createObjectURL(new Blob([text],{type:mime}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function csvText() {
  const cols=['entry_id','event_id','event','heat','lane','swimmer_id','name','team','seed_time','status','prior_heat','prior_lane','original_seed_time','note'];
  const quote = v => {
    const str=String(v ?? '');
    return /[",\n\r]/.test(str) ? '"'+str.replaceAll('"','""')+'"' : str;
  };
  const lines = [cols.join(',')];
  for (const event of meet.events) {
    const ordered=rows(event.id).sort((a,b)=>(a.heat??Infinity)-(b.heat??Infinity)||a.lane-b.lane);
    for (const row of ordered) {
      const item={...row,event:event.name,original_seed_time:originals.find(o=>o.entry_id===row.entry_id).seed_time};
      lines.push(cols.map(k=>quote(item[k])).join(','));
    }
  }
  return lines.join('\r\n')+'\r\n';
}
$('export').onclick=()=>{
  dialog('Export meet',`<div class="exports">
    <button id="json">${ico('file')}<span>Download meet (.json)<small>Open on another device to continue editing.</small></span>${ico('download')}</button>
    <button id="csv">${ico('table')}<span>Download lanes (.csv)<small>Both events, including scratches and original times.</small></span>${ico('download')}</button>
  </div>
  <a href="entries.csv" download="original-entries.csv">Original entries (.csv)</a>`,meet.name);
  $('json').onclick=()=>{
    const file={format,meet,original_entries:originals,...state};
    download(slug+'-meet.json',JSON.stringify(file,null,2)+'\n','application/json');
    close();
    announce('Meet file ready · Use Open meet to continue');
  };
  $('csv').onclick=()=>{
    download(slug+'-lanes.csv',csvText(),'text/csv;charset=utf-8');
    close();
    announce('Lane CSV ready');
  };
};
$('open').onclick=()=>$('import').click();
$('import').onchange=async event=>{
  const [file]=event.target.files;
  if (!file) return;
  event.target.value='';
  let imported;
  try { imported=parseFile(await file.text()); }
  catch {
    dialog('Could not open this file',`<p>Choose a Riverside meet JSON file saved with Export. Your current meet is unchanged.</p>
      <div class="confirm"><button data-close>Cancel</button><button id="again" class="primary">Choose file</button></div>`);
    $('again').onclick=()=>{close(); $('import').click()};
    return;
  }
  const out=imported.entries.filter(scratch).length;
  dialog('Open this meet?',`<p>${meet.name} · ${date}</p>
    <p>${imported.entries.length} entries across ${meet.events.length} events · ${out} scratched</p>
    <p>This replaces the current meet. Undo restores the previous copy on this device.</p>
    <div class="confirm"><button data-close>Cancel</button><button class="primary" id="accept">Open meet</button></div>`);
  $('accept').onclick=()=>commit('Opened '+meet.name,()=>{state=imported});
};
function buildPaper() {
  $('paper').innerHTML=meet.events.map((event,index)=>{
    const available=rows(event.id);
    const extra=available.filter(r=>!r.heat);
    return `<section class="sheet">
      <div class="paperHeading"><strong>${meet.name}</strong>${date}</div>
      <h1>Event ${index+1} · ${event.name}</h1>
      ${heats(event.id).map(h=>`<section class="printheat">
        <h2>Heat ${h} of ${heats(event.id).length}</h2>
        <table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead>
        <tbody>${lanes.map(l=>{
          const row=place(h,l,event.id);
          if (!row) return `<tr><td>${l}</td><td colspan="5">Vacant</td></tr>`;
          return `<tr><td>${l}</td><td>${row.name}</td><td>${row.swimmer_id}</td><td>${row.team}</td><td>${displayTime(row)}</td><td>${scratch(row)?'<strong>Scratched</strong> · Vacant':''}</td></tr>`;
        }).join('')}</tbody></table>
      </section>`).join('')}
      ${extra.length ? `<h2>Scratches &amp; unassigned entries</h2>${extra.map(r=>`<div>${label(r)} · ${r.team} · ${displayTime(r)} · ${scratch(r)?'Scratched from '+earlier(r):'Unassigned'}</div>`).join('')}` : ''}
    </section>`;
  }).join('');
}
$('print').onclick=()=>window.print();
status();
render();
if (draft && byId(draft.id)) edit(byId(draft.id),draft.value);
})();
