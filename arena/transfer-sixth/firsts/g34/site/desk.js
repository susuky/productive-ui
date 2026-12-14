'use strict';
const $=selector=>document.querySelector(selector);
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const html=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='heat-sheet.riverside.2027-03-20';
const dlg=$('#sheet');
const formatDate=iso=>new Date(iso+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
let store, m, spec, moving=null, returning=null, reviewing=null, selectedId=null, previousFocus=null, highlight=null;
const eventNow=()=>m.meet.events.find(v=>v.id===m.selected_event);
const entriesOf=(id=m.selected_event)=>m.entries.filter(e=>e.event_id===id);
const find=id=>m.entries.find(e=>e.entry_id===id);
const original=e=>m.original_entries.find(row=>row.entry_id===e.entry_id);
const hasDraft=e=>Object.hasOwn(m.drafts,e.entry_id);
const title=e=>e.name+' · '+e.team+' · '+e.swimmer_id;
const eventTitle=e=>m.meet.events.find(v=>v.id===e.event_id).name;
const numHeats=rows=>Math.max(1,...rows.map(e=>e.heat||0));
const activeCount=rows=>rows.filter(active).length;
const say=message=>{$('#announcer').textContent=message};
function save(){
  try {
    localStorage.setItem(key,JSON.stringify(store));
    $('#failure').hidden=true;
    const count=Object.keys(m.drafts).length;
    $('#saveState').innerHTML=icon('done')+'Saved locally'+(count?' · '+count+' draft'+(count===1?'':'s'):'');
  } catch {
    $('#saveState').textContent='';
    $('#failure').hidden=false;
    $('#failure').innerHTML='Changes are in this tab only. Export the meet to keep them. <button data-action="retry">Retry save</button>';
  }
}
function record(label,id,apply,replace=false) {
  const before=structuredClone(m);
  apply();
  store.past.push({before,after:structuredClone(m),label,id,replace});
  store.future=[];
  moving=null; returning=null;
  if(dlg.open) dlg.close();
  selectedId=null;
  save(); paint(id); say(label);
}
function step(backward){
  const from=backward?store.past:store.future;
  if(!from.length||dlg.open)return;
  const action=from.pop();
  (backward?store.future:store.past).push(action);
  const drafts=m.drafts;
  m=store.meet=structuredClone(backward?action.before:action.after);
  if(!action.replace)m.drafts=drafts;
  moving=null; returning=null;
  save(); paint(action.id||'event');
  say((backward?'Undid ':'Redid ')+action.label);
}
function chooseEvent(id){
  moving=null;returning=null;
  m.selected_event=id;save();paint('event');
  window.scrollTo(0,0);
}
function focusTarget(el){
  if(!el)return;
  el.focus({preventScroll:true});
  const rect=el.getBoundingClientRect(), pad=$('#controls').getBoundingClientRect().bottom+(innerWidth<=540?45:0);
  if(rect.top<pad+2||rect.bottom>innerHeight-4)el.scrollIntoView({block:'center'});
}
function focusEntry(id){
  let el=[...document.querySelectorAll('#boards button[data-entry]')].find(b=>b.dataset.entry===id);
  if(!el)el=$('#controls [aria-pressed="true"]')||$('#controls button');
  focusTarget(el);
}
function paint(id=null){
  highlight=id;
  $('h1').textContent=m.meet.name;
  $('time').dateTime=m.meet.date;
  $('time').textContent=formatDate(m.meet.date);
  for(const [selector,verb,action] of [['#undo','Undo',store.past.at(-1)],['#redo','Redo',store.future.at(-1)]]){
    const b=$(selector);
    b.disabled=!action;
    b.title=verb+(action?' '+action.label:'');
    b.setAttribute('aria-label',b.title);
  }
  const rows=entriesOf(),events=m.meet.events;
  if(moving||returning){
    const source=moving?find(moving):null;
    $('#controls').innerHTML='<div class="pick"><div><strong>'+(source?'Choose a lane':'Choose a swimmer')+'</strong><span>'+
      (source?html(title(source))+' · '+locationOf(source):'Fill heat '+returning.heat+', lane '+returning.lane)+
      '</span></div><button data-action="stop">Cancel</button></div>';
  }else{
    $('#controls').innerHTML='<nav aria-label="Events">'+events.map(e=>{
      const group=entriesOf(e.id),draft=group.some(hasDraft);
      return '<button data-event="'+html(e.id)+'" aria-pressed="'+(e.id===m.selected_event)+'">'+html(e.name)+
        '<span class="quantity">'+activeCount(group)+'</span>'+(draft?'<span aria-label="Draft" class="draftdot" title="Time draft"></span>':'')+'</button>';
    }).join('')+'</nav><button class="reseed" data-action="reseed">'+icon('reseed')+'Reseed</button>';
  }
  let out='';
  for(let h=1;h<=numHeats(rows);h++){
    const swimmers=rows.filter(e=>e.heat===h),count=activeCount(swimmers);
    out+='<section class="heat" aria-labelledby="heat'+h+'"><div class="heatHead"><h2 id="heat'+h+'">Heat '+h+'</h2>'+
      '<span>'+count+' swimming'+(count<spec.lanes?' · '+(spec.lanes-count)+' vacant':'')+'</span></div>'+
      '<div class="labels" aria-hidden="true"><span>Lane</span><span>Swimmer</span><span class="team">Team</span><span>Seed time</span><span>Swap</span></div>'+
      Array.from({length:spec.lanes},(_,i)=>laneRow(swimmers.find(e=>e.lane===i+1),h,i+1)).join('')+'</section>';
  }
  const listed=rows.filter(e=>!placed(e));
  for(const [caption,items] of [['Unassigned',listed.filter(active)],['Scratches',listed.filter(e=>!active(e))]]){
    if(items.length)out+='<section class="heat extra"><div class="heatHead"><h2>'+caption+'</h2><span>'+items.length+'</span></div>'+
      items.map(e=>laneRow(e,null,null)).join('')+'</section>';
  }
  $('#boards').innerHTML=out;
  $('#paper').innerHTML=printMeet();
  if(id) focusEntry(id);
}
function laneRow(e,h,l){
  const scratched=e&&!active(e),vacant=!e||scratched,source=e&&moving===e.entry_id;
  const picked=source||(returning&&returning.heat===h&&returning.lane===l);
  const action=picked?'stop':moving&&h?'target':returning&&!vacant?'fill':e?'edit':'pick';
  const name=e?title(e):'Vacant';
  const where=h?'Heat '+h+', lane '+l:!active(e)?'Scratched, prior '+priorOf(e):'Unassigned';
  const verb={stop:'Cancel move',target:vacant?'Move to':'Swap with',fill:'Move',edit:'Edit',pick:'Fill'}[action];
  const attrs=' data-heat="'+(h||'')+'" data-lane="'+(l||'')+'"'+(e?' data-entry="'+html(e.entry_id)+'"':'');
  const slot='<span class="number">'+(l||'–')+'</span>';
  const id=e?html(e.swimmer_id):'';
  const team=e?html(e.team):'';
  const heading=e?html(e.name):'Vacant';
  const state=scratched?'<span class="out">'+(h?'Vacant · Scratch':'Scratch · '+priorOf(e))+'</span>':'';
  const changed=e&&e.seed_time!==original(e).seed_time;
  const label=e?heading+(hasDraft(e)?'<span class="draft">Draft</span>':''):'Vacant';
  let content='<span class="sr">'+html(verb+' '+(h?'heat '+h+', lane':where))+'</span>'+slot+'<span class="swimmer"><b>'+label+'</b>'+state+(e?'<span class="meta"><span class="smallTeam">'+team+' · </span>'+id+'</span>':'')+'</span>'+
   '<span class="team">'+team+'</span><span class="time'+(e&&!e.seed_time?' missing':'')+(changed?' changed':'')+'">'+
   (e?showTime(e.seed_time):moving?'Move here':returning?'':'Fill lane')+(changed?'<small>Corrected</small>':'')+'</span>';
  const mode=moving||returning;
  const suffix=picked?icon('cross'):mode?(vacant?icon('in'):icon('swap')):e?icon('pen'):icon('add');
  const fillScratch=scratched&&h&&!mode&&entriesOf().some(active);
  const second=fillScratch||(!!e&&active(e)&&!mode);
  const disabled=(returning&&vacant&&!picked)||(moving&&!h&&!source);
  return '<div class="lane'+(vacant?' vacant':'')+(picked?' picked':e&&e.entry_id===highlight?' flash':'')+'">'+
    '<button class="record'+(second?'':' full')+'"'+attrs+' data-action="'+action+'"'+(disabled?' disabled':'')+'>'+
    content+'<span class="end">'+suffix+'</span></button>'+
    (fillScratch?'<button class="swap" data-action="pick"'+attrs+' aria-label="'+html('Fill vacant lane after '+name+', '+where)+'" title="Fill vacant lane">'+icon('add')+'</button>':
    second?'<button class="swap" data-action="move"'+attrs+' aria-label="'+html('Swap or move '+name+', '+where)+'" title="Swap or move">'+icon('swap')+'</button>':'')+'</div>';
}
function printMeet(){
  return m.meet.events.map(event=>{
    const rows=entriesOf(event.id);
    let page='<section><div class="printHead"><h1>'+html(m.meet.name)+'</h1>'+formatDate(m.meet.date)+'</div><h2>'+html(event.name)+'</h2>';
    for(let h=1;h<=numHeats(rows);h++){
      page+='<table><caption>Heat '+h+'</caption><thead><tr><th>Lane</th><th>Swimmer</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>';
      for(let l=1;l<=m.meet.lanes;l++){
        const e=rows.find(s=>at(s,h,l));
        page+='<tr><th>'+l+'</th>'+(e?'<td>'+html(e.name)+' · '+html(e.swimmer_id)+'</td><td>'+html(e.team)+'</td><td>'+showTime(e.seed_time)+'</td><td>'+
          (active(e)?'':'Scratch · Vacant')+'</td>':'<td colspan="4">Vacant</td>')+'</tr>';
      }
      page+='</tbody></table>';
    }
    for(const e of rows.filter(e=>!placed(e))) page+='<p><b>'+(active(e)?'Unassigned':'Scratched · '+priorOf(e))+'</b> — '+html(title(e))+' · '+showTime(e.seed_time)+'</p>';
    return page+'</section>';
  }).join('');
}
function modal(heading,content,context=''){
  if(!dlg.open)previousFocus=document.activeElement;
  dlg.innerHTML='<div class="dialogHead"><div>'+(context?'<div class="context">'+html(context)+'</div>':'')+
    '<h2 id="dialogTitle">'+html(heading)+'</h2></div><button aria-label="Close" data-action="close">'+icon('cross')+'</button></div>'+content;
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
}
function closeDialog(){
  dlg.close();
  if(selectedId){
    const id=selectedId;
    selectedId=null;paint(id);
  }else focusTarget(previousFocus);
}
function capture(e){
  const text=$('#timeInput').value;
  if(text===e.seed_time)delete m.drafts[e.entry_id];
  else m.drafts[e.entry_id]=text;
  save();
}
function edit(e){
  selectedId=e.entry_id;
  const base=original(e).seed_time,initial=hasDraft(e)?m.drafts[e.entry_id]:e.seed_time;
  const location=placed(e)?'Heat '+e.heat+' · Lane '+e.lane:active(e)?'Unassigned':priorOf(e);
  const pos=active(e)?null:restorePosition(entriesOf(),e,spec);
  modal(e.name,'<div class="identity">'+html(e.team)+' · '+html(e.swimmer_id)+(active(e)?'':' · Scratched')+'</div>'+
    '<form id="editForm"><div class="labelRow"><label for="timeInput">Seed time</label><span id="baseline">'+(hasDraft(e)?'Saved '+showTime(e.seed_time):'Original '+showTime(base))+'</span></div>'+
    '<div class="inputWrap"><input id="timeInput" type="text" autocomplete="off" spellcheck="false" placeholder="mm:ss.hh" aria-describedby="hint timeError">'+
    '<button type="button" data-action="clear">Clear</button></div>'+
    '<p id="hint">mm:ss.hh · Leave blank for unseeded</p><p id="timeError" role="alert" hidden></p>'+
    '<div class="actions"><button type="button" data-action="cancel">'+(hasDraft(e)?'Discard draft':'Cancel')+'</button><button class="primary" type="submit">Save time</button></div></form>'+
    '<div class="other">'+(active(e)?'<button data-action="move" data-entry="'+html(e.entry_id)+'">'+icon('swap')+(placed(e)?'Swap lanes':'Assign lane')+'</button>'+
      '<button class="danger" data-action="scratch">'+icon('minus')+'Scratch</button>':
      '<button data-action="restore">'+icon('undo')+'Restore to heat '+pos.heat+', lane '+pos.lane+'</button>')+'</div>',
    eventTitle(e)+' · '+location);
  const field=$('#timeInput');
  field.value=initial;
  field.addEventListener('input',()=>{
    capture(e);
    $('#timeError').hidden=true;
    field.removeAttribute('aria-invalid');
    $('#baseline').textContent=hasDraft(e)?'Draft · Saved '+showTime(e.seed_time):'Original '+showTime(base);
  });
  $('#editForm').onsubmit=ev=>{
    ev.preventDefault();
    const val=field.value.trim();
    if(!isTime(val)){
      capture(e);
      $('#timeError').textContent='Use mm:ss.hh, for example 00:32.40. Seconds run from 00 to 59.';
      $('#timeError').hidden=false;
      field.setAttribute('aria-invalid','true');field.focus();return;
    }
    delete m.drafts[e.entry_id];
    if(val===e.seed_time){save();closeDialog();return;}
    record('time for '+title(e)+' to '+showTime(val),e.entry_id,()=>{e.seed_time=val;});
  };
  field.focus({preventScroll:true});field.select();
}
function previewSeed(){
  const rows=entriesOf(),next=structuredClone(rows);
  seedEvent(next,spec);
  const changes=next.filter((e,i)=>e.heat!==rows[i].heat||e.lane!==rows[i].lane);
  reviewing=next;
  const compare=changes.map(e=>'<li><span><b>'+html(e.name)+'</b><br>'+html(e.team)+' · '+html(e.swimmer_id)+'</span><span>'+locationOf(find(e.entry_id))+' → '+locationOf(e)+'</span></li>').join('');
  modal('Reseed '+eventNow().name+'?',changes.length?
    '<p>Replace manual placements using saved times. The fastest six swim last. Scratches stay out.</p><ul class="changes">'+compare+
    '</ul><div class="actions"><button data-action="close">Cancel</button><button class="primary" data-action="confirm-seed">Reseed event</button></div>':
    '<p>These lanes already match the saved times.</p><div class="actions"><button class="primary" data-action="close">Done</button></div>');
}
function exportMeet(){
  const count=Object.keys(m.drafts).length;
  modal('Export meet','<p>'+m.entries.length+' entries · All '+m.meet.events.length+' events'+(count?' · '+count+' draft'+(count===1?'':'s'):'')+'</p>'+
    '<button class="choice" data-action="json">'+icon('export')+'<span><strong>Download meet (.json)</strong><small>Import on another device to continue with lanes, scratches, originals and drafts.</small></span></button>'+
    '<button class="choice" data-action="csv">'+icon('export')+'<span><strong>Download CSV</strong><small>All entries, saved times, placements and scratch status.</small></span></button>');
}
function download(kind){
  const csv=kind==='csv';
  const blob=new Blob([csv?writeCSV(m):JSON.stringify(m,null,2)],{type:csv?'text/csv;charset=utf-8':'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='Riverside-'+m.meet.date+'.'+kind;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  closeDialog();
}
function importMeet(){
  modal('Import meet','<p>Open a Heat Sheet meet (.json) or a club entries CSV. Entries without lane columns are seeded on import.</p>'+
    '<label class="filePick"><span class="sr">Choose file</span><input type="file" accept=".csv,.json,application/json,text/csv" id="file"></label>'+
    '<div id="preview" role="status"></div>');
  const file=$('#file');
  file.onchange=async()=>{
    const chosen=file.files[0],feedback=$('#preview');if(!chosen)return;
    feedback.textContent='Reading '+chosen.name+'…';
    file.disabled=true;
    try{
      const data=await chosen.text();
      const meet=/\.csv$/i.test(chosen.name)?fromCSV(data,spec):validateMeet(JSON.parse(data),spec);
      if(!file.isConnected)return;
      reviewing=meet;
      const out=meet.entries.filter(e=>!active(e)).length;
      feedback.innerHTML='<p><b>'+html(meet.meet.name)+'</b><br>'+meet.entries.length+' entries · '+out+' scratched · '+Object.keys(meet.drafts).length+
      ' draft'+(Object.keys(meet.drafts).length===1?'':'s')+'</p><p>Replace this meet on this device? You can undo the import.</p><div class="actions"><button data-action="close">Cancel</button><button class="primary" data-action="confirm-import">Import meet</button></div>';
    }catch(error){
      feedback.textContent=error instanceof SyntaxError?'This JSON file could not be read. Choose a Heat Sheet export.':error.message;
    }finally{file.disabled=false;}
  };
}
function startMove(e){
  if(dlg.open)dlg.close();
  selectedId=null;
  returning=null;moving=e.entry_id;
  paint(e.entry_id);say('Choose another swimmer to swap or a vacant lane to move '+title(e));
}
function place(e,h,l){
  const rows=entriesOf(),other=rows.find(x=>active(x)&&at(x,h,l));
  record((other?'swap '+title(e)+' with '+title(other):'move '+title(e)+' to heat '+h+', lane '+l),e.entry_id,()=>move(rows,e,h,l));
}
function cancelMove(){
  const id=moving, slot=returning;
  moving=null;returning=null;paint(id);
  if(slot)focusTarget($('#boards button[data-heat="'+slot.heat+'"][data-lane="'+slot.lane+'"]'));
}
function dispatch(ev){
  const b=ev.target.closest('button');if(!b||b.disabled||!m)return;
  if(b.dataset.event){chooseEvent(b.dataset.event);return;}
  const e=find(b.dataset.entry||selectedId);
  const h=Number(b.dataset.heat),l=Number(b.dataset.lane);
  switch(b.dataset.action||b.id){
    case 'undo':step(true);break;
    case 'redo':step(false);break;
    case 'open':selectedId=null;importMeet();break;
    case 'export':selectedId=null;exportMeet();break;
    case 'print':window.print();break;
    case 'json':case 'csv':download(b.dataset.action);break;
    case 'confirm-import':record('meet import','event',()=>{m=store.meet=reviewing;},true);break;
    case 'reseed':selectedId=null;previewSeed();break;
    case 'confirm-seed':record('reseed '+eventNow().name,'event',()=>{for(const row of reviewing)Object.assign(find(row.entry_id),row);});break;
    case 'edit':edit(e);break;
    case 'move':startMove(e);break;
    case 'pick':
      if(!entriesOf().some(active)){modal('No swimmers available','<p>Restore a scratched swimmer or import entries to fill the lane.</p>');return;}
      returning={heat:h,lane:l};paint();focusTarget($('#controls button'));break;
    case 'fill':place(e,returning.heat,returning.lane);break;
    case 'target':place(find(moving),h,l);break;
    case 'stop':cancelMove();break;
    case 'close':closeDialog();break;
    case 'cancel':delete m.drafts[e.entry_id];save();closeDialog();break;
    case 'clear':$('#timeInput').value='';$('#timeInput').dispatchEvent(new Event('input'));$('#timeInput').focus();break;
    case 'scratch':record('scratch '+title(e),e.entry_id,()=>scratch(e));break;
    case 'restore':record('restore '+title(e),e.entry_id,()=>{
      const pos=restorePosition(entriesOf(),e,spec);Object.assign(e,pos);
      e.status='entered';delete e.prior_heat;delete e.prior_lane;
    });break;
    case 'retry':save();break;
  }
}
function keydown(evt){
  if(dlg.open||evt.target.matches('input,textarea,select,[contenteditable]'))return;
  if(evt.key==='Escape'&&(moving||returning)){cancelMove();return;}
  if((evt.ctrlKey||evt.metaKey)&&!evt.altKey&&['z','y'].includes(evt.key.toLowerCase())){
    evt.preventDefault();step(!evt.shiftKey&&evt.key.toLowerCase()==='z');
  }
}
async function boot(){
  const [meeting,initial]=await Promise.all([fetch('./data/meet.json').then(r=>r.json()),fetch('./data/entries.csv').then(r=>r.text())]);
  spec=meeting;
  try{store=JSON.parse(localStorage.getItem(key));}catch{}
  if(!store)store={meet:fromCSV(initial,spec),past:[],future:[]};
  m=store.meet;
  document.addEventListener('click',dispatch);
  document.addEventListener('keydown',keydown);
  dlg.oncancel=ev=>{ev.preventDefault();closeDialog();};
  save();paint();
}
boot().catch(error=>{$('#boards').textContent=error.message;console.error(error);});
