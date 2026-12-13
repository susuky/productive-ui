'use strict';
const $ = id => document.getElementById(id);
const KEY = 'checkin-desk/v1';
const narrow = matchMedia('(max-width:899px)');
const personById = id => state.attendees.find(x => x.id === id);
const selected = () => personById(state.selectedId);
const validChange = value => value && typeof value.checkedIn === 'boolean' && typeof value.notes === 'string';
let state = null, restored = null, origin = null, dirty = false, loading = false;

function parseActivity(text) {
  const data = JSON.parse(text), ids = new Set(), filters = data?.filters;
  const valid = data?.format === KEY && typeof data.event === 'string' &&
    Array.isArray(data.attendees) && data.attendees.every(x => {
      if (!validChange(x) || !(typeof x.id === 'string' || Number.isFinite(x.id)) || ids.has(x.id) ||
        ![x.name,x.organization,x.session,x.ticket].every(v => typeof v === 'string')) return false;
      ids.add(x.id);
      return true;
    }) && filters && typeof filters.session === 'string' && typeof filters.query === 'string' &&
    ['all','done','waiting'].includes(filters.status) &&
    (data.selectedId === null || ids.has(data.selectedId)) &&
    (data.undo === null || (data.undo && ids.has(data.undo.id) && validChange(data.undo.previous)));
  if (!valid) throw new Error('Invalid activity');
  return data;
}

function feedback(id,text = '') {
  $(id).textContent = text;
  $(id).hidden = !text;
}

function store(next, errorId = 'storageError', navigation = false) {
  try { localStorage.setItem(KEY,JSON.stringify(next)); }
  catch {
    if (navigation) state = next;
    feedback(errorId, navigation ? '選取與篩選未儲存，請檢查瀏覽器儲存空間。' :
      '無法儲存，請檢查瀏覽器儲存空間後再試一次。');
    return false;
  }
  state = next;
  feedback(errorId);
  feedback('storageError');
  return true;
}

