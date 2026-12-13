"use strict";
const $ = selector => document.querySelector(selector);
const paths = {
  folder:"M3 7V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM3 10h18",
  print:"M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1",
  down:"m6 9 6 6 6-6",
  undo:"M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3",
  check:"M7 18H6A5 5 0 1 1 7 8a6 6 0 0 1 11 1 5 5 0 0 1 0 9h-1M9 15l2.5 2.5 4-5",
  calendar:"M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m-5 3h1m3 0h1",
  download:"M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5",
  open:"M4 15v5h16v-5M12 15V3M7 8l5-5 5 5",
  table:"M3 4h18v16H3zM3 10h18M3 15h18m-11 5V4",
  swap:"M3 7h17l-4-4M21 17H4l4 4",
  reseed:"M20 4v6h-6M4 20v-6h6M4 9a8 8 0 0 1 15-2l1 3M4 14l1 3a8 8 0 0 0 15-2",
  more:"M5 12h.1M12 12h.1M19 12h.1",
  wave:"M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0",
  close:"m6 6 12 12M6 18 18 6",
  cross:"M4 12h16m-8 8a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"
};
function icon(name) {
  return '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?4:1.9)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg></i>';
}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const escapeHTML = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;');
const isOut = entry => entry.status==='scratched';
const entriesFor = (rows,event) => rows.filter(x=>x.event_id===event);
function timeValue(time) {
  if(!time) return Infinity;
  return Number(time.slice(0,2))*6000 + Number(time.slice(3,5))*100 + Number(time.slice(6));
}
function seed(rows,event) {
  const active=entriesFor(rows,event).filter(x=>!isOut(x));
  active.sort((a,b)=>timeValue(a.seed_time)-timeValue(b.seed_time) || a.entry_id.localeCompare(b.entry_id));
  active.forEach((row,i)=>{
    row.heat=Math.ceil(active.length/meet.lanes)-Math.floor(i/meet.lanes);
    row.lane=meet.lane_priority[i%meet.lanes];
  });
}
function initial() {
  const entries=originals.map(x=>({...x,heat:null,lane:null,prior_heat:null,prior_lane:null}));
  meet.events.forEach(e=>seed(entries,e.id));
  return {active:meet.events[0].id,entries,drafts:{},history:[]};
}
const key='heat-sheet/riverside/20270320/'+location.pathname.replace(/index\.html$/,'');
let data;
try {data=JSON.parse(localStorage.getItem(key));} catch {}
data ||= initial();
let choosing=false, source=null, timer;
const currentEvent=()=>meet.events.find(x=>x.id===data.active);
const roster=()=>entriesFor(data.entries,data.active);
const entry=id=>data.entries.find(x=>x.entry_id===id);
const assigned=(heat,lane,rows=roster())=>rows.find(x=>x.heat===heat&&x.lane===lane);
const heatCount=rows=>Math.max(1,...rows.map(x=>x.heat||x.prior_heat||0));
const place=(h,l)=>'Heat '+h+' · Lane '+l;
const identifier=x=>x.name+' · '+x.swimmer_id;
const spot=x=>x.heat?place(x.heat,x.lane):'Unassigned';
function save() {
  try {
    localStorage.setItem(key,JSON.stringify(data));
    $('#saved').className='';
    $('#saved').innerHTML=icon('check')+'<span>Saved</span>';
    $('#saved').title='Saved on this device';
  } catch {
    $('#saved').className='error';
    $('#saved').textContent='Unsaved';
    $('#saved').title='Device storage unavailable. Export a meet file to keep your work.';
  }
}
function toast(message,undo=false) {
  clearTimeout(timer);
  const t=$('#toast');
  t.innerHTML=escapeHTML(message)+(undo?'<button>Undo</button>':'');
  if (undo) t.querySelector('button').onclick=undoLast;
  t.hidden=false;
  timer=setTimeout(()=>t.hidden=true,4000);
}
function cancelMove(){choosing=false;source=null}
function change(message,mutate) {
  data.history.push({active:data.active,entries:structuredClone(data.entries),message});
  if(data.history.length>80) data.history.shift();
  mutate();
  cancelMove();
  if(dialog.open) dialog.close();
  save();render();toast(message,true);
}
function undoLast(){
  const old=data.history.pop();
  if(!old) return;
  cancelMove();
  data.active=old.active;data.entries=old.entries;
  save();render();toast('Undone · '+old.message);
}
$('#undo').onclick=undoLast;
const columns='<div class="labels grid"><span>Lane</span><span>Swimmer</span><span>Team</span><span>Seed time</span></div>';
function line(x,heat,lane,extra=false) {
  const out=x&&isOut(x),empty=!x||out;
  const chosen=source&&source===x?.entry_id;
  const rank=extra?'<span class="prior">'+(x.prior_lane?'H'+x.prior_heat+' · L'+x.prior_lane:'—')+'</span>':'<span class="lane">'+lane+'</span>';
  const label=x?identifier(x):'Vacant';
  let body='<span class="free">Vacant</span>';
  if(x){
    const id=x.entry_id;
    const detail=(out?(extra?'Scratched':'Scratched · Vacant')+' · ':'')+x.swimmer_id;
    const time=x.seed_time||'<span class="no">No time</span>';
    body='<button class="name" data-edit="'+id+'" aria-label="Edit '+label+'"><span>'+x.name+'</span><small><span class="mobile">'+x.team+' · </span>'+detail+'</small></button>'+
      '<span class="team">'+x.team+'</span>'+
      '<button class="time" data-edit="'+id+'" aria-label="Edit seed time for '+label+', '+(x.seed_time||'no time')+'">'+time+'</button>'+
      (out?'<button class="more" data-restore="'+id+'" aria-label="Restore '+label+'" title="Restore swimmer">'+icon('undo')+'</button>':
      '<button class="more" data-edit="'+id+'" title="Edit time, move or scratch" aria-label="Actions for '+label+'">'+icon('more')+'</button>');
  }
  let overlay='';
  if(choosing&&!extra&&(!empty||source)){
    const action=!source?'Select '+label:chosen?'Deselect '+label:empty?'Move to vacancy':'Swap with '+label;
    overlay='<button class="target" data-heat="'+heat+'" data-lane="'+lane+'" aria-label="'+action+', '+place(heat,lane)+'"></button>';
  }
  return '<div class="row grid '+(out?'scratched':!x?'empty':'')+(chosen?' selected':'')+'"'+(x?' data-entry="'+x.entry_id+'"':'')+'>'+rank+body+overlay+'</div>';
}
function layout(rows){
  const parked=rows.filter(isOut);
  const groups=[];
  for(let heat=1;heat<=heatCount(rows);heat++){
    const lanes=[];
    for(let lane=1;lane<=meet.lanes;lane++){
      let swimmer=assigned(heat,lane,rows);
      if(!swimmer){
        const index=parked.findIndex(x=>x.prior_heat===heat&&x.prior_lane===lane);
        if(index>=0) swimmer=parked.splice(index,1)[0];
      }
      lanes.push(swimmer);
    }
    groups.push({heat,lanes});
  }
  return {groups,parked,unassigned:rows.filter(x=>!isOut(x)&&!x.heat)};
}
function render(){
  const rows=roster(),{groups,parked,unassigned}=layout(rows);
  const scratches=rows.filter(isOut).length;
  $('nav').innerHTML=meet.events.map((e,i)=>'<button data-event="'+e.id+'" aria-current="'+(data.active===e.id)+'"><span class="eventno">0'+(i+1)+'</span>'+e.name+'</button>').join('');
  $('#summary').innerHTML='<b>'+groups.length+(groups.length===1?' heat':' heats')+'</b><span class="dot"></span><span>'+(rows.length-scratches)+' swimmers</span>'+(scratches?'<span class="dot"></span><span class="out">'+scratches+(scratches===1?' scratch':' scratches')+'</span>':'');
  $('#undo').disabled=!data.history.length;
  $('#undo').title=data.history.length?'Undo '+data.history.at(-1).message:'No changes yet';
  $('#swap').classList.toggle('primary',choosing);
  $('#swap').innerHTML=choosing?icon('close')+'Cancel':icon('swap')+'Swap lanes';
  $('#swap').setAttribute('aria-pressed',choosing);
  $('#swap').disabled=!rows.some(x=>!isOut(x));
  $('#reseed').disabled=choosing;
  const prompt=source?'Move '+identifier(entry(source))+' · Select a vacant lane or another swimmer to swap.':'Select the first swimmer.';
  $('#message').innerHTML=choosing?'<span>'+prompt+'</span><button data-cancel>Cancel</button>':'';
  const drafts=rows.filter(x=>Object.hasOwn(data.drafts,x.entry_id));
  $('#drafts').innerHTML=drafts.length?'Unfinished time edits'+drafts.map(x=>'<button data-edit="'+x.entry_id+'">'+identifier(x)+'</button>').join(''):'';
  $('#heats').innerHTML=groups.map(({heat,lanes})=>{
    const total=lanes.filter(x=>x&&!isOut(x)).length;
    return '<article class="card" aria-label="Heat '+heat+'"><div class="cardhead"><h2>'+icon('wave')+'Heat '+heat+'</h2><span class="count">'+total+' of '+meet.lanes+' lanes</span></div>'+columns+
      lanes.map((x,i)=>line(x,heat,i+1)).join('')+'</article>';
  }).join('');
  function list(title,entries){
    return entries.length?'<article class="card"><div class="cardhead"><h2>'+title+'</h2></div>'+columns.replace('Lane','Prior')+entries.map(x=>line(x,null,null,true)).join('')+'</article>':'';
  }
  $('#extra').innerHTML=list('Unassigned',unassigned)+list('Scratched entries',parked);
  if(choosing) document.querySelectorAll('#heats button:not(.target)').forEach(b=>b.disabled=true);
}
$('nav').onclick=e=>{
  const btn=e.target.closest('[data-event]');
  if(!btn)return;
  data.active=btn.dataset.event;cancelMove();save();render();
  $('#toast').hidden=true;
};
function startMove(id){
  if(dialog.open)dialog.close();
  choosing=true;source=id;render();$('#toast').hidden=true;
}
$('#swap').onclick=()=>{if(choosing){cancelMove();render()}else startMove(null)};
function chooseTarget(heat,lane){
  const other=assigned(heat,lane);
  if(!source||other?.entry_id===source){source=source?null:other?.entry_id;render();return}
  const x=entry(source);
  change(other?'Swapped '+x.name+' and '+other.name:x.name+' moved to '+place(heat,lane),()=>{
    if(other){other.heat=x.heat;other.lane=x.lane}
    x.heat=heat;x.lane=lane;
  });
}
$('main').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if(d.heat) chooseTarget(+d.heat,+d.lane);
  if(d.edit) edit(entry(d.edit));
  if(d.restore) restore(entry(d.restore));
  if('cancel' in d){cancelMove();render()}
});
const dialog=$('#dialog');
function show(title,context,body){
  dialog.innerHTML='<div class="dialogtitle"><h2 id="dtitle">'+title+'</h2><button class="plain" aria-label="Close" data-close>'+icon('close')+'</button></div><p class="context">'+context+'</p>'+body;
  dialog.setAttribute('aria-labelledby','dtitle');
  dialog.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dialog.close());
  $('#toast').hidden=true;
  if(!dialog.open)dialog.showModal();
}
dialog.addEventListener('close',render);
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
function ask(title,context,copy,button,run) {
  show(title,context,'<p>'+copy+'</p><div class="actions"><button data-close>Cancel</button><button class="primary" id="confirm">'+button+'</button></div>');
  $('#confirm').onclick=run;
}
function scratch(x){
  change(identifier(x)+' scratched',()=>{
    x.status='scratched';x.prior_heat=x.heat;x.prior_lane=x.lane;
    x.heat=null;x.lane=null;
  });
}
function restore(x){
  const available=x.prior_lane&&!assigned(x.prior_heat,x.prior_lane);
  change(identifier(x)+(available?' restored':' restored · Choose a lane'),()=>{
    x.status='entered';
    if(available){x.heat=x.prior_heat;x.lane=x.prior_lane}
    x.prior_heat=null;x.prior_lane=null;
  });
}
const clock=/^\d{2}:[0-5]\d\.\d{2}$/;
function normalize(raw){
  let text=raw.trim();
  if(/^\d{6}$/.test(text))text=text.slice(0,2)+':'+text.slice(2,4)+'.'+text.slice(4);
  if(/^\d:/.test(text))text='0'+text;
  return text;
}
function edit(x){
  const id=x.entry_id,original=originals.find(r=>r.entry_id===id);
  const current=x.heat?spot(x):isOut(x)&&x.prior_lane?'Scratched · '+place(x.prior_heat,x.prior_lane):isOut(x)?'Scratched':'Unassigned';
  show(x.name,x.team+' · '+x.swimmer_id+' · '+currentEvent().name,
    '<div class="position"><span class="tag">'+current+'</span></div>'+
    '<form id="timeForm"><label>Seed time <span>· mm:ss.hh</span><input id="time" type="text" maxlength="12" placeholder="No time" autocomplete="off" aria-describedby="hint invalid"></label>'+
    '<p class="help" id="hint">Leave blank for no time. Lane stays fixed.</p>'+
    (original.seed_time!==x.seed_time?'<p class="help">Original seed · '+(original.seed_time||'No time')+'</p>':'')+
    '<p id="invalid" role="alert"></p><div class="actions"><button type="button" class="plain" id="clear">Clear time</button><button type="button" id="discard">Cancel</button><button class="primary">Save time</button></div></form>'+
    '<div class="links">'+(isOut(x)?'<button id="restore" class="accept">'+icon('undo')+'Restore swimmer</button>':
      '<button id="move">'+icon('swap')+(x.heat?'Move / swap':'Assign lane')+'</button><button id="scratch" class="danger">'+icon('cross')+'Scratch</button>')+'</div>');
  const input=$('#time');
  input.value=data.drafts[id]??x.seed_time;
  input.focus();input.select();
  input.oninput=()=>{
    $('#invalid').textContent='';
    if(input.value!==x.seed_time)data.drafts[id]=input.value;
    else delete data.drafts[id];
    save();
  };
  $('#discard').onclick=()=>{delete data.drafts[id];save();dialog.close()};
  $('#clear').onclick=()=>{input.value='';input.oninput();input.focus()};
  $('#timeForm').onsubmit=e=>{
    e.preventDefault();
    const result=normalize(input.value);
    if(result&&!clock.test(result)){
      $('#invalid').textContent='Enter a time like 00:32.40. Seconds must be 00–59.';
      input.focus();return;
    }
    delete data.drafts[id];
    if(x.seed_time===result){save();dialog.close();return}
    change(identifier(x)+' · '+(result||'No time'),()=>x.seed_time=result);
  };
  if(isOut(x)) $('#restore').onclick=()=>restore(x);
  else{
    $('#move').onclick=()=>startMove(id);
    $('#scratch').onclick=()=>scratch(x);
  }
}
$('#reseed').onclick=()=>{
  ask('Reseed event?',currentEvent().name,'Rebuild heats using saved seed times. Manual lane changes in this event will be replaced. Scratched swimmers stay out.','Reseed event',()=>change('Reseeded '+currentEvent().name,()=>seed(data.entries,data.active)));
};
const menu=$('#menu');
function toggleMenu(open){
  menu.hidden=!open;
  $('#files').setAttribute('aria-expanded',open);
}
$('#files').onclick=()=>toggleMenu(menu.hidden);
document.addEventListener('click',event=>{if(!event.target.closest('#files'))toggleMenu(false)});
document.addEventListener('keydown',event=>{
  if(dialog.open)return;
  if(event.key==='Escape'){
    if(!menu.hidden){toggleMenu(false);$('#files').focus()}
    else if(choosing){cancelMove();render()}
  }
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'&&!event.shiftKey){
    event.preventDefault();undoLast();
  }
});
function download(ext,text,type){
  const url=URL.createObjectURL(new Blob([text],{type}));
  const a=document.createElement('a');
  a.href=url;a.download='Riverside-Club-Meet-2027-03-20.'+ext;
  a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#download').onclick=()=>{
  download('json',JSON.stringify({meet,originalEntries:originals,...data},null,2),'application/json');
};
function csvValue(value){
  const text=String(value??'');
  return /[",\n\r]/.test(text)?'"'+text.replaceAll('"','""')+'"':text;
}
$('#csv').onclick=()=>{
  const fields=[...Object.keys(originals[0]),'heat','lane','prior_heat','prior_lane','event_name','original_seed_time'];
  const rows=[fields];
  for(const event of meet.events) {
    const swimmers=entriesFor(data.entries,event.id).sort((a,b)=>(a.heat??99)-(b.heat??99)||(a.lane??99)-(b.lane??99));
    for(const x of swimmers) {
      const row={...x,heat:x.heat??x.prior_heat,lane:x.lane??x.prior_lane,event_name:event.name,original_seed_time:originals.find(r=>r.entry_id===x.entry_id).seed_time};
      rows.push(fields.map(k=>row[k]));
    }
  }
  download('csv',rows.map(row=>row.map(csvValue).join(',')).join('\r\n')+'\r\n','text/csv;charset=utf-8');
};
$('#open').onclick=()=>$('#file').click();
function readRows(rows) {
  if(!Array.isArray(rows)||rows.length!==originals.length) throw Error();
  const result=[];
  for(const original of originals){
    const {entry_id,event_id}=original;
    const {seed_time,status,heat,lane,prior_heat,prior_lane}=rows.find(row=>row.entry_id===entry_id);
    if(typeof seed_time!=='string'||(seed_time&&!clock.test(seed_time))||!['entered','scratched'].includes(status))throw Error();
    for(const [h,l] of [[heat,lane],[prior_heat,prior_lane]]){
      if(h===null&&l===null)continue;
      if(!Number.isInteger(h)||h<1||h>Math.ceil(entriesFor(originals,event_id).length/meet.lanes)||!Number.isInteger(l)||l<1||l>meet.lanes)throw Error();
    }
    if(heat&&(status==='scratched'||assigned(heat,lane,entriesFor(result,event_id))))throw Error();
    result.push({...original,seed_time,status,heat,lane,prior_heat,prior_lane});
  }
  return result;
}
function readMeet(file){
  if(file.meet.name!==meet.name||file.meet.date!==meet.date) throw Error();
  const {active,drafts,history}=file;
  const validEvent=id=>meet.events.some(e=>id===e.id);
  if(!validEvent(active)||!Array.isArray(history)||typeof drafts!=='object'||Array.isArray(drafts))throw Error();
  const entries=readRows(file.entries);
  for(const [id,v] of Object.entries(drafts))if(!entry(id)||typeof v!=='string')throw Error();
  return {active,drafts,entries,history:history.map(h=>{
    if(!validEvent(h.active)||typeof h.message!=='string')throw Error();
    return {active:h.active,message:h.message,entries:readRows(h.entries)};
  })};
}
$('#file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  try{
    const next=readMeet(JSON.parse(await file.text()));
    ask('Open meet file?',meet.name,'Replace the meet on this device with the file’s '+next.entries.length+' entries, placements, drafts and undo history?','Import meet',()=>{
      data=next;cancelMove();save();dialog.close();render();toast('Meet imported');
    });
  }catch{
    show('Couldn’t open file',meet.name,'<p>Choose a JSON file exported from this meet. Your current entries are unchanged.</p><div class="actions"><button class="primary" data-close>Close</button></div>');
  }
};
function printRows(lanes,normal){
  return '<table><thead><tr><th>'+(normal?'Lane':'Prior lane')+'</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+
    lanes.map((x,i)=>{
      const pos=normal?i+1:x.prior_lane?'H'+x.prior_heat+' L'+x.prior_lane:'—';
      if(!x)return '<tr><th>'+pos+'</th><td colspan="5">Vacant</td></tr>';
      return '<tr><th>'+pos+'</th><td>'+x.name+'</td><td>'+x.swimmer_id+'</td><td>'+x.team+'</td><td>'+(x.seed_time||'No time')+'</td><td>'+(isOut(x)?'<strong>SCRATCH'+(normal?' · Vacant':'')+'</strong>':normal?'':'Unassigned')+'</td></tr>';
    }).join('')+'</tbody></table>';
}
function printSheets(){
  $('#paper').innerHTML=meet.events.map((event,index)=>{
    const {groups,parked,unassigned}=layout(entriesFor(data.entries,event.id));
    return '<article><p>'+meet.name+' · March 20, 2027</p><h1>Event '+(index+1)+' · '+event.name+'</h1>'+
      groups.map(g=>'<section><h2>Heat '+g.heat+' of '+groups.length+'</h2>'+printRows(g.lanes,true)+'</section>').join('')+
      (parked.length||unassigned.length?'<section><h2>Other entries</h2>'+printRows([...parked,...unassigned],false)+'</section>':'')+'</article>';
  }).join('');
}
window.addEventListener('beforeprint',printSheets);
$('#print').onclick=()=>{printSheets();window.print()};
save();render();
