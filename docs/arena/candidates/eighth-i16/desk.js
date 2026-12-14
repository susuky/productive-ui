'use strict';
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const storeKey = 'cue-desk:' + new URL('.', location.href).pathname;
const phone = matchMedia('(max-width:840px)');
const glyphs = {
  play:'<path d="M5 3Q5 1 7 2L21 11Q22 12 21 13L7 22Q5 23 5 21Z" fill="currentColor" stroke="none"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  sheet:'<path d="M3 5h2M9 5h12M3 12h2M9 12h12M3 19h2M9 19h12"/>',
  down:'<path d="M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5"/>',
  folder:'<path d="M3 19V5q0-1 1-1h5l2.5 3H20q1 0 1 1v2H7L3 19h16l3-9h-1"/>',
  edit:'<path d="m4 15 12.5-12.5q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5"/>',
  move:'<path d="M7 20V4m-5 5 5-5 5 5m5-5v16m-5-5 5 5 5-5"/>',
  undo:'<path d="M4 5v7h7M4 12l5-5c6-5 15 1 11 9-1.5 3-5 4-8 4"/>',
  redo:'<path d="M20 5v7h-7m7 0-5-5C9 2 0 8 4 16c1.5 3 5 4 8 4"/>',
  note:'<path d="M4 3h16v12l-6 6H4zm10 18v-6h6M8 8h8M8 12h5"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="2.7"/>',
  saved:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  x:'<path d="m5 5 14 14M19 5 5 19"/>',
  LX:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  SND:'<path d="M2 10v4M7 6v12M12 2v20M17 7v10m5-7v4"/>',
  FLY:'<path d="M3 3h18M7 3v5m10-5v5M5 15l7-7 7 7m-14 6 7-7 7 7"/>'
};
function icon(key, size=18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${glyphs[key]||''}</svg>`;
}
all('i[data-icon]').forEach(i=>i.innerHTML = icon(i.dataset.icon, i.dataset.icon==='play'?27:18));

// A lighting beam, a waveform and a hanging fly system share the same drafting grid.
function drawInstrument(department){
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const art = {
    LX:`<path d="M118 34L161 59 137 115C137 124 17 124 17 115Z" stroke="none" fill="url(#light)"/>
      ${repeat(15,n=>`<path opacity="${n%2?.2:.46}" d="M${118+n*3.07} ${34+n*1.79} L${17+n*8.57} ${115+Math.sin(n*Math.PI/14)*6.7}"/>`)}
      <ellipse cx="77" cy="115" rx="60" ry="7" opacity=".6"/>
      <g transform="translate(146,35) rotate(30)">
       <path d="M-25-21h50v25h-50zm-5 1v19m60-19v19m-51 6-5 8h52l-5-8M-14-21v-7h28v7M-8-28v-23M8-28v-23" stroke-width="1.8"/>
       ${repeat(8,n=>`<path opacity=".65" d="M${5*n-18} -16v15"/>`)}
       <circle cx="0" cy="-9" r="5" fill="currentColor"/>
     </g>`,
    SND:repeat(38,n=>{
      const h=4+Math.abs(Math.sin(n*.49)+Math.cos(n*.77)*.6)*(12+24*Math.sin(n*.085));
      return `<path opacity="${.5+.46*Math.sin(n*.09)}" stroke-width="3" d="M${n*5+9} ${62-h}v${2*h}"/>`;
    }),
    FLY:`<path d="M42 0V33H165V0 M35 33h137 M35 38h137 M100 106V63 m-13 14 13-14 13 14" stroke-width="2"/>
      ${repeat(14,n=>`<path opacity="${n<6||n>7?.7:.2}" d="M${n*9+45} 40v${n===6||n===7?6:68-Math.sin(n*.24)*36}l-5 6 -4 -6"/>`)}
      <path opacity=".4" d="M28 116H182"/>`
  };
  return `<svg viewBox="0 0 205 132" fill="none" stroke="currentColor" aria-hidden="true">
    <defs><linearGradient id="light" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".58"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path opacity=".18" stroke-dasharray="2 5" d="M1 28h200M1 108h200M28 1v130M178 1v130"/>
    <path opacity=".56" d="M23 28h10m-5-5v10m145 75h10m-5-5v10"/>
    ${art[department]||''}</svg>`;
}

let state, opener, editTarget, moveTarget;
const cue = id => state.cues.find(c=>c.id===id);
const order = id => state.cues.findIndex(c=>c.id===id);
const ordinal = n => String(n+1).padStart(2,'0');
const label = c => c.department+' '+ c.number;
const context = c => 'Scene '+c.scene+' · '+ordinal(order(c.id))+'/'+state.cues.length;
const say = text => $('announce').textContent = text;
const savedText = value => { $('saved').innerHTML = value ? icon('saved',17)+'<span>Saved locally</span>' : ''; };
const activeDialog = () => document.querySelector('dialog[open]');
function persist(){
  try{
    localStorage.setItem(storeKey, JSON.stringify(state));
    $('problem').hidden=true;
    savedText(true);
  }catch{
    savedText(false);
    $('problem').innerHTML='Local save failed. Download the show to keep your work. <button data-action="retry">Retry</button>';
    $('problem').hidden=false;
  }
}

// Every command owns just its own fields. The playhead always refers to a cue ID.
function apply(command, reverse){
  const {kind,id}=command;
  if(kind==='call'){
    state.nextCueId=reverse?id:command.next;
    if(!command.recalled){
      if(reverse) state.calledCueIds=state.calledCueIds.filter(x=>x!==id);
      else state.calledCueIds.push(id);
    }
  }else if(kind==='jump') state.nextCueId=reverse?command.previous:id;
  else if(kind==='edit') Object.assign(cue(id),reverse?command.before:command.after);
  else if(kind==='move'){
    const [moved]=state.cues.splice(order(id),1);
    state.cues.splice(reverse?command.from:command.to,0,moved);
  }
}
function describe(command){
  if(!command) return '';
  return ({call:'call ',jump:'set next to ',edit:'edit ',move:'move '})[command.kind]+label(cue(command.id));
}
function commit(command){
  apply(command,false);
  state.history.push(command);
  state.redo=[];
  finish(command);
}
function replay(reverse){
  const from=reverse?state.history:state.redo;
  if(!from.length) return;
  const command=from.pop();
  apply(command,reverse);
  (reverse?state.redo:state.history).push(command);
  finish(command,reverse?'Undo':'Redo');
}
function finish(command,how=''){
  const running=['call','jump'].includes(command.kind);
  const target=running?state.nextCueId:command.id;
  const isRedo=document.activeElement.dataset.action==='redo';
  const isUndo=document.activeElement.dataset.action==='undo';
  persist();
  render(target||command.id);
  if(running) $('readout').scrollTop=0;
  if(!how && command.kind==='jump') setView(false);
  const focusLost=isRedo&&!state.redo.length||isUndo&&!state.history.length;
  if(!activeDialog() && (focusLost||running&&!how)){
    const candidates=[$('go'),...all('.undo,.redo'),$('search')];
    candidates.find(el=>el.offsetWidth&&!el.disabled&&!el.hidden)?.focus({preventScroll:true});
  }
  const called=cue(state.nextCueId);
  say([how,describe(command),called?'Next '+label(called):'End of sheet'].filter(Boolean).join('. '));
}
function go(){
  if(!state.nextCueId||activeDialog()||document.body.classList.contains('browsing')&&phone.matches) return;
  const id=state.nextCueId;
  commit({kind:'call',id,next:state.cues[order(id)+1]?.id??null,recalled:state.calledCueIds.includes(id)});
}
function setView(browsing){
  document.body.classList.toggle('browsing',browsing);
  $('switch').innerHTML=icon(browsing?'play':'sheet',16)+(browsing?'Call':'Sheet');
  $('switch').setAttribute('aria-controls',browsing?'desk':'sheet');
  if(browsing) reveal(state.nextCueId);
}
function reveal(id){
  const row=all('.sheet-row').find(item=>item.dataset.id===id);
  if(!row?.offsetWidth) return;
  const list=$('list');
  const bounds=list.getBoundingClientRect(),rect=row.getBoundingClientRect();
  if(rect.top<bounds.top+32 || rect.bottom>bounds.bottom-5)
    list.scrollTop+=rect.top-bounds.top-Math.round(bounds.height*.28);
}
function render(target){
  const current=cue(state.nextCueId);
  const next=current && state.cues[order(current.id)+1];
  $('desk').classList.toggle('finished',!current);
  $('end-choice').hidden=!!current;
  $('status').textContent=current?'Standby':'End of sheet';
  $('context').textContent=current?context(current):state.calledCueIds.length+' / '+state.cues.length+' called';
  $('edit-current').hidden=$('script').hidden=$('preview').hidden=!current;
  $('call-name').textContent=current?label(current):'End of running order';
  $('hero').dataset.dept=current?.department||'';
  $('hero').toggleAttribute('data-long',!!current&&label(current).length>=7);
  $('instrument').innerHTML=current?drawInstrument(current.department):'';
  if(current){
    $('edit-current').dataset.id=current.id;
    $('trigger').textContent=current.trigger;
    $('action').textContent=current.action;
    $('note').textContent=current.note;
    $('notebox').hidden=!current.note;
    $('after').hidden=$('edit-following').hidden=!next;
    $('after-scene').textContent=next?context(next):'End of sheet';
    if(next){
      $('after').dataset.dept=next.department;
      $('after-name').textContent=label(next);
      $('after-trigger').textContent=next.trigger;
      $('after-action').textContent=next.action;
      $('edit-following').dataset.id=next.id;
    }
  }
  $('go').disabled=!current;
  $('go').title=current?'Call '+label(current)+' (G)':'End of sheet';
  all('.undo,.redo').forEach(btn=>{
    const undo=btn.dataset.action==='undo';
    const command=(undo?state.history:state.redo).at(-1);
    btn.disabled=!command;
    btn.hidden=!undo&&!command;
    btn.title=(undo?'Undo':'Redo')+(command?' '+describe(command):'');
    btn.setAttribute('aria-label',btn.title);
  });
  renderList();
  reveal(target);
}
function renderList(){
  const list=$('list'),scroll=list.scrollTop;
  const query=$('search').value.trim().toLowerCase();
  const dept=$('dept').value;
  const fragment=document.createDocumentFragment();
  let scene=null, count=0;
  state.cues.forEach((c,index)=>{
    const text=[c.id,'Scene '+c.scene,label(c),c.trigger,c.action,c.note].join(' ').toLowerCase();
    if((dept&&c.department!==dept)||!text.includes(query)) return;
    count++;
    if(scene!==c.scene){
      scene=c.scene;
      const divider=document.createElement('div');
      divider.className='scene';
      divider.setAttribute('role','presentation');
      divider.textContent='Scene '+scene;
      fragment.append(divider);
    }
    const called=state.calledCueIds.includes(c.id),current=state.nextCueId===c.id;
    const row=document.createElement('div');
    row.className='sheet-row'+(current?' current':'')+(called?' called':'');
    row.setAttribute('role','listitem');
    if(current) row.setAttribute('aria-current','step');
    row.dataset.id=c.id;
    row.dataset.dept=c.department;
    row.title=c.id+' · Scene '+c.scene+(called?' · Called':'');
    row.innerHTML=`
      <div class="index">${called?icon('check',16):current?icon('play',14):''}${ordinal(index)}<span class="sr-only">${called?' called':''}</span></div>
      <div class="cue">${['LX','SND','FLY'].includes(c.department)?icon(c.department,18):''}<span></span></div>
      <p class="trig"></p><p class="act"></p>
      <div class="actions">
        <button data-action="next" class="next">${current?'Next':'Set next'}</button>
        <button data-action="edit">${icon('edit')}</button>
        <button data-action="move">${icon('move')}</button>
      </div>`;
    row.querySelector('.cue span').textContent=label(c);
    row.querySelector('.trig').textContent=c.trigger;
    row.querySelector('.act').textContent=c.action;
    row.querySelectorAll('button').forEach(button=>{
      const name={next:current?'Next • Show':'Set next to',edit:'Edit',move:'Move'}[button.dataset.action]+' '+label(c);
      button.title=name+' · '+c.id;
      button.setAttribute('aria-label',name);
      button.dataset.id=c.id;
    });
    fragment.append(row);
  });
  $('total').textContent=dept||query?count+' of '+state.cues.length:state.calledCueIds.length+' / '+state.cues.length+' called';
  if(!count){
    const empty=document.createElement('div');
    empty.className='empty';
    empty.setAttribute('role','listitem');
    empty.innerHTML='No matching cues <button class="btn" data-action="clear">Clear filters</button>';
    fragment.append(empty);
  }
  list.replaceChildren(fragment);
  list.scrollTop=scroll;
}

const fields=['trigger','action','note'];
const form=$('edit-form');
const drafts=new Map();
const values=()=>Object.fromEntries(fields.map(k=>[k,form.elements[k].value]));
function openEditor(btn){
  opener=btn;
  editTarget=btn.dataset.id;
  const c=cue(editTarget), initial=drafts.get(c.id)||c;
  $('edit-title').textContent='Edit '+label(c);
  $('details').textContent=c.id+' · Scene '+c.scene;
  $('move-edit').dataset.id=c.id;
  fields.forEach(k=>form.elements[k].value=initial[k]);
  $('editor').showModal();
  if(!phone.matches) form.elements.trigger.focus();
}
function returnFocus(){
  if(!opener||activeDialog()) return;
  const replacement=opener.isConnected?opener:all('.actions button').find(btn=>
    btn.dataset.id===opener.dataset.id && btn.dataset.action===opener.dataset.action);
  const destination=replacement?.offsetWidth?replacement:$('search');
  destination.focus({preventScroll:true});
  if(replacement) reveal(replacement.dataset.id);
  opener=null;
}
function leaveEditor(keep){
  if(keep) drafts.set(editTarget,values());
  else drafts.delete(editTarget);
  $('editor').close();
  returnFocus();
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  const c=cue(editTarget),after=values();
  const before=Object.fromEntries(fields.map(k=>[k,c[k]]));
  if(fields.some(k=>before[k]!==after[k])) commit({kind:'edit',id:c.id,before,after});
  leaveEditor(false);
});
$('editor').addEventListener('cancel',e=>{e.preventDefault();leaveEditor(true)});
function openMove(btn){
  if(!$('editor').open) opener=btn;
  moveTarget=btn.dataset.id;
  const c=cue(moveTarget);
  $('move-title').textContent='Move '+label(c);
  $('moving').textContent=c.id+' · Scene '+c.scene+' · '+c.trigger;
  const dest=$('destination');
  const start=order(c.id);
  dest.replaceChildren(...state.cues.map((other,i)=>
    new Option(ordinal(i)+(i===start?' · Current position':(i<start?' · Before ':' · After ')+label(other)),String(i))));
  dest.value=String(start);
  showNeighbors();
  $('mover').showModal();
  if(!phone.matches) dest.focus();
}
function showNeighbors(){
  const others=state.cues.filter(c=>c.id!==moveTarget);
  const slot=Number($('destination').value);
  $('earlier').disabled=slot===0;
  $('later').disabled=slot===others.length;
  $('neighbors').replaceChildren(...[others[slot-1],others[slot]].map((c,i)=>{
    const row=document.createElement('p');
    row.innerHTML='<span>'+(i?'Next':'Prior')+'</span>';
    row.append(c?label(c)+' · '+c.trigger:(i?'End of sheet':'Start of sheet'));
    return row;
  }));
}
$('destination').addEventListener('change',showNeighbors);
for(const [id,step] of [['earlier',-1],['later',1]]){
  $(id).addEventListener('click',()=>{
    $('destination').selectedIndex+=step;
    showNeighbors();
    if($(id).disabled) $('destination').focus();
  });
}
$('mover').addEventListener('close',returnFocus);
$('move-form').addEventListener('submit',e=>{
  e.preventDefault();
  const from=order(moveTarget),to=Number($('destination').value);
  if(from!==to) commit({kind:'move',id:moveTarget,from,to});
  $('mover').close();
});

function resetFilters(){
  $('search').value='';
  $('dept').value='';
  $('list').scrollTop=0;
  renderList();
}
function install(data){
  state=data;
  state.redo??=[];
  drafts.clear();
  $('title').textContent=state.show.title;
  document.title=state.show.title+' · Cue desk';
  $('revision').textContent=state.show.revision;
  $('dept').replaceChildren(new Option('All depts',''),...[...new Set(state.cues.map(c=>c.department))].map(d=>new Option(d,d)));
  $('dept').value=$('search').value='';
  $('list').scrollTop=$('readout').scrollTop=0;
  setView(false);
  render(state.nextCueId||state.cues.at(-1)?.id);
  persist();
}
function download(csv=false){
  const cols=['id','scene','department','number','trigger','action','note'];
  const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
  const content=csv?[cols.join(','),...state.cues.map(c=>cols.map(k=>quote(c[k])).join(','))].join('\r\n')+'\r\n':JSON.stringify(state,null,2);
  const blob=new Blob([content],{type:csv?'text/csv;charset=utf-8':'application/json'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=state.show.title+(csv?' - Cue sheet.csv':' - Show.json');
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  if($('transfer').open) $('transfer').close();
}
$('files').addEventListener('click',()=>{
  $('file-error').hidden=true;
  $('file-show').textContent=state.show.title+' · '+state.show.revision+' · '+state.cues.length+' cues';
  $('transfer').showModal();
});
$('open').addEventListener('click',()=>$('upload').click());
$('upload').addEventListener('change',async e=>{
  const file=e.target.files[0];
  if(!file) return;
  e.target.value='';
  try{
    const data=JSON.parse(await file.text());
    const ids=new Set(data.cues.map(c=>c.id));
    if(!data.show.title||!ids.size||ids.size!==data.cues.length||
      !data.cues.every(c=>['id','scene','department','number',...fields].every(k=>typeof c[k]==='string'))||
      (data.nextCueId!==null&&!ids.has(data.nextCueId))||
      !data.calledCueIds.every(id=>ids.has(id))||
      ![...data.history,...(data.redo||[])].every(h=>ids.has(h.id)&&['edit','move','call','jump'].includes(h.kind)))
      throw Error('Invalid show');
    install(data);
    $('transfer').close();
    say('Opened '+state.show.title);
  }catch{
    $('file-error').textContent='Could not open this file. Choose a show JSON with its cue list and history.';
    $('file-error').hidden=false;
  }
});
$('return-sheet').addEventListener('click',()=>{
  setView(true);
  if(!phone.matches) $('search').focus();
});
$('go').addEventListener('click',go);
$('switch').addEventListener('click',()=>setView(!document.body.classList.contains('browsing')));
$('search').addEventListener('input',()=>{$('list').scrollTop=0;renderList()});
$('dept').addEventListener('change',()=>{$('list').scrollTop=0;renderList()});
document.addEventListener('click',event=>{
  const btn=event.target.closest('button[data-action]');
  if(!btn) return;
  switch(btn.dataset.action){
    case 'undo': replay(true); break;
    case 'redo': replay(false); break;
    case 'edit': openEditor(btn); break;
    case 'next':
      if(btn.dataset.id!==state.nextCueId) commit({kind:'jump',id:btn.dataset.id,previous:state.nextCueId});
      else{setView(false);$('go').focus();}
      break;
    case 'move': openMove(btn); break;
    case 'download': download(); break;
    case 'csv': download(true); break;
    case 'retry': persist(); break;
    case 'clear': resetFilters(); $('search').focus(); break;
    case 'cancel': leaveEditor(false); break;
    case 'close': {
      const dialog=btn.closest('dialog');
      if(dialog===$('editor')) leaveEditor(true);
      else dialog.close();
      break;
    }
  }
});
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||e.altKey||e.target.isContentEditable||
    e.target.closest('input,select,textarea,dialog')||activeDialog()) return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();
    if(!e.repeat) replay(!e.shiftKey);
    return;
  }
  if(e.ctrlKey||e.metaKey||e.shiftKey) return;
  if(e.key.toLowerCase()==='g'){
    e.preventDefault();
    if(!e.repeat) go();
  }
  if(e.key==='Enter'&&e.target===$('go')&&e.repeat) e.preventDefault();
  if(e.key==='Escape'&&phone.matches) setView(false);
});
(async()=>{
  let saved;
  try{saved=localStorage.getItem(storeKey)}catch{}
  install(saved?JSON.parse(saved):await (await fetch('./show.json')).json());
})().catch(()=>{
  $('problem').textContent='Could not load the sheet. Open a show JSON from Files.';
  $('problem').hidden=false;
});
