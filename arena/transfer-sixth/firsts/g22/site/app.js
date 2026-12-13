import { active, fromCSV, inEvent, occupant, place, readPlan, seed, toCSV, validTime } from './model.js';

const shapes = {
  print:'M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6zM18 12h1',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  import:'M12 15V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  calendar:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18',
  lanes:'M3 4v16M21 4v16M9 4v2m0 4v4m0 4v2M15 4v2m0 4v4m0 4v2',
  check:'m5 12 4 4L19 6',
  cloud:'M17 19h1a5 5 0 0 0 0-10A7 7 0 0 0 4.5 8 6 6 0 0 0 6 19h1m1-5 3 3 5-6',
  undo:'M4 5v6h6M4 11l4-4a7.6 7.6 0 1 1 0 11',
  redo:'M20 5v6h-6M20 11l-4-4a7.6 7.6 0 1 0 0 11',
  reseed:'M3 11a9 9 0 0 1 15-5l3 3M21 4v5h-5M21 13A9 9 0 0 1 6 18l-3-3M3 20v-5h5',
  people:'M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1 20q0-6 7-6t7 6M16 4q4 1 4 4t-4 4m1 3q5 0 5 5',
  swap:'M3 8h17l-4-4m5 12H4l4 4',
  pencil:'m5 15 12-12q1-1 3 1t1 3L9 19l-6 2zM14 6l4 4',
  close:'M6 6l12 12M18 6 6 18',
  ban:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM6 6l12 12',
  file:'M14 2H5v20h14V7l-5-5ZM14 2v6h5m-10 5h6m-6 4h6',
  csv:'M4 4h16v16H4ZM4 10h16M4 15h16M10 10v10',
  next:'m9 6 6 6-6 6',
  add:'M5 12h14M12 5v14',
  time:'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM10 1h4M12 9v4l3 2M19 6l2-2'
};
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[key]}"/></svg>`;
const $ = id => document.getElementById(id);
const escape = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const modal = $('modal');
const storeKey = 'heat-sheet:' + new URL('.',location.href).pathname;
const times = (count,fn) => Array.from({length:count},(_,i)=>fn(i+1)).join('');
const clock = e => e.seed_time || 'Unseeded';
const position = e => e.heat ? `Heat ${e.heat} · Lane ${e.lane}` : 'Unassigned';
const ident = e => `${escape(e.name)} · ${escape(e.swimmer_id)}`;
const team = e => `${escape(e.team)} · ${escape(e.swimmer_id)}`;
const displayDate = m => new Date(m.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
let plan, initial, undoStack = [], redoStack = [], timer, printScope;
const event = () => plan.meet.events.find(e=>e.id===plan.selectedEvent);
const list = () => inEvent(plan,plan.selectedEvent);
const lookup = id => plan.entries.find(e=>e.entry_id===id);
const original = e => plan.originalEntries.find(o=>o.entry_id===e.entry_id);
const heatCount = () => plan.heats[plan.selectedEvent];
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));

