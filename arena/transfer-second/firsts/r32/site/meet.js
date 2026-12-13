'use strict';
const $ = id => document.getElementById(id);
const {meet, originalEntries} = source;
const key = 'riverside-club-meet-2027@' + location.pathname.replace(/index\.html$/, '');
const panel = $('panel');
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const byEvent = (id, entries=state.entries) => entries.filter(e=>e.event_id===id);
const eventName = id => meet.events.find(e=>e.id===id).name;
const swimmer = id => state.entries.find(e=>e.entry_id===id);
const fullName = e => e.name+' · '+e.team+' · '+e.swimmer_id;
const place = e => e.heat ? 'Heat '+e.heat+' · Lane '+e.lane : 'Unassigned';
const active = e => e.status!=='scratched';
const showTime = e => e.seed_time || 'NT';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const lanes = Array.from({length:meet.lanes},(_,i)=>i+1);
const timePattern = /^\d{2}:[0-5]\d\.\d{2}$/;
function reseed(entries,id) {
  const group=byEvent(id,entries).filter(active);
  group.sort((a,b)=> (a.seed_time || 'ZZ').localeCompare(b.seed_time || 'ZZ') || a.entry_id.localeCompare(b.entry_id));
  group.forEach((e,i)=>{
    e.heat=Math.ceil(group.length/meet.lanes)-Math.floor(i/meet.lanes);
    e.lane=meet.lane_priority[i%meet.lanes];
    e.status='entered';
  });
}
function initial() {
  const entries=structuredClone(originalEntries);
  for(const event of meet.events) reseed(entries,event.id);
  return {event:meet.events[0].id, entries, drafts:{}, history:[]};
}
let state=initial();
let storageProblem=false;
try{
  const saved=localStorage.getItem(key);
  if(saved) state=JSON.parse(saved);
}catch{storageProblem=true}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(state));storageProblem=false}
  catch{storageProblem=true}
  saveLabel();
}
function saveLabel(){
  $('saved').className=storageProblem?'error':'';
  $('saved').innerHTML=storageProblem?'Unsaved':icon('check')+'Saved';
  $('saved').title=storageProblem?'Storage unavailable. Use Export to keep your changes.':'Saved on this device';
}
let hideTimer;
function notify(msg,undo=true){
  clearTimeout(hideTimer);
  $('message').innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button data-action="undo">Undo</button>':'');
  $('message').className='show';
  hideTimer=setTimeout(()=>$('message').className='',3800);
}
function apply(label,change){
  state.history.push({label,event:state.event,entries:structuredClone(state.entries)});
  change();
  if(panel.open)panel.close();
  persist();render();
  notify(label);
}
function undo(){
  const previous=state.history.pop();
  if(!previous)return;
  state.entries=previous.entries;
  state.event=previous.event;
  if(panel.open)panel.close();
  persist();render();notify('Undid “'+previous.label+'”',false);
}
function heats(id){
  return Array.from({length:Math.max(1,...byEvent(id).filter(active).map(e=>e.heat||0))},(_,i)=>i+1);
}
function at(id,h,l){return byEvent(id).find(e=>active(e)&&e.heat===h&&e.lane===l)}
function scratches(id,h,l){return byEvent(id).filter(e=>!active(e)&&e.heat===h&&e.lane===l)}
function extras(id){
  return byEvent(id).filter(e=>!e.heat || !heats(id).includes(e.heat));
}
function editButton(e){
  return '<button class="person" data-action="edit" data-id="'+e.entry_id+'" aria-label="Edit '+fullName(e)+'"><span class="name">'+e.name+'</span><span class="team">'+e.team+' <span class="sid">· '+e.swimmer_id+'</span></span></button>';
}
function action(e,kind,label,content,cls=kind){
  return '<button type="button" class="'+cls+'" data-action="'+kind+'" data-id="'+e.entry_id+'" aria-label="'+label+' · '+fullName(e)+'" title="'+label+' · '+e.name+'">'+content+'</button>';
}
function retired(e,off=false){
  return '<div class="retired"><span><strong>Scratched</strong> · '+(off?place(e)+' · ':'')+fullName(e)+' · '+showTime(e)+'</span>'+action(e,'restore','Restore','Restore')+'</div>';
}
function laneRow(id,h,l){
  const e=at(id,h,l);
  const removed=scratches(id,h,l);
  let content='<div class="lane">'+l+'</div>';
  if(e){
    const draft=Object.hasOwn(state.drafts,e.entry_id);
    content+=editButton(e)+action(e,'edit','Edit seed time '+showTime(e),showTime(e)+(draft?'<small>Draft</small>':icon('pencil')),'seedtime '+(draft?'draft':e.seed_time?'':'nt'))+
       action(e,'swap','Swap or move',icon('swap'))+action(e,'scratch','Scratch',icon('scratch'));
  }else{
    content+='<div class="person">Vacant</div><span class="faded">—</span><button class="assign" data-action="fill" data-heat="'+h+'" data-lane="'+l+'">Move here</button>';
  }
  return '<div class="grid row '+(e?'':'vacant')+'" data-heat="'+h+'" data-lane="'+l+'">'+content+removed.map(e=>retired(e)).join('')+'</div>';
}
const wave='<svg class="wave" viewBox="0 0 180 64" preserveAspectRatio="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.9" fill="none">'+
  [0,7,14,21,28,35,42].map(n=>'<path d="M0 '+(n+11)+' q22 -19 45 0t45 0 45 0 45 0"/>').join('')+'</g></svg>';
