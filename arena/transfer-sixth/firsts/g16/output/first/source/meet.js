'use strict';
const $=id=>document.getElementById(id);
const {meet,entries:originalEntries}=startingMeet;
const events=meet.events;
const key='riverside.meet.2027.03.20.v1';
const strokes={
  undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  redo:'m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  files:'M2.5 6V4h7l2.5 3h9v13H3zM3 10h18',
  roster:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
  seed:'M21 10a9 9 0 0 0-15-5L3 8m0-6v6h6m-6 6a9 9 0 0 0 15 5l3-3m0 6v-6h-6',
  edit:'m5 14 11-11 5 5L10 19l-7 2zm8-8 5 5',
  close:'M5 5l14 14M19 5 5 19',
  swap:'M3 7h17l-4-4M21 17H4l4 4',
  scratch:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M6 6l12 12',
  export:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  import:'M12 15V3m-5 5 5-5 5 5M3 15v6h18v-6',
  check:'m3 13 6 6L21 5',
  next:'m9 5 7 7-7 7'
};
const icon=name=>'<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+strokes[name]+'"/></svg>';
const text=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const isTime=s=>typeof s==='string' && (s===''||/^\d{2}:[0-5]\d\.\d{2}$/.test(s));
const timeLabel=s=>s||'Unseeded';
const locationText=(heat,lane)=>'Heat '+heat+' · Lane '+lane;
const countHeats=id=>Math.ceil(originalEntries.filter(e=>e.event_id===id).length/meet.lanes);
const seeded=entries=>{
  const order=entries.filter(e=>e.status==='entered')
    .sort((a,b)=>(a.seed_time||'~')<(b.seed_time||'~')?-1:
      (a.seed_time||'~')>(b.seed_time||'~')?1:a.entry_id.localeCompare(b.entry_id));
  const heats=Math.ceil(order.length/meet.lanes);
  return entries.map(e=>{
    if(e.status==='scratched') return e;
    const index=order.indexOf(e);
    return {...e,heat:heats-Math.floor(index/meet.lanes),lane:meet.lane_priority[index%meet.lanes]};
  });
};
function initialize(){
  return {version:1, meet, originalEntries,
    entries:events.flatMap(ev=>seeded(originalEntries.filter(e=>e.event_id===ev.id)
        .map(e=>({...e,prior_heat:null,prior_lane:null})))),
    history:Object.fromEntries(events.map(ev=>[ev.id,{undo:[],redo:[]}])),
    drafts:{}, currentEvent:events[0].id};
}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const validPlace=(id,h,l)=>Number.isInteger(h)&&h>=1&&h<=countHeats(id)&&Number.isInteger(l)&&l>=1&&l<=meet.lanes;
function validEntries(list,originals){
  if(!Array.isArray(list)||list.length!==originals.length) return false;
  const taken=new Set();
  return originals.every(o=>{
    const e=list.find(x=>x.entry_id===o.entry_id);
    if(!e||!['name','swimmer_id','event_id','team','note'].every(k=>e[k]===o[k])||!isTime(e.seed_time)) return false;
    if(e.status==='scratched')return e.heat===null&&e.lane===null&&validPlace(e.event_id,e.prior_heat,e.prior_lane);
    const place=[e.event_id,e.heat,e.lane].join('/');
    if(e.status!=='entered'||!validPlace(e.event_id,e.heat,e.lane)||taken.has(place))return false;
    taken.add(place);
    return true;
  });
}
function readCopy(raw){
  const v=JSON.parse(raw);
  if(v.version!==1||!equal(v.meet,meet)||!equal(v.originalEntries,originalEntries)
    ||!validEntries(v.entries,originalEntries)||!events.some(ev=>ev.id===v.currentEvent)
    ||!v.drafts||typeof v.drafts!=='object'||Array.isArray(v.drafts)
    ||!Object.entries(v.drafts).every(([id,val])=>originalEntries.some(o=>o.entry_id===id)&&typeof val==='string')
    ||!events.every(ev=>{
      const originals=originalEntries.filter(o=>o.event_id===ev.id);
      return ['undo','redo'].every(k=>Array.isArray(v.history[ev.id][k])&&v.history[ev.id][k].every(step=>
        typeof step.label==='string'&&(!step.id||originals.some(o=>o.entry_id===step.id))
        &&validEntries(step.entries,originals)));
    })) throw Error('Incompatible meet');
  return v;
}
let data=initialize(),moving='',focusId='',storageMessage='';
try{
  const saved=localStorage.getItem(key);
  if(saved)data=readCopy(saved);
}catch{
  storageMessage='Local meet could not be opened.';
}
const byID=id=>data.entries.find(e=>e.entry_id===id);
const rowsFor=(id=data.currentEvent)=>data.entries.filter(e=>e.event_id===id);
const activeEvent=()=>events.find(ev=>ev.id===data.currentEvent);
const historyFor=()=>data.history[data.currentEvent];
const pending=e=>Object.hasOwn(data.drafts,e.entry_id);
const panel=$('panel');
function storageStatus(){
  $('problem').hidden=!storageMessage;
  $('problem').innerHTML=storageMessage+' <button type="button" id="retry">Retry save</button>';
  $('retry').onclick=()=>saveLocal();
  $('saved').classList.toggle('failed',!!storageMessage);
  $('saved').innerHTML=storageMessage?'Not saved':icon('check')+'Saved locally';
}
function saveLocal(){
  try{
    localStorage.setItem(key,JSON.stringify(data));
    storageMessage='';
  }catch{
    storageMessage='Changes are in this tab only. Export a copy or retry.';
  }
  storageStatus();
}
function announce(message){$('notice').textContent=message}
function replaceRows(next){
  data.entries=data.entries.map(e=>next.find(row=>row.entry_id===e.entry_id)||e);
}
function commit(label,id,next){
  const previous=rowsFor();
  if(!equal(previous,next)){
    const h=historyFor();
    h.undo.push({label,id,entries:previous});
    h.redo=[];
    replaceRows(next);
  }
  moving='';
  saveLocal();
  draw();
  focusEntry(id);
  announce(label);
}
function travel(dir){
  const history=historyFor();
  const step=history[dir].pop();
  if(!step)return;
  history[dir==='undo'?'redo':'undo'].push({...step,entries:rowsFor()});
  replaceRows(step.entries);
  moving='';
  saveLocal();
  draw();
  focusEntry(step.id);
  announce((dir==='undo'?'Undid ':'Redid ')+step.label);
}
function focusEntry(id){
  const target=(id&&document.querySelector('button[data-id="'+id+'"]'))||$('events').querySelector('[aria-current]');
  if(!target)return;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
  if(id){
    const entry=byID(id);
    const position=entry?.status==='scratched'?[entry.prior_heat,entry.prior_lane]:[entry?.heat,entry?.lane];
    if(entry)focusId=id;
    if(entry)target.classList.add('changed');
  }
}
const atPosition=(list,h,l)=>list.find(e=>e.heat===h&&e.lane===l);
const scratchAt=(list,h,l)=>list.find(e=>e.status==='scratched'&&e.prior_heat===h&&e.prior_lane===l);
const identity=e=>e.name+' · '+e.team+' · '+e.swimmer_id;
function row(e,h,l){
  const scratch=e?.status==='scratched';
  const name=e?e.name:'Vacant';
  const self=e&&moving===e.entry_id;
  const loc=locationText(h,l);
  const occupant=e?identity(e)+' · '+timeLabel(e.seed_time):'Vacant';
  const label=moving?(self?'Cancel move':(e&&!scratch?'Swap with ':'Move to vacant ')+loc+' · '+occupant):
    'Edit '+loc+' · '+occupant+(scratch?' · Scratched · Vacant':'')+(e&&pending(e)?' · Draft':'');
  let detail='<strong>'+name+'</strong>';
  if(e)detail+='<span class="meta">'+e.team+' <span>·</span> '+e.swimmer_id+'</span>';
  if(scratch)detail+='<span class="scratchTag">Scratched · Vacant</span>';
  const seed=e?'<span class="seed'+(!e.seed_time?' unseeded':'')+'">'+timeLabel(e.seed_time)+(pending(e)?'<span class="draft">Draft</span>':'')+'</span>':'<span class="seed"></span>';
  const tag=e||moving?'button':'div';
  return '<'+tag+' class="row'+(scratch?' scratched':!e?' empty':'')+(self?' source':'')+'" data-h="'+h+'" data-l="'+l+'" '+
    (e?'data-id="'+e.entry_id+'" ':'')+(tag==='button'?'type="button" aria-label="'+text(label)+'"':'')+
    '><span class="number">'+l+'</span><span class="swimmer">'+detail+'</span>'+seed+
    '<span class="end">'+(moving?icon(self?'close':e&&!scratch?'swap':'next'):e?icon('edit'):'')+'</span></'+tag+'>';
}
function draw(){
  $('events').innerHTML=events.map(ev=>'<button type="button" data-event="'+ev.id+'" '+
    (ev.id===data.currentEvent?'aria-current="true"':'')+'>'+ev.name+'</button>').join('');
  const list=rowsFor();
  $('roster').innerHTML=icon('roster')+'Entries <span>'+list.length+'</span>';
  for(const key of ['undo','redo']){
    const action=historyFor()[key].at(-1);
    $(key).disabled=!action||!!moving;
    $(key).title=(key==='undo'?'Undo':'Redo')+(action?' '+action.label:'')+' · '+activeEvent().name;
    $(key).setAttribute('aria-description',$(key).title);
  }
  $('controls').hidden=!!moving;
  $('moving').hidden=!moving;
  if(moving){
    const e=byID(moving);
    $('moving').innerHTML='<div><strong>Move '+e.name+' · '+e.swimmer_id+'</strong><small>'+
      locationText(e.heat,e.lane)+' · Choose a lane to move or swap</small></div><button type="button" id="cancelMove">Cancel</button>';
    $('cancelMove').onclick=cancelMove;
  }
  const visibleScratch=new Set();
  let html='<div class="grid">';
  for(let h=1;h<=countHeats(data.currentEvent);h++){
    const n=list.filter(e=>e.heat===h).length;
    let lanes='';
    for(let l=1;l<=meet.lanes;l++){
      const e=atPosition(list,h,l)||scratchAt(list,h,l);
      if(e?.status==='scratched')visibleScratch.add(e.entry_id);
      lanes+=row(e,h,l);
    }
    html+='<section class="heat" aria-labelledby="heat'+h+'"><div class="headline"><h2 id="heat'+h+'">Heat '+h+'</h2>'+
      '<div class="track" aria-hidden="true"></div><span>'+n+(n===1?' swimmer':' swimmers')+'</span></div>'+
      '<div class="legend"><span>Lane</span><span>Swimmer</span><span>Seed time</span><span></span></div>'+
      lanes+'</section>';
  }
  html+='</div>';
  const rest=list.filter(e=>e.status==='scratched'&&!visibleScratch.has(e.entry_id));
  if(rest.length){
    html+='<section class="rest"><h2>Scratches</h2>'+rest.map(e=>'<button type="button" data-restore="'+e.entry_id+
      '" data-id="'+e.entry_id+'"><span><b>'+identity(e)+'</b> · '+timeLabel(e.seed_time)+
      '<small>Previously '+locationText(e.prior_heat,e.prior_lane)+'</small></span>Reinstate</button>').join('')+'</section>';
  }
  $('boards').innerHTML=html;
  drawPaper();
}
function cancelMove(){
  const id=moving;
  moving='';
  draw();
  focusEntry(id);
}
function relocate(h,l){
  const source=byID(moving);
  const target=atPosition(rowsFor(),h,l);
  if(source===target)return cancelMove();
  const next=rowsFor().map(e=>e===source?{...e,heat:h,lane:l}:e===target?{...e,heat:source.heat,lane:source.lane}:e);
  commit((target?'swap '+source.name+' with '+target.name:'move '+source.name)+' to '+locationText(h,l),source.entry_id,next);
}
function openSeat(e){
  if(!atPosition(rowsFor(),e.prior_heat,e.prior_lane))return [e.prior_heat,e.prior_lane];
  for(let h=1;h<=countHeats(e.event_id);h++)for(let l=1;l<=meet.lanes;l++){
    if(!atPosition(rowsFor(),h,l))return [h,l];
  }
}
function toggleScratch(e){
  const isOut=e.status==='scratched';
  let fields;
  if(isOut){
    const [heat,lane]=openSeat(e);
    fields={status:'entered',heat,lane,prior_heat:null,prior_lane:null};
  }else{
    fields={status:'scratched',prior_heat:e.heat,prior_lane:e.lane,heat:null,lane:null};
  }
  panel.close();
  commit((isOut?'reinstate ':'scratch ')+identity(e),e.entry_id,rowsFor().map(entry=>entry===e?{...e,...fields}:entry));
}
function showPanel(title,content,context='',cls=''){
  panel.className=cls;
  panel.innerHTML='<div class="dialogHead"><div>'+(context?'<div class="eyebrow">'+context+'</div>':'')+
    '<h2 id="panelTitle">'+title+'</h2></div><button type="button" id="close" aria-label="Close" title="Close">'+icon('close')+'</button></div>'+content;
  $('close').onclick=()=>panel.close();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function edit(e){
  const scratched=e.status==='scratched';
  const id=e.entry_id;
  const original=originalEntries.find(o=>o.entry_id===id);
  const position=scratched?'Scratched · '+locationText(e.prior_heat,e.prior_lane):locationText(e.heat,e.lane);
  showPanel(e.name,
    '<div class="bio">'+e.team+' · '+e.swimmer_id+'</div>'+
    '<form id="editor" novalidate>'+
    '<label for="clock">Seed time</label><div class="fields">'+
    '<input id="clock" type="text" autocomplete="off" spellcheck="false" aria-describedby="format error" placeholder="mm:ss.hh">'+
    '<button type="submit" class="solid">Save time</button></div>'+
    '<div id="format">mm:ss.hh · Leave blank for unseeded</div>'+
    '<div id="error" role="alert"></div><div class="info"><span>Original '+timeLabel(original.seed_time)+'</span>'+
    '<button type="button" id="discard" hidden>Discard draft</button></div></form>'+
    '<div class="sheetActions">'+(scratched?'<button type="button" id="reinstate">'+icon('undo')+'Reinstate in '+locationText(...openSeat(e))+'</button>':
      '<button type="button" id="move">'+icon('swap')+'Move / swap lanes</button><button type="button" class="danger" id="scratch">'+icon('scratch')+'Scratch</button>')+
    '</div>',activeEvent().name+' · '+position);
  const clock=$('clock');
  clock.value=pending(e)?data.drafts[id]:e.seed_time;
  $('discard').hidden=!pending(e);
  function draft(){
    if(clock.value===e.seed_time)delete data.drafts[id];
    else data.drafts[id]=clock.value;
    $('discard').hidden=!pending(e);
    clock.removeAttribute('aria-invalid');
    $('error').textContent='';
    saveLocal();
    if(storageMessage)$('error').textContent='Draft in this tab only. Save time to retry.';
  }
  clock.oninput=draft;
  $('discard').onclick=()=>{
    clock.value=e.seed_time;
    draft();
    clock.focus();
    clock.select();
  };
  $('editor').onsubmit=ev=>{
    ev.preventDefault();
    const seed_time=clock.value.trim();
    if(!isTime(seed_time)){
      $('error').textContent='Enter mm:ss.hh with seconds from 00 to 59, like 00:34.20.';
      clock.setAttribute('aria-invalid','true');
      clock.focus();
      return;
    }
    delete data.drafts[id];
    panel.close();
    commit('time change for '+identity(e)+' to '+timeLabel(seed_time),id,rowsFor().map(entry=>entry===e?{...entry,seed_time}:entry));
  };
  if(scratched)$('reinstate').onclick=()=>toggleScratch(e);
  else{
    $('scratch').onclick=()=>toggleScratch(e);
    $('move').onclick=()=>{
      panel.close();
      moving=id;
      draw();
      focusEntry(id);
      announce('Select a lane in '+activeEvent().name+' to move or swap '+identity(e));
    };
  }
  panel.onclose=()=>{
    panel.onclose=null;
    if(pending(e)||document.querySelector('[data-id="'+id+'"] .draft')){
      draw();
      if(!moving)focusEntry(id);
    }
  };
  if(matchMedia('(pointer:fine)').matches){clock.focus();clock.select()}
}
function roster(){
  const rows=rowsFor().slice().sort((a,b)=>a.name.localeCompare(b.name)||a.entry_id.localeCompare(b.entry_id));
  const content=rows.map(e=>{
    const o=originalEntries.find(o=>o.entry_id===e.entry_id);
    const out=e.status==='scratched';
    return '<button type="button" class="entry" data-entry="'+e.entry_id+'">'+
      '<span><strong>'+e.name+'</strong><small>'+e.team+' · '+e.swimmer_id+'</small></span>'+
      '<span><b>'+timeLabel(e.seed_time)+'</b><small>Original '+timeLabel(o.seed_time)+'</small></span>'+
      '<span class="'+(out?'out':'')+'">'+(out?'Scratched · ':'')+locationText(out?e.prior_heat:e.heat,out?e.prior_lane:e.lane)+
      (pending(e)?' · Draft':'')+'</span>'+icon('next')+'</button>';
  }).join('');
  showPanel('Entries · '+rows.length,'<div class="list">'+content+'</div>',activeEvent().name,'wide');
  panel.querySelectorAll('[data-entry]').forEach(btn=>btn.onclick=()=>edit(byID(btn.dataset.entry)));
}
function reseed(){
  const next=seeded(rowsFor());
  const count=next.filter(e=>byID(e.entry_id).heat!==e.heat||byID(e.entry_id).lane!==e.lane).length;
  showPanel('Reseed '+activeEvent().name+'?',
    '<p>'+(count?'This moves '+count+(count===1?' swimmer':' swimmers')+' using saved seed times.':'Lanes already follow the saved seed times.')+
    ' The fastest six swim in the final heat. Scratches stay out.</p>'+
    '<p class="rule">Lane order &nbsp; 3 → 4 → 2 → 5 → 1 → 6</p>'+
    '<div class="confirm"><button type="button" id="cancel">Cancel</button><button class="solid" id="reseed" type="button">Reseed event</button></div>');
  $('cancel').onclick=()=>panel.close();
  $('reseed').onclick=()=>{
    panel.close();
    commit('reseed '+activeEvent().name,'',next);
  };
}
function download(content,mime,extension){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));
  link.download='Riverside-2027-03-20.'+extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function csv(){
  const columns=['entry_id','event_id','swimmer_id','name','team','seed_time','status','note','heat','lane','prior_heat','prior_lane','original_seed_time','draft_seed_time'];
  const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
  const lines=events.flatMap(ev=>rowsFor(ev.id).slice().sort((a,b)=>(a.heat??Infinity)-(b.heat??Infinity)||a.lane-b.lane))
    .map(e=>{
      const original=originalEntries.find(o=>o.entry_id===e.entry_id);
      const entry={...e,original_seed_time:original.seed_time,draft_seed_time:data.drafts[e.entry_id]};
      return columns.map(k=>quote(entry[k])).join(',');
    });
  return [columns.join(','),...lines].join('\r\n')+'\r\n';
}
function files(){
  showPanel('Meet files',
    '<div class="fileOptions">'+
    '<button id="export">'+icon('export')+'<span><strong>Export meet · JSON</strong><small>Both events, entries, lanes, scratches, drafts and undo history</small></span></button>'+
    '<button id="import">'+icon('import')+'<span><strong>Import meet · JSON</strong><small>Continue from a volunteer’s saved copy</small></span></button>'+
    '<button id="csv">'+icon('export')+'<span><strong>Export CSV</strong><small>All entries with current lanes and prior scratch locations</small></span></button></div>'+
    '<div id="fileError" role="alert"></div>',meet.name);
  $('export').onclick=()=>download(JSON.stringify(data,null,2)+'\n','application/json','json');
  $('csv').onclick=()=>download(csv(),'text/csv','csv');
  $('import').onclick=()=>{$('upload').value='';$('upload').click()};
}
$('upload').onchange=async()=>{
  const file=$('upload').files[0];
  if(!file)return;
  let incoming;
  try{incoming=readCopy(await file.text())}catch{
    if($('fileError'))$('fileError').textContent='Choose a Riverside meet JSON exported from Meet files. Your current work is unchanged.';
    return;
  }
  if(!$('fileError')||!panel.open)return;
  const scratches=incoming.entries.filter(e=>e.status==='scratched').length;
  const drafts=Object.keys(incoming.drafts).length;
  showPanel('Import meet?',
    '<p>'+text(file.name)+'</p><p>'+incoming.entries.length+' entries · '+scratches+' scratched · '+drafts+' drafts</p>'+
    '<p>This replaces both events and their undo history on this device.</p>'+
    '<div class="confirm"><button type="button" id="cancel">Cancel</button>'+
    '<button class="solid" id="openMeet" type="button">Import meet</button></div>',meet.name);
  $('cancel').onclick=files;
  $('openMeet').onclick=()=>{
    panel.close();
    moving='';
    data=incoming;
    saveLocal();
    draw();
    focusEntry('');
    announce('Imported both events');
  };
};
function drawPaper(){
  $('paper').innerHTML=events.map(ev=>{
    const list=rowsFor(ev.id);
    const printed=new Set();
    let content='';
    for(let h=1;h<=countHeats(ev.id);h++){
      content+='<table><caption>Heat '+h+'</caption><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>';
      for(let l=1;l<=meet.lanes;l++){
        const e=atPosition(list,h,l)||scratchAt(list,h,l);
        if(e)printed.add(e.entry_id);
        const out=e?.status==='scratched';
        content+='<tr><th scope="row">'+l+'</th>'+(e?'<td>'+e.name+'</td><td>'+e.swimmer_id+'</td><td>'+e.team+'</td><td>'+timeLabel(e.seed_time)+'</td><td>'+(out?'Scratched · Vacant':'')+'</td>':'<td colspan="5">Vacant</td>')+'</tr>';
      }
      content+='</tbody></table>';
    }
    const other=list.filter(e=>!printed.has(e.entry_id));
    if(other.length)content+='<h3>Scratches · Lane reassigned</h3>'+other.map(e=>'<p>'+locationText(e.prior_heat,e.prior_lane)+' · '+identity(e)+' · '+timeLabel(e.seed_time)+' · Scratched</p>').join('');
    return '<section><p>'+meet.name+' · Mar 20, 2027</p><h1>'+ev.name+'</h1>'+content+'</section>';
  }).join('');
}
$('boards').onclick=ev=>{
  const btn=ev.target.closest('button');
  if(!btn)return;
  if(btn.dataset.restore){
    if(moving)cancelMove();
    edit(byID(btn.dataset.restore));
  }else if(moving)relocate(Number(btn.dataset.h),Number(btn.dataset.l));
  else edit(byID(btn.dataset.id));
};
$('events').onclick=ev=>{
  const id=ev.target.closest('button')?.dataset.event;
  if(!id||id===data.currentEvent)return;
  data.currentEvent=id;
  saveLocal();draw();focusEntry('');
};
for(const k of ['roster','seed','undo','redo','print','files'])$(k).insertAdjacentHTML('afterbegin',icon(k));
$('roster').onclick=roster;
$('seed').onclick=reseed;
$('undo').onclick=()=>travel('undo');
$('redo').onclick=()=>travel('redo');
$('files').onclick=files;
$('print').onclick=()=>window.print();
document.addEventListener('keydown',ev=>{
  if(panel.open||ev.isComposing||ev.target.matches('input,textarea,[contenteditable]'))return;
  if(moving){
    if(ev.key==='Escape')cancelMove();
    return;
  }
  if((ev.metaKey||ev.ctrlKey)&&!ev.altKey&&['z','y'].includes(ev.key.toLowerCase())){
    ev.preventDefault();
    travel(ev.shiftKey||ev.key.toLowerCase()==='y'?'redo':'undo');
  }
});
storageStatus();
draw();
const narrow=matchMedia('(max-width:610px)');
function arrangeTools(){
  const controls=[$('undo'),$('redo')];
  if(narrow.matches)$('controls').append(...controls);
  else $('print').before(...controls);
}
arrangeTools();
narrow.addEventListener('change',arrangeTools);