function notify(message) {
  clearTimeout(timer);
  $('notice').textContent = message;
  $('notice').classList.add('visible');
  timer = setTimeout(()=>$('notice').classList.remove('visible'),3200);
}
function save() {
  const status = $('save');
  try {
    localStorage.setItem(storeKey,JSON.stringify({plan,undoStack,redoStack}));
    status.innerHTML = icon('check')+'<span>Saved on this device</span>';
    status.className = '';
  } catch {
    status.className = 'failed';
    status.textContent = 'Not saved · Export a copy';
  }
}
function change(label,fn,affected=[]) {
  delete plan.draft;
  undoStack.push({label,plan:structuredClone(plan)});
  if(undoStack.length>40) undoStack.shift();
  redoStack = [];
  fn();
  closeDialog();
  save();
  render(affected);
  notify(label);
}
function goBack(undo) {
  const from = undo ? undoStack : redoStack;
  const to = undo ? redoStack : undoStack;
  if(!from.length) return;
  const state = from.pop();
  to.push({plan,label:state.label});
  plan = state.plan;
  save();
  render();
  const button = $(undo ? 'undo':'redo');
  (button.disabled ? $(undo?'redo':'undo') : button).focus({preventScroll:true});
  notify((undo?'Undid · ':'Redid · ')+state.label);
}
function switchEvent(id) {
  plan.selectedEvent = id;
  save();
  render();
  $('events').querySelector('[aria-current]').focus({preventScroll:true});
  if(scrollY>=$('workspace').offsetTop-16) $('events').scrollIntoView({block:'start'});
}
function nameBlock(e) {
  return `<span class="person"><span>${escape(e.name)}</span><small><span class="narrow">${escape(e.team)} · </span>${escape(e.swimmer_id)}</small></span>`;
}
function laneRow(entries,h,l,affected) {
  const e = occupant(entries,h,l);
  const scratched = entries.find(x=>!active(x) && x.heat===h && x.lane===l);
  const block = `<span class="block">${l}</span>`;
  if(!e) {
    if(scratched) return `<div class="row vacant">
      <button class="details" data-edit="${escape(scratched.entry_id)}" aria-label="Vacant lane ${l}, ${ident(scratched)} scratched. Manage entry">
        ${block}${nameBlock(scratched)}<span class="team">${escape(scratched.team)}</span><span class="scratched">Scratched</span>
      </button>
      <button class="action" data-seat="${h},${l}" aria-label="Fill vacant lane ${l}" title="Fill vacant lane">${icon('add')}</button></div>`;
    return `<div class="row vacant">
        <button class="empty" data-seat="${h},${l}" aria-label="Fill vacant lane ${l}">${block}<span>Vacant</span>${icon('add')}</button></div>`;
  }
  const revised = e.seed_time!==original(e).seed_time;
  return `<div class="row ${affected.includes(e.entry_id)?'fresh':''}">
    <button class="details" data-edit="${escape(e.entry_id)}" title="Edit time or scratch ${ident(e)}"
      aria-label="Edit ${ident(e)}, ${escape(e.team)}, lane ${l}, ${clock(e)}. Edit time or scratch">
      ${block}${nameBlock(e)}
      <span class="team">${escape(e.team)}</span>
      <span class="seed ${e.seed_time?'':'no-time'} ${revised?'revised':''}">${clock(e)}${icon('pencil')}</span>
    </button>
    <button class="action" data-move="${escape(e.entry_id)}" aria-label="Move or swap ${ident(e)}, lane ${l}" title="Move or swap lanes">${icon('swap')}</button>
  </div>`;
}