function matches(x,q) {
  return [x.name,x.organization,x.ticket].some(v => v.toLocaleLowerCase().includes(q));
}
function inScope() {
  const {session,query} = state.filters, q = query.toLocaleLowerCase();
  return state.attendees.filter(x => (session === 'all' || session === x.session) && matches(x,q));
}
function visible(scope = inScope()) {
  const {status} = state.filters;
  return scope.filter(x => status === 'all' || (status === 'done') === x.checkedIn);
}
function icon(name, className = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('aria-hidden','true');
  if (className) svg.classList.add(className);
  use.setAttribute('href','#' + name);
  svg.append(use);
  return svg;
}
function element(tag,cls,text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function highlighted(tag,cls,text) {
  const node = element(tag,cls), q = state.filters.query.toLocaleLowerCase();
  const index = q ? text.toLocaleLowerCase().indexOf(q) : -1;
  if (index < 0) node.textContent = text;
  else node.append(text.slice(0,index),element('mark','',text.slice(index,index+q.length)),text.slice(index+q.length));
  return node;
}

function drawBar() {
  const count = state.attendees.filter(x => x.checkedIn).length, total = state.attendees.length;
  $('eventName').textContent = state.event || '活動報到台';
  $('progress').textContent = '全場已到 ' + count + ' / ' + total;
  document.querySelector('.meter i').style.width = (total ? 100*count/total : 0) + '%';
  const undo = state.undo, target = undo ? personById(undo.id) : restored;
  $('undo').disabled = !undo;
  $('undo').hidden = !target;
  if (!target) return;
  let label = '已復原';
  if (undo) {
    const old = undo.previous;
    if (old.checkedIn === target.checkedIn) label = '復原備註';
    else if (old.notes !== target.notes) label = '復原修改';
    else label = target.checkedIn ? '復原報到' : '復原取消報到';
  }
  $('undoLabel').textContent = label;
  $('target').replaceChildren(element('span','undoCode',target.ticket),element('span','undoName',' ' + target.name));
  $('undo').title = label + ' ' + target.ticket + ' ' + target.name + ' · ' + target.organization;
  $('undo').setAttribute('aria-label',$('undo').title);
}

function makeRow(person,index) {
  const row = element('li','row'), current = person.id === state.selectedId;
  row.dataset.selected = String(current);
  row.dataset.id = person.id;
  const open = element('button','open');
  const description = [person.name,person.ticket,person.organization,person.session].join(' ');
  open.append(element('span','sr','開啟 '));
  open.setAttribute('aria-current',String(current));
  if (narrow.matches) open.setAttribute('aria-haspopup','dialog');
  const stub = element('span','stub');
  stub.append(highlighted('span','code',person.ticket),element('small','',person.session));
  const identity = element('span','identity');
  identity.append(highlighted('strong','',person.name),highlighted('span','organization',person.organization));
  if (person.notes) {
    const preview = element('span','preview');
    preview.append(icon('note'),element('span','',person.notes));
    identity.append(preview);
  }
  open.append(stub,identity,icon('pen','editIcon'),element('span','sr',person.checkedIn ? ' 已報到' : ' 未報到'));
  open.onclick = () => openEditor(person,index,'open');
  const quick = element('button','quick ' + (person.checkedIn ? 'done' : 'primary'));
  quick.append(icon(person.checkedIn ? 'tick' : 'add'),person.checkedIn ? '已報到' : '報到');
  quick.setAttribute('aria-label',(person.checkedIn ? '已報到，編輯 ' : '報到 ') + description);
  quick.onclick = () => {
    if (person.checkedIn) return openEditor(person,index,'quick');
    leaveDraft(() => save(person,{checkedIn:true,notes:person.notes},{id:person.id,index,source:'quick'}));
  };
  row.append(open,quick);
  return row;
}

function drawList() {
  const f = state.filters, scope = inScope(), list = visible(scope);
  const done = scope.filter(x => x.checkedIn).length;
  const counts = {all:scope.length, waiting:scope.length-done, done};
  $('session').value = f.session;
  $('clear').hidden = !f.query;
  for (const button of $('status').children) {
    const status = button.dataset.status;
    button.setAttribute('aria-pressed',String(status === f.status));
    button.querySelector('span').textContent = counts[status];
  }
  $('rows').replaceChildren(...list.map(makeRow));
  $('summary').textContent = '符合篩選的來賓共 ' + list.length + ' 位';
  $('outside').hidden = !selected() || list.some(x => x.id === state.selectedId);
  $('noResults').hidden = list.length > 0;
  if (!list.length) {
    const any = state.attendees.length;
    const other = f.query && state.attendees.some(x => matches(x,f.query.toLocaleLowerCase()));
    $('noTitle').textContent = any ? '目前沒有符合條件的來賓' : '此活動沒有來賓';
    $('reset').hidden = !any;
    $('reset').textContent = other ? '在全部場次與狀態中搜尋' : '清除篩選';
    $('reset').onclick = () => {
      setFilters({session:'all',status:'all',query:other ? f.query : ''});
      $('query').focus({preventScroll:true});
    };
  }
}

function setFilters(filters) {
  store({...state,filters},'storageError',true);
  if ($('query').value !== filters.query) $('query').value = filters.query;
  drawList();
  if (window.scrollY > 0) window.scrollTo(0,0);
}
$('query').oninput = () => setFilters({...state.filters,query:$('query').value});
$('clear').onclick = () => {
  setFilters({...state.filters,query:''});
  $('query').focus({preventScroll:true});
};
$('session').onchange = () => setFilters({...state.filters,session:$('session').value});
for (const button of $('status').children) {
  button.onclick = () => setFilters({...state.filters,status:button.dataset.status});
}
$('query').onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    const first = $('rows').querySelector('.open');
    if (first) first.focus();
    else $('query').blur();
  }
};

function restorePosition(where) {
  if (!where) return;
  const list = visible();
  let index = list.findIndex(x => x.id === where.id);
  const remains = index >= 0;
  if (!remains) index = Math.max(0,Math.min(where.index,list.length - 1));
  const row = $('rows').children[index];
  const control = row?.querySelector(remains ? '.' + where.source : '.open') || $('reset');
  if (control.hidden) return;
  control.focus({preventScroll:true});
  const rect = (row || control).getBoundingClientRect();
  const filters = document.querySelector('.filters');
  const top = getComputedStyle(filters).position === 'sticky' ? filters.getBoundingClientRect().bottom :
    Math.max(0,$('bar').getBoundingClientRect().bottom);
  if (rect.top < top) window.scrollBy(0,rect.top-top-2);
  else if (rect.bottom > innerHeight) window.scrollBy(0,rect.bottom-innerHeight+2);
}

function resetEditor() {
  const x = selected();
  $('editor').hidden = !x;
  $('choose').hidden = !!x;
  dirty = false;
  feedback('saveError');
  if (!x) return;
  $('ticketNo').textContent = x.ticket;
  $('when').textContent = x.session;
  $('person').textContent = x.name;
  $('context').textContent = x.organization;
  $('checked').checked = x.checkedIn;
  $('notes').value = x.notes;
  $('revert').disabled = $('save').disabled = true;
}
function watchDraft() {
  const x = selected();
  dirty = x.checkedIn !== $('checked').checked || x.notes !== $('notes').value;
  $('revert').disabled = $('save').disabled = !dirty;
}
$('checked').onchange = watchDraft;
$('notes').oninput = watchDraft;
$('revert').onclick = () => { resetEditor(); $('checked').focus(); };
window.addEventListener('beforeunload', event => {
  if (dirty) { event.preventDefault(); event.returnValue = ''; }
});

