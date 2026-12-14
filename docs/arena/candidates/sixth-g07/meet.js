'use strict';
const $ = selector => document.querySelector(selector);
const panel = $('#panel');
const key = 'heat-sheet:v1:' + location.pathname.replace(/index\.html$/, '');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyph = {
 undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
 print:'M6 9V3h12v6M5 17H2v-8h20v8h-3M6 14h12v7H6zM18 11.5h1',
 upload:'M4 15v5h16v-5M7 9l5-5 5 5M12 4v12',
 download:'M4 15v5h16v-5M7 11l5 5 5-5M12 3v13',
 folder:'M2 19V5h7l3 3h10v11z',
 yes:'m4 12 5 5L20 6', cancel:'M6 6l12 12M6 18 18 6',
 swap:'M3 8h17l-4-4m5 12H4l4 4',
 reseed:'M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6m-5 5a8 8 0 0 0 14 4l3-3m0 6v-6h-6',
 date:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 scratch:'M5 4a2 2 0 0 1 0 16M19 4a2 2 0 0 0 0 16M3 12h18',
 roster:'M8 5h12M8 12h12M8 19h12M3 5h1M3 12h1M3 19h1',
 heats:'M3 4h7v16H3zM14 4h7v16h-7z',
 next:'m9 5 7 7-7 7'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[name]+'"/></svg>';}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
