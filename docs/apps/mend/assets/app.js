const clockFormat=new Intl.DateTimeFormat(navigator.language,{hour:'numeric',minute:'2-digit'});
function clockParts(value){const [hour,minute]=value.split(':').map(Number);return clockFormat.formatToParts(new Date(2026,11,5,hour,minute));}
function clockText(value){return clockParts(value).map(part=>part.value).join('');}
function clockMarkup(value){return clockParts(value).map(part=>part.type==='dayPeriod'?'<small class="day-period">'+esc(part.value)+'</small>':esc(part.value)).join('');}
const PEOPLE=[{id:'p1',name:'Priya Shah',initials:'PS',skill:'Electronics & small appliances'},{id:'p2',name:'Tom Bennett',initials:'TB',skill:'Cycles & mechanical repairs'},{id:'p3',name:'Marta Silva',initials:'MS',skill:'Textiles & sewing'},{id:'p4',name:'Elliot Green',initials:'EG',skill:'Woodwork & general repairs'}];
const SEED=[{"id":"s1","title":"Toasters & kettles","category":"Electrical","station":"Workbench 1","start":"09:30","end":"10:45","volunteers":["p1"],"notes":"Bring the multimeter and spare fuses."},{"id":"s2","title":"Clothes worth keeping","category":"Textiles","station":"Sewing corner","start":"10:00","end":"11:30","volunteers":["p3","p1"],"notes":"Two sewing machines ready. Hand-sewing kits on the shelf."},{"id":"s3","title":"Bikes back on the road","category":"Cycles","station":"Courtyard","start":"11:00","end":"12:30","volunteers":["p2"],"notes":"Punctures, brakes and gear checks."},{"id":"s4","title":"Chairs, stools & small fixes","category":"Woodwork","station":"Workbench 2","start":"12:30","end":"13:45","volunteers":["p4"],"notes":"Elliot will bring two clamps. Keep the oak stool for the 13:15 collection."},{"id":"s5","title":"Lamps & little electronics","category":"Electrical","station":"Workbench 1","start":"13:30","end":"14:45","volunteers":["p1","p4"],"notes":"Replacement plugs are in the green parts box."},{"id":"s6","title":"Last fixes & a second look","category":"Mixed repairs","station":"Main table","start":"14:45","end":"16:00","volunteers":["p2","p3","p4"],"notes":"Finish open repairs and leave a handover note for next month."}];
const INITIAL_HISTORY=[[{"id":"s1","title":"Toasters & kettles","category":"Electrical","station":"Workbench 1","start":"09:30","end":"10:45","volunteers":["p1"],"notes":"Bring the multimeter and spare fuses."},{"id":"s2","title":"Clothes worth keeping","category":"Textiles","station":"Sewing corner","start":"10:00","end":"11:30","volunteers":["p3","p1"],"notes":"Two sewing machines ready. Hand-sewing kits on the shelf."},{"id":"s3","title":"Bikes back on the road","category":"Cycles","station":"Courtyard","start":"11:00","end":"12:30","volunteers":["p2"],"notes":"Punctures, brakes and gear checks."},{"id":"s4","title":"Chairs, stools & small fixes","category":"Woodwork","station":"Workbench 2","start":"12:30","end":"13:45","volunteers":[],"notes":"Wood glue, clamps and a selection of screws."},{"id":"s5","title":"Lamps & little electronics","category":"Electrical","station":"Workbench 1","start":"13:30","end":"14:45","volunteers":["p1","p4"],"notes":"Replacement plugs are in the green parts box."},{"id":"s6","title":"Last fixes & a second look","category":"Mixed repairs","station":"Main table","start":"14:45","end":"16:00","volunteers":["p2","p3","p4"],"notes":"Finish open repairs and leave a handover note for next month."}]];
const KEY='mend-saturday-plan-v1';let sessions=structuredClone(SEED),history=structuredClone(INITIAL_HISTORY),selected=null,overlapsOnly=new URLSearchParams(location.search).get('overlaps')==='1',storageError=false,lastChange=null;const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const viewParams=new URLSearchParams(location.search);
const openNotes=new Set((viewParams.get('notes')||'').split(',').filter(id=>sessions.some(s=>s.id===id)));
function rememberView(){
  const params=new URLSearchParams(location.search),person=$('#filter').value;
  person==='all'?params.delete('volunteer'):params.set('volunteer',person);
  overlapsOnly?params.set('overlaps','1'):params.delete('overlaps');
  openNotes.size?params.set('notes',[...openNotes].join(',')):params.delete('notes');
  const query=params.toString();
  window.history.replaceState(null,'',location.pathname+(query?'?'+query:'')+location.hash);
}
function conflicts(s,all=sessions){return all.filter(o=>o.id!==s.id&&s.start<o.end&&o.start<s.end).flatMap(o=>s.volunteers.filter(p=>o.volunteers.includes(p)).map(p=>({person:PEOPLE.find(x=>x.id===p),session:o})))}
function peopleHTML(ids){return ids.length?ids.map(id=>{let p=PEOPLE.find(x=>x.id===id);return `<span class="person" data-person="${p.id}"><span class="avatar" aria-hidden="true">${p.initials}</span>${p.name}</span>`}).join(''):'<span class="unassigned">Needs a volunteer</span>'}
function render(){
  const count=sessions.flatMap(s=>conflicts(s)).length/2;
  $('#conflict-count').textContent=count;
  $('#conflict-filter').setAttribute('aria-pressed',overlapsOnly);
  const covered=sessions.filter(s=>s.volunteers.length).length;
  $('#coverage').innerHTML='<strong>'+covered+'/6</strong> covered';
  $('#coverage').classList.toggle('understaffed',covered<6);
  updateSaveStatus();
  $('#summary').textContent=storageError?'Could not save. Your draft is kept.':sessions.filter(s=>!s.volunteers.length).length+' unstaffed · '+count+' '+(count===1?'overlap':'overlaps')+(draftIds().size?'':' · All changes saved');
  if(!storageError&&lastChange)$('#summary').textContent=lastChange.message+' · Undo available';
  $('#undo').disabled=!history.length;
  $('#day-time').textContent=clockText([...sessions].map(s=>s.start).sort()[0])+'–'+clockText([...sessions].map(s=>s.end).sort().at(-1));
  const filter=$('#filter').value;
  const list=[...sessions].sort((a,b)=>a.start.localeCompare(b.start)).filter(s=>(filter==='all'||s.volunteers.includes(filter))&&(!overlapsOnly||conflicts(s).length));
  $('#empty').hidden=!!list.length;
  $('#empty h3').textContent=overlapsOnly&&!count?'No overlaps left.':'A clear workbench.';
  $('#empty p').hidden=overlapsOnly&&!count;
  $('#sessions').innerHTML=list.map(s=>{
    const cf=conflicts(s),expanded=openNotes.has(s.id),changed=lastChange?.ids.includes(s.id),pending=sessionDrafts.has(s.id);
    return '<article class="session '+(cf.length?'overlap':'')+(changed?' is-updated':'')+((s.notes||'').length>160?' has-long-note':'')+'" data-id="'+s.id+'">'+
      '<div class="time"><span class="start">'+clockMarkup(s.start)+'</span><span class="end"><span class="end-prefix">until </span>'+clockMarkup(s.end)+'</span></div>'+
      '<div class="session-info"><h3>'+esc(s.title)+(changed?'<span class="saved-mark" role="img" aria-label="Saved">✓</span>':'')+'</h3>'+
      '<p class="meta"><span class="category cat-'+esc(s.category.toLowerCase())+'"></span><span class="station">'+esc(s.station)+'</span>'+
      '<button type="button" class="note-toggle" data-notes="'+s.id+'" aria-label="Notes for '+esc(s.title)+'" aria-expanded="'+expanded+'" aria-controls="notes-'+s.id+'">Notes <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg></button></p></div>'+
      '<div class="assignment">'+(cf.length?overlapButtons(s,cf):'<div class="people">'+peopleHTML(s.volunteers)+'</div>')+'</div>'+
      '<button class="edit '+(pending?'resume-draft':s.volunteers.length?'':'assign')+'" data-edit="'+s.id+'" aria-label="'+(pending?'Resume draft for ':s.volunteers.length?'Edit ':'Assign ')+esc(s.title)+'">'+(pending?'Resume':s.volunteers.length?'Edit':'Assign')+'</button>'+
      '<div id="notes-'+s.id+'" class="notes-peek '+(expanded?'is-open':'')+' '+(!s.notes?'is-empty':'')+'"><button type="button" class="note-edit note-content" data-note-edit="'+s.id+'" title="Edit notes for '+esc(s.title)+'"><span>'+esc(s.notes||'Add a handover note')+'</span><span class="sr-only"> — Edit notes for '+esc(s.title)+'</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15 4 20Z"/></svg></button></div>'+
      '</article>';
  }).join('');
}