function confirmAction(title, reason, cancel, proceed, action) {
  $('confirmTitle').textContent = title;
  $('reason').textContent = reason;
  $('stay').textContent = cancel;
  $('proceed').textContent = proceed;
  feedback('replaceError');
  $('proceed').onclick = action;
  $('confirm').showModal();
}
$('stay').onclick = () => $('confirm').close();

function leaveDraft(action) {
  if (!dirty) return action();
  const x = selected();
  confirmAction('放棄尚未儲存的修改？',x.name + ' · ' + x.ticket,
    '繼續編輯','放棄修改',() => {
      $('confirm').close();
      resetEditor();
      action();
    });
}

function showMobile() {
  $('mobile').append($('editor'));
  $('mobile').showModal();
  $('editor').scrollTop = 0;
  $('cancel').focus({preventScroll:true});
}
function openEditor(x,index,source) {
  const show = () => {
    origin = {id:x.id,index,source};
    if (x.id !== state.selectedId) {
      store({...state,selectedId:x.id},'storageError',true);
      for (const row of $('rows').children) {
        const current = row === $('rows').children[index];
        row.dataset.selected = String(current);
        row.querySelector('.open').setAttribute('aria-current',String(current));
      }
      $('outside').hidden = true;
      resetEditor();
    }
    if (narrow.matches) showMobile();
    else {
      $('editor').scrollTop = 0;
      $('checked').focus({preventScroll:true});
    }
  };
  if (x.id === state.selectedId) show();
  else leaveDraft(show);
}
function hideMobile() {
  if ($('mobile').open) $('mobile').close();
  if ($('editor').parentElement !== $('inspector')) $('inspector').append($('editor'));
}
function closeEditor() {
  leaveDraft(() => { hideMobile(); restorePosition(origin); });
}
$('cancel').onclick = closeEditor;
$('mobile').oncancel = event => { event.preventDefault(); closeEditor(); };
narrow.addEventListener('change', () => {
  if (!state) return;
  if (narrow.matches && (dirty || $('editor').contains(document.activeElement))) showMobile();
  else if (!narrow.matches && $('mobile').open) {
    hideMobile();
    $('checked').focus({preventScroll:true});
  }
  for (const open of document.querySelectorAll('.open')) {
    if (narrow.matches) open.setAttribute('aria-haspopup','dialog');
    else open.removeAttribute('aria-haspopup');
  }
});

function replacePerson(person, patch) {
  return state.attendees.map(record => record.id === person.id ? {...record,...patch} : record);
}
function save(person, next, where, editor = false) {
  const previous = {checkedIn:person.checkedIn,notes:person.notes};
  if (previous.checkedIn === next.checkedIn && previous.notes === next.notes) return;
  if (!store({...state,attendees:replacePerson(person,next),selectedId:person.id,
      undo:{id:person.id,previous}},editor ? 'saveError' : 'storageError')) return;
  hideMobile();
  drawBar();
  drawList();
  resetEditor();
  const result = previous.checkedIn === next.checkedIn ? '已更新備註' :
    next.checkedIn ? '已報到' : '已取消報到';
  $('message').textContent = [person.name,person.ticket,result].join(' ');
  restorePosition(where);
}
$('editor').onsubmit = event => {
  event.preventDefault();
  const person = selected();
  if (!person) return;
  save(person,{checkedIn:$('checked').checked,notes:$('notes').value},origin ||
    {id:person.id,index:0,source:'open'},true);
};

function undoLast() {
  if (!state.undo) return;
  const revert = () => {
    const {id,previous} = state.undo, person = personById(id);
    if (!store({...state,attendees:replacePerson(person,previous),undo:null})) return;
    restored = person;
    drawBar();
    drawList();
    if (state.selectedId === id) resetEditor();
    $('message').textContent = '已復原 ' + person.name + ' ' + person.ticket;
    if (visible().some(p => p.id === id)) restorePosition({id,index:0,source:'open'});
    else $('files').focus({preventScroll:true});
  };
  if (state.undo.id === state.selectedId) leaveDraft(revert);
  else revert();
}
$('undo').onclick = undoLast;

