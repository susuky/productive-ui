'use strict';
const meet = {"name": "Riverside Club Meet", "date": "2027-03-20", "lanes": 6, "lane_priority": [3, 4, 2, 5, 1, 6], "events": [{"id": "E50", "name": "50 m Freestyle"}, {"id": "E100", "name": "100 m Freestyle"}], "sample": "Fictional club-meet entries."};
const originals = [
 {
  "entry_id": "E50-S001",
  "event_id": "E50",
  "swimmer_id": "S001",
  "name": "Ava Chen",
  "team": "North",
  "seed_time": "00:32.40",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S002",
  "event_id": "E50",
  "swimmer_id": "S002",
  "name": "Noah Lin",
  "team": "North, Masters",
  "seed_time": "00:31.85",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S003",
  "event_id": "E50",
  "swimmer_id": "S003",
  "name": "Mila Wong",
  "team": "East",
  "seed_time": "00:34.20",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S004",
  "event_id": "E50",
  "swimmer_id": "S004",
  "name": "Liam Wu",
  "team": "East",
  "seed_time": "00:30.90",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S005",
  "event_id": "E50",
  "swimmer_id": "S005",
  "name": "Emma Chen",
  "team": "West",
  "seed_time": "00:33.05",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S006",
  "event_id": "E50",
  "swimmer_id": "S006",
  "name": "Ethan Lee",
  "team": "West",
  "seed_time": "00:35.60",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S007",
  "event_id": "E50",
  "swimmer_id": "S007",
  "name": "Ava Chen",
  "team": "South",
  "seed_time": "00:36.15",
  "status": "entered",
  "note": "Keep records by swimmer ID; two people share Ava Chen."
 },
 {
  "entry_id": "E50-S008",
  "event_id": "E50",
  "swimmer_id": "S008",
  "name": "Oliver Tsai",
  "team": "South",
  "seed_time": "00:32.95",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S009",
  "event_id": "E50",
  "swimmer_id": "S009",
  "name": "Chloe Huang",
  "team": "North",
  "seed_time": "00:31.20",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S010",
  "event_id": "E50",
  "swimmer_id": "S010",
  "name": "Lucas Kao",
  "team": "East",
  "seed_time": "00:37.00",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S011",
  "event_id": "E50",
  "swimmer_id": "S011",
  "name": "Zoe Wang",
  "team": "West",
  "seed_time": "00:34.75",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E50-S012",
  "event_id": "E50",
  "swimmer_id": "S012",
  "name": "Leo Yang",
  "team": "South",
  "seed_time": "",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S001",
  "event_id": "E100",
  "swimmer_id": "S001",
  "name": "Ava Chen",
  "team": "North",
  "seed_time": "01:12.30",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S002",
  "event_id": "E100",
  "swimmer_id": "S002",
  "name": "Noah Lin",
  "team": "North, Masters",
  "seed_time": "01:10.50",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S003",
  "event_id": "E100",
  "swimmer_id": "S003",
  "name": "Mila Wong",
  "team": "East",
  "seed_time": "01:18.90",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S004",
  "event_id": "E100",
  "swimmer_id": "S004",
  "name": "Liam Wu",
  "team": "East",
  "seed_time": "01:09.80",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S005",
  "event_id": "E100",
  "swimmer_id": "S005",
  "name": "Emma Chen",
  "team": "West",
  "seed_time": "01:14.20",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S006",
  "event_id": "E100",
  "swimmer_id": "S006",
  "name": "Ethan Lee",
  "team": "West",
  "seed_time": "01:20.00",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S013",
  "event_id": "E100",
  "swimmer_id": "S013",
  "name": "Iris Chen",
  "team": "North",
  "seed_time": "01:16.80",
  "status": "entered",
  "note": ""
 },
 {
  "entry_id": "E100-S014",
  "event_id": "E100",
  "swimmer_id": "S014",
  "name": "Mason Wu",
  "team": "South",
  "seed_time": "",
  "status": "entered",
  "note": ""
 }
];
const $ = id => document.getElementById(id);
const escapeHTML = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons={
 files:'M3 5h7l2 3h9v12H3ZM3 11h18',
 print:'M6 9V3h12v6m-12 9H3V9h18v9h-3M6 14h12v7H6Zm11-2h1',
 save:'M21 12a9 9 0 1 1-4-7M8 11l4 4 9-10',
 calendar:'M4 6h16v15H4zM8 3v5m8-5v5M4 11h16',
 undo:'M9 5l-6 6 6 6M3 11h12c4 0 6 3 6 7',
 redo:'M15 5l6 6-6 6m6-6H9c-4 0-6 3-6 7',
 seed:'M3 11a9 9 0 0 1 15-5l3 3m0-6v6h-6M21 13a9 9 0 0 1-15 5l-3-3m0 6v-6h6',
 edit:'M16 4l4 4M4 20l5-1L21 7l-4-4L5 15Z',
 close:'M6 6l12 12M6 18 18 6',
 move:'M3 7h18l-4-4m4 14H3l4 4',
 scratch:'M4 12h16',
 up:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 table:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
 add:'M4 12h16M12 4v16',
 person:'M15 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 20v-2a7 5 0 0 1 14 0v2z'
};
function icon(key,w=19){
 return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
}
const key='heat-sheet.v1:'+new URL('./',location.href).pathname;
const events=meet.events;
const originalById=Object.fromEntries(originals.map(r=>[r.entry_id,r]));
const byEvent=(rows,event)=>rows.filter(r=>r.event_id===event);
const active=r=>r.status==='entered';
const nameOf=id=>events.find(e=>e.id===id).name;
const timePattern=/^\d{2}:[0-5]\d\.\d{2}$/;
const validTime=t=>typeof t==='string' && (!t||timePattern.test(t));
const order=(a,b)=>(a.seed_time||'~').localeCompare(b.seed_time||'~','en',{ignorePunctuation:false}) || a.entry_id.localeCompare(b.entry_id);
const heatCount=rows=>Math.ceil(rows.length/meet.lanes);
function seedRows(rows){
 rows.filter(r=>!active(r)).forEach(r=>r.retired=true);
 const sorted=rows.filter(active).sort((a,b)=>Number(!a.seed_time)-Number(!b.seed_time)||order(a,b));
 sorted.forEach((r,i)=>{
  r.heat=heatCount(sorted)-Math.floor(i/meet.lanes);
  r.lane=meet.lane_priority[i%meet.lanes];
 });
}
function fresh(){
 const rows=structuredClone(originals);
 events.forEach(e=>seedRows(byEvent(rows,e.id)));
 return {format:'heat-sheet/1',meet,originalEntries:originals,rows,event:events[0].id,drafts:{},history:[],redo:[]};
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function verifyRows(rows,event){
 const source=event?byEvent(originals,event):originals;
 if(!Array.isArray(rows)||rows.length!==source.length) throw Error();
 const ids=new Set(),lanes=new Set();
 for(const r of rows){
  const src=originalById[r.entry_id];
  if(!src||ids.has(r.entry_id)||!source.includes(src)||!validTime(r.seed_time)||
    !['entered','scratched'].includes(r.status)||
    !Number.isInteger(r.heat)||r.heat<1||r.heat>heatCount(byEvent(originals,r.event_id))||
    !meet.lane_priority.includes(r.lane))throw Error();
  for(const k of ['event_id','swimmer_id','name','team','note']) if(src[k]!==r[k])throw Error();
  const loc=[r.event_id,r.heat,r.lane].join('/');
  if(active(r)&&lanes.has(loc))throw Error();
  if(active(r))lanes.add(loc);
  ids.add(r.entry_id);
 }
}
function readMeet(text){
 const data=JSON.parse(text);
 if(data.format!=='heat-sheet/1'||!same(data.meet,meet)||!same(data.originalEntries,originals)||
   !events.some(e=>e.id===data.event)||!Array.isArray(data.history)||!Array.isArray(data.redo)||
   !data.drafts||Array.isArray(data.drafts)||typeof data.drafts!=='object')throw Error();
 verifyRows(data.rows);
 for(const [id,t] of Object.entries(data.drafts))if(!Object.hasOwn(originalById,id)||typeof t!=='string')throw Error();
 for(const change of [...data.history,...data.redo]){
  if(!events.some(e=>e.id===change.event)||typeof change.title!=='string')throw Error();
  verifyRows(change.before,change.event);
  verifyRows(change.after,change.event);
 }
 return data;
}
let state=fresh(), broken=false, draftDirty=false;
try{
 const restored=localStorage.getItem(key);
 if(restored)state=readMeet(restored);
}catch{broken=true}
function storage(){
 $('storage').innerHTML=broken?'':icon('save',17)+'<span>Saved on device</span>';
 $('saveError').hidden=!broken;
 const err=$('local');
 if(err){err.hidden=!broken;err.textContent=broken?'Device storage unavailable. Keep this tab open and export your work.':''}
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(state));broken=false}catch{broken=true}
 storage();
}
const selected=()=>byEvent(state.rows,state.event);
const entry=id=>state.rows.find(r=>r.entry_id===id);
const draft=id=>Object.hasOwn(state.drafts,id);
const hasDraft=event=>byEvent(state.rows,event).some(r=>draft(r.entry_id));
const nHeats=rows=>Math.max(1,...rows.filter(r=>!r.retired).map(x=>x.heat));
const at=(row,h,l)=>row.heat===h&&row.lane===l;
const spot=(h,l)=>selected().find(r=>active(r)&&at(r,h,l));
const position=r=>'Heat '+r.heat+' · Lane '+r.lane;
const who=r=>r.name+' · '+r.team+' · '+r.swimmer_id;
const time=t=>t||'Unseeded';
const range=n=>Array.from({length:n},(_,i)=>i+1);
const lanes=range(meet.lanes);
const timeCell=r=>r.seed_time?'<span class="time">'+r.seed_time+'</span>':'<small>Unseeded</small>';
const identity=r=>'<span class="who">'+r.name+'<small>'+r.team+' · '+r.swimmer_id+'</small></span>';
const mark=r=>draft(r.entry_id)?'<span class="draft">Time draft</span>':'';
const laneId=r=>'lane-'+r.heat+'-'+r.lane;
function drawLane(h,l){
 const r=spot(h,l);
 const scratched=selected().find(x=>!active(x)&&at(x,h,l));
 return '<button id="lane-'+h+'-'+l+'" class="lane'+(!r?' free':'')+'" data-lane="'+l+'" data-heat="'+h+'" aria-description="Heat '+h+', lane '+l+'. '+(r?'Edit swimmer':'Review vacancy')+'"><span class="num">'+l+'</span>'+
   (r?identity(r)+'<span>'+timeCell(r)+mark(r)+'</span>'+icon('edit',16):
    '<span class="who">Vacant'+(scratched?'<small>'+scratched.name+' · '+scratched.team+' · '+scratched.swimmer_id+'</small>':'')+'</span><small>'+(scratched?'Scratched'+mark(scratched):'Move here')+'</small>'+icon(scratched?'undo':'add',17))+'</button>';
}
function drawHistory(){
 ['undo','redo'].forEach(k=>{
  const action=(k==='undo'?state.history:state.redo).at(-1);
  $(k).disabled=!action;
  $(k).title=(k==='undo'?'Undo':'Redo')+(action?' '+action.title+' · '+nameOf(action.event):'');
  $(k).setAttribute('aria-label',$(k).title);
 });
}
function render(){
 draftDirty=false;
 $('events').innerHTML=events.map(e=>'<button data-event="'+e.id+'" '+(state.event===e.id?'aria-current="page"':'')+'>'+
  e.name.replace(' Freestyle',' <span class="stroke">Freestyle</span>')+'<span class="badge">'+byEvent(state.rows,e.id).filter(active).length+'</span>'+(hasDraft(e.id)?'<span class="draft">Draft</span>':'')+'</button>').join('');
 const rows=selected();
 $('board').innerHTML=range(nHeats(rows)).map(h=>'<section class="heat" aria-label="Heat '+h+'"><div class="head"><h2>Heat '+h+'</h2><span class="rope"></span><span class="count">'+icon('person',17)+
  rows.filter(r=>active(r)&&r.heat===h).length+' of 6 lanes</span></div>'+lanes.map(l=>drawLane(h,l)).join('')+'</section>').join('');
 const scratched=rows.filter(r=>!active(r));
 $('scratches').innerHTML=scratched.length?'<h2>Scratches · '+scratched.length+'</h2>'+scratched.map(r=>'<button id="scratch-'+r.entry_id+'" data-id="'+r.entry_id+'"><span class="detail">'+r.name+' · '+r.team+' · '+r.swimmer_id+'<small>'+position(r)+' · '+time(r.seed_time)+'</small>'+mark(r)+'</span>'+icon('edit',16)+'</button>').join(''):'';
 drawHistory();
 drawPrint(events);
}
function reflect(id,msg){
 const r=id&&entry(id);
 render();
 $('notice').textContent=msg;
 const target=r?$(active(r)||!spot(r.heat,r.lane)&&!r.retired?laneId(r):'scratch-'+id):$('seed');
 if(target){
   if(r)target.classList.add('changed');
   target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
 }
}
function close(){
 if($('dialog').open)$('dialog').close();
}
function commit(title,id,change){
 const before=structuredClone(selected());
 change();
 const after=structuredClone(selected());
 if(!same(before,after)){
   state.history.push({before,after,event:state.event,title,id});
   state.redo=[];
 }
 persist();close();reflect(id,title);
}
function historyStep(back){
 const from=back?state.history:state.redo;
 if(!from.length)return;
 const action=from.pop();
 state.event=action.event;
 const rows=structuredClone(back?action.before:action.after);
 state.rows=state.rows.map(r=>rows.find(n=>n.entry_id===r.entry_id)||r);
 (back?state.redo:state.history).push(action);
 persist();reflect(action.id,(back?'Undid ':'Redid ')+action.title);
}
function modal(title,body){
 const d=$('dialog');
 d.innerHTML='<div class="heading"><h2 id="heading">'+title+'</h2><button id="close" aria-label="Close">'+icon('close',21)+'</button></div><p id="local" class="danger" hidden></p>'+body;
 $('close').onclick=close;
 if(!d.open)d.showModal();
 d.scrollTop=0;storage();
}
function edit(r,vacant=false){
 const id=r.entry_id,src=originalById[id];
 const status=active(r)?'':' · Scratched';
 modal(vacant?'Vacant lane':r.name,
  (vacant?identity(r):'<strong>'+r.team+' · '+r.swimmer_id+'</strong>')+
  '<p>'+nameOf(r.event_id)+' · '+position(r)+status+'</p>'+
  '<form id="editForm" novalidate><label for="time">Seed time</label><div class="inline"><input id="time" autocomplete="off" spellcheck="false" placeholder="mm:ss.hh" aria-describedby="hint error"><button type="submit" class="primary">Save time</button></div>'+
  '<small id="hint">mm:ss.hh · Leave blank for unseeded</small><small>Original time · '+time(src.seed_time)+(src.seed_time!==r.seed_time?' &nbsp; Current · '+time(r.seed_time):'')+'</small>'+
  '<div id="error" role="alert"></div><div id="pending" class="foot"><span class="draft">Time draft</span><button type="button" id="discard">Discard draft</button></div></form>'+
  '<div class="foot">'+(active(r)?'<button class="danger" id="scratch">'+icon('scratch')+'Scratch</button><button id="move">'+icon('move')+'Move / swap</button>':
   (vacant?'<button id="fill">Move here</button>':'')+'<button id="restore">Restore swimmer</button>')+'</div>');
 const input=$('time');
 input.value=state.drafts[id]??r.seed_time;
 const updateDraft=()=>{
  draftDirty=true;
  if(input.value===r.seed_time)delete state.drafts[id];else state.drafts[id]=input.value;
  $('pending').hidden=!draft(id);$('error').textContent='';input.removeAttribute('aria-invalid');persist();
 };
 $('pending').hidden=!draft(id);
 input.oninput=updateDraft;
 $('discard').onclick=()=>{input.value=r.seed_time;updateDraft();input.focus()};
 $('editForm').onsubmit=e=>{
  e.preventDefault();
  const value=input.value;
  if(!validTime(value)){
    $('error').textContent='Enter a time like 01:09.08 with seconds from 00 to 59, or clear the field.';
    input.setAttribute('aria-invalid','true');input.focus();return;
  }
  commit('Time for '+r.name+' ('+r.swimmer_id+') · '+time(r.seed_time)+' → '+time(value),id,()=>{r.seed_time=value;delete state.drafts[id]});
 };
 if(active(r)){
  $('scratch').onclick=()=>commit('Scratched '+r.name+' ('+r.swimmer_id+') · '+position(r),id,()=>{r.status='scratched'});
  $('move').onclick=()=>pick(r);
 }else{
  if(vacant)$('fill').onclick=()=>chooseSource(r.heat,r.lane);
  $('restore').onclick=()=>{
   if(spot(r.heat,r.lane))pick(r);
   else move(r,r.heat,r.lane);
  };
 }
}
function move(r,h,l){
 const other=spot(h,l);
 const msg=(!active(r)?'Restored ':other?'Swapped ':'Moved ')+r.name+(other?' and '+other.name:'')+' · Heat '+h+' · Lane '+l;
 commit(msg,r.entry_id,()=>{
  if(other){other.heat=r.heat;other.lane=r.lane}
  r.heat=h;r.lane=l;r.status='entered';delete r.retired;
 });
}
function grid(title,desc,disabled,choose,n){
 modal(title,'<p>'+desc+'</p><div class="grid">'+range(n).map(h=>'<div><h3>Heat '+h+'</h3>'+lanes.map(l=>{
  const t=spot(h,l);
  return '<button class="pick" data-h="'+h+'" data-l="'+l+'" '+(disabled(t)?'disabled':'')+'><b>'+l+'</b><span>'+(t?t.name+'<small>'+t.team+' · '+t.swimmer_id+'</small>':'Vacant')+'</span></button>';
 }).join('')+'</div>').join('')+'</div>');
 document.querySelectorAll('.pick').forEach(b=>b.onclick=()=>choose(+b.dataset.h,+b.dataset.l));
}
function pick(r){
 const restore=!active(r);
 grid(restore?'Restore to a vacant lane':'Move or swap lanes',who(r)+'<br>'+position(r)+(restore?' is occupied.':' · Choose a swimmer to swap, or an empty lane to move.'),
 t=>t===r||(restore&&!!t),(h,l)=>move(r,h,l),Math.max(nHeats(selected()),heatCount(selected().filter(active))+(restore&&selected().filter(active).length%6===0?1:0)));
}
function chooseSource(h,l){
 if(!selected().some(active)){
  modal('No active swimmers','<p>Open a scratched swimmer to restore them.</p>');return;
 }
 grid('Fill Heat '+h+' · Lane '+l,'Choose a swimmer to move into this lane.',t=>!t,(x,y)=>move(spot(x,y),h,l),nHeats(selected()));
}
function reseed(){
 const rows=selected(),next=structuredClone(rows);
 seedRows(next);
 const moved=next.filter((r,i)=>r.heat!==rows[i].heat||r.lane!==rows[i].lane);
 modal('Reseed '+nameOf(state.event)+'?',
 '<p>'+rows.filter(active).length+' active swimmers · '+moved.length+' lane changes</p><p>Saved times set the order. The fastest six swim last, with the fastest in lane 3. Unseeded entries swim first.</p>'+
 (hasDraft(state.event)?'<p>Time drafts stay pending.</p>':'')+
 (moved.length?moved.map(r=>'<div class="detail">'+r.name+' · '+r.swimmer_id+'<small>'+position(entry(r.entry_id))+' → '+position(r)+'</small></div>').join(''):'<p>The current lanes match the seed order.</p>')+
 '<div class="foot"><button id="cancel">Cancel</button><button id="confirm" class="primary">Reseed event</button></div>');
 $('cancel').onclick=close;
 $('confirm').onclick=()=>commit('Reseeded '+nameOf(state.event),null,()=>seedRows(rows));
}
function download(content,name,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
 a.download='Riverside-2027-03-20-'+name;a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function csv(){
 const keys=[...Object.keys(originals[0]),'heat','lane','original_seed_time','event_name'];
 const quote=value=>/["\r\n,]/.test(value)?'"'+String(value).replaceAll('"','""')+'"':value;
 const rows=[...state.rows].sort((a,b)=>events.findIndex(e=>e.id===a.event_id)-events.findIndex(e=>e.id===b.event_id)||a.heat-b.heat||a.lane-b.lane||Number(active(b))-Number(active(a)));
 const values=rows.map(r=>keys.map(k=>quote(({...r,event_name:nameOf(r.event_id),original_seed_time:originalById[r.entry_id].seed_time})[k])).join(','));
 return [keys.join(','),...values].join('\r\n')+'\r\n';
}
function actionButton(id,svg,label,desc){
 return '<button class="file" id="'+id+'">'+icon(svg,22)+'<span class="detail">'+label+'<small>'+desc+'</small></span></button>';
}
function files(){
 modal('Meet files','<p>'+meet.name+' · '+state.rows.length+' entries · '+Object.keys(state.drafts).length+' time drafts</p>'+
  actionButton('json','down','Export meet · JSON','Both events, original entries, lanes, scratches, drafts and undo history')+
  actionButton('load','up','Import meet','Continue from a Heat Sheet JSON file')+
  '<input type="file" id="upload" accept=".json,application/json" hidden><div id="error" role="alert"></div>'+
  actionButton('csv','table','Export lanes · CSV','All entries with saved times and last lanes for scratches')+
  '<a class="file" download href="./entries.csv">'+icon('files',22)+'<span class="detail">Original entries · CSV<small>Starting list from the club</small></span></a>');
 $('json').onclick=()=>download(JSON.stringify(state,null,2),'meet.json','application/json');
 $('csv').onclick=()=>download(csv(),'lanes.csv','text/csv;charset=utf-8');
 $('load').onclick=()=>$('upload').click();
 $('upload').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const current=e.target;
  current.value='';$('error').textContent='';
  let imported;
  try{imported=readMeet(await f.text())}
  catch{if(current.isConnected)$('error').textContent='Choose a complete Riverside meet JSON file. Your current meet is unchanged.';return}
  if(!current.isConnected||!$('dialog').open)return;
  modal('Import Riverside meet?','<p>'+escapeHTML(f.name)+'</p><p>'+imported.rows.filter(active).length+' active · '+imported.rows.filter(r=>!active(r)).length+' scratches · '+Object.keys(imported.drafts).length+' time drafts</p>'+
   '<p>This replaces both events, drafts and undo history on this device.</p><div class="foot"><button id="cancel">Cancel</button><button class="primary" id="confirm">Import meet</button></div>');
  $('cancel').onclick=files;
  $('confirm').onclick=()=>{state=imported;close();persist();render();$('notice').textContent='Imported '+f.name;window.scrollTo(0,0)};
 };
}
function printRow(r,l){
 return '<tr><td>'+l+'</td><td>'+(r?r.name:'Vacant')+'</td><td>'+(r?r.swimmer_id:'')+'</td><td>'+(r?r.team:'')+'</td><td>'+(r?time(r.seed_time):'')+'</td><td>'+(r&&!active(r)?'Scratch':'')+'</td></tr>';
}
function drawPrint(list){
 $('sheets').innerHTML=list.map(e=>{
  const rows=byEvent(state.rows,e.id);
  const heats=Math.max(...rows.map(r=>r.heat));
  const head='<table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>';
  return '<section class="page"><h1>'+meet.name+'</h1><strong>March 20, 2027 · '+e.name+'</strong>'+
  range(heats).map(h=>'<h2>Heat '+h+'</h2>'+head+lanes.map(l=>{
   const entries=rows.filter(r=>at(r,h,l));
   const swimmer=entries.find(active);
   return printRow(swimmer,l)+entries.filter(r=>!active(r)).map(r=>printRow(r,l)).join('');
  }).join('')+'</tbody></table>').join('')+'</section>';
 }).join('');
}
function printOptions(){
 modal('Print heat sheets','<p>Saved seed times, lane assignments and scratches.'+(Object.keys(state.drafts).length?' Pending time drafts are excluded.':'')+'</p>'+
  actionButton('all','print','Print both events','One sheet per event')+
  actionButton('current','print','Print this event',nameOf(state.event)));
 function printList(list){close();drawPrint(list);window.print()}
 $('all').onclick=()=>printList(events);
 $('current').onclick=()=>printList(events.filter(e=>e.id===state.event));
}
window.onafterprint=()=>drawPrint(events);
$('print').innerHTML=icon('print')+'<span>Print<span class="more"> sheets</span></span>';
$('files').innerHTML=icon('files')+'<span><span class="more">Meet </span>Files</span>';
$('date').innerHTML=icon('calendar',17)+'Saturday, March 20, 2027';
$('undo').innerHTML=icon('undo')+'<span>Undo</span>';
$('redo').innerHTML=icon('redo');
$('seed').innerHTML=icon('seed',17)+'Reseed';
$('seed').title='Reseed this event by saved time';
$('undo').onclick=()=>historyStep(true);
$('redo').onclick=()=>historyStep(false);
$('retry').onclick=persist;
$('seed').onclick=reseed;
$('print').onclick=printOptions;
$('files').onclick=files;
$('events').onclick=e=>{
 const b=e.target.closest('[data-event]');if(!b)return;
 state.event=b.dataset.event;persist();render();
 $('notice').textContent='';
 document.querySelector('[aria-current]').focus({preventScroll:true});
};
$('board').onclick=e=>{
 const lane=e.target.closest('.lane');if(!lane)return;
 const h=+lane.dataset.heat,l=+lane.dataset.lane;
 const r=spot(h,l)||selected().find(x=>at(x,h,l));
 if(r)edit(r,!active(r));else chooseSource(h,l);
};
$('scratches').onclick=e=>{const b=e.target.closest('[data-id]');if(b)edit(entry(b.dataset.id))};
$('dialog').onclose=()=>{
 if(!draftDirty)return;
 const target=document.activeElement?.id;
 render();
 if(target)$(target)?.focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
 if($('dialog').open||!(e.ctrlKey||e.metaKey)||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k==='z'||k==='y'){e.preventDefault();historyStep(k==='z'&&!e.shiftKey)}
});
if(!broken)persist();else storage();
render();
