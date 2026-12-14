'use strict';
const $=s=>document.querySelector(s);
const board=$('#pool'), panel=$('#panel');
const key='heat-sheet:'+new URL('.',location.href).pathname;
const graphics={
  undo:'M8 4 3 9l5 5 M4 9h10a6 6 0 0 1 0 12H8',
  redo:'M16 4l5 5-5 5 M20 9H10a6 6 0 0 0 0 12h6',
  print:'M6 8V3h12v5 M6 17H3V8h18v9h-3 M6 13h12v8H6z M17 10.5h1',
  down:'M6 9l6 6 6-6', right:'M9 6l6 6-6 6', left:'M15 6l-6 6 6 6',
  check:'m4 12 5 5L20 6',close:'m6 6 12 12M18 6 6 18',
  swap:'M3 7h17l-4-4 M21 17H4l4 4',
  edit:'m14 6 4 4 M3 21l5-1L21 7l-4-4L4 16z',
  seed:'M4 10a8 8 0 0 1 14-4l2 3m0-6v6h-6 M20 14a8 8 0 0 1-14 4l-2-3m0 6v-6h6',
  entries:'M8 5h12M8 12h12M8 19h12M3 5h1M3 12h1M3 19h1',
  scratch:'M3 12h18 M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0',
  export:'M12 3v13 M7 11l5 5 5-5 M4 16v5h16v-5',
  open:'M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5',
  csv:'M4 3h16v18H4z M4 9h16M4 15h16M10 9v12',
  time:'M12 7v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
};
const icon=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+graphics[name]+'"/></svg>';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const attr=(e)=>'data-id="'+esc(e.entry_id)+'"';
const label=e=>e.name+' · '+e.swimmer_id;
const clock=e=>e.seed_time||'Unseeded';
const previous=e=>e.prior_heat?'Heat '+e.prior_heat+' · Lane '+e.prior_lane:'Unassigned';
const position=e=>e.heat?'Heat '+e.heat+' · Lane '+e.lane:active(e)?'Unassigned':'Scratched';
const blankView=()=>({event:club.events[0].id,heats:{},editor:null});
const working=()=>inEvent(state.data,state.view.event);
const current=id=>findEntry(state.data,id);
const activeHeat=()=>state.view.heats[state.view.event]||1;
const original=e=>state.data.originalEntries.find(o=>o.entry_id===e.entry_id);
const small=()=>matchMedia('(max-width: 839px)').matches;
let state, candidate, focusBefore, previousList, activePick, latest, statusTimer;

