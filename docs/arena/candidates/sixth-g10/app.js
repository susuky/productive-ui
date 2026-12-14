'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const clone = x => structuredClone(x);
const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
  folder: '<path d="M3 18V6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v2M3 19l3-8h16l-3 9H4a1 1 0 0 1-1-1Z"/>',
  print: '<path d="M6 9V3h12v6M6 17H3v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6h-3M6 14h12v7H6zM17 12h1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  undo: '<path d="m9 5-6 6 6 6M3 11h10q8 0 8 8"/>',
  redo: '<path d="m15 5 6 6-6 6m6-6h-10q-8 0-8 8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v4m10-4v4"/>',
  heats: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18m-18 5h18M9 4v16"/>',
  entries:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1q0-5 7-5t7 5v1m0-15q6 3 0 6m2 4q4 0 4 5"/>',
  saved:'<path d="M7 18H6a4.5 4.5 0 0 1-1-9 7 7 0 0 1 13 0 4.5 4.5 0 0 1 0 9h-2M8 15l3 3 5-6"/>',
  reseed: '<path d="M4 10a8 8 0 0 1 14-4l2 2m0-5v5h-5m5 6a8 8 0 0 1-14 4l-2-2m0 5v-5h5"/>',
  move: '<path d="M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4"/>',
  edit: '<path d="m4 15 11-11a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM13 6l5 5"/>',
  scratch: '<circle cx="12" cy="12" r="9"/><path d="M5.6 18.4 18.4 5.6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  back:'<path d="m10 5-7 7 7 7M3 12h18"/>',
  arrow:'<path d="m10 6 6 6-6 6"/>',
  check:'<path d="m4 12 5 5 11-11"/>',
  more:'<g fill="currentColor" stroke="none"><circle cx="4" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="20" cy="12" r="1.9"/></g>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
