'use strict';
const $ = id => document.getElementById(id);
const icons = {
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  transfer:'M7 4v15m-5-5 5 5 5-5m5 6V5m-5 5 5-5 5 5',
  calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  undo:'M4 10h10a6 6 0 0 1 0 12H9M4 10l6-6M4 10l6 6',
  redo:'M20 10H10a6 6 0 0 0 0 12h5M20 10l-6-6m6 6-6 6',
  sort:'M3 6h11M3 12h8M3 18h5M18 4v16m-4-4 4 4 4-4',
  close:'m6 6 12 12m0-12L6 18',
  next:'m9 5 7 7-7 7',
  check:'m4 13 5 5L20 6',
  save:'M6 18H5a4 4 0 0 1-1-8 8 8 0 0 1 15-1 5 5 0 0 1 0 10M8 15l3 3 6-6',
  swap:'M3 8h18l-4-4M21 16H3l4 4',
  out:'M12 3v12M7 10l5 5 5-5M3 16v5h18v-5',
  load:'M12 16V4M7 9l5-5 5 5M3 16v5h18v-5',
  cross:'M5 12h14M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0',
  watch:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 1v3m7 2 2-2M12 14l3-4'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke-width="1.9" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(s => s.innerHTML = icon(s.dataset.icon));
const escapeHTML = v => String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const clone = value => structuredClone(value);
const byID = new Map(originalEntries.map(e=>[e.entry_id,e]));
const laneNumbers = Array.from({length:meet.lanes},(_,i)=>i+1);
const source = eid => originalEntries.filter(e=>e.event_id===eid);
const seeded = rows => {
  const active=rows.filter(r=>r.status==='entered');
  active.sort((a,b)=>(a.seed_time||'~') < (b.seed_time||'~') ? -1 :
    (a.seed_time||'~') > (b.seed_time||'~') ? 1 : a.entry_id.localeCompare(b.entry_id));
  active.forEach((r,i)=>{
    r.heat=Math.ceil(active.length/meet.lanes)-Math.floor(i/meet.lanes);
    r.lane=meet.lane_priority[i%meet.lanes];
  });
  return rows;
};
function initial(){
  return {
    format:'heat-sheet/1',meet,originalEntries,current:meet.events[0].id,drafts:{},
    events:Object.fromEntries(meet.events.map(({id})=>[id,{entries:seeded(clone(source(id))),undo:[],redo:[]}]))
  };
}
const storageKey='riverside-20270320-heat-sheet-v1:'+location.pathname.replace(/index\.html$/,'');
const clockPattern=/^[0-9]{2}:[0-5][0-9]\.[0-9]{2}$/;
const validTime=s=>typeof s==='string'&&(!s||clockPattern.test(s));
function validate(data){
  const matches=(a,b)=>Object.keys(b).every(k=>a?.[k]===b[k]);
  if(data?.format!=='heat-sheet/1'||data.meet.name!==meet.name||data.meet.date!==meet.date||
    !meet.events.some(e=>e.id===data.current)||data.originalEntries.length!==originalEntries.length||
    !originalEntries.every((e,i)=>matches(data.originalEntries[i],e))) throw Error('Different meet');
  for(const {id} of meet.events){
    const state=data.events[id], baseline=source(id), count=Math.ceil(baseline.length/meet.lanes);
    function check(rows){
      const occupied=new Set();
      if(!Array.isArray(rows)||rows.length!==baseline.length) throw Error('Missing entries');
      rows.forEach((r,i)=>{
        const {status,seed_time,...constant}=baseline[i];
        if(!matches(r,constant)||!validTime(r.seed_time)||!['entered','scratched'].includes(r.status)||
          !Number.isInteger(r.heat)||r.heat<1||r.heat>count||!laneNumbers.includes(r.lane)) throw Error('Invalid entry');
        if(r.status==='entered'){
          const key=r.heat+'-'+r.lane;
          if(occupied.has(key)) throw Error('Duplicate lane');
          occupied.add(key);
        }
      });
    }
    check(state.entries);
    for(const stack of [state.undo,state.redo]){
      if(!Array.isArray(stack))throw Error('Invalid history');
      for(const step of stack){
        if(typeof step.label!=='string')throw Error('Invalid change');
        check(step.before);check(step.after);
      }
    }
  }
  if(!data.drafts||Array.isArray(data.drafts)||typeof data.drafts!=='object')throw Error('Invalid drafts');
  for(const [id,time] of Object.entries(data.drafts))
    if(!byID.has(id)||typeof time!=='string')throw Error('Invalid draft');
  return data;
}
let state=initial();
let loadError=false;
try{
  const saved=localStorage.getItem(storageKey);
  if(saved) state=validate(JSON.parse(saved));
}catch{loadError=true}
function save(){
  try{
    if(loadError)throw Error();
    localStorage.setItem(storageKey, JSON.stringify(state));
    $('status').innerHTML=icon('check')+'Saved locally';
    $('warning').hidden=true;
  }catch{
    $('status').textContent='Unsaved';
    $('warning').hidden=false;
  }
}
$('retry').onclick=()=>{loadError=false;save()};
const active=()=>state.events[state.current];
const eventName=()=>meet.events.find(e=>e.id===state.current).name;
const find=id=>active().entries.find(e=>e.entry_id===id);
const heats=rows=>Array.from({length:Math.max(...rows.map(e=>e.heat))},(_,i)=>i+1);
const seat=(rows,h,l)=>rows.find(r=>r.status==='entered'&&r.heat===h&&r.lane===l);
const place=r=>'Heat '+r.heat+' · Lane '+r.lane;
const who=r=>r.name+' · '+r.swimmer_id;
const seed=r=>r.seed_time||'Unseeded';
const isDraft=r=>Object.hasOwn(state.drafts,r.entry_id);
const isChanged=r=>r.seed_time!==byID.get(r.entry_id).seed_time;
const marked=r=>isDraft(r)?'<em>Draft</em>':isChanged(r)?'<em>Edited</em>':'';
let messageTimer;
function notify(text){
  clearTimeout(messageTimer);
  $('notice').textContent=text;
  messageTimer=setTimeout(()=>$('notice').textContent='',4500);
}
function commit(label,mutate){
  const s=active(),before=clone(s.entries);
  mutate();
  if(JSON.stringify(before)!==JSON.stringify(s.entries)){
    s.undo.push({label,before,after:clone(s.entries)});
    s.redo=[];
    notify(label);
  }
  save(); render();
}
function travel(direction){
  const s=active(), step=s[direction].pop();
  if(!step)return;
  const undo=direction==='undo';
  s[undo?'redo':'undo'].push(step);
  s.entries=clone(undo?step.before:step.after);
  save();render();
  notify((undo?'Undid · ':'Redid · ')+step.label);
}
const dia=$('popup');
let origin;
function modal(title,html,back){
  if(!dia.open)origin=document.activeElement?.id;
  $('content').innerHTML='<h2 id="popupTitle" tabindex="-1">'+title+'</h2>'+html;
  $('close').onclick=back||dismiss;
  if(!dia.open)dia.showModal();
  dia.scrollTop=0;
  $('popupTitle').focus({preventScroll:true});
}
function dismiss(){
  dia.close();
  render();
  if($(origin))$(origin).focus({preventScroll:true});
}
dia.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
dia.addEventListener('click',e=>{
  if(e.target!==dia)return;
  const r=dia.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
});
function swimmer(r,extra=''){
  return '<button id="'+r.entry_id+'" data-entry="'+r.entry_id+'" class="row '+extra+'" aria-label="'+
   (extra?'Scratched · ':'')+place(r)+', '+who(r)+', '+r.team+', '+seed(r)+(isDraft(r)?', draft':'')+'. Edit">'+
   '<b class="block">'+r.lane+'</b><span class="person"><strong>'+r.name+'</strong><small>'+r.team+' · '+r.swimmer_id+'</small></span>'+
   '<span class="seed">'+(r.seed_time||'<small>Unseeded</small>')+(extra?'<em>Scratched</em>':marked(r))+'</span>'+icon('next')+'</button>';
}
function heatHTML(h){
  const rows=active().entries.filter(r=>r.heat===h);
  const count=rows.filter(r=>r.status==='entered').length;
  return '<section aria-label="Heat '+h+'"><div class="heatTitle"><h2>Heat '+h+'</h2><span class="flags"></span><span>'+count+' of 6 lanes</span></div>'+
  '<div class="columns"><span>Lane</span><span>Swimmer</span><span>Seed time</span></div>'+
  laneNumbers.map(l=>{
    const r=seat(rows,h,l),scratches=rows.filter(x=>x.status==='scratched'&&x.lane===l);
    let row=r?swimmer(r):'<button class="row vacant" id="vacant-'+h+'-'+l+'" data-open="'+h+'-'+l+'" aria-label="Heat '+h+', lane '+l+' vacant. Move swimmer here"><b class="block">'+l+'</b><strong>Vacant</strong><span class="move">Move here</span>'+icon('next')+'</button>';
    return row+scratches.map(x=>swimmer(x,'scratched')).join('');
  }).join('')+'</section>';
}
function render(){
  const s=active(),rows=s.entries;
  $('events').innerHTML=meet.events.map(({id,name})=>'<button id="event-'+id+'" data-event="'+id+'" aria-pressed="'+(id===state.current)+'">'+name+'</button>').join('');
  $('heats').innerHTML=heats(rows).map(heatHTML).join('');
  for(const key of ['undo','redo']){
    const btn=$(key),action=s[key].at(-1);
    btn.disabled=!action;
    btn.title=(key==='undo'?'Undo':'Redo')+(action?' · '+action.label:'');
    btn.setAttribute('aria-label',btn.title);
  }
  const n=rows.filter(r=>r.status==='entered').length, d=rows.filter(isDraft).length;
  $('summary').innerHTML='<span>'+n+' swimming</span><span>'+(rows.length-n)+' scratched</span>'+
    (d?'<button id="drafts">'+d+' draft'+(d>1?'s':'')+'</button>':'')+
    '<button id="rules">Seeding rules</button>';
  $('rules').onclick=()=>modal('Seeding rules','<p>Fastest swimmers race in the last heat. Each group of six fills lanes <b>3, 4, 2, 5, 1, 6</b> in time order. Blank times come last. Entry ID breaks ties.</p><p>Tap a swimmer to edit their time, swap lanes or scratch. Times change in place. Reseed to rebuild the selected event using saved times.</p>');
  if(d)$('drafts').onclick=()=>edit(rows.find(isDraft).entry_id);
}
$('events').onclick=e=>{
  const target=e.target.closest('[data-event]');
  if(!target)return;
  state.current=target.dataset.event;
  $('notice').textContent='';
  save();render();$(target.id).focus({preventScroll:true});
};
$('heats').onclick=e=>{
  const button=e.target.closest('button');
  if(button?.dataset.entry)edit(button.dataset.entry);
  if(button?.dataset.open)fillLane(...button.dataset.open.split('-').map(Number));
};
$('undo').onclick=()=>travel('undo');
$('redo').onclick=()=>travel('redo');
document.addEventListener('keydown',e=>{
  if(dia.open||(!e.ctrlKey&&!e.metaKey))return;
  if(['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();
    travel(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo');
  }
});
$('reseed').onclick=()=>{
  modal('Reseed '+eventName()+'?', '<p>This rebuilds all heats in this event from saved times and replaces manual lane changes. Scratches stay on record. Drafts stay pending.</p><div class="buttons"><button id="cancel">Cancel</button><button id="confirm" class="primary">Reseed event</button></div>');
  $('cancel').onclick=dismiss;
  $('confirm').onclick=()=>{
    notify('Already seeded by time');
    commit('Reseeded '+eventName(),()=>seeded(active().entries));
    dismiss();
  };
};

function edit(id){
  const r=find(id),scratched=r.status==='scratched';
  const saved=byID.get(id);
  modal(r.name,
    '<p class="identity">'+r.team+' · '+r.swimmer_id+'</p>'+
    '<div class="context"><b>'+eventName()+'</b><span>'+place(r)+'</span>'+(scratched?'<em>Scratched</em>':'')+'</div>'+
    '<form id="editor" novalidate><label for="time">Seed time</label><div class="timeRow">'+
    '<input id="time" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="mm:ss.hh" aria-describedby="help timeError draftNote">'+
    '<button type="submit" class="primary" id="apply">Save time</button></div>'+
    '<small id="help">mm:ss.hh · Leave blank for unseeded</small>'+
    '<p id="timeError" role="alert"></p>'+
    '<div id="draftInfo"><span id="draftNote"></span><button type="button" id="discard">Discard draft</button></div>'+
    (isChanged(r)?'<p class="original">Original time · '+seed(saved)+'</p>':'')+
    '</form><div class="options">'+
    (scratched?'<button class="primary" id="restore">'+icon('undo')+'Restore swimmer</button>':
    '<button id="move">'+icon('swap')+'Move or swap lanes</button>'+
    '<button id="scratch" class="danger">'+icon('cross')+'Scratch</button>')+'</div>');
  const input=$('time');
  input.value=isDraft(r)?state.drafts[id]:r.seed_time;
  function draftInfo(){
    $('draftInfo').hidden=!isDraft(r);
    $('draftNote').textContent='Draft · Current '+seed(r);
    $('apply').disabled=input.value===r.seed_time;
  }
  draftInfo();
  input.oninput=()=>{
    $('timeError').textContent='';
    input.removeAttribute('aria-invalid');
    if(input.value===r.seed_time)delete state.drafts[id];
    else state.drafts[id]=input.value;
    draftInfo(); save();
  };
  $('discard').onclick=()=>{
    input.value=r.seed_time;input.oninput();input.focus();
  };
  $('editor').onsubmit=e=>{
    e.preventDefault();
    const value=input.value.trim();
    if(!validTime(value)){
      $('timeError').textContent='Use mm:ss.hh, for example 00:32.40. Seconds run from 00 to 59.';
      input.setAttribute('aria-invalid','true');input.focus();return;
    }
    delete state.drafts[id];
    commit(who(r)+' · '+(value||'Unseeded'),()=>r.seed_time=value);
    dismiss();
  };
  if(scratched){
    $('restore').onclick=()=>{
      if(seat(active().entries,r.heat,r.lane))chooseDestination(r,true);
      else relocate(r,r.heat,r.lane);
    };
  }else{
    $('move').onclick=()=>chooseDestination(r);
    $('scratch').onclick=()=>{
      commit('Scratched '+who(r)+' · '+place(r),()=>r.status='scratched');
      dismiss();
    };
  }
}
function relocate(r,h,l){
  const other=seat(active().entries,h,l);
  const label=(r.status==='scratched'?'Restored ':'')+who(r)+' → Heat '+h+', lane '+l+
    (other?' · Swapped with '+who(other):'');
  commit(label,()=>{
    if(other){other.heat=r.heat;other.lane=r.lane}
    r.heat=h;r.lane=l;r.status='entered';
  });
  dismiss();
  $(r.entry_id).focus();
}
function chooseDestination(r,restore=false){
  const rows=active().entries;
  const seats=heats(rows).flatMap(h=>laneNumbers.map(l=>({h,l,r:seat(rows,h,l)})))
    .filter(s=>s.r!==r&&(!restore||!s.r));
  modal(restore?'Restore swimmer':'Move or swap lanes',
    '<p class="identity">'+who(r)+' · '+r.team+'</p><p>'+eventName()+' · '+place(r)+'</p>'+
    (restore?'<p>The original lane is occupied. Choose an open lane.</p>':'')+
    '<label for="destination">Destination</label><select id="destination"><option value="">Choose heat and lane</option>'+
    seats.map((s,i)=>'<option value="'+i+'">Heat '+s.h+' · Lane '+s.l+' · '+(s.r?who(s.r):'Vacant')+'</option>').join('')+'</select>'+
    '<p id="preview" role="status"></p><div class="buttons"><button id="back">Back</button><button class="primary" disabled id="commitMove">'+(restore?'Restore':'Move')+'</button></div>');
  $('back').onclick=()=>edit(r.entry_id);
  $('destination').onchange=e=>{
    const s=seats[e.target.value];
    $('commitMove').disabled=!s;
    $('preview').textContent=s?.r?who(s.r)+' moves to '+place(r)+'.':'';
    $('commitMove').textContent=restore?'Restore':s?.r?'Swap lanes':'Move swimmer';
  };
  $('commitMove').onclick=()=>{
    const s=seats[$('destination').value];
    relocate(r,s.h,s.l);
  };
}
function fillLane(h,l){
  const options=active().entries.filter(r=>r.status==='entered');
  modal('Fill vacant lane','<p>'+eventName()+' · Heat '+h+' · Lane '+l+'</p>'+
    '<label for="pick">Swimmer</label><select id="pick"><option value="">Choose a swimmer</option>'+
    options.map(r=>'<option value="'+r.entry_id+'">'+who(r)+' · '+place(r)+'</option>').join('')+'</select>'+
    '<p id="preview" role="status"></p><div class="buttons"><button id="back">Cancel</button><button id="commitMove" class="primary" disabled>Move here</button></div>');
  $('pick').onchange=e=>{
    const chosen=find(e.target.value);
    $('preview').textContent=chosen?place(chosen)+' will be vacant.':'';
    $('commitMove').disabled=!chosen;
  };
  $('back').onclick=dismiss;
  $('commitMove').onclick=()=>relocate(find($('pick').value),h,l);
}
function download(file,content,type){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type}));
  a.download=file;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function csvText(){
  const columns=[...Object.keys(originalEntries[0]),'event','heat','lane','original_seed_time'];
  const shifted=meet.events.flatMap(({id,name})=>state.events[id].entries.map(r=>({
    ...r,event:name,original_seed_time:byID.get(r.entry_id).seed_time
  })).sort((a,b)=>a.heat-b.heat||a.lane-b.lane));
  const field=value=>/[",\r\n]/.test(value)?'"'+String(value).replace(/"/g,'""')+'"':value;
  return [columns,...shifted.map(r=>columns.map(c=>r[c]??''))].map(row=>row.map(field).join(',')).join('\r\n')+'\r\n';
}
function transfer(){
  const d=Object.keys(state.drafts).length;
  modal('Transfer meet','<p class="identity">'+meet.name+' · Both events</p>'+
    '<button class="primary wide" id="json">'+icon('out')+'Export meet (JSON)</button>'+
    '<p>Continue on another device with all assignments, scratches, original entries, undo history and '+d+' draft'+(d===1?'':'s')+'.</p>'+
    '<button class="wide" id="import">'+icon('load')+'Import meet (JSON)</button>'+
    '<input id="file" type="file" accept=".json,application/json" hidden><p role="alert" id="error"></p>'+
    '<div class="options"><button class="wide" id="csv">'+icon('out')+'Export lanes (CSV)</button></div><small>All '+originalEntries.length+' entries with saved times and scratch status.</small>');
  $('json').onclick=()=>download('riverside-meet.json',JSON.stringify(state,null,2),'application/json');
  $('csv').onclick=()=>download('riverside-lanes.csv',csvText(),'text/csv;charset=utf-8');
  const input=$('file');
  $('import').onclick=()=>input.click();
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file)return;
    let incoming;
    try{
      incoming=validate(JSON.parse(await file.text()));
    }catch{
      if(input.isConnected){
        $('error').textContent='Choose a Riverside meet JSON exported from Heat Sheet. Current work was kept.';
        input.value='';
      }
      return;
    }
    if(!input.isConnected||!dia.open)return;
    const n=Object.values(incoming.events).flatMap(s=>s.entries).filter(r=>r.status==='scratched').length;
    modal('Import Riverside meet?','<p>'+escapeHTML(file.name)+'</p><p>'+originalEntries.length+' entries · '+n+' scratched · '+Object.keys(incoming.drafts).length+' drafts</p><p>This replaces both events and their history on this device.</p>'+
      '<div class="buttons"><button id="back">Cancel</button><button id="replace" class="primary">Import meet</button></div>');
    $('back').onclick=transfer;
    $('replace').onclick=()=>{
      state=incoming;loadError=false;save();dismiss();notify('Imported both events');
    };
  };
}
$('transfer').onclick=transfer;
const date=new Date(meet.date+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function printSheet(){
  $('printout').innerHTML=meet.events.map(({id,name})=>{
    const rows=state.events[id].entries;
    return '<article><p>'+meet.name+' · '+date+'</p><h2>'+name+'</h2>'+
      heats(rows).map(h=>'<table><caption>Heat '+h+'</caption><thead><tr><th>Lane</th><th>Swimmer</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+
      laneNumbers.map(l=>{
        const same=rows.filter(r=>r.heat===h&&r.lane===l),r=seat(same,h,l);
        const line=(x,status)=>'<tr><td>'+l+'</td><td>'+x.name+' · '+x.swimmer_id+'</td><td>'+x.team+'</td><td>'+seed(x)+'</td><td>'+status+'</td></tr>';
        return (r?line(r,''):!same.length?'<tr><td>'+l+'</td><td colspan="4">Vacant</td></tr>':'')+
          same.filter(x=>x.status==='scratched').map(s=>line(s,r?'Scratched':'Scratched · Vacant')).join('');
      }).join('')+'</tbody></table>').join('')+'</article>';
  }).join('');
}
window.addEventListener('beforeprint',printSheet);
$('print').onclick=()=>{printSheet();window.print()};
$('name').textContent=meet.name;
document.querySelector('time').textContent=date;
document.querySelector('time').dateTime=meet.date;
save();render();

