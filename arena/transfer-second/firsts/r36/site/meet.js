'use strict';
const $ = s => document.querySelector(s);
const paths = {
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',
  swap:'M3 7h17l-4-4M21 17H4l4 4',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z M17 11.5h1',
  transfer:'M8 2v13M3 7l5-5 5 5M16 9v13m-5-5 5 5 5-5',
  down:'M6 9l6 6 6-6', refresh:'M20 4v6h-6m6 0a8.2 8.2 0 0 0-15-2m-1 12v-6h6m-6 0a8.2 8.2 0 0 0 15 2',
  check:'M4 12l5 5L20 6', close:'M6 6l12 12M6 18 18 6',
  calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
  more:'M5 12h.2M12 12h.2M19 12h.2', edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',
  user:'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2 M12 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8',
  remove:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12h8',
  download:'M4 15v6h16v-6M12 3v12l-5-5m5 5 5-5',
  upload:'M4 15v6h16v-6M12 15V3L7 8m5-5 5 5',
  csv:'M3 4h18v16H3z M3 10h18M3 15h18M9 10v10m6-10v10',
  clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M12 7v5l3 2',
  plus:'M4 12h16M12 4v16'
};
function icon(key) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${key==='more'?3.5:1.9}" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`;
}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const {meet,entries}=original, {events,lanes,lane_priority}=meet;
const byId=Object.fromEntries(entries.map(e=>[e.entry_id,e]));
const idx = e=>e.entry_id;
const race = id=>events.find(e=>e.id===id);
const all = event=>entries.filter(e=>e.event_id===event);
const date = new Date(meet.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',year:'numeric',day:'numeric'});
const localKey='heat-sheet-v1:'+location.pathname.replace(/index\.html$/,'');
const times=/^(?:[0-9]{2}:[0-5][0-9]\.[0-9]{2})?$/;
const clone = x=>JSON.parse(JSON.stringify(x));
function seed(event,rows) {
  const active=all(event).filter(e=>!rows[idx(e)].scratch);
  active.sort((a,b)=>{
    const t=rows[idx(a)].time||'~', u=rows[idx(b)].time||'~';
    return t===u?idx(a).localeCompare(idx(b)):t<u?-1:1;
  });
  active.forEach((e,i)=>Object.assign(rows[idx(e)],{
    heat:Math.ceil(active.length/lanes)-Math.floor(i/lanes), lane:lane_priority[i%lanes]
  }));
}
function fresh() {
  const rows=Object.fromEntries(entries.map(e=>[idx(e),{time:e.seed_time,scratch:false}]));
  events.forEach(e=>seed(e.id,rows));
  return {event:events[0].id,rows,history:[],draft:null,drafts:{},swap:null};
}
let state, incoming, noticeTimer, anchor;
try {state=JSON.parse(localStorage.getItem(localKey))} catch {}
state ||= fresh();
state.drafts ||= {};
const row = e=>state.rows[idx(e)];
const current=()=>all(state.event);
const present=(event,h,l)=>all(event).find(e=>!row(e).scratch&&row(e).heat===h&&row(e).lane===l);
const ident = e=>e.name+' · '+e.swimmer_id;
const slot = r=>r.heat?'Heat '+r.heat+' · Lane '+r.lane:'Unassigned';
const heats = event=> Math.max(1,Math.ceil(all(event).filter(e=>!row(e).scratch).length/lanes),...all(event).map(e=>row(e).scratch?0:row(e).heat||0));
const range = count=>Array.from({length:count},(_,i)=>i+1);
function save() {
  try {
    localStorage.setItem(localKey,JSON.stringify(state));
    $('#save').innerHTML=icon('check')+'Saved locally';
  } catch { $('#save').textContent='Save failed · Export meet'; }
}
function notice(text,undo=false) {
  clearTimeout(noticeTimer);
  const n=$('#notice'); n.hidden=false; n.textContent=text;
  if(undo) n.insertAdjacentHTML('beforeend','<button data-do="undo">Undo</button>');
  noticeTimer=setTimeout(()=>n.hidden=true,4300);
}
function change(label,fn) {
  state.history.push({event:state.event,rows:clone(state.rows),drafts:clone(state.drafts),label});
  fn(); state.draft=null; state.swap=null;
  if($('#panel').open) $('#panel').close();
  render(); notice(label,true);
}
function undo() {
  const prev=state.history.pop(); if(!prev) return;
  Object.assign(state,{event:prev.event,rows:prev.rows,drafts:prev.drafts||{},draft:null,swap:null});
  render(); notice('Undone · '+prev.label);
}
function swimmer(e) {
  return `<span class="person"><strong>${e.name}</strong> <small>${e.swimmer_id}</small><span>${e.team}</span></span>`;
}
function laneRow(h,l) {
  const e=present(state.event,h,l);
  const scratched=current().filter(a=>row(a).scratch&&row(a).heat===h&&row(a).lane===l);
  const k=e&&idx(e);
  const which='Heat '+h+' lane '+l;
  const label=e?ident(e):'Vacant';
  const moving=!!state.swap, selected=moving&&state.swap.id===k&&e;
  const action=moving?'pick':e?'edit':'empty';
  const vacant= !e&&scratched.length>0;
  return `<div class="lane${selected?' selected':''}${!e?' empty':''}" data-heat="${h}" data-lane="${l}">
    <button class="mainRow" data-do="${action}" data-id="${k||''}" data-h="${h}" data-l="${l}" aria-label="${moving?'Select':e?'Edit seed time for':'Move swimmer to'} ${label}, ${which}" ${(moving&&!e&&!state.swap.id)?'disabled':''}>
      <span class="number">${l}</span>
      ${e?swimmer(e):vacant?`<span class="person"><strong class="scratched">${scratched[0].name}</strong> <small>${scratched[0].swimmer_id}</small><span>Vacant · ${scratched[0].team}</span></span>`:'<span class="person">Vacant</span>'}
      ${e?`<span class="time${row(e).time?'':' none'}">${row(e).time||'Unseeded'}${Object.hasOwn(state.drafts,k)?'<small>Draft</small>':''}</span>`:vacant?'<span class="scrTag">Scratched</span>':'<span></span>'}
    </button>
    ${moving?'':e?`<button class="dots" data-do="options" data-id="${k}" aria-label="Actions for ${ident(e)}" aria-expanded="false" aria-controls="menu">${icon('more')}</button>`:vacant?`<button class="dots" data-do="restore" data-id="${idx(scratched[0])}" title="Reinstate ${ident(scratched[0])}" aria-label="Reinstate ${ident(scratched[0])}">${icon('undo')}</button>`:`<button class="dots" data-do="empty" data-h="${h}" data-l="${l}" aria-label="Move to ${which}">${icon('plus')}</button>`}
  </div>`;
}
function heatCard(h) {
  const assigned=current().filter(e=>!row(e).scratch&&row(e).heat===h);
  const n=assigned.length;
  return `<article class="heat"><div class="head"><h2>Heat ${h}</h2><span>${icon('user')}${n} swimmer${n===1?'':'s'}</span></div>
    <div class="cols"><span>Lane</span><span>Swimmer</span><span>Seed time</span></div>
    ${range(lanes).map(l=>laneRow(h,l)).join('')}</article>`;
}
function render() {
  save(); closeMenu();
  $('#notice').hidden=true;
  $('#undo').disabled=!state.history.length;
  $('#undo').title=state.history.length?'Undo · '+state.history.at(-1).label:'No changes to undo';
  $('#eventTotal').textContent=current().filter(e=>!row(e).scratch).length+' active';
  $('#events').innerHTML=events.map((ev,i)=>`<button data-do="event" data-id="${ev.id}" aria-pressed="${ev.id===state.event}"><span>0${i+1}</span>${ev.name}</button>`).join('');
  const swap=state.swap;
  $('#swap').setAttribute('aria-pressed',!!swap);
  $('#instruction').hidden=!swap;
  if (swap) $('#instruction').innerHTML=`<div>${icon('swap')}<span>${swap.id?ident(byId[swap.id])+' · Choose a destination lane':swap.to?'Choose a swimmer for '+slot(swap.to):'Choose a swimmer to move'}</span><button data-do="cancelSwap">Cancel</button></div>`;
  $('#board').className='wrap'+(swap?' choosing':'');
  $('#board').innerHTML=range(heats(state.event)).map(heatCard).join('');
  const pending=current().filter(e=>!row(e).heat||row(e).scratch);
  $('#pending').hidden=!pending.length;
  $('#pending').innerHTML=pending.length?`<article class="heat"><div class="head"><h2>Scratches &amp; unassigned</h2></div>`+pending.map(e=>{
    const r=row(e);
    return `<div class="extra">${swimmer(e)}<div>${r.scratch?'Scratched · ':''}${slot(r)}<span>${r.time||'Unseeded'}</span></div><button data-do="${r.scratch?'restore':swap?'pick':'swap'}" data-id="${idx(e)}">${r.scratch?'Reinstate':swap?'Select':'Assign'}</button></div>`;
  }).join('')+'</article>':'';
  printSheets();
}
function move(id,h,l) {
  const a=byId[id], before=row(a), b=present(a.event_id,h,l);
  if(a===b) {state.swap=null;render();return}
  change(b?'Swapped '+a.name+' and '+b.name:'Moved '+a.name+' to Heat '+h+', Lane '+l,()=>{
    if(b) Object.assign(row(b),{heat:before.heat,lane:before.lane});
    Object.assign(before,{heat:h,lane:l});
  });
}
function scratch(id) {
  const e=byId[id];
  change(ident(e)+' scratched',()=>{row(e).scratch=true});
}
function restore(id) {
  const e=byId[id], r=row(e);
  const free=r.heat&&!present(e.event_id,r.heat,r.lane);
  change(ident(e)+(free?' reinstated':' reinstated · Choose Assign to place'),()=>{
    r.scratch=false;if(!free) r.heat=r.lane=null;
  });
}
function closeMenu() {
  $('#menu').hidden=true;
  if(anchor) anchor.setAttribute('aria-expanded','false');
  anchor=null;
}
function menu(btn,html) {
  const m=$('#menu');
  anchor=btn; btn.setAttribute('aria-expanded','true');
  m.innerHTML=html;m.hidden=false;
  positionMenu();
  m.querySelector('button').focus({preventScroll:true});
}
function positionMenu(){
  if (!anchor) return;
  const m=$('#menu'),rect=anchor.getBoundingClientRect();
  if (rect.bottom<0||rect.top>innerHeight){closeMenu();return}
  m.style.left=Math.max(10,Math.min(innerWidth-m.offsetWidth-10,rect.right-m.offsetWidth))+'px';
  m.style.top=(rect.bottom+m.offsetHeight+12>innerHeight?rect.top-m.offsetHeight-6:rect.bottom+6)+'px';
}
function options(btn,id) {
  const e=byId[id];
  menu(btn,`<div>${ident(e)}</div><button data-do="edit" data-id="${id}">${icon('edit')}Edit seed time</button>
    <button data-do="swap" data-id="${id}">${icon('swap')}Swap or move</button>
    <button class="danger" data-do="scratch" data-id="${id}">${icon('remove')}Scratch swimmer</button>`);
}
function transfer(btn) {
  menu(btn,`<button data-do="export">${icon('download')}Export meet (.json)</button>
    <button data-do="import">${icon('upload')}Import meet (.json)</button>
    <hr><button data-do="csv">${icon('csv')}Export current CSV</button>
    <a href="entries.csv" download="original-entries.csv">${icon('download')}Original entries (.csv)</a>`);
}
function dialog(title,html) {
  const d=$('#panel');
  d.innerHTML=`<div class="top"><h2 id="heading">${title}</h2><button data-do="cancel" aria-label="Close">${icon('close')}</button></div>${html}`;
  if(!d.open) d.showModal();
}
function bottom(action,label) {
  return `<div class="bottom"><button data-do="cancel">Cancel</button><button data-do="${action}" class="primary">${label}</button></div>`;
}
function edit(id) {
  const e=byId[id], r=row(e);
  state.draft||={id,value:state.drafts[id]??r.time};save();
  dialog('Edit seed time',`
    <div class="identity">${swimmer(e)}<span>${slot(r)}</span></div>
    <form id="timeForm" novalidate>
    <label for="time">Seed time <small>mm:ss.hh</small></label>
    <div class="field"><input type="text" id="time" spellcheck="false" autocomplete="off" placeholder="Unseeded" aria-describedby="hint error" autofocus>
      <button type="button" data-do="clear">Clear</button></div>
    <p id="error" role="alert"></p>
    <p id="hint">Leave blank for unseeded. Original time: ${e.seed_time||'Unseeded'}.</p>
    <div id="draftTools"><button type="button" data-do="keep" data-id="${id}">Keep draft</button>${Object.hasOwn(state.drafts,id)?'<button type="button" data-do="discard" data-id="'+id+'">Discard draft</button>':''}</div>
    <div class="bottom"><button type="button" class="danger" data-do="scratch" data-id="${id}">Scratch</button><button type="button" data-do="cancel">Cancel</button><button type="submit" class="primary">Save time</button></div></form>`);
  const input=$('#time');input.value=state.draft.value;input.select();
  $('#draftTools').hidden=input.value===r.time&&!Object.hasOwn(state.drafts,id);
  input.oninput=()=>{state.draft.value=input.value;$('#draftTools').hidden=input.value===r.time&&!Object.hasOwn(state.drafts,id);$('#error').textContent='';save()};
  $('#timeForm').onsubmit=ev=>{
    ev.preventDefault();
    if(!times.test(input.value)){
      $('#error').textContent='Use mm:ss.hh with seconds 00–59, e.g. 01:02.35.';
      input.focus();return;
    }
    if(input.value===r.time&&!Object.hasOwn(state.drafts,id)) {cancel();return}
    change(ident(e)+' · '+(input.value||'Unseeded'),()=>{r.time=input.value;delete state.drafts[id]});
  };
}
function cancel() {
  state.draft=null; incoming=null;save();$('#panel').close();
}
function confirmReseed() {
  const proposed=clone(state.rows);seed(state.event,proposed);
  const changes=current().filter(e=>row(e).heat!==proposed[idx(e)].heat||row(e).lane!==proposed[idx(e)].lane);
  dialog('Reseed '+race(state.event).name+'?',`
    <p>Place active swimmers by current seed time, fastest in the last heat. Unseeded swimmers go last in the ranking.</p>
    <p><b>${changes.length} placements will change.</b> Scratches stay on record.</p>
    ${changes.length?`<div class="changes">${changes.map(e=>`<div>${ident(e)}<span>${slot(proposed[idx(e)])}</span></div>`).join('')}</div>`:''}
    ${bottom('confirmReseed','Reseed event')}`);
}
function download(filename,data,type) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function currentCSV() {
  const records=[['entry_id','event_id','swimmer_id','name','team','seed_time','status','note','event_name','heat','lane','original_seed_time']];
  for(const ev of events) {
    const ordered=all(ev.id).sort((a,b)=>(row(a).heat||99)-(row(b).heat||99)||(row(a).lane||99)-(row(b).lane||99)||Number(row(a).scratch)-Number(row(b).scratch));
    for(const e of ordered) {
      const r=row(e);
      records.push([idx(e),e.event_id,e.swimmer_id,e.name,e.team,r.time,r.scratch?'scratched':r.heat?'entered':'unassigned',e.note,ev.name,r.heat||'',r.lane||'',e.seed_time]);
    }
  }
  const escape=v=>/[",\n\r]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':v;
  return records.map(r=>r.map(escape).join(',')).join('\r\n')+'\r\n';
}
function validRows(rows) {
  const taken=new Set();
  return entries.every(e=>{
    const r=rows[idx(e)];
    if(!r||typeof r.time!=='string'||!times.test(r.time)||typeof r.scratch!=='boolean')return false;
    if(r.heat===null&&r.lane===null)return true;
    if(!Number.isInteger(r.heat)||r.heat<1||r.heat>Math.ceil(all(e.event_id).length/lanes)||!lane_priority.includes(r.lane))return false;
    const key=e.event_id+' '+r.heat+' '+r.lane;
    if(r.scratch) return true;
    if(taken.has(key)) return false;
    taken.add(key);return true;
  });
}
$('#file').onchange=async ev=>{
  const file=ev.target.files[0]; if(!file)return;
  ev.target.value='';
  try {
    const pack=JSON.parse(await file.text());
    const s=pack.state;
    const validId=id=>all(s.event).some(e=>idx(e)===id&&!s.rows[id].scratch);
    const valid=pack.format==='heat-sheet-1'&&pack.original.meet.name===meet.name&&
      race(s.event)&&validRows(s.rows)&&Array.isArray(s.history)&&s.history.every(h=>race(h.event)&&validRows(h.rows)&&typeof h.label==='string')&&
      (!s.draft||validId(s.draft.id)&&typeof s.draft.value==='string')&&
      (!s.swap||(!s.swap.id||validId(s.swap.id))&&(!s.swap.to||range(Math.ceil(all(s.event).length/lanes)).includes(s.swap.to.heat)&&lane_priority.includes(s.swap.to.lane)));
    if(!valid)throw Error();
    s.drafts||={};
    incoming=s;
    dialog('Import meet?',`<p><strong>${meet.name}</strong><br>${entries.length} entries · ${events.length} events · ${entries.filter(e=>s.rows[idx(e)].scratch).length} scratched · ${Object.keys(s.drafts).length} drafts</p>
      <p>This file will replace the meet on this device, including its undo history.</p>${bottom('accept','Import meet')}`);
  } catch {
    incoming=null;
    dialog('Couldn’t import this file',`<p>Choose a JSON meet file exported from Heat Sheet for ${meet.name}. Your meet is unchanged.</p><div class="bottom"><button data-do="cancel">Close</button><button class="primary" data-do="import">Choose file</button></div>`);
  }
};
function printSheets() {
  const tr=(e,status,l)=>`<tr><td>${l||'—'}</td><td>${e?e.name:'Vacant'}</td><td>${e?e.swimmer_id:''}</td><td>${e?e.team:''}</td><td>${e?row(e).time||'Unseeded':''}</td><td>${status}</td></tr>`;
  const table=rows=>`<table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`;
  $('#printout').innerHTML=events.map((ev,i)=>{
    const notes=all(ev.id).filter(e=>!row(e).heat);
    const last=Math.max(heats(ev.id),...all(ev.id).map(e=>row(e).heat||0));
    const sheets=range(last).map(h=>{
      const rows=range(lanes).map(l=>{
        const active=present(ev.id,h,l);
        const scratches=all(ev.id).filter(e=>row(e).scratch&&row(e).heat===h&&row(e).lane===l);
        return (active||!scratches.length?tr(active,'',l):'')+scratches.map(e=>tr(e,active?'Scratched':'Scratched · Vacant',l)).join('');
      }).join('');
      return `<section><h3>Heat ${h}${h>heats(ev.id)?' · Withdrawn':''}</h3>${table(rows)}</section>`;
    }).join('');
    return `<article><h1>${meet.name}</h1><p>${date}</p><h2>Event ${i+1} · ${ev.name}</h2>${sheets}
      ${notes.length?`<section><h3>Unassigned</h3>${table(notes.map(e=>tr(e,row(e).scratch?'Scratched':'Unassigned')).join(''))}</section>`:''}</article>`;
  }).join('');
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-do]');
  const toggle=anchor&&b===anchor;
  closeMenu();
  if(!b||toggle)return;
  const {do:action,id}=b.dataset, h=+b.dataset.h,l=+b.dataset.l;
  switch(action) {
    case 'event': if(id===state.event)return; state.event=id;state.swap=null;render();break;
    case 'print':window.print();break;
    case 'transfer':transfer(b);break;
    case 'export':download('riverside-meet.json',JSON.stringify({format:'heat-sheet-1',original,state},null,2),'application/json');break;
    case 'csv':download('riverside-heats.csv',currentCSV(),'text/csv;charset=utf-8');break;
    case 'import':if($('#panel').open)cancel();$('#file').click();break;
    case 'accept':state=incoming;incoming=null;$('#panel').close();render();if(state.draft)edit(state.draft.id);else notice('Meet imported');break;
    case 'undo':undo();break;
    case 'edit':edit(id);break;
    case 'options':options(b,id);break;
    case 'scratch':scratch(id);break;
    case 'restore':restore(id);break;
    case 'keep':change('Draft saved for '+ident(byId[id]),()=>{state.drafts[id]=state.draft.value});break;
    case 'discard':change('Draft discarded',()=>{delete state.drafts[id]});break;
    case 'clear':$('#time').value='';$('#time').oninput();$('#time').focus();break;
    case 'cancel':cancel();break;
    case 'swap':state.swap=state.swap&&!id?null:{id:id||null};render();break;
    case 'empty':state.swap={to:{heat:h,lane:l}};render();break;
    case 'pick':
      if(state.swap.to) {move(id,state.swap.to.heat,state.swap.to.lane);return}
      if(!state.swap.id||!h){state.swap={id};render();return}
      move(state.swap.id,h,l);break;
    case 'cancelSwap':state.swap=null;render();break;
    case 'reseed':confirmReseed();break;
    case 'confirmReseed':change('Reseeded '+race(state.event).name,()=>seed(state.event,state.rows));break;
  }
});
$('#panel').addEventListener('cancel',cancel);
document.addEventListener('keydown',ev=>{
  if($('#panel').open)return;
  if(ev.key==='Escape') {
    if(anchor){anchor.focus();closeMenu()}
    else if(state.swap){state.swap=null;render()}
  }
  if((ev.ctrlKey||ev.metaKey)&&!ev.shiftKey&&ev.key.toLowerCase()==='z'){ev.preventDefault();undo()}
});
window.addEventListener('scroll',positionMenu,{passive:true});
window.addEventListener('resize',closeMenu);
$('#meetName').textContent=meet.name;
$('#meetFacts').innerHTML=icon('calendar')+date+' <b>·</b> '+lanes+' lanes';
render();
if(state.draft)edit(state.draft.id);