function heatSheet(id,h){
  const group=byEvent(id).filter(e=>e.heat===h);
  const total=group.filter(active).length;
  const out=group.length-total;
  return '<article class="heat" aria-label="Heat '+h+'"><div class="heathead">'+wave+'<h2>Heat '+h+'</h2><span class="stat">'+total+' swimmer'+(total===1?'':'s')+(out?'<b>· '+out+' scratched</b>':'')+'</span></div>'+
    '<div class="grid head"><div>Lane</div><div>Swimmer</div><div>Seed time</div><div>Swap</div><div>Scratch</div></div>'+
    lanes.map(l=>laneRow(id,h,l)).join('')+'</article>';
}
function render(){
  const id=state.event;
  $('events').innerHTML=meet.events.map(ev=>'<button aria-pressed="'+(id===ev.id)+'" data-action="event" data-event="'+ev.id+'">'+ev.name.replace(' Freestyle',' <span class="stroke">Freestyle</span>')+' <span class="count">'+byEvent(ev.id).filter(active).length+'</span></button>').join('');
  $('sheets').innerHTML=heats(id).map(h=>heatSheet(id,h)).join('');
  const outside=extras(id);
  $('extras').innerHTML=outside.length?'<h2>Off the lane sheet</h2>'+outside.map(e=>active(e)?
    '<div class="headcount">'+editButton(e)+'<span>Unassigned · '+showTime(e)+'</span>'+action(e,'swap','Assign lane','Assign')+'</div>':retired(e,true)).join(''):'';
  const last=state.history.at(-1);
  $('back').disabled=!last;
  $('back').title=last?'Undo '+last.label:'No changes to undo';
  $('printed').innerHTML=meet.events.map(event=>printEvent(event.id)).join('');
  saveLabel();
}
function openPanel(name,content,cls=''){
  $('message').className='';
  panel.className=cls;
  panel.innerHTML='<div class="dialoghead"><h2 id="heading">'+name+'</h2><button type="button" class="close" data-action="close" aria-label="Close">'+icon('close')+'</button></div>'+content;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function edit(e){
  if(!active(e)){restore(e);return}
  const id=e.entry_id;
  const orig=originalEntries.find(x=>x.entry_id===id);
  openPanel(e.name,'<p class="sub">'+e.team+' · '+e.swimmer_id+'</p><p>'+eventName(e.event_id)+' · '+place(e)+'</p>'+
    '<form id="timeForm"><label for="clock">Seed time</label><input id="clock" type="text" placeholder="mm:ss.hh" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="hint problem" value="'+esc(state.drafts[id]??e.seed_time)+'">'+
    '<div class="minor" id="hint">Use mm:ss.hh or leave blank for unseeded (NT).</div><div class="minor">Original '+showTime(orig)+' · Current '+showTime(e)+'</div><div class="error" id="problem" role="alert"></div>'+
    '<div class="foot"><button type="button" id="discard">Cancel</button><button class="primary" type="submit">Save time</button></div></form>'+
    '<div class="editActions">'+action(e,'swap','Swap or move',icon('swap')+(e.heat?'Swap lanes':'Assign lane'),'soft')+action(e,'scratch','Scratch',icon('scratch')+'Scratch','scratch soft')+'</div>');
  const input=$('clock');
  function draftLabel(){
    $('discard').textContent=Object.hasOwn(state.drafts,id)?'Discard draft':'Cancel';
  }
  draftLabel();
  input.addEventListener('input',()=>{
    if(input.value===e.seed_time)delete state.drafts[id];
    else state.drafts[id]=input.value;
    $('problem').textContent='';
    draftLabel();persist();render();
  });
  $('discard').onclick=()=>{delete state.drafts[id];persist();render();panel.close()};
  $('timeForm').onsubmit=ev=>{
    ev.preventDefault();
    const raw=input.value.trim();
    const time=raw.replace(/^(\d):/,'0$1:');
    if(time&&!timePattern.test(time)){
      $('problem').textContent='Enter a time like 00:32.40. Seconds must be 00–59.';
      input.focus();return;
    }
    delete state.drafts[id];
    if(time===e.seed_time){persist();render();panel.close();return}
    apply(e.name+' · '+(time||'Unseeded'),()=>{e.seed_time=time});
  };
  input.focus();input.select();
}
function scratch(e){
  apply(e.name+' · '+e.swimmer_id+' scratched',()=>{e.status='scratched'});
}
function restore(e){
  const occupied=e.heat&&at(e.event_id,e.heat,e.lane);
  apply(e.name+' restored'+(occupied||!e.heat?' · Unassigned':''),()=>{
    if(occupied){e.heat=null;e.lane=null}
    e.status=e.heat?'entered':'unassigned';
  });
}
function move(e,h,l){
  const other=at(e.event_id,h,l);
  if(other===e)return;
  const message=other?e.name+' ↔ '+other.name:e.name+' → Heat '+h+', lane '+l;
  apply(message,()=>{
    if(other){other.heat=e.heat;other.lane=e.lane;other.status=other.heat?'entered':'unassigned'}
    e.heat=h;e.lane=l;e.status='entered';
  });
}
function swap(e){
  const id=e.event_id;
  openPanel(e.heat?'Swap or move':'Assign lane',
    '<p class="sub">'+fullName(e)+'</p><p>'+eventName(id)+' · '+place(e)+'</p><p class="minor">'+(e.heat?'Choose a swimmer to swap, or move to a vacant lane.':'Choosing an occupied lane moves its swimmer to Unassigned.')+'</p>'+
    '<div class="targets">'+heats(id).map(h=>'<section><h3>Heat '+h+'</h3>'+lanes.map(l=>{
      const other=at(id,h,l);
      return '<button class="target '+(other===e?'selected':'')+'" data-action="target" data-id="'+e.entry_id+'" data-heat="'+h+'" data-lane="'+l+'" '+(other===e?'disabled':'')+' aria-label="Heat '+h+' lane '+l+' '+(other?fullName(other):'Vacant')+'"><b>'+l+'</b><span>'+(other?other.name+'<span class="minor">'+other.team+' · '+other.swimmer_id+'</span>':'Vacant')+'</span></button>';
    }).join('')+'</section>').join('')+'</div>','menu');
}
function fill(h,l){
  const options=byEvent(state.event).filter(active);
  openPanel('Move to heat '+h+', lane '+l, options.length?'<div class="dialogList">'+options.map(e=>'<button class="soft" data-action="target" data-id="'+e.entry_id+'" data-heat="'+h+'" data-lane="'+l+'"><span>'+fullName(e)+'<span class="minor">'+place(e)+'</span></span></button>').join('')+'</div>':'<p>All swimmers have scratched. Restore a swimmer in Entries.</p>');
}
function entries(){
  const id=state.event;
  openPanel('Entries','<p class="sub">'+eventName(id)+' · <a href="entries.csv" download="riverside-original.csv">Original CSV · all events</a></p>'+
   '<div class="entry cols"><span>Swimmer</span><span>Original</span><span>Current</span><span>Lane</span></div>'+
   byEvent(id).map(e=>{
     const orig=originalEntries.find(o=>o.entry_id===e.entry_id);
     return action(e,active(e)?'edit':'restore',active(e)?'Edit':'Restore',
       '<span>'+e.name+'<span class="minor">'+e.team+' · '+e.swimmer_id+'</span></span><span>'+showTime(orig)+'</span><span class="current">'+showTime(e)+(Object.hasOwn(state.drafts,e.entry_id)?'<span class="minor">Draft</span>':'')+'</span><span>'+(e.heat?'H'+e.heat+' / L'+e.lane:'Off sheet')+(!active(e)?'<span class="minor out">Scratched</span><span class="minor current">Restore</span>':'')+'</span>','entry');
   }).join(''),'entries');
}
function confirmSeed(){
  const id=state.event;
  openPanel('Reseed '+eventName(id)+'?','<p>Replace manual placements for this event using saved seed times. The fastest six swim in the final heat, in lanes 3, 4, 2, 5, 1, 6.</p><p>Scratched swimmers stay out. Vacant lanes may be filled.</p><div class="foot"><button data-action="close">Cancel</button><button id="doSeed" class="primary">Reseed event</button></div>');
  $('doSeed').onclick=()=>apply('Reseeded '+eventName(id),()=>reseed(state.entries,id));
}


function printEvent(id){
  const row=(l,e,status)=>'<tr><td>'+l+'</td><td>'+(e?e.name+' ('+e.swimmer_id+')':'—')+'</td><td>'+(e?e.team:'—')+'</td><td>'+(e?showTime(e):'—')+'</td><td>'+status+'</td></tr>';
  const table=rows=>'<table><thead><tr><th>Lane</th><th>Swimmer</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+rows+'</tbody></table>';
  const other=extras(id);
  const draftCount=byEvent(id).filter(e=>Object.hasOwn(state.drafts,e.entry_id)).length;
  return '<section><h1>'+meet.name+'</h1><p>Saturday, March 20, 2027</p><h2>'+eventName(id)+' · '+id+'</h2>'+
    heats(id).map(h=>'<h3>Heat '+h+'</h3>'+table(lanes.map(l=>{
      const e=at(id,h,l);
      const out=scratches(id,h,l);
      if(!e&&out.length===1)return row(l,out[0],'Scratched · vacant');
      return row(l,e,e?'Entered':'Vacant')+out.map(s=>row(l,s,'Scratched')).join('');
    }).join(''))).join('')+
    (other.length?'<h3>Off the lane sheet</h3>'+table(other.map(e=>row(e.heat?'H'+e.heat+' / L'+e.lane:'—',e,active(e)?'Unassigned':'Scratched')).join('')):'')+
    '<p>NT = unseeded'+(draftCount?' · '+draftCount+(draftCount===1?' unfinished time edit excluded.':' unfinished time edits excluded.'):'')+'</p></section>';
}
function csv(){
  const fields=['entry_id','event_id','swimmer_id','name','team','seed_time','status','note','heat','lane','original_seed_time','draft_seed_time'];
  const cell=value=>{
    const s=String(value??'');
    return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
  };
  return [fields.join(','),...state.entries.map(e=>{
    const record={...e,original_seed_time:originalEntries.find(o=>o.entry_id===e.entry_id).seed_time,draft_seed_time:state.drafts[e.entry_id]};
    return fields.map(f=>cell(record[f])).join(',');
  })].join('\r\n')+'\r\n';
}
function download(data,ext){
  const a=document.createElement('a');
  a.download='Riverside-2027-03-20.'+ext;
  a.href=URL.createObjectURL(new Blob([data],{type:ext==='json'?'application/json':'text/csv;charset=utf-8'}));
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function files(){
  openPanel('Export / Import','<p class="sub">Both events · '+state.entries.length+' entries</p><div class="dialogList">'+
    '<button id="exportMeet" class="primary">'+icon('save')+'Export meet (.json)</button>'+
    '<span class="minor">Open this file on another device to continue with original entries, lanes, scratches, drafts and undo history.</span>'+
    '<button id="exportCsv" class="soft">'+icon('save')+'Export current CSV</button>'+
    '<a class="download" href="entries.csv" download="riverside-original.csv">'+icon('save')+'Original entries CSV</a></div>'+
    '<form id="loadForm"><label for="importMeet">Import meet (.json)</label><input type="file" accept=".json,application/json" id="importMeet"><p class="error" id="loadProblem" role="alert"></p><div id="loadAction"></div></form>');
  $('exportMeet').onclick=()=>download(JSON.stringify({meet,originalEntries,...state},null,2),'json');
  $('exportCsv').onclick=()=>download(csv(),'csv');
  $('loadForm').onsubmit=ev=>ev.preventDefault();
  $('importMeet').onchange=async ev=>{
    const file=ev.target.files[0];$('loadProblem').textContent='';$('loadAction').innerHTML='';
    if(!file)return;
    try{
      const doc=JSON.parse(await file.text());
      const incoming=readMeet(doc);
      $('loadAction').innerHTML='<p>'+meet.name+' · '+incoming.entries.filter(e=>!active(e)).length+' scratched · '+Object.keys(incoming.drafts).length+' drafts</p><p class="minor">Importing replaces the meet on this device, including undo history.</p><div class="foot"><button data-action="close" type="button">Cancel</button><button type="button" class="primary" id="replace">Import meet</button></div>';
      $('replace').onclick=()=>{
        state=incoming;panel.close();persist();render();notify('Meet imported',false);
      };
    }catch{$('loadProblem').textContent='Choose a Riverside Club Meet JSON export. Your current meet is unchanged.'}
  };
}
function readMeet(data){
  const eventOK=id=>meet.events.some(ev=>ev.id===id);
  function check(ok){if(!ok)throw new Error('Invalid meet')}
  check(data.meet.name===meet.name && data.meet.date===meet.date && eventOK(data.event));
  check(Array.isArray(data.originalEntries)&&data.originalEntries.length===originalEntries.length);
  for(const original of originalEntries){
    const saved=data.originalEntries.find(e=>e.entry_id===original.entry_id);
    check(saved&&Object.keys(original).every(field=>original[field]===saved[field]));
  }
  function records(raw){
    check(Array.isArray(raw)&&raw.length===originalEntries.length);
    const taken=new Set();
    return originalEntries.map(o=>{
      const e=raw.find(r=>r.entry_id===o.entry_id);
      check(e&&e.event_id===o.event_id&&e.swimmer_id===o.swimmer_id);
      check(typeof e.seed_time==='string'&&(!e.seed_time||timePattern.test(e.seed_time)));
      check(['entered','scratched','unassigned'].includes(e.status));
      const free=e.heat===null&&e.lane===null;
      check(free?e.status!=='entered':e.status!=='unassigned'&&[1,2].includes(e.heat)&&lanes.includes(e.lane));
      if(active(e)&&!free){
        const pos=[e.event_id,e.heat,e.lane].join('/');
        check(!taken.has(pos));taken.add(pos);
      }
      return {...o,seed_time:e.seed_time,status:e.status,heat:e.heat,lane:e.lane};
    });
  }
  const drafts=data.drafts;
  check(drafts&&typeof drafts==='object'&&!Array.isArray(drafts));
  for(const [id,value] of Object.entries(drafts))check(swimmer(id)&&typeof value==='string');
  const history=data.history.map(h=>{
    check(eventOK(h.event)&&typeof h.label==='string');
    return {event:h.event,label:h.label,entries:records(h.entries)};
  });
  return {event:data.event,entries:records(data.entries),drafts,history};
}
$('back').onclick=undo;
$('files').onclick=files;
$('entries').onclick=entries;
$('seed').onclick=confirmSeed;
$('paper').onclick=()=>window.print();
document.addEventListener('click',ev=>{
  const button=ev.target.closest('[data-action]');
  if(!button)return;
  const {action:kind,id,event,heat,lane}=button.dataset;
  const e=swimmer(id);
  switch(kind){
    case 'event':
      state.event=event;$('message').className='';persist();render();
      $('events').querySelector('[aria-pressed=true]').focus({preventScroll:true});break;
    case 'edit': edit(e);break;
    case 'scratch': scratch(e);break;
    case 'restore':restore(e);break;
    case 'swap':swap(e);break;
    case 'fill':fill(+heat,+lane);break;
    case 'target':move(e,+heat,+lane);break;
    case 'undo':undo();break;
    case 'close':panel.close();break;
  }
});
document.addEventListener('keydown',ev=>{
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'&&!ev.shiftKey&&!panel.open){
    ev.preventDefault();undo();
  }
});
render();
if(!storageProblem)persist();