function mount() {
  restored = origin = null;
  $('welcome').hidden = true;
  $('desk').hidden = false;
  $('switcher').append($('loadActions'));
  const sessions = new Set(state.attendees.map(x => x.session));
  if (state.filters.session !== 'all') sessions.add(state.filters.session);
  $('session').replaceChildren(new Option('全部場次','all'),
    ...Array.from(sessions,s => new Option(s,s)));
  $('query').value = state.filters.query;
  document.title = (state.event ? state.event + ' · ' : '') + '活動報到台';
  drawBar();
  drawList();
  resetEditor();
}

function download(name, value, type) {
  const url = URL.createObjectURL(new Blob([value],{type}));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),2000);
}
$('files').onclick = () => leaveDraft(() => {
  $('whole').textContent = '交接用 · 全部 ' + state.attendees.length + ' 位、篩選與復原紀錄';
  $('scope').textContent = '依目前篩選 · ' + visible().length + ' 位來賓';
  feedback('fileError');
  $('library').showModal();
});
$('dismiss').onclick = () => $('library').close();
$('export').onclick = () => download('checkin.json',JSON.stringify(state,null,2),'application/json');
$('csv').onclick = () => {
  const keys = ['id','name','organization','session','ticket','checkedIn','notes'];
  const quote = value => '"' + String(value).replaceAll('"','""') + '"';
  download('attendees.csv',[keys.join(','),...visible().map(x =>
    keys.map(key => quote(x[key])).join(','))].join('\r\n'),'text/csv;charset=utf-8');
};

async function loadActivity(read,sample = false) {
  if (loading) return;
  loading = true;
  feedback('fileError');
  try {
    const incoming = parseActivity(await read());
    const accept = () => {
      if (!store(incoming,$('confirm').open ? 'replaceError' : 'fileError')) return;
      $('confirm').close();
      $('library').close();
      mount();
      window.scrollTo(0,0);
      $('message').textContent = '已開啟 ' + incoming.event + '，共 ' + incoming.attendees.length + ' 位來賓';
      $('files').focus({preventScroll:true});
    };
    if (!state) accept();
    else confirmAction(sample ? '開啟示範活動？' : '匯入活動？',
      '將開啟「' + incoming.event + '」的 ' + incoming.attendees.length + ' 位來賓資料，取代本機「' +
      state.event + '」的報到進度與復原紀錄。','取消','取代目前活動',accept);
  } catch {
    feedback('fileError',sample ? '無法開啟示範活動，請再試一次。' : '請選擇完整的 checkin-desk/v1 活動 JSON 檔。');
  } finally { loading = false; }
}
$('import').onclick = () => $('file').click();
$('file').onchange = () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (file) loadActivity(() => file.text());
};
$('sample').onclick = () => loadActivity(async () => (await fetch('sample.json')).text(),true);

for (const dialog of [$('mobile'),$('library'),$('confirm')]) {
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      if (dialog === $('mobile')) closeEditor();
      else dialog.close();
    }
  };
}

document.addEventListener('keydown',event => {
  if (!state || event.isComposing || $('confirm').open || $('library').open) return;
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && $('editor').contains(event.target)) {
    event.preventDefault();
    if (dirty) $('editor').requestSubmit();
    return;
  }
  if ($('mobile').open) return;
  if (event.key === 'Escape' && $('editor').contains(event.target)) {
    closeEditor();
    return;
  }
  if (event.target.matches('input,select,textarea')) return;
  if (event.key === '/' && !(event.metaKey || event.ctrlKey || event.altKey)) {
    event.preventDefault();
    $('query').focus();
    $('query').select();
  }
  if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey && state.undo) {
    event.preventDefault();
    undoLast();
  }
});

// Release sticky headers if enlarged text leaves too little room for the list.
function fitBars() {
  const header = $('bar').offsetHeight;
  const filters = document.querySelector('.filters').offsetHeight;
  const stickyHeader = header < innerHeight * .34 && innerHeight > 340;
  const stickyFilters = stickyHeader && header + filters < innerHeight * .56 && innerHeight > 490;
  $('bar').style.position = stickyHeader ? 'sticky' : 'static';
  document.querySelector('.filters').style.position = stickyFilters ? 'sticky' : 'static';
  const root = document.documentElement.style;
  root.setProperty('--bar',(stickyHeader ? header : 0) + 'px');
  root.setProperty('--filters',(stickyFilters ? filters : 0) + 'px');
}
const observer = new ResizeObserver(fitBars);
observer.observe($('bar'));
observer.observe(document.querySelector('.filters'));
window.addEventListener('resize',fitBars);

try {
  const saved = localStorage.getItem(KEY);
  if (saved) state = parseActivity(saved);
} catch { feedback('fileError','無法讀取本機活動，請重新匯入活動檔。'); }
if (state) mount();
else $('welcome').hidden = false;