let state, spec, historyStack = [], toastTimeout, pending, opener, editing, recentlyChanged=[];
const originalFields=['entry_id','event_id','swimmer_id','name','team','seed_time','status','note'];
const validTime = t => typeof t==='string' && (t==='' || /^\d{2}:[0-5]\d\.\d{2}$/.test(t));
const eByID = id => state.entries.find(e=>e.entry_id===id);
const original = id => state.originalEntries.find(e=>e.entry_id===id);
const eventByID = (id=state.event_id) => spec.events.find(event=>event.id===id);
const active = e => e.status==='entered';
const inEvent = (id=state.event_id, all=state.entries) => all.filter(e=>e.event_id===id);
const spot = e=>e.heat ? 'Heat '+e.heat+' · Lane '+e.lane : 'Unassigned';
const sameSpot = (a,b) => a.event_id===b.event_id && a.heat===b.heat && a.lane===b.lane;
function seed(entries){
  const swimmers=entries.filter(active).sort((a,b)=>{
    const timeA=a.seed_time||'zz',timeB=b.seed_time||'zz';
    if(timeA===timeB) return a.entry_id < b.entry_id ? -1 : 1;
    return timeA<timeB ? -1 : 1;
  });
  const count=Math.ceil(swimmers.length/spec.lanes);
  swimmers.forEach((e,i)=>{
    e.heat=count-Math.floor(i/spec.lanes);
    e.lane=spec.lane_priority[i%spec.lanes];
  });
}
function parseCSV(text){
  const lines=[];
  let field='',row=[],quote=false;
  const input=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
  for(let i=0; i<input.length; i++){
    const ch=input[i];
    if(ch==='"'){
      if(quote && input[i+1]==='"'){field+='"';i++;}
      else if(quote || !field)quote=!quote;
      else throw Error('Unexpected quote on row '+(lines.length+1)+'.');
    }else if(!quote && (ch===',' || ch==='\n')){
      row.push(field);field='';
      if(ch==='\n'){if(row.some(Boolean)) lines.push(row);row=[];}
    }else field+=ch;
  }
  if(quote)throw Error('An opening quote in the CSV needs a closing quote.');
  const headings=lines.shift() || [];
  const missing=originalFields.filter(k=>!headings.includes(k));
  if(missing.length)throw Error('Missing CSV columns: '+missing.join(', ')+'.');
  if(headings.includes('heat')!==headings.includes('lane')) throw Error('Provide both heat and lane columns, or omit both to seed automatically.');
  if(new Set(headings).size!==headings.length)throw Error('A CSV column appears twice.');
  return {hasLanes:headings.includes('heat'),rows:lines.map((values,i)=>{
    if(values.length!==headings.length)throw Error('Check the column count on row '+(i+2)+'. Quote names and teams containing commas.');
    return Object.fromEntries(headings.map((k,j)=>[k,values[j]]));
  })};
}
function csvText(){
  const fields=[...originalFields,'heat','lane','original_seed_time','original_status','original_note'];
  const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const rows=state.entries.map(e=>{
    const start=original(e.entry_id);
    const r={...e,original_seed_time:start.seed_time,original_status:start.status,original_note:start.note};
    return fields.map(f=>quote(r[f])).join(',');
  });
  return [fields.join(','),...rows,''].join('\r\n');
}
function validate(entries,withPositions){
  if(!Array.isArray(entries)||!entries.length)throw Error('The file has no entries.');
  const ids=new Set(),swimmers=new Set(),places=new Set();
  for(const e of entries){
    if(!e || originalFields.some(k=>typeof e[k]!=='string') || ['entry_id','swimmer_id','name','team'].some(k=>!e[k].trim()))throw Error('Each entry needs an ID, swimmer, team and all entry fields.');
    const id=e.entry_id;
    if(!eventByID(e.event_id))throw Error('Unknown event for '+id+'. Use E50 or E100.');
    if(ids.has(id)||swimmers.has(e.event_id+' '+e.swimmer_id))throw Error('Duplicate entry or swimmer in '+e.event_id+': '+id+'.');
    ids.add(id);swimmers.add(e.event_id+' '+e.swimmer_id);
    if(!validTime(e.seed_time))throw Error('Invalid seed time on '+id+'. Use mm:ss.hh or leave it blank.');
    if(!['entered','scratched'].includes(e.status))throw Error('Use entered or scratched for '+id+'.');
    if(withPositions && (e.heat!==null || e.lane!==null)){
      if(!Number.isInteger(e.heat)||e.heat<1||e.heat>entries.length || !spec.lane_priority.includes(e.lane))throw Error('Invalid heat or lane for '+id+'.');
      if(active(e)){
        const place=[e.event_id,e.heat,e.lane].join('/');
        if(places.has(place))throw Error('Two swimmers occupy '+place+'.');
        places.add(place);
      }
    }
  }
}
function fromCSV(text){
  const {hasLanes,rows}=parseCSV(text);
  const originalEntries=rows.map(e=>Object.fromEntries(originalFields.map(k=>[k,e['original_'+k]??e[k]])));
  const entries=rows.map(e=>({...Object.fromEntries(originalFields.map(k=>[k,e[k]])),heat:e.heat?Number(e.heat):null,lane:e.lane?Number(e.lane):null}));
  validate(originalEntries,false);
  validate(entries,true);
  if(!hasLanes)spec.events.forEach(ev=>seed(inEvent(ev.id,entries)));
  return {data:{format:'Heat Sheet 1',meet:spec,originalEntries,entries,event_id:entries[0].event_id,view:'heats',moving:null,drafts:{}},seeded:!hasLanes};
}
function fromJSON(text){
  let data;
  try{data=JSON.parse(text);}catch{throw Error('This JSON could not be read. Choose an exported meet file.');}
  if(data?.format!=='Heat Sheet 1'||data.meet?.name!==spec.name||data.meet.date!==spec.date||data.meet.lanes!==spec.lanes)throw Error('Choose a Heat Sheet meet file for '+spec.name+'.');
  validate(data.entries,true);validate(data.originalEntries,false);
  if(data.originalEntries.length!==data.entries.length || !data.entries.every(e=>data.originalEntries.some(o=>o.entry_id===e.entry_id&&e.event_id===o.event_id&&e.swimmer_id===o.swimmer_id)))throw Error('Current and original entries have different swimmer IDs.');
  if(!data.event_id||!eventByID(data.event_id)||!['heats','entries'].includes(data.view))throw Error('The saved event or view is invalid.');
  if(data.moving && !data.entries.some(e=>e.entry_id===data.moving && e.event_id===data.event_id && active(e)))throw Error('The unfinished move has no matching swimmer.');
  if(!data.drafts || typeof data.drafts!=='object' || Object.values(data.drafts).some(d=>typeof d.time!=='string'||typeof d.note!=='string'))throw Error('The saved drafts could not be read.');
  data.meet=spec;
  return {data,seeded:false};
}
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify({state,historyStack,editing}));
    $('#saved').innerHTML=icon('yes')+'Saved';
  }catch{
    $('#saved').textContent='Not saved';
    toast('Browser storage unavailable. Export a meet file to keep changes.');
  }
}
function toast(msg){
  const el=$('#message');clearTimeout(toastTimeout);el.textContent=msg;
  toastTimeout=setTimeout(()=>el.textContent='',3400);
}
function update(description,operation,changed=[]){
  const prior=structuredClone(state);
  prior.moving=null;
  historyStack.push({prior,description});
  if(historyStack.length>50)historyStack.shift();
  operation();
  recentlyChanged=changed;
  render();
  toast(description);
  persist();
}
function undo(){
  if(!historyStack.length)return;
  const {prior,description}=historyStack.pop();
  state=prior;state.moving=null;render();persist();toast('Undone · '+description);
}
const timeLabel=t=>t?'<span class="clock">'+esc(t)+'</span>':'<span class="nt">No time</span>';
const dateText=()=>new Date(spec.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const act=(action,id)=>'data-action="'+action+'" data-id="'+esc(id)+'"';
function swimmer(e){
  return '<span class="who"><strong>'+esc(e.name)+'</strong><span>'+esc(e.team)+' · '+esc(e.swimmer_id)+'</span></span>';
}
function changes(e){
  const draft=Object.hasOwn(state.drafts,e.entry_id);
  return draft?'<small class="draft">Draft</small>':e.seed_time!==original(e.entry_id).seed_time?'<small class="modified">Edited</small>':'';
}
function row(e,h,l){
  const id=e?.entry_id, lane='<span class="block">'+(l||'–')+'</span>';
  const target='Heat '+h+', lane '+l;
  const desc=e?esc(e.name+' '+e.team+' '+e.swimmer_id):'Vacant';
  if(state.moving && l){
    const chosen=state.moving===id;
    const action=chosen?'Cancel':e?'Swap':'Move here';
    return '<button class="lane destination '+(chosen?'chosen':'')+'" data-action="place" data-heat="'+h+'" data-lane="'+l+'" aria-label="'+action+' · '+target+' · '+desc+'">'+lane+(e?swimmer(e):'<span class="empty">Vacant</span>')+'<b>'+action+'</b></button>';
  }
  if(!e)return '<div class="lane vacancy">'+lane+'<span class="empty">Vacant</span></div>';
  const edit='<button class="identity" '+act('edit',id)+' aria-label="Edit time or scratch '+desc+' · '+spot(e)+' · '+(e.seed_time||'No time')+'">'+lane+swimmer(e)+'<span class="time">'+timeLabel(e.seed_time)+changes(e)+'</span>'+icon('edit')+'</button>';
  const move='<button class="move" '+act('move',id)+' title="Move or swap lanes" aria-label="Move or swap '+desc+'">'+icon('swap')+'</button>';
  return '<div class="lane '+(recentlyChanged.includes(id)?'changed':'')+'">'+edit+move+'</div>';
}
function scratchRow(e){
  return '<div class="scratchline"><button '+act('edit',e.entry_id)+'><strong>Scratched</strong><span>'+esc(e.name)+' · '+esc(e.team)+' · '+esc(e.swimmer_id)+' · '+esc(e.seed_time||'No time')+'</span></button><button aria-label="Restore '+esc(e.name)+' '+esc(e.swimmer_id)+'" '+act('restore',e.entry_id)+'>Restore</button></div>';
}
function heatCount(list){
  return Math.max(1,Math.ceil(list.filter(active).length/spec.lanes),...list.map(e=>e.heat||0));
}
function heatCard(list,h){
  const group=list.filter(e=>e.heat===h);
  const count=group.filter(active).length;
  let rows='';
  for(let l=1;l<=spec.lanes;l++){
    const slot=group.filter(e=>e.lane===l);
    rows+=row(slot.find(active),h,l)+slot.filter(e=>!active(e)).map(scratchRow).join('');
  }
  return '<section class="heat"><div class="head"><h2>Heat '+h+'</h2><span>'+count+' / '+spec.lanes+' lanes</span></div><div class="labels"><span>Lane</span><span>Swimmer</span><span>'+(state.moving?'Destination':'Seed time')+'</span></div>'+rows+'</section>';
}
function heats(list){
  const loose=list.filter(e=>!e.heat);
  const extra=loose.length&&!state.moving?'<section class="heat loose"><div class="head"><h2>Unassigned</h2></div>'+loose.map(e=>active(e)?row(e):scratchRow(e)).join('')+'</section>':'';
  return extra+'<div class="heats">'+Array.from({length:heatCount(list)},(_,i)=>heatCard(list,i+1)).join('')+'</div>';
}
function entries(list){
  return '<section class="sheet"><div class="labels tablegrid"><span>Swimmer</span><span>Original</span><span>Current</span><span>Assignment</span><span></span></div>'+list.map(e=>{
    return '<button class="tablegrid entry" '+act('edit',e.entry_id)+'>'+swimmer(e)+'<span>'+timeLabel(original(e.entry_id).seed_time)+'</span><span>'+timeLabel(e.seed_time)+changes(e)+'</span><span>'+(active(e)?'':'<b class="scr">Scratched · </b>')+spot(e)+'</span>'+icon('edit')+'</button>';
  }).join('')+'</section>';
}
function render(){
  const list=inEvent(), current=eventByID(), count=list.filter(active).length;
  const mover=eByID(state.moving);
  $('#undo').disabled=!historyStack.length;
  $('#undo').title=historyStack.length?'Undo '+historyStack.at(-1).description+' (Ctrl+Z)':'Undo (Ctrl+Z)';
  $('#heading').innerHTML='<h1>'+esc(spec.name)+'</h1><span>'+icon('date')+dateText()+'</span>';
  $('#events').innerHTML=spec.events.map((ev,i)=>'<button '+act('event',ev.id)+' aria-pressed="'+(ev.id===state.event_id)+'"><span>0'+(i+1)+'</span>'+esc(ev.name)+'</button>').join('');
  $('#toolbar').className=mover?'moving':'';
  $('#toolbar').innerHTML=mover?'<div><strong>Move '+esc(mover.name)+' · '+esc(mover.swimmer_id)+'</strong><span>Choose a lane to move or swap</span></div><button data-action="cancelMove">Cancel</button>':
    '<div class="views"><button data-action="heats" aria-pressed="'+(state.view==='heats')+'">'+icon('heats')+'Heats</button><button data-action="entries" aria-pressed="'+(state.view==='entries')+'">'+icon('roster')+'Entries <span>'+list.length+'</span></button></div>'+
    '<div class="summary">'+count+' swimming'+(list.length>count?' · '+(list.length-count)+' scratched':'')+'</div>'+
    '<button class="reseed" data-action="reseed" title="Reseed '+esc(current.name)+'">'+icon('reseed')+'Reseed</button>';
  $('#board').innerHTML=list.length?(state.view==='heats'?heats(list):entries(list)):'<p class="missing">No entries for this event.</p>';
  $('#paper').innerHTML=spec.events.map(printEvent).join('');
  recentlyChanged=[];
}
function printEvent(event){
  const list=inEvent(event.id);
  if(!list.length)return '';
  function printLane(e,l){
    return '<tr><td>'+(l||'–')+'</td><td>'+esc(e?.name||'Vacant')+'</td><td>'+esc(e?.swimmer_id)+'</td><td>'+esc(e?.team)+'</td><td>'+esc(e?e.seed_time||'No time':'')+'</td><td>'+(e&&!active(e)?'SCRATCHED':'')+'</td></tr>';
  }
  function table(h){
    let rows='';
    if(h){
      for(let l=1;l<=spec.lanes;l++){
        const slot=list.filter(e=>e.heat===h&&e.lane===l);
        rows+=printLane(slot.find(active),l)+slot.filter(e=>!active(e)).map(e=>printLane(e,l)).join('');
      }
    }else rows=list.filter(e=>!e.heat).map(e=>printLane(e)).join('');
    if(!rows)return '';
    return '<section><h3>'+(h?'Heat '+h:'Unassigned')+'</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+rows+'</tbody></table></section>';
  }
  return '<article><p>'+esc(spec.name)+' · '+dateText()+'</p><h2>'+esc(event.name)+' · '+esc(event.id)+'</h2>'+Array.from({length:heatCount(list)},(_,i)=>table(i+1)).join('')+table(0)+'</article>';
}
function show(title,html,focus='button:not(.close)'){
  if(!panel.open)opener=document.activeElement;
  panel.innerHTML='<div class="panelTitle"><h2 id="caption" tabindex="-1">'+esc(title)+'</h2><button class="close" data-action="close" aria-label="Close">'+icon('cancel')+'</button></div>'+html;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  panel.querySelector(focus)?.focus({preventScroll:true});
}
function close(){
  panel.close();panel.innerHTML='';
  editing=null;pending=null;persist();
  if(opener?.isConnected)opener.focus({preventScroll:true});
}
function refocus(id,action='edit',scroll=false){
  const target=Array.from(document.querySelectorAll('[data-action="'+action+'"]')).find(button=>id==null||button.dataset.id===id);
  if(!target)return;
  target.focus({preventScroll:true});
  if(scroll)target.scrollIntoView({block:'nearest'});
}
function editor(id){
  const e=eByID(id);
  const draft=Object.hasOwn(state.drafts,id)?state.drafts[id]:{time:e.seed_time,note:e.note};
  const info=esc(e.team)+' · '+esc(e.swimmer_id)+'<br>'+esc(eventByID().name)+' · '+spot(e);
  const scratch=active(e)?'<button class="danger" data-action="scratch">Scratch</button>':'<button data-action="restore" data-id="'+esc(id)+'">Restore</button>';
  editing=id;persist();
  show(e.name,'<div class="details">'+info+(active(e)?'':' · <b class="scr">Scratched</b>')+'</div>'+
    '<form id="editForm"><label for="time">Seed time <small>Original '+(original(id).seed_time||'No time')+'</small></label>'+
    '<div class="timeInput"><input id="time" type="text" enterkeyhint="done" spellcheck="false" autocomplete="off" placeholder="mm:ss.hh" aria-describedby="help issue" value="'+esc(draft.time)+'"><button data-action="clear" type="button">No time</button></div>'+
    '<small id="help">mm:ss.hh or blank · Lane stays fixed</small>'+
    '<div id="issue" role="alert"></div><label for="note">Note</label><textarea id="note" rows="2">'+esc(draft.note)+'</textarea>'+
    '<div class="actions"><button type="button" data-action="discard">Cancel</button><button class="primary" type="submit">Save changes</button></div></form>'+
    '<div class="extras">'+scratch+(active(e)?'<button data-action="move" data-id="'+esc(id)+'">'+icon('swap')+'Move / swap</button>':'')+'</div>', matchMedia('(pointer: coarse)').matches?'#caption':'#time');
  if(document.activeElement===$('#time'))$('#time').select();
}
function saveDraft(){
  if(!editing)return;
  const e=eByID(editing);
  const time=$('#time').value,note=$('#note').value;
  if(e.seed_time===time&&e.note===note)delete state.drafts[editing];
  else Object.defineProperty(state.drafts,editing,{value:{time,note},enumerable:true,configurable:true,writable:true});
  $('#issue').textContent='';
  $('#time').removeAttribute('aria-invalid');
  persist();
}
function saveEdit(){
  const id=editing,e=eByID(id),time=$('#time').value.trim(),note=$('#note').value;
  if(!validTime(time)){
    $('#issue').textContent='Enter a time like 00:32.40. Seconds must be 00–59.';
    $('#time').setAttribute('aria-invalid','true');$('#time').focus();return;
  }
  delete state.drafts[id];
  close();
  if(e.seed_time!==time||e.note!==note){
    update('Saved '+e.name+' · '+e.swimmer_id,()=>{e.seed_time=time;e.note=note;},[id]);
  }else render();
  refocus(id);
}
function markScratch(id){
  const e=eByID(id);
  close();
  update('Scratched '+e.name+' · '+e.swimmer_id,()=>{e.status='scratched';},[id]);
  refocus(id,state.view==='heats'?'restore':'edit');
}
function restore(id){
  const e=eByID(id);
  if(panel.open)close();
  const busy=e.heat&&inEvent().some(o=>active(o)&&sameSpot(o,e));
  const message=busy?'Lane occupied. '+e.name+' is unassigned.':'Restored '+e.name+' · '+e.swimmer_id;
  update(message,()=>{e.status='entered';if(busy)e.heat=e.lane=null;},[id]);
  refocus(id,'edit',!!busy);
}
function startMove(id){
  if(panel.open)close();
  state.view='heats';state.moving=id;
  render();persist();
  const focus=$('.chosen')||$('.destination');
  if(focus){
    focus.focus({preventScroll:true});
    if(focus.getBoundingClientRect().top<85||focus.getBoundingClientRect().bottom>innerHeight)focus.scrollIntoView({block:'center'});
  }
}
function cancelMove(){
  const id=state.moving;state.moving=null;render();persist();refocus(id,'move',true);
}
function place(heat,lane){
  const source=eByID(state.moving),target=inEvent().find(e=>active(e)&&e.heat===heat&&e.lane===lane);
  if(source===target){cancelMove();return;}
  const label=target?'Swapped '+source.name+' and '+target.name:'Moved '+source.name+' to heat '+heat+', lane '+lane;
  update(label,()=>{
    if(target){target.heat=source.heat;target.lane=source.lane;}
    source.heat=heat;source.lane=lane;state.moving=null;
  },[source.entry_id,target?.entry_id]);
  refocus(source.entry_id,'edit',true);
}
function reseedDialog(){
  show('Reseed '+eventByID().name+'?','<p>Reassign '+inEvent().filter(active).length+' swimmers by current seed time. Manual swaps in this event will be replaced. Scratches stay on record.</p><div class="actions"><button data-action="close">Cancel</button><button class="primary" data-action="confirmSeed">Reseed event</button></div>');
}
function reseed(){
  close();
  update('Reseeded '+eventByID().name,()=>{seed(inEvent());state.view='heats';});
  refocus(null,'reseed');
}
function option(action,image,label,description=''){
  return '<button class="option" data-action="'+action+'">'+icon(image)+'<span><strong>'+label+'</strong>'+(description?'<small>'+description+'</small>':'')+'</span>'+icon('next')+'</button>';
}
function files(){
  show('Meet files',option('import','upload','Import','Meet file or CSV')+option('export','download','Export','All events and lanes')+option('print','print','Print sheets','Both events'));
}
function exportOptions(){
  show('Export meet',option('json','download','Meet file · JSON','Continue on another device with all events, original entries, current lanes, scratches and drafts.')+option('csv','roster','Entries · CSV','All events, seed times, lane assignments and scratches.'));
}
function download(extension){
  const json=extension==='json',text=json?JSON.stringify(state,null,2):csvText();
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([text],{type:json?'application/json':'text/csv;charset=utf-8'}));
  link.download='Riverside-'+spec.date+'.'+extension;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  close();toast('Exported both events · '+extension.toUpperCase());
}
function importDialog(){
  pending=null;
  show('Import meet','<p>Choose an exported meet file or an entries CSV. A CSV without lane assignments will be seeded automatically.</p><label for="file">Meet file or CSV</label><input type="file" id="file" accept=".csv,.json,text/csv,application/json"><div id="preview"></div><div id="issue" role="alert"></div><div class="actions"><button data-action="close">Cancel</button><button data-action="confirmImport" class="primary" disabled>Import meet</button></div>','#file');
}
async function loadFile(input){
  const file=input.files[0];
  const confirm=$('[data-action=confirmImport]');
  pending=null;confirm.disabled=true;$('#preview').textContent='';$('#issue').textContent='';
  if(!file)return;
  try{
    const text=(await file.text()).replace(/^\uFEFF/,'');
    if(!input.isConnected||input.files[0]!==file)return;
    const {data,seeded}=file.name.toLowerCase().endsWith('.csv')?fromCSV(text):fromJSON(text);
    pending=data;
    $('#preview').textContent=data.entries.length+' entries · '+data.entries.filter(e=>!active(e)).length+' scratched. Import replaces both events. Undo is available.';
    confirm.textContent=seeded?'Import & seed':'Import meet';confirm.disabled=false;
  }catch(error){if(input.isConnected)$('#issue').textContent=error.message;}
}
function importMeet(){
  if(!pending)return;
  const data=pending;close();
  update('Imported '+data.entries.length+' entries',()=>state=data);
  refocus(state.event_id,'event',true);
}
function choose(eventID,view){
  state.event_id=eventID;state.moving=null;state.view=view;
  render();persist();
}
function printSheets(){
  if(panel.open)close();
  window.print();
}
function dismiss(discard){
  const id=editing;
  if(discard&&id)delete state.drafts[id];
  else if(id&&Object.hasOwn(state.drafts,id))toast('Draft saved · Reopen '+eByID(id).name+' to finish');
  close();
  if(id){render();refocus(id);}
}
panel.addEventListener('submit',ev=>{ev.preventDefault();saveEdit();});
panel.addEventListener('input',ev=>{if(editing)saveDraft();});
panel.addEventListener('change',ev=>{if(ev.target.id==='file')loadFile(ev.target);});
panel.addEventListener('cancel',ev=>{ev.preventDefault();dismiss(false);});
document.addEventListener('click',ev=>{
  const button=ev.target.closest('[data-action]');
  if(!button||!state)return;
  $('#message').textContent='';
  const {action,id,heat,lane}=button.dataset;
  switch(action){
    case 'event': choose(id,state.view);refocus(id,'event');break;
    case 'heats':case 'entries':choose(state.event_id,action);refocus(null,action);break;
    case 'edit':editor(id);break;
    case 'clear':$('#time').value='';saveDraft();$('#time').focus();break;
    case 'close':dismiss(false);break;
    case 'discard':dismiss(true);break;
    case 'scratch':markScratch(editing);break;
    case 'restore':restore(id);break;
    case 'reseed':reseedDialog();break;
    case 'confirmSeed':reseed();break;
    case 'move':startMove(id);break;
    case 'place':place(+heat,+lane);break;
    case 'cancelMove':cancelMove();break;
    case 'undo':undo();break;
    case 'files':files();break;
    case 'print':printSheets();break;
    case 'export':exportOptions();break;
    case 'import':importDialog();break;
    case 'confirmImport':importMeet();break;
    case 'json':case 'csv':download(action);break;
  }
});
document.addEventListener('keydown',ev=>{
  if(panel.open||!state)return;
  if(ev.key==='Escape'&&state.moving){ev.preventDefault();cancelMove();}
  if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='z'&&!ev.shiftKey){ev.preventDefault();undo();}
});
async function start(){
  spec=await (await fetch('./meet.json')).json();
  let cached;
  try{cached=JSON.parse(localStorage.getItem(key));}catch{}
  if(cached){state=cached.state;historyStack=cached.historyStack;editing=cached.editing;}
  else state=fromCSV(await (await fetch('./entries.csv')).text()).data;
  render();persist();
  if(editing)editor(editing);
}
start().catch(error=>$('#board').textContent='Could not open meet. '+error.message);

