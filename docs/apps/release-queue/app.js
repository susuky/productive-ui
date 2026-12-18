'use strict';
/* Original records and storage keys stay compatible with the existing queue. */
const original = [
{id:'REL-108',title:'Search index rebuild',service:'Search',owner:'Nora',status:'ready',note:'Refresh the public product index.'},
{id:'REL-107',title:'Billing worker retry',service:'Billing',owner:'Alex',status:'blocked',note:'Retry queue stalls after an expired lease.'},
{id:'REL-106',title:'Mobile session refresh',service:'Identity',owner:'Mina',status:'ready',note:'Refresh credentials before the next request.'},
{id:'REL-105',title:'Image cache eviction',service:'Media',owner:'Nora',status:'blocked',note:'Old image variants remain in the cache.'},
{id:'REL-104',title:'Audit event export',service:'Admin',owner:'Alex',status:'ready',note:'Export the selected reporting period.'},
{id:'REL-103',title:'Warehouse reconciliation',service:'Inventory',owner:'Mina',status:'blocked',note:'Reconcile returned orders and available stock.'},
{id:'REL-102',title:'Notification batching',service:'Messaging',owner:'Nora',status:'ready',note:'Batch repeated delivery updates.'},
{id:'REL-101',title:'Checkout validation',service:'Checkout',owner:'Alex',status:'ready',note:'Keep field errors close to each input.'}];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels = {active:'All active', blocked:'Blocked', ready:'Ready', archived:'Archived'};
const icons = {
  ready:'<circle cx="12" cy="12" r="8"/><path d="m8 12 3 3 5-6"/>',
  blocked:'<path d="m12 3 10 18H2L12 3Z"/><path d="M12 8v6m0 3v.5"/>',
  archived:'<path d="M4 7h16v14H4zM3 3h18v4H3zM9 12h6"/>',
  left:'<path d="m14 6-6 6 6 6"/>',
  right:'<path d="m10 6 6 6-6 6"/>',
  archive:'<path d="M4 7h16v14H4zM3 3h18v4H3zM9 12h6"/>'
};
const svg = name => '<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>';
let items, context;
try {items = JSON.parse(localStorage.getItem('release-queue')) || structuredClone(original);}
catch {items = structuredClone(original);}
try {context = JSON.parse(sessionStorage.getItem('release-queue-view')) || {};}
catch {context = {};}
let selected = context.selected || null;
let query = context.query || '';
let filter = context.filter || 'active';
let queueScroll = context.scroll || 0;
let drafts = context.drafts || {};
let checked = new Set(context.checked);
let undoRecord = context.undoRecord || null, retryAction = null;
const owners = ['Nora','Alex','Mina'];
let errors = {}, saved = {}, composing = false, exportScope = 'view';
const exportRows = () => exportScope==='all' ? items : visible();
const mobile = () => matchMedia('(max-width:900px)').matches;
const pending = id => Boolean(drafts[id] && drafts[id]!==items.find(x=>x.id===id)?.owner);
const effectiveOwner = x => drafts[x.id] || x.owner;
const visible = () => items.filter(x => (filter === 'active' ? x.status !== 'archived' : x.status === filter) && [x.id,x.title,x.service,effectiveOwner(x)].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>Number(b.status==='blocked')-Number(a.status==='blocked'));
function saveContext() {
  try {sessionStorage.setItem('release-queue-view',JSON.stringify({selected,query,filter,scroll:queueScroll,drafts,checked:[...checked],undoRecord}));}
  catch {}
}
function persist(next) {
  try {localStorage.setItem('release-queue',JSON.stringify(next));items = next;return true;}
  catch {return false;}
}
function badge(status, cls='') {
  return '<span class="badge '+status+' '+cls+'">'+svg(status)+(labels[status]||status)+'</span>';
}
let noticeTimer;
function notify(message, options={}) {
  clearTimeout(noticeTimer);
  $('#notification span').textContent=message;
  $('#notification').hidden=false;
  $('#notification').classList.toggle('error',!!options.error);
  $('#undo').hidden=!options.undo;
  $('#retry').hidden=!options.retry;
  retryAction=options.retry||null;
  if(!options.error&&!options.undo&&!options.retry)noticeTimer=setTimeout(hideNotice,4500);
}
function hideNotice(){ $('#notification').hidden=true; retryAction=null; }
function renderFilters() {
  $('#status-filter').innerHTML=Object.entries(labels).map(([key,label]) => '<button type="button" class="filter" data-filter="'+key+'" aria-pressed="'+(filter===key)+'">'+label+'<span class="count">'+items.filter(x=>key==='active'?x.status!=='archived':x.status===key).length+'</span></button>').join('');
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{
    filter=b.dataset.filter;selected=null;queueScroll=0;saveContext();render();
    document.querySelector('[data-filter="'+filter+'"]').focus();
  });
}
function ownerOptions(x) {
  return owners.map(n=>'<option'+(n===(drafts[x.id]||x.owner)?' selected':'')+'>'+n+'</option>').join('');
}
function syncSelection() {
  const available = [...document.querySelectorAll('[data-batch-id]:enabled')];
  checked = new Set(available.filter(el=>el.checked).map(el=>el.dataset.batchId));
  $('#selection').hidden = !checked.size;
  $('#assign-open').textContent = 'Assign ('+checked.size+')';
  $('#select-view').disabled = !available.length;
  $('#select-view').checked = checked.size>0 && checked.size===available.length;
  $('#select-view').indeterminate = checked.size>0 && checked.size<available.length;
  saveContext();
}
function selectVisible(value) {
  document.querySelectorAll('[data-batch-id]:enabled').forEach(el=>{el.checked=value;});
  syncSelection();
}
$('#select-view').onchange = e=>selectVisible(e.target.checked);
$('#clear-selection').onclick = ()=>{
  selectVisible(false);
  (document.querySelector('[data-batch-id]:enabled') || $('#search')).focus();
};
$('#assign-open').onclick = ()=>{
  const rows = visible().filter(x=>checked.has(x.id));
  $('#assign-title').textContent = 'Assign '+rows.length+(rows.length===1?' release':' releases');
  $('#assign-rows').innerHTML = rows.map(x=>'<li><span>'+esc(x.title)+'<small>'+esc(x.id)+'</small></span><b>'+esc(x.owner)+'</b></li>').join('');
  $('#batch-owner').innerHTML = '<option value="">Choose owner</option>'+owners.map(name=>'<option'+(rows.every(x=>x.owner===name)?' disabled':'')+'>'+name+'</option>').join('');
  $('#assign-error').hidden = true;
  $('#assign-dialog').showModal();
};
$('#cancel-assign').onclick = ()=>$('#assign-dialog').close();
$('#assign-form').onsubmit = e=>{
  e.preventDefault();
  const owner = $('#batch-owner').value;
  const previous = items.filter(x=>checked.has(x.id) && x.owner!==owner).map(x=>({id:x.id, owner:x.owner}));
  if(previous.length){
    const next = items.map(x=>checked.has(x.id)?{...x,owner}:x);
    if(!persist(next)){
      $('#assign-error').hidden = false;
      return;
    }
    previous.forEach(x=>{saved[x.id]=true;});
    undoRecord = {owner, previous, message:previous.length+(previous.length===1?' release':' releases')+' → '+owner};
  }
  $('#assign-dialog').close();
  checked.clear();
  renderDetail();
  renderQueue();
  if(undoRecord)notify(undoRecord.message,{undo:true});
  else notify('Already assigned to '+owner+'.');
  (undoRecord?$('#undo'):$('#search')).focus({preventScroll:true});
};
function renderQueue() {
  const rows=visible();
  $('.workspace').classList.toggle('single-result',rows.length===1);
  $('#result-count').textContent=rows.length+' '+(rows.length===1?'release':'releases');
  $('#queue').innerHTML=rows.length?rows.map(x=>'<li class="release-row'+(selected===x.id?' selected':'')+(errors[x.id]?' has-error':'')+'">'+
    '<label class="batch-pick"><input type="checkbox" data-batch-id="'+x.id+'" aria-label="Select '+x.id+', '+esc(x.title)+'"'+(pending(x.id)?' disabled':checked.has(x.id)?' checked':'')+'></label>'+
    '<button class="record" data-id="'+x.id+'" aria-pressed="'+(selected===x.id)+'" aria-description="Assigned to '+esc(effectiveOwner(x))+(pending(x.id)?', unsaved assignment':'')+'">'+
    '<span class="row-id">'+x.id+'</span><span class="release-info"><strong>'+esc(x.title)+'</strong><span class="meta"><span class="mobile-id">'+x.id+' · </span>'+esc(x.service)+'</span></span><span class="row-summary">'+esc(x.note)+'</span>'+badge(x.status,'row-status')+'</button>'+
    '<div class="owner-cell"><select class="inline-owner" data-owner-id="'+x.id+'" aria-label="Assign '+x.id+' to">'+ownerOptions(x)+'</select><span class="owner-feedback'+(pending(x.id)?' pending':'')+'" role="status">'+(pending(x.id)?'Unsaved':saved[x.id]?'Saved':'')+'</span></div>'+
    (errors[x.id]?'<div class="row-error" role="status"><span>Couldn’t save this assignment.</span><button data-retry-id="'+x.id+'">Retry</button></div>':'')+'</li>').join(''):
    '<li class="empty"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v14H4zM8 9h8M8 13h5"/></svg><h2>'+(query?'No matching releases':filter==='archived'?'No archived releases':'No '+(filter==='active'?'active':filter)+' releases')+'</h2><p>'+(query?'Try another name, service, or owner.':filter==='archived'?'Archived releases will appear here.':'Choose another status to continue.')+'</p><button id="clear">Clear filters</button></li>';
  document.querySelectorAll('[data-batch-id]').forEach(el=>el.onchange=syncSelection);
  syncSelection();
  document.querySelectorAll('[data-id]').forEach(b=>{
    b.onclick=()=>openRelease(b.dataset.id);
    b.onkeydown=e=>{
      if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
      e.preventDefault();
      const buttons=[...document.querySelectorAll('[data-id]')],at=buttons.indexOf(b);
      const idx=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,at+(e.key==='ArrowDown'?1:-1)));
      buttons[idx].focus();
    };
  });
  document.querySelectorAll('[data-owner-id]').forEach(el=>el.onchange=()=>{
    drafts[el.dataset.ownerId]=el.value;saveContext();commitOwner(el.dataset.ownerId,'inline');
  });
  document.querySelectorAll('[data-retry-id]').forEach(b=>b.onclick=()=>commitOwner(b.dataset.retryId,'inline'));
  if($('#clear'))$('#clear').onclick=()=>{
    query='';filter='active';selected=null;queueScroll=0;$('#search').value='';saveContext();render();$('#search').focus();
  };
  $('#queue').scrollTop=queueScroll;
  $('#export').title='Export '+rows.length+' visible '+(rows.length===1?'release':'releases')+' as CSV';
  $('#export').setAttribute('aria-description',rows.length+' '+(rows.length===1?'release':'releases')+' in the current view');
}
function detailState(x) {
  if(errors[x.id])return {text:'Couldn’t save. Your assignment is kept here.',className:'status error'};
  if(drafts[x.id] && drafts[x.id]!==x.owner)return {text:'Unsaved changes',className:'status'};
  if(saved[x.id])return {text:'Saved locally · Assigned to '+x.owner,className:'status saved'};
  return {text:'Saved locally',className:'status'};
}
function renderDetail() {
  const x=items.find(x=>x.id===selected),rows=visible(),index=rows.findIndex(x=>x.id===selected);
  $('#detail').hidden=!x;
  $('#workspace').classList.toggle('has-detail',!!x);
  document.body.classList.toggle('detail-open',!!x);
  if(!x){$('#detail').innerHTML='';return;}
  const state=detailState(x);
  $('#detail').innerHTML='<div class="detail-nav"><button class="back" id="back" title="Back to queue (Escape)">'+svg('left')+'Queue</button><span class="detail-position">'+(index>=0?(index+1)+' of '+rows.length:'')+'</span><button class="nav-arrow" id="previous" aria-label="Previous release" title="Previous release (Alt + ↑)"'+(index<=0?' disabled':'')+'>'+svg('left')+'</button><button class="nav-arrow" id="next" aria-label="Next release" title="Next release (Alt + ↓)"'+(index<0||index===rows.length-1?' disabled':'')+'>'+svg('right')+'</button></div>'+
    '<div class="detail-content"><div class="detail-meta"><span class="row-id">'+x.id+'</span>'+badge(x.status)+'<button class="archive-button" id="archive">'+svg('archive')+(x.status==='archived'?'Restore':'Archive')+'</button></div><h2 id="detail-title" tabindex="-1">'+esc(x.title)+'</h2><p class="service">'+esc(x.service)+'</p><form id="edit"><label for="owner" class="owner-label">Assigned to</label><div class="assignment"><select id="owner" name="owner">'+ownerOptions(x)+'</select><button class="primary" type="submit" id="save" aria-label="'+(errors[x.id]?'Retry save':'Save changes')+'"'+(pending(x.id)?'':' hidden')+'>'+(errors[x.id]?'Retry':'Save')+'</button></div><span id="save-state" class="'+state.className+'" role="status">'+state.text+'</span></form><p class="note">'+esc(x.note)+'</p></div>';
  $('#back').onclick=closeDetail;
  $('#previous').onclick=()=>navigate(-1,'previous');
  $('#next').onclick=()=>navigate(1,'next');
  $('#owner').onchange=()=>{
    drafts[x.id]=$('#owner').value;saveContext();commitOwner(x.id,'detail');
  };
  $('#edit').onsubmit=e=>{e.preventDefault();if(!composing)commitOwner(x.id,'detail');};
  $('#archive').onclick=()=>archiveRelease(x.id);
}
function renderQueueSummary() {
  const el = $('#queue-summary');
  if (!el) return;
  const active = items.filter(x => x.status !== 'archived');
  const blocked = active.filter(x => x.status === 'blocked').length;
  const ready = active.filter(x => x.status === 'ready').length;
  const archived = items.length - active.length;
  const assigned = active.filter(x => Boolean(effectiveOwner(x))).length;
  const pct = active.length ? Math.round((assigned / active.length) * 100) : 100;
  el.innerHTML =
    '<span class="qs-item">Active <strong>' + active.length + '</strong></span>' +
    '<button type="button" class="qs-blocked" id="qs-blocked-jump" aria-pressed="' + (filter === 'blocked') + '">Blocked <strong>' + blocked + '</strong></button>' +
    '<span class="qs-item">Ready <strong>' + ready + '</strong></span>' +
    '<span class="qs-item">Archived <strong>' + archived + '</strong></span>' +
    '<span class="qs-item">Assigned <strong>' + pct + '%</strong></span>' +
    '<span class="qs-keys" aria-hidden="true"><kbd>j</kbd>/<kbd>k</kbd> move · <kbd>/</kbd> search · <kbd>Esc</kbd> close</span>';
  const btn = $('#qs-blocked-jump');
  if (btn) btn.onclick = () => {
    filter = filter === 'blocked' ? 'active' : 'blocked';
    saveContext();
    render();
  };
}
function render(){renderQueueSummary();renderFilters();renderDetail();renderQueue();}
function openRelease(id, focusTarget='heading') {
  if(!mobile()||!selected)queueScroll=mobile()?window.scrollY:$('#queue').scrollTop;
  selected=id;saveContext();renderDetail();renderQueue();
  if(mobile())window.scrollTo(0,0);
  if(focusTarget==='heading')$('#detail-title')?.focus({preventScroll:true});
  else {
    const target=$('#'+focusTarget),other=$('#'+(focusTarget==='next'?'previous':'next'));
    if(target && !target.disabled)target.focus();else if(other && !other.disabled)other.focus();else $('#detail-title')?.focus();
  }
}
function closeDetail() {
  const id=selected,returnScroll=queueScroll;selected=null;saveContext();render();
  document.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true});
  if(mobile())window.scrollTo(0,returnScroll);else $('#queue').scrollTop=returnScroll;
}
function navigate(direction,focusTarget) {
  const rows=visible(),i=rows.findIndex(x=>x.id===selected),target=rows[i+direction];
  if(target)openRelease(target.id,focusTarget);
}
function commitOwner(id,origin) {
  const x=items.find(x=>x.id===id),value=drafts[id]||x.owner;
  const next=items.map(item=>item.id===id?{...item,owner:value}:item);
  if(persist(next)){delete drafts[id];delete errors[id];saved[id]=true;}
  else {drafts[id]=value;errors[id]=true;delete saved[id];}
  saveContext();renderDetail();renderQueue();
  const target=(origin==='detail'?$(errors[id]?'#save':'#owner'):document.querySelector('[data-owner-id="'+id+'"]'))||$('#search');
  target.focus({preventScroll:true});
}
function archiveRelease(id) {
  const x=items.find(x=>x.id===id),previous={...x},updated={...x};
  const nextId=visible().find(item=>item.id!==id)?.id;
  if(x.status==='archived'){updated.status=x.previousStatus||'ready';delete updated.previousStatus;}
  else {updated.previousStatus=x.status;updated.status='archived';}
  if(!persist(items.map(item=>item.id===id?updated:item))){
    notify('Couldn’t '+(x.status==='archived'?'restore':'archive')+' '+id+'. Try again.',{error:true,retry:()=>archiveRelease(id)});return;
  }
  undoRecord={previous, message:id+' '+(updated.status==='archived'?'archived':'restored')+'.'};
  selected=null;saveContext();render();
  notify(undoRecord.message,{undo:true});
  (document.querySelector('[data-id="'+nextId+'"]')||document.querySelector('[data-filter="'+filter+'"]'))?.focus({preventScroll:true});
}
$('#search').value=query;
$('#search').oninput=e=>{query=e.target.value;selected=null;queueScroll=0;saveContext();renderDetail();renderQueue();};
$('#search').oncompositionstart=()=>composing=true;
$('#search').oncompositionend=()=>composing=false;
$('#undo').onclick=()=>{
  if(!undoRecord)return;
  const {previous,owner} = undoRecord;
  const next = items.map(x=>{
    if(owner){
      const old = previous.find(row=>row.id===x.id);
      return old && x.owner===owner ? {...x,owner:old.owner} : x;
    }
    return x.id===previous.id ? {...previous,owner:x.owner} : x;
  });
  if(!persist(next)){
    notify('Couldn’t undo. Try again.',{error:true,undo:true});return;
  }
  const focusId = owner ? previous[0].id : previous.id;
  undoRecord=null;
  render();
  notify(owner?'Assignment undone.':previous.id+' restored to '+previous.status+'.');
  (document.querySelector('[data-id="'+focusId+'"]')||document.querySelector('[data-filter="'+filter+'"]'))?.focus({preventScroll:true});
};
$('#retry').onclick=()=>retryAction?.();
$('#dismiss').onclick=()=>{
  undoRecord=null;saveContext();hideNotice();
  (selected?$('#detail-title'):document.querySelector('[data-filter="'+filter+'"]'))?.focus({preventScroll:true});
};
function downloadExport() {
  const rows=exportRows();
  const cell=v=>'"'+String(v).replace(/"/g,'""')+'"';
  const csv=(exportScope==='all'?'id,title,service,owner,status':'id,title,service,owner,status,notes')+'\n'+rows.map(x=>(exportScope==='all'?[x.id,x.title,x.service,x.owner,x.status]:[x.id,x.title,x.service,x.owner,x.status,x.note]).map(cell).join(',')).join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='releases.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  if(undoRecord)notify(undoRecord.message,{undo:true});
  else notify('Exported '+rows.length+' '+(rows.length===1?'release.':'releases.'));
}
function requestExport(scope='view'){
  exportScope=scope;$('#export-options').open=false;
  const rows=exportRows(),unfinished=rows.filter(x=>pending(x.id));
  if(!unfinished.length){downloadExport();return;}
  $('#export-summary').textContent=rows.length+' '+(rows.length===1?'release':'releases')+(exportScope==='all'?' in the full queue. ':' in this view. ')+unfinished.length+' '+(unfinished.length===1?'assignment has':'assignments have')+' unsaved changes.';
  $('#export-pending').innerHTML=unfinished.map(x=>'<li><strong>'+esc(x.id)+'</strong> '+esc(x.owner)+' → '+esc(effectiveOwner(x))+'</li>').join('');
  $('#export-error').hidden=true;$('#confirm-export').textContent='Save & export';
  $('#export-dialog').showModal();
}
$('#export').onclick=()=>requestExport('view');
$('#export-original').onclick=()=>requestExport('all');
$('#cancel-export').onclick=()=>$('#export-dialog').close();
$('#export-form').onsubmit=e=>{
  e.preventDefault();
  const ids=exportRows().filter(x=>pending(x.id)).map(x=>x.id);
  const next=items.map(x=>ids.includes(x.id)?{...x,owner:effectiveOwner(x)}:x);
  if(!persist(next)){
    ids.forEach(id=>{errors[id]=true;delete saved[id];});
    saveContext();renderDetail();renderQueue();
    $('#export-error').textContent='Couldn’t save. Your assignments are kept here.';$('#export-error').hidden=false;
    $('#confirm-export').textContent='Retry save & export';return;
  }
  ids.forEach(id=>{delete drafts[id];delete errors[id];saved[id]=true;});
  saveContext();renderDetail();renderQueue();$('#export-dialog').close();downloadExport();
};
$('#queue').addEventListener('scroll',()=>{
  if(!mobile()){queueScroll=$('#queue').scrollTop;saveContext();}
},{passive:true});
window.addEventListener('scroll',()=>{
  if(mobile()&&!selected){queueScroll=window.scrollY;saveContext();}
},{passive:true});
document.addEventListener('keydown',e=>{
  if(e.isComposing||composing||$('dialog[open]'))return;
  if(e.key==='Escape'&&$('#export-options').open){e.preventDefault();$('#export-options').open=false;$('#export-options summary').focus();return;}
  if(e.key==='Escape'&&selected){e.preventDefault();closeDetail();return;}
  const editing=e.target.matches('input,select,textarea,[contenteditable="true"]');
  if(e.key==='/'&&!editing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();if(selected&&mobile())closeDetail();$('#search').focus();return;
  }
  if(e.altKey && selected && !editing && ['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();navigate(e.key==='ArrowDown'?1:-1,e.key==='ArrowDown'?'next':'previous');
  }
  if(!editing && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key==='j' || e.key==='k')){
    const btns = [...document.querySelectorAll('#queue .record')];
    if(!btns.length) return;
    e.preventDefault();
    const curIdx = btns.findIndex(b => b === document.activeElement || b.dataset.id === selected);
    const delta = e.key === 'j' ? 1 : -1;
    const nextIdx = curIdx < 0 ? 0 : Math.max(0, Math.min(btns.length - 1, curIdx + delta));
    btns[nextIdx].focus();
    if(selected) openRelease(btns[nextIdx].dataset.id);
  }
});
render();
if(undoRecord)notify(undoRecord.message,{undo:true});
if(mobile()&&!selected)requestAnimationFrame(()=>window.scrollTo(0,queueScroll));

document.addEventListener('click',e=>{if(!e.target.closest('#export-options'))$('#export-options').open=false;});