const minutes = value => {const [h,m]=value.split(':').map(Number);return h*60+m};
const timeText = value => String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
function editorDraft(){
  return {...sessions.find(s=>s.id===selected),...Object.fromEntries(EDIT_FIELDS.map(name=>[name,$('#'+name).value])),
    volunteers:[...document.querySelectorAll('[name=volunteer]:checked')].map(x=>x.value)};
}
function nearestOpenSlot(draft){
  const duration=minutes(draft.end)-minutes(draft.start),start=minutes(draft.start);
  if(!Number.isFinite(duration)||duration<=0||!draft.volunteers.length)return null;
  const dayStart=Math.min(...sessions.map(s=>minutes(s.start)));
  const dayEnd=Math.max(...sessions.map(s=>minutes(s.end)));
  const blocked=sessions.filter(s=>s.id!==draft.id&&s.volunteers.some(id=>draft.volunteers.includes(id)));
  const candidates=[...new Set([dayStart,dayEnd-duration,...blocked.flatMap(s=>[minutes(s.end),minutes(s.start)-duration])])];
  const best=candidates.filter(t=>t>=dayStart&&t+duration<=dayEnd&&blocked.every(s=>t+duration<=minutes(s.start)||t>=minutes(s.end)))
    .sort((a,b)=>Math.abs(a-start)-Math.abs(b-start)||a-b)[0];
  return best===undefined?null:{start:timeText(best),end:timeText(best+duration),shift:best-start,duration};
}
function timeIssue(draft=editorDraft()){
  if(!draft.start||!draft.end)return {fields:['start','end'].filter(key=>!draft[key]),message:!draft.start&&!draft.end?'Set session times to check availability.':'Set '+(!draft.start?'a start':'an end')+' time to check availability.'};
  if(draft.end<=draft.start)return {fields:['end'],message:'Choose an end time after the start time.'};
  if(draft.start<'08:00'||draft.end>'20:00')return {fields:['start','end'].filter(key=>draft[key]<'08:00'||draft[key]>'20:00'),message:'Keep sessions between '+clockText('08:00')+' and '+clockText('20:00')+'.'};
  return null;
}
function showTimeState(draft){
  const issue=timeIssue(draft);
  $('#time-message').textContent=issue?.message||'';
  for(const key of ['start','end'])$('#'+key).setAttribute('aria-invalid',String(!!issue?.fields.includes(key)));
  return issue;
}
function availability(){
  const draft=editorDraft(),panel=$('#availability'),duration=minutes(draft.end)-minutes(draft.start);
  const move=$('#use-slot');move.hidden=true;
  if(showTimeState(draft)||!draft.volunteers.length){panel.className='';panel.innerHTML='';return}
  const overlap=conflicts(draft);
  if(!overlap.length){panel.className='availability-clear';panel.innerHTML='<p><span aria-hidden="true">✓</span> Everyone selected is available <span class="duration">'+duration+' min</span></p>';return}
  const slot=nearestOpenSlot(draft);
  panel.className='availability-conflict';
  const grouped=[...new Set(overlap.map(c=>c.session.id))].map(id=>{
    const items=overlap.filter(c=>c.session.id===id),s=items[0].session;
    const names=items.map(c=>esc(c.person.name.split(' ')[0])).join(' & ');
    return '<p><strong>'+names+'</strong> '+(items.length>1?'are':'is')+' on <strong>'+esc(s.title)+'</strong>, '+clockText(s.start)+'–'+clockText(s.end)+'.</p>';
  }).join('');
  if(slot){
    move.hidden=false;move.dataset.start=slot.start;move.dataset.end=slot.end;
    move.textContent='Move '+clockText(slot.start).replaceAll(' ','\u00a0');
    move.setAttribute('aria-label','Move session to '+clockText(slot.start)+'–'+clockText(slot.end));
    move.title='Move to '+clockText(slot.start)+'–'+clockText(slot.end)+' · same '+slot.duration+' min';
  }
  panel.innerHTML=grouped+(slot?'':'<p class="no-slot">No shared '+duration+'-minute slot during café hours. Choose other volunteers or adjust the times.</p>');
}
function choices(){
  const checked=[...document.querySelectorAll('[name=volunteer]:checked')].map(x=>x.value);
  const orig=sessions.find(s=>s.id===selected);
  const ids=$('#volunteer-options').children.length?checked:(sessionDrafts.get(selected)?.volunteers||orig.volunteers);
  const draft={...orig,start:$('#start').value,end:$('#end').value},issue=timeIssue(draft);
  $('#volunteer-options').innerHTML=PEOPLE.map(p=>{
    const busy=issue?[]:sessions.filter(s=>s.id!==selected&&s.volunteers.includes(p.id)&&draft.start<s.end&&s.start<draft.end);
    const times=busy.map(s=>clockText(s.start)+'–'+clockText(s.end)).join(', ');
    return '<label class="vol-option"><input type="checkbox" name="volunteer" value="'+p.id+'" '+(ids.includes(p.id)?'checked':'')+' aria-label="'+esc(p.name+(busy.length?' · Busy '+times:issue?'':' · Available'))+'"><span><strong>'+p.name+'</strong>'+(busy.length?'<small class="busy"><span class="sr-only">Busy </span>'+times+'</small>':'')+'</span></label>';
  }).join('');
  availability();
}
const DRAFT_KEY='mend-session-drafts-v1',NOTE_DRAFT_KEY='mend-note-drafts-v1';
const EDIT_FIELDS=['title','station','start','end','notes'];
const sessionDrafts=new Map(),noteDrafts=new Map();
let editorBase=null;
// A resumed value belongs to this form only until it is withdrawn or replaced.
// Never adopt a new draft from another tab in an already open editor.
let inherited=new Set();
function sameField(a,b){
  return Array.isArray(a)?Array.isArray(b)&&a.length===b.length&&a.every(id=>b.includes(id)):a===b;
}
function followsSaved(name,value,base,draft,committed){
  if(!inherited.has(name))return sameField(value,base)||sameField(value,committed);
  if(sameField(value,draft))return false;
  inherited.delete(name);
  return true;
}
function changedFields(draft,saved){
  const changes={};
  for(const name of EDIT_FIELDS)if(name in draft&&draft[name]!==saved[name])changes[name]=draft[name];
  if(draft.volunteers&&!sameField(draft.volunteers,saved.volunteers))changes.volunteers=draft.volunteers;
  return changes;
}
function setDrafts(edits,notes){
  sessionDrafts.clear();noteDrafts.clear();
  for(const [id,draft] of edits){
    const saved=sessions.find(s=>s.id===id);if(!saved)continue;
    const changes=changedFields(draft,saved);if(Object.keys(changes).length)sessionDrafts.set(id,changes);
  }
  for(const [id,note] of notes){
    const saved=sessions.find(s=>s.id===id);if(saved&&note!==saved.notes)noteDrafts.set(id,note);
  }
}
// One transaction reads and updates the rota, its history and both draft editors.
// Other tabs receive a notification, then read the same committed workspace.
const pending=new Set(),updates=new BroadcastChannel(KEY);
const opening=indexedDB.open(KEY,1);
let db;
opening.onupgradeneeded=()=>opening.result.createObjectStore('workspace');
function workspaceData(){
  return {sessions,history,sessionDrafts:[...sessionDrafts],noteDrafts:[...noteDrafts]};
}
function loadWorkspace(data){
  sessions=data.sessions;history=data.history;
  setDrafts(data.sessionDrafts,data.noteDrafts);
}
function migrateWorkspace(first){
  const moved=[];
  function take(storage,key){
    const raw=storage.getItem(key);
    if(raw===null)return;
    const value=JSON.parse(raw);
    moved.push([storage,key]);
    return value;
  }
  if(first){
    const saved=take(localStorage,KEY);
    if(saved?.sessions?.length===6){sessions=saved.sessions;history=saved.history||[]}
    setDrafts(take(localStorage,DRAFT_KEY)||[],take(localStorage,NOTE_DRAFT_KEY)||[]);
  }
  for(const [id,draft] of take(sessionStorage,DRAFT_KEY)||[])sessionDrafts.set(id,{...sessionDrafts.get(id),...draft});
  for(const [id,text] of take(sessionStorage,NOTE_DRAFT_KEY)||[])noteDrafts.set(id,text);
  return moved;
}
// During pagehide an asynchronous transaction can be cancelled. Hand off only
// the queued commands synchronously, as in the previous localStorage version.
const pendingPrefix=KEY+'-pending-';
addEventListener('pagehide',()=>{
  if(!pending.size)return;
  localStorage.setItem(pendingPrefix+crypto.randomUUID(),JSON.stringify([...pending]));
  pending.clear();
});
function withWorkspace(done,command,initial=false){
  if(!db){opening.addEventListener('success',()=>withWorkspace(done,command,initial),{once:true});return}
  const tx=db.transaction('workspace','readwrite'),store=tx.objectStore('workspace');
  const read=store.get('current');
  let before,result,changed=false,moved=[],saved=false;
  read.onsuccess=()=>{
    const state=read.result;
    before=state;
    if(state)loadWorkspace(state);
    if(initial)moved=migrateWorkspace(!state);
    const apply=item=>{
      const previous=sessions;
      const outcome=applyChange(item);
      if(sessions!==previous)saved=true;
      setDrafts([...sessionDrafts],[...noteDrafts]);
      changed=true;
      return outcome;
    };
    for(const key of Object.keys(localStorage)){
      if(!key.startsWith(pendingPrefix))continue;
      for(const item of JSON.parse(localStorage.getItem(key)))apply(item);
      moved.push([localStorage,key]);
    }
    if(command&&pending.delete(command))result=apply(command);
    if(!state||changed||moved.length)store.put(workspaceData(),'current');
    tx.commit();
  };
  tx.oncomplete=()=>{
    for(const [storage,key] of moved)storage.removeItem(key);
    storageError=false;
    if(changed||moved.length)updates.postMessage(saved?sessions:null);
    if(command)updateSaveStatus();
    done?.(result);
  };
  tx.onabort=()=>{
    if(before)loadWorkspace(before);
    storageError=true;
    if(command){pending.delete(command);done?.(false)}
    render();
  };
}
function changeWorkspace(command,done){
  pending.add(command);
  withWorkspace(done,command);
}
function onSave(selector,submit){
  const form=$(selector);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(event.isComposing)return;
    refreshOpenEditors();
    submit();
  });
}
function draftIds(){return new Set([...sessionDrafts.keys(),...noteDrafts.keys()])}
function updateSaveStatus(){
  const count=sessionDrafts.size+noteDrafts.size,status=$('#save-status'),failed=storageError;
  const full=document.createElement('span'),short=document.createElement('span');
  full.className='save-full';short.className='save-short';
  full.textContent=failed?'Changes not saved':count?count+' '+(count===1?'draft':'drafts')+' to finish':'Saved on this device';
  short.textContent=failed?'Not saved':count?count+' '+(count===1?'draft':'drafts'):'Saved';
  if(count&&!failed){
    const resume=document.createElement('button');
    resume.type='button';
    resume.id='resume-draft';
    resume.setAttribute('aria-label','Resume '+count+(count===1?' draft':' drafts'));
    resume.append(full,short);
    resume.onclick=()=>{
      const id=draftIds().values().next().value;
      if(sessionDrafts.has(id))openEditor(id,true);
      else openNoteEditor(id);
    };
    status.replaceChildren(resume);
  }else status.replaceChildren(full,short);
  status.dataset.short=failed?'Not saved':count?count+' '+(count===1?'draft':'drafts'):'Saved';
  status.dataset.state=failed?'error':count?'draft':'saved';
}
function applyChange(command){
  const {type,id,value}=command;
  const current=sessions.find(s=>s.id===id);
  if(type==='sessionDraft'||type==='noteDraft'){
    const drafts=type==='sessionDraft'?sessionDrafts:noteDrafts;
    if(type==='sessionDraft'&&command.discard){
      const draft=drafts.get(id);
      for(const [name,previous] of Object.entries(command.discard)){
        if(sameField(draft?.[name],previous))delete draft[name];
      }
    }else if(type==='noteDraft'&&'discard' in command){
      if(drafts.get(id)===command.discard)drafts.delete(id);
    }else if(value===undefined)drafts.delete(id);
    else drafts.set(id,type==='sessionDraft'?{...drafts.get(id),...value}:value);
    return true;
  }
  const before=sessions;
  if(type==='open'){
    sessions=value.sessions;history=value.history;
  }else if(type==='undo'){
    if(!history.length)return;
    sessions=history.at(-1);history=history.slice(0,-1);
  }else{
    // A queued save can outlive a withdrawal or miss an intervening commit.
    const previous=history.at(-1)?.find(s=>s.id===id);
    for(const name of Object.keys(value||{})){
      const draft=type==='note'?noteDrafts.get(id):sessionDrafts.get(id)?.[name];
      const changedElsewhere=command.base&&!sameField(command.base[name],current[name]);
      const completed=changedElsewhere&&draft===undefined&&sameField(value[name],previous?.[name]);
      if(completed||(command.inherited?.includes(name)&&!sameField(value[name],draft)))delete value[name];
    }
    const updated={...current,...value};
    if(type==='assign'){
      const {person,cover}=command;
      if(!current.volunteers.includes(person))return;
      updated.volunteers=current.volunteers.filter(v=>v!==person);
      if(cover&&!updated.volunteers.length)updated.volunteers.push(cover);
    }
    if(type==='session'){
      const issue=timeIssue(updated);if(issue)return issue;
      const draft=sessionDrafts.get(id);
      for(const name of ['title','station'])if(name in value){
        if(draft?.[name]===value[name])delete draft[name];
        updated[name]=value[name].trim();
      }
    }
    if(!Object.keys(changedFields(updated,current)).length)return;
    sessions=sessions.map(s=>s.id===id?updated:s);
    history=[...history,before].slice(-20);
  }
  if(type==='open')setDrafts(value.sessionDrafts,value.noteDrafts);
  return true;
}
function rememberDraft(type,id,value,message){
  changeWorkspace({type,id,value},stored=>{
    if(!stored)$(message).textContent='Draft kept here. This device could not store it for a reload.';
  });
}
// A delayed notification can confirm that our edit was saved. Only display
// values from the latest transaction, even after several edits in another tab.
function refreshOpenEditors(committed){
  if($('#editor').open&&editorBase){
    const next=sessions.find(s=>s.id===selected),saved=committed?.find(s=>s.id===selected);
    if(next){
      const checked=[...document.querySelectorAll('[name=volunteer]:checked')].map(x=>x.value);
      const draft=sessionDrafts.get(selected)||{};
      const oldStart=$('#start').value,oldEnd=$('#end').value;
      for(const name of EDIT_FIELDS){
        const field=$('#'+name);
        if(followsSaved(name,field.value,editorBase[name],draft[name],saved?.[name]))field.value=next[name];
      }
      if(followsSaved('volunteers',checked,editorBase.volunteers,draft.volunteers,saved?.volunteers)){
        for(const field of document.querySelectorAll('[name=volunteer]'))field.checked=next.volunteers.includes(field.value);
      }
      editorBase=structuredClone(next);
      $('#editor-heading').textContent=$('#title').value||next.title;
      $('#editor-kicker').textContent=$('#station').value;
      if(oldStart!==$('#start').value||oldEnd!==$('#end').value)choices();else availability();
    }
  }
  if($('#note-editor').open){
    const next=sessions.find(s=>s.id===noteSelected),saved=committed?.find(s=>s.id===noteSelected);
    if(next){
      if(followsSaved('notes',$('#note-text').value,noteBase,noteDrafts.get(noteSelected),saved?.notes))$('#note-text').value=next.notes;
      noteBase=next.notes;
      $('#note-heading').textContent=next.title;
      $('#note-context').textContent=clockText(next.start)+'–'+clockText(next.end)+' · '+next.station;
    }
  }
}
addEventListener('storage',event=>{
  if(event.key?.startsWith(pendingPrefix)&&event.newValue)withWorkspace(()=>{refreshOpenEditors();render()});
});
updates.onmessage=event=>withWorkspace(()=>{
  if(event.data)lastChange=null;
  if(event.data||inherited.size)refreshOpenEditors(event.data);
  updateSaveStatus();
  if(!$('#editor').open&&!$('#note-editor').open)render();
});
function rememberEditorDraft(event){
  if(!selected)return;
  const fields=event?[event.target.name==='volunteer'?'volunteers':event.target.id]:['start','end'];
  const draft=editorDraft(),patch=Object.fromEntries(fields.map(name=>[name,draft[name]]));
  $('#editor-heading').textContent=draft.title||sessions.find(s=>s.id===selected).title;
  for(const name of fields)inherited.delete(name);
  rememberDraft('sessionDraft',selected,patch,'#form-message');
}
function openEditor(id,resume=false){
  selected=id;const saved=sessions.find(s=>s.id===id),draft=sessionDrafts.get(id)||{},s={...saved,...draft};editorBase=structuredClone(saved);
  inherited=new Set(Object.keys(draft));
  for(const name of EDIT_FIELDS)$('#'+name).value=s[name];
  $('#editor-heading').textContent=s.title||saved.title;
  $('#editor-kicker').textContent=s.station;
  $('#session-details').open=resume&&['title','station','notes'].some(name=>name in draft);
  $('#volunteer-options').innerHTML='';$('#form-message').textContent='';
  $('#session-form button[type=submit]').textContent='Save';
  choices();$('#editor').showModal();$('.form-body').scrollTop=0;$('.editor-scroll').scrollTop=0;
  const resumeField=resume?EDIT_FIELDS.find(name=>name in draft):null;
  if(resumeField){const field=$('#'+resumeField);field.focus();field.scrollIntoView({block:'center'})}
  else $('#editor-heading').focus();
}
// A later blur fires change again and can overwrite another tab's newer draft.
$('#session-form').addEventListener('input',rememberEditorDraft);
$('#edit-session-name').onclick=()=>{
  $('#session-details').open=true;const field=$('#title');
  field.focus();field.select();field.scrollIntoView({block:'center'});
};
$('#use-slot').addEventListener('click',e=>{
  const button=e.target.closest('#use-slot');if(!button)return;
  $('#start').value=button.dataset.start;$('#end').value=button.dataset.end;
  choices();rememberEditorDraft();$('#start').focus();
});
$('#volunteer-options').addEventListener('change',availability);
$('#session-form').addEventListener('invalid',e=>{
  if(e.target.closest('#session-details'))$('#session-details').open=true;
  if(e.target.matches('#start,#end'))showTimeState(editorDraft());
},true);
function focusSessionAction(id){
  const target=document.querySelector('[data-edit="'+id+'"]')||document.querySelector('#sessions [data-edit]')||(!$('#empty').hidden?$('#clear-filter'):$('#filter'));
  target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
}
function closeEditor(){render();$('#editor').close();focusSessionAction(selected)}
$('#filter').insertAdjacentHTML('beforeend',PEOPLE.map(p=>`<option value="${p.id}">${p.name}</option>`).join(''));if(PEOPLE.some(p=>p.id===viewParams.get('volunteer')))$('#filter').value=viewParams.get('volunteer');
$('#filter').addEventListener('change',()=>{rememberView();render()});
$('#conflict-filter').onclick=()=>{overlapsOnly=!overlapsOnly;rememberView();render()};
$('#clear-filter').onclick=()=>{$('#filter').value='all';overlapsOnly=false;rememberView();render()};
$('#sessions').addEventListener('click',e=>{
  const noteEdit=e.target.closest('[data-note-edit]');
  if(noteEdit){openNoteEditor(noteEdit.dataset.noteEdit);return;}
  const toggle=e.target.closest('[data-notes]');
  if(toggle){
    const id=toggle.dataset.notes,expanded=!openNotes.has(id),note=$('#notes-'+id);
    expanded?openNotes.add(id):openNotes.delete(id);
    toggle.setAttribute('aria-expanded',expanded);
    note.classList.toggle('is-open',expanded);
    rememberView();
    if(expanded)note.scrollIntoView({block:'nearest'});
    return;
  }
  const b=e.target.closest('[data-edit]');
  if(b){const id=b.dataset.edit;openEditor(id,sessionDrafts.has(id))}
});
$('#close-editor').onclick=()=>withWorkspace(closeEditor);
$('#cancel-edit').onclick=()=>changeWorkspace({type:'sessionDraft',id:selected,discard:changedFields(editorDraft(),editorBase)},closeEditor);
$('#editor').addEventListener('cancel',e=>{e.preventDefault();withWorkspace(closeEditor)});
for(const input of [$('#start'),$('#end')])input.addEventListener('input',choices);
onSave('#session-form',()=>{
  const changes=changedFields(editorDraft(),editorBase);
  changeWorkspace({type:'session',id:selected,base:editorBase,value:changes,inherited:[...inherited]},result=>{
    if(result===false){$('#form-message').textContent='Could not save.';$('#session-form button[type=submit]').textContent='Retry';return}
    if(result?.fields){showTimeState({...sessions.find(s=>s.id===selected),...changes});$('#'+result.fields[0]).focus();return}
    if(result)lastChange={ids:[selected],message:'Saved '+sessions.find(s=>s.id===selected).title};
    closeEditor();
  });
});
$('#undo').onclick=()=>{
  const current=sessions;
  changeWorkspace({type:'undo'},saved=>{
    lastChange=null;render();
    if(!saved)return;
    $('#summary').textContent='Last change undone';
    if($('#undo').disabled){const restored=sessions.find(item=>JSON.stringify(item)!==JSON.stringify(current.find(old=>old.id===item.id)));focusSessionAction(restored?.id||selected)}
  });
};
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('.export').open=false}
$('#export-csv').onclick=()=>withWorkspace(()=>{const cell=s=>'"'+String(s).replaceAll('"','""')+'"';const rows=[['Date','Start','End','Session','Workbench','Volunteers','Notes','Overlaps'],...[...sessions].sort((a,b)=>a.start.localeCompare(b.start)).map(s=>['2026-12-05',s.start,s.end,s.title,s.station,s.volunteers.map(id=>PEOPLE.find(p=>p.id===id).name).join('; '),s.notes,conflicts(s).map(c=>c.person.name+' / '+c.session.title).join('; ')])];download('﻿'+rows.map(r=>r.map(cell).join(',')).join(String.fromCharCode(13,10)),'text/csv;charset=utf-8','mend-saturday-rota.csv')});
$('#export-html').onclick=()=>withWorkspace(()=>{const rows=[...sessions].sort((a,b)=>a.start.localeCompare(b.start)).map(s=>`<article><time>${clockText(s.start)}–${clockText(s.end)}</time><div><h2>${esc(s.title)}</h2><p>${esc(s.station)}</p><strong>${s.volunteers.map(id=>esc(PEOPLE.find(p=>p.id===id).name)).join(' · ')||'Needs a volunteer'}</strong><p>${esc(s.notes)}</p>${conflicts(s).length?`<p class="warning">Overlap: ${conflicts(s).map(c=>esc(c.person.name)+' also on '+esc(c.session.title)).join('; ')}</p>`:''}</div></article>`).join('');download(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mend — Saturday rota</title><style>body{max-width:850px;margin:30px auto;padding:0 20px;background:#f3f1e9;color:#243b32;font:16px/1.5 Arial,sans-serif}h1{font:42px/1.15 Georgia,serif;margin:10px 0}h1 span{font:20px Arial,sans-serif;color:#627065}header>p:first-child{font-size:12px;letter-spacing:1.2px}article{display:grid;grid-template-columns:130px 1fr;gap:20px;border-top:1px solid #b9c5b9;padding:24px 0;break-inside:avoid}h2{font-size:20px;margin:0}p{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}time{font-weight:bold}.warning{color:#8a3c1b}@media(max-width:500px){article{grid-template-columns:1fr;gap:7px}h1{font-size:30px}h1 span{font-size:17px}body{margin:20px auto}article{padding:20px 0}}</style><header><p>MEND · SATURDAY ROTA</p><h1>5 December <span>2026</span></h1><p>Oakfield Community Hall · ${esc($('#day-time').textContent)}</p></header>${rows}<footer>Shared from Mend · ${new Date().toLocaleDateString('en-GB')}</footer></html>`,'text/html;charset=utf-8','mend-saturday-rota.html')});$('#print').onclick=()=>{$('.export').open=false;window.print()};

$('#session-form').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault()});

/* The list remains the reading surface; this editor is the direct handover path. */
let noteSelected=null,noteBase=null;
function openNoteEditor(id){
  noteSelected=id;
  const s=sessions.find(x=>x.id===id);noteBase=s.notes;
  $('#note-heading').textContent=s.title;
  $('#note-context').textContent=clockText(s.start)+'–'+clockText(s.end)+' · '+s.station;
  inherited=new Set(noteDrafts.has(id)?['notes']:[]);
  $('#note-text').value=noteDrafts.get(id)??s.notes;
  $('#note-message').textContent='';$('#note-form button[type=submit]').textContent='Save note';
  $('#note-editor').showModal();
  $('#note-text').focus();
  $('#note-text').setSelectionRange($('#note-text').value.length,$('#note-text').value.length);
}
function focusNoteSource(){
  const candidates=[document.querySelector('[data-note-edit="'+noteSelected+'"]'),document.querySelector('[data-edit="'+noteSelected+'"]'),document.querySelector('[data-notes="'+noteSelected+'"]'),$('#filter')];
  const source=candidates.find(el=>el&&el.getClientRects().length);
  source?.focus({preventScroll:true});
}
function closeNoteEditor(){
  render();$('#note-editor').close();focusNoteSource();
}
$('#note-text').addEventListener('input',()=>{
  const value=$('#note-text').value;
  inherited.delete('notes');
  rememberDraft('noteDraft',noteSelected,value===noteBase?undefined:value,'#note-message');
});
$('#close-note').onclick=()=>withWorkspace(closeNoteEditor);
$('#cancel-note').onclick=()=>changeWorkspace({type:'noteDraft',id:noteSelected,discard:$('#note-text').value},closeNoteEditor);
$('#note-editor').addEventListener('cancel',e=>{e.preventDefault();withWorkspace(closeNoteEditor)});
onSave('#note-form',()=>{
  const value=$('#note-text').value;
  changeWorkspace({type:'note',id:noteSelected,base:{notes:noteBase},value:value===noteBase?{}:{notes:value},inherited:[...inherited]},saved=>{
    if(saved===false){
      $('#note-message').textContent='Could not save.';$('#note-form button[type=submit]').textContent='Retry';return;
    }
    if(saved)lastChange={ids:[noteSelected],message:'Saved note for '+sessions.find(s=>s.id===noteSelected).title};
    closeNoteEditor();
  });
});
$('#note-form').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault()});
document.addEventListener('click',e=>{if(!e.target.closest('.export'))$('.export').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.export').open){$('.export').open=false;$('.export summary').focus()}});


/* Resolve one shared assignment with both sessions visible. */
let overlapPair = null, overlapPerson = null, overlapSource = null;
const overlapCover = new Map();
function overlapButtons(session, items) {
  return items.map((item,index) => {
    const start = session.start > item.session.start ? session.start : item.session.start;
    const end = session.end < item.session.end ? session.end : item.session.end;
    return '<button type="button" class="overlap-link" data-overlap-person="'+item.person.id+'" data-overlap-other="'+item.session.id+'" title="Resolve '+esc(item.person.name)+' overlap"><span class="sr-only">Resolve overlap: </span>'+(index===0?'<span class="people">'+peopleHTML(session.volunteers)+'</span>':'')+'<span class="overlap-line"><span>'+esc(item.person.name.split(' ')[0])+' · '+(minutes(end)-minutes(start))+' min overlap with '+esc(item.session.title)+'</span><span aria-hidden="true">→</span></span></button>';
  }).join('');
}
function overlapKeepId() { return document.querySelector('[name="keep-session"]:checked')?.value; }
function overlapCoverCandidates(session) {
  return PEOPLE.filter(person => person.id !== overlapPerson.id && !session.volunteers.includes(person.id) &&
    !sessions.some(other => other.id !== session.id && other.volunteers.includes(person.id) &&
      session.start < other.end && other.start < session.end));
}
function overlapFeedback() {
  const kept=sessions.find(s=>s.id===overlapKeepId());
  $('#overlap-context').textContent=kept.title+' · '+clockText(kept.start)+'–'+clockText(kept.end);
  const released = sessions.find(s => overlapPair.includes(s.id) && s.id !== overlapKeepId());
  const needsCover = released.volunteers.length === 1 && !overlapCover.get(released.id);
  $('#overlap-message').textContent = needsCover ? released.title+' will need a volunteer.' : '';
  $('#overlap-message').className = '';
  $('#overlap-apply').textContent = overlapCover.get(released.id) ? 'Save assignments' : 'Save assignment';
}
function overlapCards() {
  const keep = overlapKeepId();
  document.querySelectorAll('.overlap-choice').forEach(card => {
    const session = sessions.find(s => s.id === card.dataset.session);
    const retained = session.volunteers.filter(id => id !== overlapPerson.id || session.id === keep);
    const cover = overlapCover.get(session.id) || '';
    card.classList.toggle('is-kept', session.id === keep);
    card.classList.toggle('needs-cover', !retained.length && !cover);
    const crew = card.querySelector('.crew-after');
    if (retained.length) {
      crew.textContent = retained.map(id => PEOPLE.find(p => p.id === id).name).join(' · ');
      return;
    }
    const candidates = overlapCoverCandidates(session);
    crew.innerHTML = candidates.length ?
      '<label for="cover-'+session.id+'" class="cover-label">Available cover</label>'+
      '<select id="cover-'+session.id+'" data-cover-session="'+session.id+'" aria-label="Cover for '+esc(session.title)+'">'+
      '<option value="">Leave unassigned</option>'+
      candidates.map(person => '<option value="'+person.id+'" '+(person.id === cover ? 'selected' : '')+'>'+esc(person.name)+' · '+esc(person.skill)+'</option>').join('')+
      '</select><p class="cover-skill">'+esc(PEOPLE.find(person => person.id === cover)?.skill || '')+'</p>' :
      '<span class="no-cover">No one else is free '+clockText(session.start)+'–'+clockText(session.end)+'.</span>';
  });
  overlapFeedback();
}
function openOverlap(source, other, person) {
  overlapCover.clear();
  overlapPair = [source, other].sort((a,b)=>sessions.find(s=>s.id===a).start.localeCompare(sessions.find(s=>s.id===b).start));
  overlapPerson = PEOPLE.find(p=>p.id===person); overlapSource = source;
  const pair = overlapPair.map(id=>sessions.find(s=>s.id===id));
  const start = pair.map(s=>s.start).sort().at(-1), end = pair.map(s=>s.end).sort()[0];
  const keep = pair.find(s=>s.volunteers.length===1)?.id || pair[0].id;
  $('#overlap-context').textContent = clockText(start)+'–'+clockText(end)+' · '+(minutes(end)-minutes(start))+' min overlap';
  $('#overlap-heading').textContent = 'Keep '+overlapPerson.name.split(' ')[0]+' on…';
  $('#overlap-choices').innerHTML = '<legend class="sr-only">Choose the session for '+esc(overlapPerson.name)+'</legend>'+pair.map(s=>
    '<div class="overlap-choice" data-session="'+s.id+'"><label class="keep-choice"><input type="radio" name="keep-session" value="'+s.id+'" '+(s.id===keep?'checked':'')+'><span class="choice-copy"><strong class="choice-title">'+esc(s.title)+'</strong><span class="choice-time">'+clockText(s.start)+'–'+clockText(s.end)+' <span aria-hidden="true">·</span> '+esc(s.station)+'</span></span></label><div class="crew-after"></div></div>'
  ).join('');
  $('#overlap-apply').textContent = 'Save assignment';
  $('#overlap-cancel').textContent = 'Cancel';
  $('#overlap-note').textContent = 'Both sessions keep their times.';
  overlapCards(); $('#overlap-editor').showModal(); $('#overlap-heading').focus();
}
function focusOverlapSource(preferred=overlapSource) {
  const exact = document.querySelector('[data-id="'+preferred+'"] [data-overlap-person="'+overlapPerson.id+'"]');
  const target=exact || document.querySelector('[data-id="'+preferred+'"] [data-edit]') || document.querySelector('.overlap-link') || (!$('#empty').hidden?$('#clear-filter'):$('#conflict-filter'));
  target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
}
function closeOverlap(preferred=overlapSource) { $('#overlap-editor').close(); focusOverlapSource(preferred); }
$('#sessions').addEventListener('click',e=>{
  const target=e.target.closest('[data-overlap-person]');
  if(target)openOverlap(target.closest('[data-id]').dataset.id,target.dataset.overlapOther,target.dataset.overlapPerson);
});
$('#overlap-choices').addEventListener('change',e => {
  const control = e.target.closest('[data-cover-session]');
  if (control) {
    overlapCover.set(control.dataset.coverSession,control.value);
    const card = control.closest('.overlap-choice');
    card.classList.toggle('needs-cover',!control.value);
    card.querySelector('.cover-skill').textContent = PEOPLE.find(person => person.id === control.value)?.skill || '';
    overlapFeedback();
    return;
  }
  overlapCards();
});
$('#close-overlap').onclick=()=>closeOverlap();
$('#overlap-editor').addEventListener('cancel',()=>setTimeout(focusOverlapSource,0));
$('#overlap-cancel').onclick=()=>closeOverlap();
onSave('#overlap-form',()=>{
  const keep=overlapKeepId(),released=overlapPair.find(id=>id!==keep);
  const cover=overlapCover.get(released);
  changeWorkspace({type:'assign',id:released,person:overlapPerson.id,cover},saved=>{
    if(saved===false){
      $('#overlap-message').className='';
      $('#overlap-message').textContent='Could not save on this device. Your choice is still here. Try '+$('#overlap-apply').textContent+' again.';
      return;
    }
    if(saved)lastChange={ids:[released],message:overlapPerson.name.split(' ')[0]+' assigned to '+sessions.find(s=>s.id===keep).title+(cover?' · '+PEOPLE.find(p=>p.id===cover).name.split(' ')[0]+' covering '+sessions.find(s=>s.id===released).title:'')};
    render();closeOverlap(released);
  });
});

opening.onsuccess=()=>{db=opening.result;withWorkspace(render,null,true)};
opening.onerror=()=>{storageError=true;render()};

// Carry the editable schedule, drafts and undo history to another device.
function currentView(){return {volunteer:$('#filter').value,overlapsOnly,openNotes:[...openNotes]}}
function restoreView(view){
  $('#filter').value=PEOPLE.some(p=>p.id===view.volunteer)?view.volunteer:'all';overlapsOnly=Boolean(view.overlapsOnly);
  openNotes.clear();for(const id of view.openNotes||[])if(sessions.some(s=>s.id===id))openNotes.add(id);
  rememberView();
}
function workspaceDocument(){
  return {format:'mend-workspace',version:1,...workspaceData(),view:currentView()};
}
$('#export-workspace').onclick=()=>withWorkspace(()=>download(JSON.stringify(workspaceDocument(),null,2)+'\n','application/json','mend-workspace.json'));
$('#open-workspace').onclick=()=>{$('.export').open=false;$('#workspace-file').click()};
let incomingWorkspace=null;
$('#workspace-file').onchange=async()=>{
 const file=$('#workspace-file').files[0];if(!file)return;
 incomingWorkspace=null;$('#workspace-open').disabled=true;$('#workspace-message').textContent='';$('#workspace-dialog').showModal();
 try{
  const data=JSON.parse(await file.text());
  const validRows=rows=>Array.isArray(rows)&&rows.length===6&&new Set(rows.map(s=>s.id)).size===6&&rows.every(s=>
   SEED.some(item=>item.id===s.id)&&['title','station','category','notes','start','end'].every(k=>typeof s[k]==='string')&&
   /^\d{2}:\d{2}$/.test(s.start)&&/^\d{2}:\d{2}$/.test(s.end)&&s.end>s.start&&
   Array.isArray(s.volunteers)&&s.volunteers.every(id=>PEOPLE.some(person=>person.id===id)));
  if(data.format!=='mend-workspace'||data.version!==1||!validRows(data.sessions)||!Array.isArray(data.history)||!data.history.every(validRows)||
   !Array.isArray(data.sessionDrafts)||!Array.isArray(data.noteDrafts))throw new Error('Choose a workspace downloaded from MEND.');
  incomingWorkspace=data;
  const drafts=new Set([...data.sessionDrafts,...data.noteDrafts].map(([id])=>id)),draftCount=data.sessionDrafts.length+data.noteDrafts.length;
  const overlapCount=data.sessions.flatMap(s=>conflicts(s,data.sessions)).length/2;
  const covered=data.sessions.filter(s=>s.volunteers.length).length;
  const titles=data.sessions.filter(s=>drafts.has(s.id)).map(s=>s.title);
  $('#workspace-message').textContent=[
    file.name,
    data.sessions.length+' sessions · '+covered+'/6 covered · '+overlapCount+(overlapCount===1?' overlap':' overlaps'),
    draftCount?draftCount+(draftCount===1?' draft':' drafts')+' · '+titles.join(', '):'No unfinished drafts',
    'Opening replaces the schedule, drafts and undo history on this device.'
  ].join('\n');
  $('#workspace-open').disabled=false;$('#workspace-open').focus();
 }catch(e){$('#workspace-message').textContent=e instanceof SyntaxError?'Choose a workspace downloaded from MEND.':e.message;}
 $('#workspace-file').value='';
};
$('#workspace-cancel').onclick=()=>{$('#workspace-dialog').close();$('.export summary').focus()};
$('#workspace-open').onclick=()=>{
  if(!incomingWorkspace)return;
  // The imported view belongs to this tab, even if another tab finishes the write.
  const before=currentView();
  restoreView(incomingWorkspace.view||{});
  changeWorkspace({type:'open',value:incomingWorkspace},saved=>{
    if(!saved){restoreView(before);$('#workspace-message').textContent='Could not save on this device. Try opening the workspace again.';return}
    lastChange=null;
    render();$('#workspace-dialog').close();$('#summary').textContent='Workspace opened'+(draftIds().size?' · Tap the draft count to resume':'');incomingWorkspace=null;$('.export summary').focus();
  });
};
$('#workspace-dialog').addEventListener('close',()=>$('.export summary').focus());

// Reach the same file menu from the worked example.
if(location.hash==='#files'){
  $('#files').open=true;
  $('#files summary').focus({preventScroll:true});
  window.history.replaceState(null,'',location.pathname+location.search);
}

// Wave 24: keyboard shortcuts (o toggles Overlaps filter, Escape closes Files menu)
document.addEventListener("keydown", e => {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.querySelector("dialog[open]")) return;
  const editing = e.target && e.target.matches && e.target.matches("input,select,textarea,[contenteditable=true]");
  if (e.key === "Escape" && $("#files")?.open) {
    $("#files").open = false;
    $("#files summary")?.focus();
  } else if (!editing && (e.key === "o" || e.key === "O")) {
    e.preventDefault();
    $("#conflict-filter")?.click();
  }
});