function rosterLine(e,attr='edit') {
  return `<button class="line" data-${attr}="${escape(e.entry_id)}">
    <span>${escape(e.name)}<small>${team(e)}</small></span>
    <span class="align-end">${clock(e)}<small class="${active(e)?'':'scratched'}">${active(e)?'':'Scratched · '}${position(e)}</small></span>${icon('next')}
  </button>`;
}
function render(affected=[]) {
  const {meet} = plan;
  const entries = list();
  const backlog = entries.filter(e=>!active(e)||!e.heat);
  document.title = meet.name+' · Heat Sheet';
  $('meet').textContent = meet.name;
  $('date').innerHTML = `${icon('calendar')}${displayDate(meet)}<i></i>${icon('lanes')}${meet.lanes} lanes`;
  $('events').innerHTML = meet.events.map(e=>`<button data-event="${escape(e.id)}" ${e.id===plan.selectedEvent?'aria-current="page"':''}>${escape(e.name)}</button>`).join('');
  $('entries').innerHTML = `${icon('people')} Entries (${entries.length})`;
  for(const [key,stack] of [['undo',undoStack],['redo',redoStack]]) {
    $(key).disabled=!stack.length;
    $(key).title=(key==='undo'?'Undo':'Redo')+(stack.length?' · '+stack.at(-1).label:'');
  }
  const heats = times(heatCount(),h=>{
    const count=entries.filter(e=>active(e)&&e.heat===h).length;
    return `<section class="heat" aria-label="Heat ${h}">
      <div class="heathead"><h2>Heat ${h}</h2><span>${count} swimmer${count===1?'':'s'}</span></div>
      <div class="labels" aria-hidden="true"><span>Lane</span><span>Swimmer</span><span class="team">Team</span><span>Seed time</span></div>
      ${times(meet.lanes,l=>laneRow(entries,h,l,affected))}
    </section>`;
  });
  $('workspace').innerHTML = `<div class="heats">${heats}</div>`+
    (backlog.length ? `<section class="extra"><h2>Scratches &amp; unassigned (${backlog.length})</h2>${backlog.map(e=>rosterLine(e)).join('')}</section>`:'');
  const match = Array.from($('workspace').querySelectorAll('[data-edit]')).find(b=>b.dataset.edit===affected[0]);
  if(match) {
    match.focus({preventScroll:true});
    match.scrollIntoView({block:'nearest'});
  }
}
function show(title,body,kicker='',kind='') {
  modal.className = kind;
  modal.innerHTML = `<div class="dialog-top">
    <div>${kicker ? `<span class="eyebrow">${kicker}</span>` : ''}<h2 id="heading">${title}</h2></div>
    <button class="action" data-close aria-label="Close" title="Close">${icon('close')}</button>
  </div>${body}`;
  if(!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $('notice').classList.remove('visible');
}
function closeDialog() {
  if(plan?.draft) {delete plan.draft;save();}
  if(modal.open) modal.close();
}
modal.oncancel = e => {e.preventDefault();closeDialog();};
modal.addEventListener('click',e=>{
  if(e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeDialog();
});

function edit(e) {
  const scratch = !active(e);
  const first = original(e);
  show(escape(e.name),`
    <p class="byline">${team(e)} · ${position(e)}</p>
    <form id="timeForm" novalidate>
      <label for="time">Seed time</label>
      <div class="clock-field">${icon('time')}<input id="time" type="text" autocomplete="off" placeholder="mm:ss.hh" aria-describedby="format error" value="${escape(plan.draft?.time??e.seed_time)}"><button class="btn plain" type="button" id="clear">Clear</button></div>
      <div id="format">mm:ss.hh · Leave blank for unseeded</div>
      <span id="error" role="alert"></span>
      <p class="original">Original time <b>${clock(first)}</b></p>
      <button type="submit" class="btn main full">Save time</button>
    </form>
    <div class="edit-tools">
    ${scratch?`<button class="btn subtle" id="restore">${icon('undo')}Restore swimmer</button>`:
     `<button class="btn subtle" data-move="${escape(e.entry_id)}">${icon('swap')}${e.heat?'Move / swap':'Assign lane'}</button>
      <button class="btn danger" id="scratch">${icon('ban')} Scratch</button>`}
    </div>`, escape(event().name)+(scratch?' · Scratched':''));
  const field = $('time');
  field.onfocus=()=>field.select();
  field.oninput=()=>{
    $('error').textContent='';
    field.removeAttribute('aria-invalid');
    if(field.value !== e.seed_time) plan.draft={entry:e.entry_id,time:field.value};
    else delete plan.draft;
    save();
  };
  $('clear').onclick=()=>{field.value='';field.oninput();field.focus();};
  $('timeForm').onsubmit=ev=>{
    ev.preventDefault();
    const time=field.value.trim();
    if(!validTime(time)) {
      $('error').textContent='Use mm:ss.hh, e.g. 00:32.40. Seconds go from 00 to 59.';
      field.setAttribute('aria-invalid','true');
      field.focus();
      return;
    }
    if(time===e.seed_time) return closeDialog();
    change(e.name+' · '+(time||'Unseeded'),()=>e.seed_time=time,[e.entry_id]);
  };
  if(scratch) $('restore').onclick=()=>{
    if(e.heat && (e.heat>heatCount() || occupant(list(),e.heat,e.lane))) {
      if(list().filter(r=>active(r)&&r.heat).length===plan.meet.lanes*heatCount()) {
        change(e.name+' restored · Unassigned',()=>{e.status='entered';e.heat=e.lane=null;},[e.entry_id]);
        return;
      }
      return move(e);
    }
    change(e.name+' restored',()=>e.status='entered',[e.entry_id]);
  };
  else $('scratch').onclick=()=>change(e.name+' scratched',()=>e.status='scratched',[e.entry_id]);
}

function move(e,h=e.heat||1) {
  const restoring=!active(e);
  if(h>heatCount()) h=1;
  const entries=list();
  const choices=times(plan.meet.lanes,l=>{
    const other=occupant(entries,h,l);
    const current=other===e;
    const disallowed = current || (other && (restoring || !e.heat));
    const label = other ? (current ? 'Current':'Swap') : (restoring?'Restore':'Move');
    return `<button data-target="${l}" class="line destination" ${disallowed?'disabled':''}>
      <span class="block">${l}</span>
      <span>${other?ident(other):'Vacant'}</span>
      <span class="verb">${disallowed&&!current?'Taken':label}</span></button>`;
  });
  show(restoring?'Restore swimmer':(e.heat?'Move or swap':'Assign lane'),`
    <p class="byline">${ident(e)} · ${position(e)}</p>
    <div class="switches">${times(heatCount(),i=>`<button data-heat="${i}" aria-pressed="${h===i}">Heat ${i}</button>`)}</div>
    <div class="choices">${choices}</div>
    ${!restoring && e.heat ? `<button class="btn plain full" id="unassign">Unassign lane</button>`:''}`,escape(event().name),'pick');
  modal.querySelectorAll('[data-heat]').forEach(b=>b.onclick=()=>move(e,+b.dataset.heat));
  modal.querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>{
    const l=+b.dataset.target;
    const other=occupant(entries,h,l);
    change(`${e.name} → Heat ${h} · Lane ${l}`,()=>place(plan,e,h,l),[e.entry_id,other?.entry_id]);
  });
  if($('unassign')) $('unassign').onclick=()=>change(e.name+' unassigned',()=>{e.heat=e.lane=null;});
}
function fillSeat(h,l) {
  const entries=list().sort((a,b)=>Number(!!a.heat&&active(a))-Number(!!b.heat&&active(b)));
  show(`Fill heat ${h} · Lane ${l}`,`<div class="choices">${entries.map(e=>rosterLine(e,'fill')).join('')}</div>`,escape(event().name));
  modal.querySelectorAll('[data-fill]').forEach(b=>b.onclick=()=>{
    const e=lookup(b.dataset.fill);
    change(`${e.name} → Heat ${h} · Lane ${l}`,()=>place(plan,e,h,l),[e.entry_id]);
  });
}
function roster() {
  const entries=list();
  show(`Entries (${entries.length})`,`<input type="search" id="query" placeholder="Find swimmer, team or ID" aria-label="Search entries">
    <div class="choices" id="roster">${entries.map(e=>rosterLine(e)).join('')}</div>
    <p id="empty" hidden>No matching entries</p>`,escape(event().name));
  $('query').oninput=()=>{
    const query=$('query').value.toLowerCase().trim();
    const hits=entries.filter(e=>[e.name,e.entry_id,e.team,e.status].some(v=>v.toLowerCase().includes(query)));
    $('roster').innerHTML=hits.map(e=>rosterLine(e)).join('');
    $('empty').hidden=hits.length>0;
  };
}
function reseed() {
  const total=list().filter(active).length;
  show(`Reseed ${escape(event().name)}?`,`<p>Sort ${total} active entries by seed time and replace manual placements for this event. Scratches stay on record.</p>
    <p>The fastest six go in the last heat. Lane order is ${plan.meet.lane_priority.join(', ')}. Unseeded swimmers come last, with entry ID breaking ties.</p>
    <div class="buttons"><button class="btn subtle" data-close>Cancel</button><button class="btn main" id="confirm">Reseed event</button></div>`);
  $('confirm').onclick=()=>change(event().name+' reseeded',()=>seed(plan,plan.selectedEvent));
}


function download(type) {
  const json = type==='json';
  const content = json ? JSON.stringify(plan,null,2) : toCSV(plan);
  const a = document.createElement('a');
  a.download = plan.meet.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+plan.meet.date+'.'+type;
  a.href = URL.createObjectURL(new Blob([content],{type:json?'application/json':'text/csv;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  closeDialog();
}
function exportMeet() {
  show('Export meet',`<p>${escape(plan.meet.name)} · ${plan.entries.length} entries across ${plan.meet.events.length} events</p>
    <button class="line file" id="json">${icon('file')}<span>Meet file (.json)<small>Open with Import on another device to continue with original entries, edits, lanes and scratches.</small></span>${icon('download')}</button>
    <button class="line file" id="csv">${icon('csv')}<span>All entries (.csv)<small>Spreadsheet with current positions, status and original times.</small></span>${icon('download')}</button>`);
  $('json').onclick=()=>download('json');
  $('csv').onclick=()=>download('csv');
}
function importMeet() {
  show('Import meet',`<p>Choose a Heat Sheet JSON file, or import an entries CSV for this meet. A CSV without lane assignments will be seeded automatically.</p>
    <input id="files" aria-label="Choose meet JSON or CSV" type="file" accept=".json,.csv" multiple>
    <span id="error" role="alert"></span>
    <div id="review"></div>
    <button id="original" class="btn plain full">Open original club entries</button>`);
  function review(next) {
    $('review').innerHTML=`<h3>${escape(next.meet.name)}</h3>
      <p>${next.entries.length} entries · ${next.meet.events.length} events · ${next.entries.filter(e=>!active(e)).length} scratched</p>
      <p>This replaces the current meet. Use Undo to return to it.</p>
      <div class="buttons"><button class="btn subtle" data-close>Cancel</button><button id="confirm" class="btn main">Import meet</button></div>`;
    $('original').hidden=true;
    $('confirm').onclick=()=>{
      change(next.meet.name+' imported',()=>plan=next);
      scrollTo(0,0);
      if(plan.draft) edit(lookup(plan.draft.entry));
    };
  }
  $('original').onclick=()=>{$('error').textContent='';review(structuredClone(initial));};
  $('files').onchange=async ev=>{
    const files=[...ev.target.files];
    const json=files.find(f=>/\.json$/i.test(f.name));
    const csv=files.find(f=>/\.csv$/i.test(f.name));
    const error=$('error');
    error.textContent='';
    $('review').innerHTML='';
    try {
      if(files.length!==Number(!!json)+Number(!!csv) || !files.length) throw Error('Choose one JSON, one CSV or a meet and its CSV together.');
      const obj=json ? JSON.parse((await json.text()).replace(/^\uFEFF/,'')) : null;
      if(!csv && !obj?.meet) throw Error('Select the club meet.json and entries.csv together, or use a Heat Sheet export.');
      const next=csv ? fromCSV(obj?.meet || obj || plan.meet, await csv.text()) : readPlan(obj);
      if(modal.open && $('error')===error) review(next);
    } catch(err) {
      error.textContent = err instanceof SyntaxError?'Invalid JSON. Choose a Heat Sheet meet file.':err.message;
    }
  };
}
function printTable(entries,h) {
  const table = times(plan.meet.lanes,l=>{
    const e=occupant(entries,h,l);
    const scratched=entries.filter(x=>!active(x)&&x.heat===h&&x.lane===l);
    const scr=scratched.map(s=>`<tr class="out"><td>${l}</td><td>${escape(s.name)} (${escape(s.swimmer_id)})</td><td>${escape(s.team)}</td><td>${clock(s)}</td><td>Scratched</td></tr>`).join('');
    return `<tr><td>${l}</td><td>${e?`${escape(e.name)} (${escape(e.swimmer_id)})`:'Vacant'}</td><td>${escape(e?.team)}</td><td>${e?clock(e):''}</td><td></td></tr>`+scr;
  });
  return `<section><h3>Heat ${h}</h3>
    <table><thead><tr><th>Lane</th><th>Swimmer</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead>
    <tbody>${table}</tbody></table></section>`;
}
function preparePaper() {
  const {meet}=plan;
  $('paper').innerHTML=meet.events.filter(e=>!printScope||printScope===e.id).map(ev=>{
    const entries=inEvent(plan,ev.id);
    const remaining=entries.filter(e=>!e.heat || e.heat>plan.heats[ev.id]);
    return `<article><header>${escape(meet.name)} · ${displayDate(meet)}</header>
      <h2>${escape(ev.name)} · ${escape(ev.id)}</h2>
      ${times(plan.heats[ev.id],h=>printTable(entries,h))}
      ${remaining.length?`<section><h3>Other entries</h3>${remaining.map(e=>`<p>${ident(e)} · ${escape(e.team)} · ${clock(e)} · ${active(e)?'':'Scratched · '}${position(e)}</p>`).join('')}</section>`:''}
    </article>`;
  }).join('');
}
function printOptions() {
  show('Print heat sheets',`<p>${escape(plan.meet.name)} · ${displayDate(plan.meet)}</p>
    <label class="radio"><input type="radio" name="scope" value="all" checked> All events (${plan.meet.events.length})</label>
    <label class="radio"><input type="radio" name="scope" value="one"> ${escape(event().name)} only</label>
    <div class="buttons"><button class="btn subtle" data-close>Cancel</button><button id="confirm" class="btn main">${icon('print')}Print</button></div>`);
  $('confirm').onclick=()=>{
    printScope=modal.querySelector(':checked').value==='one'?plan.selectedEvent:null;
    closeDialog();
    preparePaper();
    window.print();
  };
}
window.addEventListener('beforeprint',preparePaper);
window.addEventListener('afterprint',()=>{printScope=null;});

function bind() {
  $('entries').onclick=roster;
  $('undo').onclick=()=>goBack(true);
  $('redo').onclick=()=>goBack(false);
  $('reseed').onclick=reseed;
  $('print').onclick=printOptions;
  $('export').onclick=exportMeet;
  $('import').onclick=importMeet;
  document.addEventListener('click',ev=>{
    const btn=ev.target.closest('button');
    if(!btn) return;
    const d=btn.dataset;
    if('close' in d) closeDialog();
    else if(d.event) switchEvent(d.event);
    else if(d.edit) edit(lookup(d.edit));
    else if(d.move) {
      if(plan.draft) {delete plan.draft; save();}
      move(lookup(d.move));
    }
    else if(d.seat) fillSeat(...d.seat.split(',').map(Number));
  });
  document.addEventListener('keydown',e=>{
    if(modal.open) return;
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z') {
      e.preventDefault();
      goBack(!e.shiftKey);
      return;
    }
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)) return;
    const row=e.target.closest('.row');
    if(!row) return;
    const rows=[...$('workspace').querySelectorAll('.row')];
    const target=rows[rows.indexOf(row)+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)];
    const action=e.key==='ArrowRight'||(e.key!=='ArrowLeft' && e.target.matches('.action'));
    (target?.querySelector(action?'.action':'button') || target?.querySelector('button'))?.focus();
    e.preventDefault();
  });
}
async function start() {
  const [meet,csv] = await Promise.all([fetch('./meet.json').then(r=>r.json()),fetch('./entries.csv').then(r=>r.text())]);
  initial=fromCSV(meet,csv);
  plan=structuredClone(initial);
  try {
    const stored=JSON.parse(localStorage.getItem(storeKey));
    if(stored) {
      plan=readPlan(stored.plan);
      undoStack=stored.undoStack;
      redoStack=stored.redoStack;
    }
    save();
  } catch {
    $('save').className='failed';
    $('save').textContent='Not saved · Export a copy';
  }
  render();
  bind();
  if(plan.draft) edit(lookup(plan.draft.entry));
}
start().catch(err=>{$('workspace').textContent='Could not open the meet. '+err.message;});