function persist(){
  try{
    localStorage.setItem(key,JSON.stringify(state));
    $('#warning').hidden=true;
    $('#saved').innerHTML=icon('check')+(Object.keys(state.drafts).length?'Draft saved':'Saved');
    return true;
  }catch{
    $('#saved').textContent='Unsaved';
    $('#warning').innerHTML='Changes are in this tab only. <button data-action="retry">Retry save</button> or <button data-action="export">Export meet</button>';
    $('#warning').hidden=false;
    return false;
  }
}
function notify(text){
  clearTimeout(statusTimer);
  $('#message').textContent=text;
  statusTimer=setTimeout(()=>$('#message').textContent='',8000);
}
function entryByID(id){
  return [...document.querySelectorAll('#pool [data-action="edit"],#changes [data-action="edit"]')].find(btn=>btn.dataset.id===id&&btn.getClientRects().length);
}
function reveal(id,forcedHeat){
  const e=current(id);
  if(e)state.view.event=e.event_id;
  const h=forcedHeat||e?.heat||e?.prior_heat||activeHeat();
  state.view.heats[state.view.event]=Math.min(h,heatCount(working()));
  latest=id;
  render();
  const target=entryByID(id)||$('#events [aria-pressed="true"]');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
}
function checkpoint(label,id,replace=false){
  const event=state.view.event;
  return replace ? {label,id,event,replace,data:state.data,drafts:state.drafts,view:structuredClone(state.view)} :
    {label,id,event,entries:structuredClone(working()),heat:current(id)?.heat||activeHeat()};
}
function commit(label,id,change,forcedHeat){
  closePanel();
  state.past.push(checkpoint(label,id));state.past=state.past.slice(-60);state.future=[];
  change();
  reveal(id,forcedHeat);
  persist();
  notify(label);
}
function restore(back){
  const stack=back?state.past:state.future;
  const item=stack.pop();
  if(!item)return;
  closePanel();
  const inverse=back?state.future:state.past;
  if(item.replace){
    inverse.push(checkpoint(item.label,null,true));
    state.data=item.data;state.view=item.view;state.drafts=item.drafts;
  }else{
    state.view.event=item.event;
    inverse.push(checkpoint(item.label,item.id));
    const byId=new Map(item.entries.map(e=>[e.entry_id,e]));
    state.data.entries=state.data.entries.map(e=>byId.get(e.entry_id)||e);
  }
  reveal(item.id,item.heat);
  persist();
  notify((back?'Undid · ':'Redid · ')+item.label);
}
function historyControls(){
  for(const [name,stack] of [['Undo',state.past],['Redo',state.future]]){
    const btn=$('#'+name.toLowerCase());
    btn.disabled=!stack.length;
    btn.title=name+(stack.length?' · '+stack.at(-1).label:'');
    btn.setAttribute('aria-label',btn.title);
  }
}
function heatTabs(total,selected,action){
  return sequence(total).map(i=>'<button data-action="'+action+'" data-heat="'+i+'" aria-pressed="'+(i===selected)+'">Heat '+i+'</button>').join('');
}
function player(e){
  return '<span class="player"><strong>'+esc(e.name)+'</strong><span class="identity"><span>'+esc(e.swimmer_id)+'</span> · '+esc(e.team)+'</span></span>';
}
function valueCell(e){
  const draft=Object.hasOwn(state.drafts,e.entry_id);
  const changed=e.seed_time!==original(e).seed_time;
  return '<span class="value"><span class="clock'+(e.seed_time?'':' nt')+'">'+esc(clock(e))+'</span>'+
   (draft?'<strong class="pending">Draft</strong>':changed?'<span class="updated">Corrected</span>':'')+'</span>';
}
function laneRow(list,h,l){
  const athlete=atLane(list,h,l), mark=list.find(e=>!active(e)&&e.prior_heat===h&&e.prior_lane===l);
  const e=athlete||mark;
  const number='<span class="block"><span class="reader">Heat '+h+' · Lane </span>'+l+'</span>';
  const hint='Heat '+h+' · Lane '+l;
  const start='<li class="lane'+(athlete?'':mark?' scratched':' empty')+(e&&latest===e.entry_id?' latest':'')+'">';
  if(!e)return start+'<button class="row" data-action="fill" data-heat="'+h+'" data-lane="'+l+'" >'+number+'<span class="player">Vacant</span><span class="fill">Fill lane</span>'+icon('right')+'</button></li>';
  return start+'<button class="row" data-action="edit" '+attr(e)+' >'+number+player(e)+
    (athlete?valueCell(e):'<span class="value"><strong>Scratched</strong><span>Vacant</span></span>')+
    '<span class="reader"> Edit entry</span><span class="go">'+icon('right')+'</span><span class="pencil">'+icon('edit')+'</span></button>'+
    (athlete?'<button class="quick" data-action="move" '+attr(e)+' aria-label="Move or swap '+esc(label(e))+' · '+hint+'" title="Move or swap lanes">'+icon('swap')+'</button>':'')+'</li>';
}
function heatCard(list,h){
  const count=list.filter(e=>e.heat===h).length;
  return '<section class="heat'+(activeHeat()===h?' current':'')+'" aria-labelledby="heat-'+h+'"><div class="heat-title"><h2 id="heat-'+h+'">Heat '+h+'</h2>'+
    '<span class="rope" aria-hidden="true"></span><span>'+count+' swimmer'+(count===1?'':'s')+'</span></div>'+
    '<div class="columns" aria-hidden="true"><span>Lane</span><span>Swimmer</span><span>Seed time</span></div>'+
    '<ol>'+sequence(club.lanes).map(l=>laneRow(list,h,l)).join('')+'</ol></section>';
}
function render(){
  const list=working(),total=heatCount(list);
  const roster=list.filter(e=>!e.heat),scratchCount=roster.filter(e=>!active(e)).length;
  $('#events').innerHTML=club.events.map(event=>{
    const here=state.view.event===event.id, dirty=inEvent(state.data,event.id).some(e=>Object.hasOwn(state.drafts,e.entry_id));
    return '<button data-action="event" data-event="'+event.id+'" aria-pressed="'+here+'">'+esc(event.name)+(dirty?'<span class="draft-mark" title="Draft time"> •</span>':'')+'</button>';
  }).join('');
  $('#heats').innerHTML=heatTabs(total,activeHeat(),'heat');
  $('#entries').innerHTML=icon('entries')+'Entries <span>'+list.length+'</span>';
  board.innerHTML=sequence(total).map(h=>heatCard(list,h)).join('');
  $('#changes').innerHTML=roster.length?'<h2>'+[scratchCount?scratchCount+' scratched':'',roster.length>scratchCount?(roster.length-scratchCount)+' unassigned':''].filter(Boolean).join(' · ')+'</h2><div class="offDeck">'+roster.map(e=>entryButton(e,'edit')).join('')+'</div>':'';
  historyControls();
}
function entryButton(e,action){
  return '<button class="item" data-action="'+action+'" '+attr(e)+'>'+player(e)+'<span class="value"><strong>'+esc(clock(e))+'</strong><span class="'+(active(e)?'':'sc')+'">'+esc(active(e)?position(e):'Scratched'+(e.prior_heat?' · H'+e.prior_heat+' L'+e.prior_lane:''))+'</span></span>'+icon('right')+'</button>';
}
function show(title,html,back='',context=''){
  if(!panel.open)focusBefore=document.activeElement;
  panel.innerHTML='<div class="dialog-head">'+(back?'<button class="close" data-action="'+back+'" aria-label="Back">'+icon('left')+'</button>':'')+
    '<div><h2 id="heading" tabindex="-1">'+esc(title)+'</h2>'+(context?'<div class="context">'+esc(context)+'</div>':'')+
    '</div><button class="close" data-action="close" aria-label="Close">'+icon('close')+'</button></div>'+html;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('#heading').focus({preventScroll:true});
}
function closePanel(){
  if(!panel.open)return;
  const editor=state.view.editor;
  panel.close();
  state.view.editor=null;
  if(editor){
    render();persist();
    (entryByID(editor)||$('#entries')).focus({preventScroll:true});
  }else if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
  previousList=null;
}
function roster(){
  state.view.editor=null;
  const list=working().sort((a,b)=>Number(active(a))-Number(active(b))||byLane(a,b));
  show('Entries · '+list.length,'<div class="list">'+list.map(e=>entryButton(e,'edit')).join('')+'</div>','',eventName(state.view.event));
  if(previousList) {
    const {y,id}=previousList;
    panel.scrollTop=y;
    [...panel.querySelectorAll('[data-id]')].find(b=>b.dataset.id===id)?.focus({preventScroll:true});
  }
  previousList=null;
  persist();
}
function editor(id){
  const e=current(id);
  state.view.editor=id;
  const dirty=Object.hasOwn(state.drafts,id), prior=original(e);
  const place=active(e)?position(e):'Scratched · '+previous(e);
  show(e.name,'<div class="inside"><p class="location">'+esc(eventName(e.event_id))+' <b>·</b> '+esc(place)+'</p>'+
    '<form id="form" novalidate><label for="time">Seed time <span>mm:ss.hh</span></label><div class="set-time">'+
    '<input id="time" type="text" placeholder="Unseeded" aria-describedby="tip issue" spellcheck="false" autocapitalize="off" autocomplete="off" value="'+esc(state.drafts[id]??e.seed_time)+'">'+
    '<button class="primary" type="submit">Save time</button></div>'+
    '<p id="issue" role="alert"></p><p class="hint" id="tip">Leave blank for unseeded. Lanes stay in place.</p>'+
    '<div id="draft"'+(dirty?'':' hidden')+'><span>Draft · current '+esc(clock(e))+'</span><button type="button" data-action="discard">Discard draft</button></div></form>'+
    '<div class="edit-tools">'+
    (active(e)?'<button data-action="move" '+attr(e)+'>'+icon('swap')+(e.heat?'Move or swap':'Assign lane')+'</button><button class="sc" data-action="scratch" '+attr(e)+'>'+icon('scratch')+'Scratch</button>':
    '<button data-action="reinstate" '+attr(e)+'>'+icon('undo')+'Restore entry</button>'+
    (e.prior_heat&&!atLane(working(),e.prior_heat,e.prior_lane)?'<button data-action="fill" data-heat="'+e.prior_heat+'" data-lane="'+e.prior_lane+'">Fill vacant lane</button>':''))+
    '</div><div class="original">Starting time <b>'+esc(clock(prior))+'</b> · '+esc(prior.entry_id)+'</div></div>',previousList?'entries':'',e.swimmer_id+' · '+e.team);
  const input=$('#time');
  if(!small() && matchMedia('(pointer:fine)').matches){input.focus();input.select()}
  input.oninput=()=>{
    if(input.value===e.seed_time)delete state.drafts[id];
    else state.drafts[id]=input.value;
    $('#issue').textContent='';
    input.removeAttribute('aria-invalid');
    $('#draft').hidden=!Object.hasOwn(state.drafts,id);
    if(!persist())$('#issue').textContent='Draft is in this tab only. Try saving again.';
  };
  $('#form').onsubmit=event=>{
    event.preventDefault();
    const time=input.value;
    if(!validTime(time)){
      $('#issue').textContent='Use mm:ss.hh, for example 00:32.40. Seconds must be 00–59.';
      input.setAttribute('aria-invalid','true');input.focus();return;
    }
    delete state.drafts[id];
    if(time===e.seed_time){closePanel();return}
    commit(label(e)+' · '+clock(e)+' → '+(time||'Unseeded'),id,()=>e.seed_time=time);
  };
  persist();
}
function lanePicker(id,heat){
  const e=current(id), list=working();
  activePick={id,heat};
  const options=sequence(club.lanes).map(l=>{
    const target=atLane(list,heat,l);
    const same=target===e;
    return '<button class="item destination" data-action="assign" '+attr(e)+' data-heat="'+heat+'" data-lane="'+l+'"'+(same?' disabled':'')+'><span class="block"><span class="reader">Lane </span>'+l+'</span>'+
      (target?player(target):'<span class="player">Vacant</span>')+'<strong>'+(same?'Here':target?'Swap':'Move')+'</strong></button>';
  }).join('');
  show('Move or swap','<div class="picker">'+heatTabs(heatCount(list),heat,'pick')+'</div><div class="list">'+options+'</div>',
    state.view.editor?'back-edit':'',label(e)+' · '+position(e));
}
function fill(h,l){
  activePick={heat:h,lane:l};
  const list=working().filter(active).sort(byLane);
  show('Fill vacant lane','<div class="list">'+(list.length?list.map(e=>entryButton(e,'to-empty')).join(''):'<p class="inside">Restore a scratched entry to fill this lane.</p>')+'</div>',state.view.editor?'back-edit':'',eventName(state.view.event)+' · Heat '+h+' · Lane '+l);
}
function assign(id,h,l){
  const e=current(id), list=working(), target=atLane(list,h,l);
  const action=label(e)+(target?' ↔ '+label(target):'')+' · Heat '+h+', lane '+l;
  commit(action,id,()=>move(e,list,h,l),h);
}
function reseed(){
  const list=working(),count=list.filter(active).length;
  show('Reseed '+eventName(state.view.event)+'?',
    '<div class="inside"><p>This will replace manual placements for '+count+' active entries in this event. Scratches stay out.</p>'+
    '<p>The fastest six swim in the last heat. Lane order is 3, 4, 2, 5, 1, 6. Unseeded swimmers come last in the ranking.</p>'+
    (list.some(e=>Object.hasOwn(state.drafts,e.entry_id))?'<p class="sc">Draft times are pending. This uses saved seed times.</p>':'')+
    '<div class="buttons"><button data-action="close">Cancel</button><button class="primary" data-action="seed">Reseed event</button></div></div>');
}
function fileMenu(){
  const option=(id,svg,title,desc='',className='',disabled=false)=>'<button class="option '+className+'" data-action="'+id+'"'+(disabled?' disabled':'')+'>'+icon(svg)+'<span><b>'+esc(title)+'</b>'+(desc?'<span>'+esc(desc)+'</span>':'')+'</span></button>';
  show('Meet file','<div class="filelist">'+
    option('export','export','Export meet · JSON','All events, starting entries, lanes, scratches and drafts')+
    option('import','open','Import meet','Continue a JSON file or load entries from CSV')+
    option('csv','csv','Export CSV','All entries with current times and assignments')+
    option('print','print','Print heat sheets','All events · one event per page')+
    (state.future.length?option('redo','redo','Redo',state.future.at(-1).label,'mobile-menu'):'')+
    '</div>', '',club.name+' · Mar 20, 2027');
}
function download(json){
  const name=json?'riverside-meet.json':'riverside-entries.csv';
  const past=state.past.slice(state.past.findLastIndex(a=>a.replace)+1);
  const future=state.future.slice(state.future.findLastIndex(a=>a.replace)+1);
  const contents=json?JSON.stringify({...state.data,drafts:state.drafts,view:state.view,past,future},null,2):toCSV(state.data);
  const url=URL.createObjectURL(new Blob([contents],{type:json?'application/json':'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=name;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  closePanel();
}
function loadMeet(raw){
  const data=checkData(raw);
  const drafts=Object.create(null);
  for(const [id,text] of Object.entries(raw.drafts??{})){
    requireValue(findEntry(data,id)&&typeof text==='string','A draft is missing its entry.');
    drafts[id]=text;
  }
  const view=blankView();
  if(club.events.some(ev=>ev.id===raw.view?.event))view.event=raw.view.event;
  for(const {id} of club.events){
    const heat=raw.view?.heats?.[id];
    if(Number.isInteger(heat)&&heat>0&&heat<=heatCount(inEvent(data,id)))view.heats[id]=heat;
  }
  for(const group of [raw.past||[],raw.future||[]]){
    requireValue(Array.isArray(group),'Check the action history.');
    for(const a of group){
      requireValue(!a.replace&&typeof a.label==='string'&&club.events.some(ev=>ev.id===a.event)&&Array.isArray(a.entries)&&a.entries.every(e=>e.event_id===a.event),'Check the saved actions.');
      checkData({...data,entries:data.entries.filter(e=>e.event_id!==a.event).concat(a.entries)});
    }
  }
  return {data,drafts,view,past:raw.past||[],future:raw.future||[]};
}
async function readFile(file){
  if(!file)return;
  try{
    const text=await file.text();
    const raw=/\.csv$/i.test(file.name)?fromCSV(text):JSON.parse(text);
    candidate=loadMeet(raw);
    const n=candidate.data.entries.length,s=candidate.data.entries.filter(e=>!active(e)).length;
    show('Import meet?','<div class="inside"><p><b>'+esc(file.name)+'</b></p><p>'+n+' entries · '+s+' scratched · '+Object.keys(candidate.drafts).length+' drafts</p><p>This replaces the current meet on this device.</p>'+
      '<div class="buttons"><button data-action="close">Cancel</button><button class="primary" data-action="replace">Import meet</button></div></div>');
  }catch(error){
    candidate=null;
    show('Import failed','<div class="inside"><p role="alert">'+esc(error instanceof SyntaxError?'Choose a valid Heat Sheet JSON file or entries CSV.':error.message)+'</p><p>Your meet is unchanged.</p><button class="primary" data-action="import">Choose another file</button></div>');
  }
}
function replaceMeet(){
  closePanel();
  const previous=checkpoint('Import meet',null,true);
  const history=state.past;
  state=candidate;candidate=null;
  state.past=[...history,previous,...state.past].slice(-60);
  latest=null;
  render();persist();
  $('#file').focus();
  notify('Imported '+state.data.entries.length+' entries');
}
function printSheets(){
  const page=event=>{
    const list=inEvent(state.data,event.id);
    const row=(lane,e,s='')=>'<tr><th scope="row">'+lane+'</th><td>'+esc(e?.name||'Vacant')+'</td><td>'+esc(e?.swimmer_id)+'</td><td>'+esc(e?.team)+'</td><td>'+esc(e?clock(e):'')+'</td><td>'+s+'</td></tr>';
    const table=(caption,rows)=>'<table><caption>'+caption+'</caption><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+rows+'</tbody></table>';
    const other=list.filter(e=>!e.heat && (!e.prior_heat || atLane(list,e.prior_heat,e.prior_lane) || e!==list.find(v=>!active(v)&&v.prior_heat===e.prior_heat&&v.prior_lane===e.prior_lane)));
    const heats=sequence(heatCount(list)).map(h=>table('Heat '+h,sequence(club.lanes).map(l=>{
      const athlete=atLane(list,h,l);
      const vacant=list.find(e=>e.prior_heat===h&&e.prior_lane===l&&!active(e));
      return row(l,athlete||vacant,athlete?'':vacant?'Scratched · vacant':'Open');
    }).join(''))).join('');
    const extra=other.length?table('Scratches &amp; unassigned',other.map(e=>row(e.prior_heat?'H'+e.prior_heat+' / L'+e.prior_lane:'—',e,active(e)?'Unassigned':'Scratched')).join('')):'';
    return '<section><div class="print-top"><strong>'+esc(club.name)+'</strong><span>March 20, 2027</span></div><h2>'+esc(event.name)+'</h2>'+heats+extra+'</section>';
  };
  $('#sheets').innerHTML=club.events.map(page).join('');
}
window.addEventListener('beforeprint',printSheets);
function printAll(){
  closePanel();printSheets();window.print();
}
document.addEventListener('click',ev=>{
  const button=ev.target.closest('button[data-action]');
  if(!button||!state||button.disabled)return;
  const {action,id,event,heat,lane}=button.dataset;
  const entry=current(id);
  switch(action){
    case 'event':
      if(state.view.event!==event){state.view.event=event;latest=null;render();persist();$('#message').textContent=''}
      $('#events [aria-pressed="true"]').focus({preventScroll:true});break;
    case 'heat':
      state.view.heats[state.view.event]=Number(heat);render();persist();
      $('#heats [aria-pressed="true"]').focus({preventScroll:true});break;
    case 'edit':
      if(panel.open)previousList={id,y:panel.scrollTop};
      editor(id);break;
    case 'entries':roster();break;
    case 'move':lanePicker(id,entry.heat||activeHeat());break;
    case 'pick':lanePicker(activePick.id,Number(heat));$('#panel .picker [aria-pressed="true"]').focus({preventScroll:true});break;
    case 'assign':assign(id,Number(heat),Number(lane));break;
    case 'fill':fill(Number(heat),Number(lane));break;
    case 'to-empty':assign(id,activePick.heat,activePick.lane);break;
    case 'back-edit':editor(state.view.editor);break;
    case 'discard':delete state.drafts[state.view.editor];editor(state.view.editor);$('#time').focus();break;
    case 'scratch':
      commit('Scratched '+label(entry)+' · '+position(entry),id,()=>scratch(entry));break;
    case 'reinstate':
      commit('Restored '+label(entry),id,()=>reinstate(entry,working()));break;
    case 'undo':restore(true);break;
    case 'redo':restore(false);break;
    case 'reseed':reseed();break;
    case 'seed':{
      const before=working(), after=structuredClone(before);seed(after);
      if(after.every((e,i)=>e.heat===before[i].heat&&e.lane===before[i].lane)){
        closePanel();notify('Already seeded · '+eventName(state.view.event));
      }else commit('Reseeded '+eventName(state.view.event),null,()=>seed(working()));
      break;
    }
    case 'file':fileMenu();break;
    case 'export':download(true);break;
    case 'csv':download(false);break;
    case 'import':$('#import').click();break;
    case 'replace':replaceMeet();break;
    case 'print':printAll();break;
    case 'close':closePanel();break;
    case 'retry':persist();break;
  }
});
$('#import').onchange=ev=>{readFile(ev.target.files[0]);ev.target.value=''};
panel.addEventListener('cancel',ev=>{ev.preventDefault();closePanel()});
panel.addEventListener('click',ev=>{
  if(ev.target!==panel)return;
  const b=panel.getBoundingClientRect();
  if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)closePanel();
});
document.addEventListener('keydown',ev=>{
  if(!state||ev.isComposing||panel.open||ev.target.matches('input,textarea,[contenteditable]'))return;
  const k=ev.key.toLowerCase();
  if((ev.ctrlKey||ev.metaKey)&&!ev.altKey&&(k==='z'||k==='y')){
    ev.preventDefault();restore(k==='z'&&!ev.shiftKey);return;
  }
  const card=ev.target.closest('.heat'),lane=ev.target.closest('.lane');
  if(!card||!lane||!k.startsWith('arrow'))return;
  const offset=['arrowup','arrowleft'].includes(k)?-1:1;
  const index=[...card.querySelectorAll('li')].indexOf(lane);
  const side=k==='arrowleft'||k==='arrowright';
  const chosen=side?[...board.children][[...board.children].indexOf(card)+offset]:card;
  const row=chosen?.querySelectorAll('.row')[index+(side?0:offset)];
  if(row){
    ev.preventDefault();
    if(small()&&side){
      const h=[...board.children].indexOf(chosen)+1;
      state.view.heats[state.view.event]=h;render();persist();
      board.querySelectorAll('.current .row')[index].focus();
    }else row.focus();
  }
});
async function start(){
  const [meet,entries]=await Promise.all([fetch('./meet.json').then(r=>r.json()),fetch('./entries.csv').then(r=>r.text())]);
  club=meet;
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  state=saved||{data:fromCSV(entries),view:blankView(),drafts:Object.create(null),past:[],future:[]};
  $('#undo').innerHTML=icon('undo')+'<span>Undo</span>';
  $('#redo').innerHTML=icon('redo');
  $('#print').innerHTML=icon('print')+'Print';
  $('#file').innerHTML='<span class="long">Meet file</span><span class="short">File</span>'+icon('down');
  $('#seed').innerHTML=icon('seed')+'Reseed';
  render();persist();
  if(state.view.editor)editor(state.view.editor);
}
start().catch(error=>{$('#warning').hidden=false;$('#warning').textContent='Could not open the meet. '+error.message});