$$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const {meet} = source;
const original = id => source.entries.find(e => e.entry_id === id);
const laneNumbers = Array.from({length:meet.lanes}, (_,i) => i+1);
const meetDate = new Date(meet.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const isEvent = id => meet.events.some(e => e.id === id);
const seededTime = t => typeof t === 'string' && (t === '' || /^\d{2}:[0-5]\d\.\d\d$/.test(t));
const scratched = item => item.status === 'scratched';
const time = entry => entry.seed_time || 'No time';
const identified = entry => entry.name + ' · ' + entry.swimmer_id;
const placement = (h,l) => 'Heat '+h+' · Lane '+l;
const slots = eventId => Math.ceil(source.entries.filter(r => r.event_id===eventId).length / meet.lanes);
const mixed = (entry,h,l) => entry.heat===h && entry.lane===l;
const byTime = (a,b) => (a.seed_time||'Z').localeCompare(b.seed_time||'Z') || a.entry_id.localeCompare(b.entry_id);
function seed(rows) {
  const active = rows.filter(e => !scratched(e)).sort(byTime);
  const last = Math.ceil(active.length / meet.lanes);
  active.forEach((e,i) => {
    e.heat = last - Math.floor(i / meet.lanes);
    e.lane = meet.lane_priority[i % meet.lanes];
  });
}
function initial() {
  const entries = source.entries.map(row => ({...row,heat:null,lane:null,scratch_heat:null,scratch_lane:null}));
  meet.events.forEach(event => seed(entries.filter(r=>r.event_id===event.id)));
  return {
    format:'heat-sheet/1',meet,originalEntries:source.entries,entries,
    event:meet.events[0].id,view:'heats',drafts:{},undo:[],redo:[]
  };
}
function validateRows(rows,expected) {
  if (!Array.isArray(rows) || rows.length!==expected.length) throw Error('The entry list is incomplete.');
  const used = new Set();
  for(const fixed of expected) {
    const r = rows.find(x=>x.entry_id===fixed.entry_id);
    if(!r || ['swimmer_id','event_id','team','name','note'].some(k=>r[k]!==fixed[k])) throw Error('Check the entry for '+fixed.entry_id+'.');
    if(!seededTime(r.seed_time) || !['entered','scratched'].includes(r.status)) throw Error('Invalid time or status for '+r.entry_id+'.');
    const validPos = (h,l) => (h===null && l===null) || (Number.isInteger(h) && h>0 && h<=slots(r.event_id) && laneNumbers.includes(l));
    if(!validPos(r.heat,r.lane) || !validPos(r.scratch_heat,r.scratch_lane) ||
       (scratched(r) ? r.heat!==null : r.scratch_heat!==null)) throw Error('Invalid lane for '+r.entry_id+'.');
    if(r.heat) {
      const key = [r.event_id,r.heat,r.lane].join('/');
      if(used.has(key)) throw Error('Two swimmers share a lane in '+key+'.');
      used.add(key);
    }
  }
}
function validate(data) {
  if(data?.format!=='heat-sheet/1' || data.meet?.name!==meet.name || data.meet?.date!==meet.date ||
    !isEvent(data.event) || !['heats','entries'].includes(data.view)) throw Error('Choose a Riverside meet JSON exported from Heat Sheet.');
  if(data.originalEntries?.length!==source.entries.length ||
    !source.entries.every(f=>data.originalEntries.some(x=>Object.keys(f).every(k=>x[k]===f[k])))) throw Error('The original entries do not match this meet.');
  validateRows(data.entries,source.entries);
  if(!data.drafts || Array.isArray(data.drafts) || typeof data.drafts!=='object' ||
    Object.entries(data.drafts).some(([key,value])=>!original(key)||typeof value!=='string')) throw Error('Invalid draft times.');
  for(const group of [data.undo,data.redo]) {
    if(!Array.isArray(group)) throw Error('Missing edit history.');
    for(const item of group) {
      if(!isEvent(item.event) || typeof item.title!=='string' || (item.target && original(item.target)?.event_id!==item.event)) throw Error('Invalid edit history.');
      const list = source.entries.filter(e=>e.event_id===item.event);
      validateRows(item.before,list);
      validateRows(item.after,list);
    }
  }
  return data;
}
const storageKey = 'heat-sheet-v1:'+new URL('.',document.baseURI).pathname;
let state = initial(), moving = null, moveView = null, lastFocus = null, readFailed = false;
try {
  const saved = localStorage.getItem(storageKey);
  if(saved) state=validate(JSON.parse(saved));
} catch {readFailed=true;}
const activeEvent = () => meet.events.find(e=>e.id===state.event);
const entries = () => state.entries.filter(e=>e.event_id===state.event);
const row = id => state.entries.find(e=>e.entry_id===id);
const vacant = (h,l) => !entries().some(e=>mixed(e,h,l));
const hasDraft = e => Object.hasOwn(state.drafts,e.entry_id);
const dialog = $('#dialog');
const actButton = act => $('[data-act="'+act+'"]');
$('#meet').textContent=meet.name;
$('#date').textContent=meetDate;
$('#date').dateTime=meet.date;
$('.lanes').textContent=meet.lanes+' lanes';
function saveFailure(message) {
  $('#failure').hidden=false;
  $('#failure').innerHTML='<span>'+message+'</span><button data-act="retry">Retry</button>';
  $('#save').hidden=true;
}
function save() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(state));
    $('#failure').hidden=true;
    $('#save').hidden=false;
    if($('#draftStatus')) $('#draftStatus').textContent=hasDraft(row(dialog.dataset.id))?'Draft saved locally':'';
    return true;
  } catch {
    saveFailure('Local save failed. Export a meet copy to keep this work.');
    if($('#draftStatus')) $('#draftStatus').textContent='Draft in memory · Local save failed';
    return false;
  }
}
let noticeTimer;
function notice(message) {
  const el=$('#notice');
  clearTimeout(noticeTimer);
  el.textContent=message;
  noticeTimer=setTimeout(()=>el.textContent='',4200);
}
function restoreFocus(id, fallback='heats',show=false) {
  const target=id && document.querySelector('#board [data-id="'+id+'"][data-act="edit"]');
  const button=target || actButton(fallback);
  button?.focus({preventScroll:true});
  if(target && show) {
    const rect=target.getBoundingClientRect();
    if(rect.top < $('#toolwrap').getBoundingClientRect().height+6 || rect.bottom>window.innerHeight) {
      target.scrollIntoView({block:'center',behavior:'instant'});
    }
  }
}
function change(title,target,action) {
  const before=clone(entries());
  action();
  const after=clone(entries());
  if(JSON.stringify(before)!==JSON.stringify(after)) {
    state.undo.push({title,event:state.event,target,before,after});
    state.redo=[];
  }
  refresh();
  restoreFocus(target,'reseed',true);
  notice(title);
}
function historyStep(reverse) {
  const group=reverse?state.redo:state.undo;
  const job=group.pop();
  if(!job) return;
  (reverse?state.undo:state.redo).push(job);
  state.event=job.event;
  const values=reverse?job.after:job.before;
  for(const r of values) Object.assign(row(r.entry_id),r);
  moving=null;
  refresh();
  restoreFocus(job.target, reverse?'undo':'redo',true);
  notice((reverse?'Redid ':'Undid ')+job.title);
}
function refresh(persist=true) {
  if(persist) save();
  $('#events').innerHTML=meet.events.map(e=>{
    const list=state.entries.filter(r=>r.event_id===e.id);
    return '<button type="button" data-act="event" data-id="'+e.id+'" aria-pressed="'+(e.id===state.event)+'">'+e.name+
      '<span class="count">'+list.filter(x=>!scratched(x)).length+'</span>'+(list.some(hasDraft)?'<span class="draftDot" title="Has a draft" aria-label="Draft"></span>':'')+'</button>';
  }).join('');
  for(const view of ['heats','entries']) actButton(view).setAttribute('aria-pressed',state.view===view);
  for(const [key,label] of [['undo','Undo'],['redo','Redo']]) {
    const item=state[key].at(-1),button=actButton(key);
    const title=label+(item?' '+item.title:'');
    button.setAttribute('aria-label',title);
    button.title=title;
    button.disabled=!item;
  }
  $('#tools').hidden=!!moving;
  const panel=$('#movePanel');
  panel.hidden=!moving;
  if(moving) {
    const from=row(moving);
    panel.innerHTML=icon('move')+'<div><strong>Select a lane for '+identified(from)+'</strong><small>'+
      (from.heat ? placement(from.heat,from.lane)+' · Occupied lanes swap' : 'Choose a vacant lane')+
      '</small></div><button class="outline" data-act="cancel-move">Cancel</button>';
  }
  $('#board').innerHTML=state.view==='heats'?heatView():entryView();
  for(const button of $$('#board button.edit, #board button.retired, .rosterRow button:first-child, .destination, .fill')) {
    const item=button.dataset.id && row(button.dataset.id);
    const spot=item ? (item.heat? placement(item.heat,item.lane):item.scratch_heat?placement(item.scratch_heat,item.scratch_lane):'Unassigned') : placement(button.dataset.h,button.dataset.l);
    button.removeAttribute('aria-label');
    button.insertAdjacentHTML('beforeend','<span class="sr-only"> '+spot+(item?' · Edit entry':'')+'</span>');
  }
  $('#print').innerHTML=printSheets();
}
function swimmer(e) {
  return '<span class="swimmer"><strong>'+e.name+'</strong><span>'+e.team+' <span class="dot">·</span> '+e.swimmer_id+'</span></span>';
}
function clock(e) {
  return '<span class="clock'+(e.seed_time?'':' none')+'"><span>'+time(e)+'</span>'+
    (hasDraft(e)?'<small>Draft</small>':'')+'</span>';
}
function block(lane) {
  return '<span class="block">'+lane+'</span>';
}
function editLabel(e) {
  return 'Edit '+identified(e)+' · '+e.team+' · '+time(e)+' · '+(scratched(e)?'Scratched':e.heat?placement(e.heat,e.lane):'Unassigned');
}
function rowActions(e) {
  const label=identified(e);
  return '<button class="swap" data-act="move" data-id="'+e.entry_id+'" title="Move or swap '+label+'" aria-label="Move or swap '+label+'">'+icon('move')+'</button>'+
    '<button class="more" data-act="edit" data-id="'+e.entry_id+'" aria-label="More actions for '+label+'" title="Edit or scratch '+label+'">'+icon('more')+'</button>';
}
function laneRow(h,l) {
  const e=entries().find(r=>mixed(r,h,l));
  const prior=entries().filter(r=>r.scratch_heat===h && r.scratch_lane===l);
  const out=prior[0], current=e || out;
  const spot=placement(h,l);
  const start='<div class="lane'+(!e?' empty':'')+(out&&!e?' out':'')+'">';
  const body=block(l)+(current?swimmer(current):'<span class="vacant">Vacant</span>');
  if(moving) {
    const from=row(moving), same=e===from;
    const label= same?'Selected':e?'Swap':'Move';
    return start+'<button data-act="destination" data-h="'+h+'" data-l="'+l+'" aria-label="'+label+' · '+spot+(e?' · '+identified(e):' · Vacant')+'" class="destination'+(same?' selected':'')+'" '+(same || (!from.heat && e)?'disabled':'')+'>'+block(l)+(e?swimmer(e):'<span class="vacant">Vacant</span>')+'<span class="destLabel">'+label+'</span></button></div>';
  }
  if(!current) return start+'<button data-act="fill" class="fill" data-h="'+h+'" data-l="'+l+'" aria-label="Move a swimmer to vacant '+spot+'">'+body+'<span>Move here</span></button></div>';
  if(!e) return start+'<button data-act="edit" data-id="'+out.entry_id+'" class="retired" aria-label="'+editLabel(out)+' · '+spot+'">'+body+'<span class="outLabel">Scratched<small>Vacant</small></span></button>'+
    '<button class="swap" data-act="fill" data-h="'+h+'" data-l="'+l+'" title="Move to vacant lane" aria-label="Move to vacant '+spot+'">'+icon('move')+'</button></div>';
  return start+'<button class="edit" data-act="edit" data-id="'+e.entry_id+'" aria-label="'+editLabel(e)+'" title="Edit time or scratch '+identified(e)+'">'+body+clock(e)+icon('edit')+'</button>'+rowActions(e)+'</div>';
}
function heatView() {
  const all=entries();
  const extras=all.filter(e=>scratched(e) ? !e.scratch_heat || !vacant(e.scratch_heat,e.scratch_lane) ||
    all.find(x=>x.scratch_heat===e.scratch_heat && x.scratch_lane===e.scratch_lane)!==e : !e.heat);
  const boards=Array.from({length:slots(state.event)},(_,i)=>{
    const h=i+1,n=all.filter(e=>e.heat===h).length;
    return '<section class="heat" aria-label="Heat '+h+'"><div class="heatHead"><h2>Heat '+h+'</h2><span class="occupancy">'+n+' swimmer'+(n===1?'':'s')+'</span><span class="rope" aria-hidden="true"></span></div>'+
      '<div class="columns" aria-hidden="true"><span>Lane</span><span>Swimmer</span><span>Seed time</span><span>Swap</span></div>'+
      laneNumbers.map(l=>laneRow(h,l)).join('')+'</section>';
  }).join('');
  return '<div class="grid">'+boards+'</div>'+(!moving && extras.length?'<section class="heat extra"><h2>Off the lanes</h2>'+extras.map(entryRow).join('')+'</section>':'');
}
function entryRow(e) {
  const former=e.scratch_heat?' · H'+e.scratch_heat+' L'+e.scratch_lane:'';
  return '<div class="rosterRow'+(scratched(e)?' out':'')+'"><button data-act="edit" data-id="'+e.entry_id+'" aria-label="'+editLabel(e)+'">'+swimmer(e)+
    '<span class="position">'+(scratched(e)?'Scratched'+former:e.heat?placement(e.heat,e.lane):'Unassigned')+'</span>'+
    '<span class="sourceTime">'+time(original(e.entry_id))+'</span>'+clock(e)+icon('edit')+'</button>'+
    (scratched(e)?'<button class="restore" data-act="restore" data-id="'+e.entry_id+'">Restore</button>':rowActions(e))+'</div>';
}
function entryView() {
  const list=entries();
  return '<section class="heat roster"><div class="heatHead"><h2>'+list.length+' entries</h2><span class="occupancy">'+
    list.filter(scratched).length+' scratched</span><span class="rope"></span></div>'+
    '<div class="rosterColumns" aria-hidden="true"><span>Swimmer</span><span>Placement</span><span>Original</span><span>Seed time</span></div>'+
    list.map(entryRow).join('')+'</section>';
}
function showDialog(title,content,focus,entryId='') {
  dialog.dataset.id=entryId;
  dialog.innerHTML='<div class="dialogTop"><h2 id="dialogTitle">'+title+'</h2><button type="button" class="icon" data-act="close" aria-label="Close">'+icon('close')+'</button></div>'+content;
  dialog.showModal();
  if(focus) $(focus).focus({preventScroll:true});
}
function dismiss() {
  if(!dialog.open) return;
  const id=dialog.dataset.id;
  dialog.close();
  dialog.innerHTML='';
  if(id) {
    refresh(false);
    restoreFocus(id);
  } else if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
}
function edit(id) {
  const e=row(id), prior=original(id);
  const spot=e.heat?placement(e.heat,e.lane):e.scratch_heat?'Former '+placement(e.scratch_heat,e.scratch_lane):'Unassigned';
  const draft=hasDraft(e);
  showDialog(e.name,
    '<p class="identity">'+e.team+' · '+e.swimmer_id+'</p><p class="detail">'+activeEvent().name+' · '+spot+'</p>'+
    '<form id="timeForm" novalidate><div class="fieldLabel"><label for="seed">Seed time</label><span>Original '+time(prior)+'</span></div>'+
    '<div class="field">'+icon('clock')+'<input id="seed" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="mm:ss.hh" aria-describedby="hint error" value="'+escapeText(draft?state.drafts[id]:e.seed_time)+'">'+
    '<button type="button" data-act="clear-time" title="Clear time" aria-label="Clear time" class="icon">'+icon('close')+'</button></div>'+
    '<p id="hint">mm:ss.hh · Leave blank for no time</p><p class="error" id="error" role="alert"></p>'+
    '<div class="draftInfo" '+(draft?'':'hidden')+'><span id="draftStatus">'+(draft?'Draft saved locally':'')+'</span><button type="button" data-act="discard">Discard draft</button></div>'+
    '<div class="editActions"><button type="submit" class="primary">Save time</button></div></form>'+
    '<div class="quick">'+(scratched(e)?'<button data-act="restore" data-id="'+id+'">'+icon('undo')+'Restore entry</button>':
      '<button data-act="move" data-id="'+id+'">'+icon('move')+'Move or swap</button><button class="danger" data-act="scratch" data-id="'+id+'">'+icon('scratch')+'Scratch</button>')+'</div>',null,id);
  const input=$('#seed');
  input.addEventListener('input',()=>{
    if(input.value===e.seed_time) delete state.drafts[id];
    else state.drafts[id]=input.value;
    input.removeAttribute('aria-invalid');
    $('#error').textContent='';
    $('.draftInfo').hidden=!hasDraft(e);
    save();
  });
  $('#timeForm').onsubmit=event=>{
    event.preventDefault();
    const value=input.value.trim();
    if(!seededTime(value)) {
      $('#error').textContent='Use two digits per field, like 01:04.25. Seconds range from 00 to 59.';
      input.setAttribute('aria-invalid','true');
      input.focus();
      return;
    }
    delete state.drafts[id];
    dismiss();
    if(e.seed_time===value) {
      save(); restoreFocus(id); return;
    }
    change(identified(e)+' · '+time(e)+' → '+(value||'No time'),id,()=>e.seed_time=value);
  };
  input.focus({preventScroll:true});
  input.select();
}
function scratch(id) {
  const e=row(id);
  dismiss();
  change('Scratch · '+identified(e),id,()=>{
    Object.assign(e,{status:'scratched',scratch_heat:e.heat,scratch_lane:e.lane,heat:null,lane:null});
  });
}
function restore(id) {
  const e=row(id);
  const options=[];
  for(let h=1;h<=slots(state.event);h++) {
    for(const l of laneNumbers) {
      if(vacant(h,l)) options.push([h,l]);
    }
  }
  const assign=(h,l)=>{
    dismiss();
    change('Restore · '+identified(e)+' · '+placement(h,l),id,()=>{
      Object.assign(e,{status:'entered',heat:h,lane:l,scratch_heat:null,scratch_lane:null});
    });
  };
  if(e.scratch_heat && vacant(e.scratch_heat,e.scratch_lane)) {
    assign(e.scratch_heat,e.scratch_lane);
    return;
  }
  showDialog('Restore '+e.name,'<p class="identity">'+e.team+' · '+e.swimmer_id+'</p><p class="detail">'+activeEvent().name+' · Choose an open lane</p>'+
    '<div class="options">'+options.map(([h,l])=>'<button class="option" type="button" data-slot="'+h+','+l+'">'+placement(h,l)+icon('arrow')+'</button>').join('')+'</div>',null,id);
  $$('[data-slot]').forEach(button=>button.onclick=()=>assign(...button.dataset.slot.split(',').map(Number)));
}
function beginMove(id) {
  dismiss();
  moveView=state.view;
  moving=id;
  state.view='heats';
  notice('');
  refresh(false);
  const first=$('.destination:not(:disabled)');
  first?.focus({preventScroll:true});
  const selected=$('.destination.selected') || first;
  if(selected && (selected.getBoundingClientRect().bottom<100 || selected.getBoundingClientRect().top>innerHeight)) selected.scrollIntoView({block:'center',behavior:'instant'});
}
function endMove() {
  const id=moving;
  moving=null;
  state.view=moveView;
  refresh();
  restoreFocus(id,'heats',true);
}
function place(id,h,l) {
  const e=row(id), other=entries().find(r=>mixed(r,h,l));
  if(other===e || (!e.heat && other)) return;
  dismiss();
  if(moving) state.view=moveView;
  moving=null;
  const description=other?'Swap · '+identified(e)+' ↔ '+identified(other):'Move · '+identified(e)+' → '+placement(h,l);
  change(description,id,()=>{
    if(other) Object.assign(other,{heat:e.heat,lane:e.lane});
    Object.assign(e,{heat:h,lane:l});
  });
}
function fill(h,l) {
  showDialog('Move to lane '+l,'<p class="detail">'+activeEvent().name+' · Heat '+h+'</p>'+
    '<div class="options">'+entries().filter(e=>!scratched(e)).sort((a,b)=>a.name.localeCompare(b.name)).map(e=>
      '<button type="button" class="option" data-act="place" data-id="'+e.entry_id+'" data-h="'+h+'" data-l="'+l+'">'+swimmer(e)+
      (e.heat?'H'+e.heat+' · L'+e.lane:'Unassigned')+icon('arrow')+'</button>').join('')+'</div>');
}
function confirmReseed() {
  const list=clone(entries());
  seed(list);
  const count=list.filter(e=>!scratched(e) && !mixed(row(e.entry_id),e.heat,e.lane)).length;
  const drafts=entries().filter(hasDraft).length;
  const description=count?count+' swimmer'+(count===1?'':'s')+' will change lanes. Manual placements in this event will be replaced.':'All lanes already match the club order.';
  showDialog('Reseed '+activeEvent().name+'?', '<p class="description">'+description+'</p>'+
    '<p>Fastest swimmers go in the last heat, in lanes '+meet.lane_priority.join(', ')+'. Swimmers with no time go last in the seed order. Scratches stay out.</p>'+
    (drafts?'<p class="warning">Reseeding uses saved times. '+drafts+' unfinished draft'+(drafts===1?' stays':'s stay')+' with the entries.</p>':'')+
    '<div class="dialogActions"><button data-act="close" class="outline">'+(count?'Cancel':'Close')+'</button>'+
    (count?'<button data-act="apply-seed" class="primary">Reseed event</button>':'')+'</div>');
}
function csvCell(value) {
  return /[",\r\n]/.test(String(value)) ? '"'+String(value).replaceAll('"','""')+'"' : String(value??'');
}
function csv() {
  const fields=['entry_id','event_id','swimmer_id','name','team','seed_time','status','note','heat','lane','scratch_heat','scratch_lane','original_seed_time','event_name'];
  const data=state.entries.map(e=>{
    const r={...e,original_seed_time:original(e.entry_id).seed_time,event_name:meet.events.find(x=>x.id===e.event_id).name};
    return fields.map(key=>csvCell(r[key])).join(',');
  });
  return [fields.join(','),...data].join('\r\n')+'\r\n';
}
function download(name,content,type) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  dismiss();
}
function exportMeet() {
  const drafts=Object.keys(state.drafts).length;
  showDialog('Export meet','<p class="detail">'+meet.name+' · All '+state.entries.length+' entries</p>'+
    '<div class="options"><button class="option" data-act="json">'+icon('download')+'<span><strong>Meet file · JSON</strong><small>Open on another device with original entries, lanes, scratches, drafts and undo history.</small></span>'+icon('arrow')+'</button>'+
    '<button class="option" data-act="csv">'+icon('heats')+'<span><strong>Heat sheet · CSV</strong><small>All events, current lanes, saved times and scratches.</small></span>'+icon('arrow')+'</button></div>'+
    (drafts?'<p class="warning">'+drafts+' unfinished time draft'+(drafts===1?'':'s')+' included in the meet file.</p>':'')+
    '<a class="original" download="riverside-original-entries.csv" href="./entries.csv">Download original CSV</a>');
}
function openMeet() {
  showDialog('Open meet','<p class="description">Choose a meet JSON exported from Heat Sheet.</p>'+
    '<label class="fileLabel" for="file">Meet file</label><input type="file" id="file" accept=".json,application/json">'+
    '<p role="alert" class="error" id="openError"></p><div id="preview"></div>'+
    '<div class="dialogActions"><button data-act="close" class="outline">Cancel</button><button id="applyFile" class="primary" type="button" disabled>Open meet</button></div>');
  const file=$('#file'), button=$('#applyFile'), feedback=$('#openError'), preview=$('#preview');
  let request=0;
  file.onchange=async()=>{
    const item=file.files[0],current=++request;
    feedback.textContent='';
    preview.innerHTML='';
    button.disabled=true;
    if(!item) return;
    try {
      const data=validate(JSON.parse(await item.text()));
      if(current!==request || !button.isConnected) return;
      const txt=data.entries.filter(scratched).length+' scratched · '+Object.keys(data.drafts).length+' drafts';
      preview.innerHTML='<h3>'+meet.name+'</h3><p>'+data.entries.length+' entries · '+txt+'</p><p class="warning">Opening replaces the current meet on this device.</p>';
      button.disabled=false;
      button.onclick=()=>{
        state=data;
        moving=null;
        dismiss(); refresh();
        notice('Opened '+meet.name);
        window.scrollTo(0,0);
      };
    } catch(error) {
      if(current!==request) return;
      feedback.textContent=error.constructor===Error?error.message:'Choose a valid Heat Sheet meet JSON. Your meet is unchanged.';
      file.value='';
    }
  };
}
function printSheets() {
  return meet.events.map(event=>{
    const all=state.entries.filter(e=>e.event_id===event.id);
    const extra=all.filter(e=>scratched(e) || !e.heat);
    const groups=Array.from({length:slots(event.id)},(_,i)=>{
      const h=i+1;
      return '<h3>Heat '+h+'</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Finish time</th></tr></thead><tbody>'+
        laneNumbers.map(l=>{
          const e=all.find(r=>mixed(r,h,l));
          const former=all.find(r=>r.scratch_heat===h && r.scratch_lane===l);
          return '<tr><td>'+l+'</td>'+(e?'<td>'+e.name+'</td><td>'+e.swimmer_id+'</td><td>'+e.team+'</td><td>'+time(e)+'</td><td></td>':
            '<td colspan="5">Vacant'+(former?' · Scratched — '+identified(former):'')+'</td>')+'</tr>';
        }).join('')+'</tbody></table>';
    }).join('');
    return '<article><div>'+meet.name+' · '+meetDate+'</div><h2>'+event.name+'</h2>'+groups+
      (extra.length?'<h3>Scratches &amp; unassigned entries</h3>'+extra.map(e=>'<p>'+(scratched(e)?'Scratched':'Unassigned')+
        (e.scratch_heat?' · '+placement(e.scratch_heat,e.scratch_lane):'')+' · '+identified(e)+' · '+e.team+' · '+time(e)+'</p>').join(''):'')+'</article>';
  }).join('');
}
function printMeet() {
  const count=Object.keys(state.drafts).length;
  if(count) showDialog('Print both events?', '<p>'+count+' unfinished time draft'+(count===1?' is':'s are')+' saved separately. The sheets use committed times.</p><div class="dialogActions"><button class="outline" data-act="close">Cancel</button><button class="primary" data-act="print-current">Print sheets</button></div>');
  else window.print();
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button[data-act]');
  if(!b || b.disabled) return;
  if(!dialog.open) lastFocus=b;
  const {act,id,h,l}=b.dataset;
  if(moving && !['destination','cancel-move'].includes(act)) endMove();
  switch(act) {
    case 'event':
      state.event=id; refresh(); $('#events [aria-pressed="true"]').focus({preventScroll:true}); break;
    case 'entries': case 'heats': state.view=act; refresh(); break;
    case 'edit': edit(id); break;
    case 'clear-time': case 'discard':
      $('#seed').value=act==='discard'?row(dialog.dataset.id).seed_time:'';
      $('#seed').dispatchEvent(new Event('input')); $('#seed').focus(); break;
    case 'scratch': scratch(id); break;
    case 'restore': restore(id); break;
    case 'move': beginMove(id); break;
    case 'destination': place(moving,+h,+l); break;
    case 'fill': fill(+h,+l); break;
    case 'place': place(id,+h,+l); break;
    case 'cancel-move': endMove(); break;
    case 'undo': case 'redo': historyStep(act==='redo'); break;
    case 'reseed': confirmReseed(); break;
    case 'apply-seed': dismiss(); change('Reseed · '+activeEvent().name,null,()=>seed(entries())); break;
    case 'close': dismiss(); break;
    case 'export': exportMeet(); break;
    case 'json': download('riverside-meet.json',JSON.stringify(state,null,2),'application/json'); break;
    case 'csv': download('riverside-heats.csv',csv(),'text/csv'); break;
    case 'open': openMeet(); break;
    case 'print': printMeet(); break;
    case 'print-current': dismiss(); window.print(); break;
    case 'retry': if(save()) notice('Saved locally'); break;
  }
});
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
document.addEventListener('keydown',event=>{
  if(dialog.open || event.isComposing || event.target.closest('input,textarea,select,[contenteditable]')) return;
  if(event.key==='Escape' && moving) endMove();
  if(event.ctrlKey || event.metaKey) {
    const key=event.key.toLowerCase();
    if(key==='z'||key==='y') {
      event.preventDefault();
      if(moving) endMove();
      historyStep(key==='y'||event.shiftKey);
    }
  }
});
refresh(!readFailed);
if(readFailed) saveFailure('The saved meet could not be opened. Open a meet file or retry saving this copy.');
