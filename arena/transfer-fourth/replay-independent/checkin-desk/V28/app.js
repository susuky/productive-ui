const $ = id => document.getElementById(id);
const KEY = 'checkin-desk/v1';
const initialFilters = {session:'all', status:'all', query:''};
const narrow = matchMedia('(max-width:850px)');
let state = JSON.parse(localStorage.getItem(KEY) || 'null');
let noticeTimer;
let currentRow;
let draftId = null;

function selected() {
  return state?.attendees.find(x => x.id === state.selectedId);
}
function visible(f = state.filters) {
  const q = f.query.toLocaleLowerCase();
  return state.attendees.filter(x =>
    (f.session === 'all' || x.session === f.session) &&
    (f.status === 'all' || (f.status === 'done') === x.checkedIn) &&
    [x.name, x.organization, x.ticket].some(y => y.toLocaleLowerCase().includes(q))
  );
}
function countDone(s) {
  return s.attendees.filter(x => x.checkedIn).length;
}
function identity(x) {
  return x.name + ' · ' + x.ticket;
}
function icon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  const use = document.createElementNS(ns,'use');
  use.setAttribute('href','#i-' + id);
  svg.setAttribute('class','icon');
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function label(className,text) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}
function notice(text) {
  clearTimeout(noticeTimer);
  $('notice').textContent = text;
  $('notice').hidden = false;
  noticeTimer = setTimeout(() => $('notice').hidden = true, 2600);
}
function ask(title,message,action,proceed) {
  $('promptTitle').textContent = title;
  $('message').textContent = message;
  $('confirm').textContent = action || '知道了';
  $('stay').hidden = !action;
  $('stay').onclick = () => $('prompt').close();
  $('confirm').onclick = () => {
    $('prompt').close();
    proceed?.();
  };
  $('prompt').showModal();
}
function store(next) {
  try {
    localStorage.setItem(KEY,JSON.stringify(next));
    state = next;
    return true;
  } catch {
    ask('儲存失敗','裝置儲存空間不足或已停用。請釋放空間或允許網站儲存後再試一次。');
    return false;
  }
}
function dirty() {
  const x = selected();
  return !!x && x.id === draftId && (x.checkedIn !== $('checked').checked || x.notes !== $('notes').value);
}
function guard(fn) {
  if (!dirty()) return fn();
  ask('放棄未儲存的修改？',identity(selected()) + ' 的變更尚未儲存。', '放棄修改', () => {
    fillEditor();
    fn();
  });
}
function renderHistory() {
  const u = state.undo;
  const x = u && state.attendees.find(a => a.id === u.id);
  $('history').hidden = !x;
  $('undo').disabled = !x;
  if (!x) return;
  const changes = [];
  if (u.previous.checkedIn !== x.checkedIn) changes.push(x.checkedIn ? '已報到' : '取消報到');
  if (u.previous.notes !== x.notes) changes.push('修改備註');
  const text = changes.join('、') || '已修改';
  const who = document.createElement('b');
  who.textContent = identity(x);
  $('last').replaceChildren(who,document.createTextNode(text));
  $('undo').setAttribute('aria-label','復原上次修改 ' + identity(x) + ' ' + text);
}
function makeRow(x) {
  const row = document.createElement('li');
  row.className = 'guest';
  row.dataset.selected = String(x.id === state.selectedId);
  const open = document.createElement('button');
  open.className = 'open';
  open.setAttribute('aria-label',['開啟',x.name,x.ticket,x.session,x.organization,x.checkedIn ? '已報到' : '未報到',x.notes ? '有備註' : ''].join(' ').trim());
  open.setAttribute('aria-pressed',row.dataset.selected);
  open.append(label('guestName',x.name),label('org',x.organization),label('time',x.session),label('stub',x.ticket),icon('next'));
  if (x.notes) {
    const preview = label('guestNote','');
    preview.append(icon('note'),label('',x.notes));
    open.append(preview);
  }
  open.onclick = () => openPerson(x.id);
  const quick = document.createElement('button');
  quick.className = x.checkedIn ? 'quick done' : 'quick primary';
  if (x.checkedIn) quick.append(icon('check'));
  quick.append(x.checkedIn ? '已報到' : '報到');
  quick.setAttribute('aria-label',(x.checkedIn ? '已報到，編輯 ' : '報到 ') + x.name + ' ' + x.ticket);
  quick.onclick = () => {
    if (x.checkedIn) return openPerson(x.id);
    guard(() => {
      if (savePerson(x,{checkedIn:true,notes:x.notes})) returnFocus();
    });
  };
  row.append(open,quick);
  if (x.id === state.selectedId) currentRow = row;
  return row;
}
function renderList({restart = false} = {}) {
  for (const key of ['session','status','query']) {
    if ($(key).value !== state.filters[key]) $(key).value = state.filters[key];
    $(key).dataset.active = String(state.filters[key] !== 'all');
  }
  $('clearQuery').hidden = !state.filters.query;
  const list = visible();
  currentRow = null;
  $('rows').replaceChildren(...list.map(makeRow));
  $('summary').textContent = list.length + ' 位';
  $('empty').hidden = list.length > 0;
  $('emptyTitle').textContent = state.attendees.length ? '沒有符合條件的來賓' : '此活動還沒有來賓';
  $('clearFilters').hidden = !!list.length || !state.attendees.length;
  const {session,status,query} = state.filters;
  const matches = query && (session !== 'all' || status !== 'all') ? visible({...initialFilters,query}).length : list.length;
  $('broaden').hidden = matches <= list.length;
  if (matches > list.length) {
    const scope = session === 'all' ? '其他報到狀態' : status === 'all' ? '其他場次' : '篩選範圍外';
    $('moreMatches').textContent = scope + '有 ' + (matches - list.length) + ' 位相符，顯示全部 ' + matches + ' 位';
  }
  $('outside').hidden = !!currentRow || !selected();
  $('progress').textContent = '全場已報到 ' + countDone(state) + ' / ' + state.attendees.length + ' 位';
  if (restart) $('results').scrollTop = 0;
  renderHistory();
}
function reflectDraft() {
  $('stateText').textContent = $('checked').checked ? '已報到' : '未報到';
  $('save').textContent = dirty() ? '儲存修改' : '儲存';
  $('cancel').textContent = narrow.matches ? '取消' : '重設';
  $('cancel').disabled = !narrow.matches && !dirty();
}
function fillEditor() {
  const x = selected();
  $('noPerson').hidden = !!x;
  $('editor').hidden = !x;
  draftId = x?.id ?? null;
  if (!x) return;
  $('person').textContent = x.name;
  $('context').textContent = x.organization;
  $('ticket').textContent = x.ticket;
  $('sessionName').textContent = x.session;
  $('checked').checked = x.checkedIn;
  $('notes').value = x.notes;
  reflectDraft();
}
function startDesk() {
  const active = !!state;
  document.body.classList.toggle('active',active);
  $('welcome').hidden = active;
  for (const k of ['workspace','progress','storage','transfer']) $(k).hidden = !active;
  $(active ? 'fileActions' : 'startActions').prepend($('import'));
  $(active ? 'fileActions' : 'startActions').append($('sample'));
  if (!active) return;
  $('event').textContent = state.event || '活動報到台';
  document.title = state.event ? state.event + '｜活動報到台' : '活動報到台';
  const sessions = new Set(state.attendees.map(x => x.session));
  if (state.filters.session !== 'all') sessions.add(state.filters.session);
  $('session').replaceChildren(new Option('全部場次','all'),...[...sessions].filter(s=>s && s !== 'all').map(s => new Option(s,s)));
  renderList({restart:true});
  fillEditor();
  if (currentRow && currentRow.getBoundingClientRect().top >= $('results').getBoundingClientRect().bottom) {
    currentRow.scrollIntoView({block:'center'});
  }
}
function showSheet() {
  $('sheet').append($('editor'));
  $('sheet').showModal();
  $('editor').scrollTop = 0;
  $('closePerson').focus({preventScroll:true});
}
function returnFocus() {
  const target = currentRow?.querySelector('.open');
  if (target) {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  } else if (!$('clearFilters').hidden) {
    $('reset').focus({preventScroll:true});
  } else {
    $('results').focus({preventScroll:true});
  }
}
function closeSheet() {
  if (!$('sheet').open) return;
  $('sheet').close();
  $('side').append($('editor'));
  returnFocus();
}
function openPerson(id) {
  const open = () => {
    if (state.selectedId !== id) {
      if (!store({...state,selectedId:id})) return;
      renderList();
      fillEditor();
    }
    if (narrow.matches) showSheet();
    else {
      returnFocus();
      $('side').scrollTop = 0;
    }
  };
  if (id === state.selectedId) open();
  else guard(open);
}
function updateFilters(filters) {
  if (!store({...state,filters})) return renderList();
  renderList({restart:true});
}
for (const k of ['session','status','query']) {
  $(k).addEventListener(k === 'query' ? 'input' : 'change',() => {
    updateFilters({...state.filters,[k]:$(k).value});
  });
}
$('query').addEventListener('keydown',e => {
  if (e.key === 'Enter' && !e.isComposing) $('query').blur();
});
$('clearQuery').onclick = () => {
  updateFilters({...state.filters,query:''});
  $('query').focus();
};
$('broaden').onclick = () => {
  updateFilters({...initialFilters,query:state.filters.query});
  $('results').focus({preventScroll:true});
};
$('reset').onclick = () => {
  updateFilters({...initialFilters});
  $('query').focus();
};
function savePerson(x,values) {
  const previous = {checkedIn:x.checkedIn,notes:x.notes};
  if (previous.checkedIn === values.checkedIn && previous.notes === values.notes) return true;
  const attendees = state.attendees.map(a => a.id === x.id ? {...a,...values} : a);
  if (!store({...state,attendees,selectedId:x.id,undo:{id:x.id,previous}})) return false;
  $('notice').hidden = true;
  renderList();
  fillEditor();
  return true;
}
$('editor').onsubmit = e => {
  e.preventDefault();
  const x = selected();
  if (!x) return;
  const changed = dirty();
  if (!savePerson(x,{checkedIn:$('checked').checked,notes:$('notes').value})) return;
  closeSheet();
  if (!changed) notice('已儲存 ' + identity(x));
};
$('undo').onclick = () => guard(() => {
  const undo = state.undo;
  if (!undo) return;
  const x = state.attendees.find(a => a.id === undo.id);
  if (!x) return;
  const attendees = state.attendees.map(a => a.id === undo.id ? {...a,...undo.previous} : a);
  if (!store({...state,attendees,undo:null})) return;
  renderList();
  fillEditor();
  notice('已復原 ' + identity(x) + ' 的修改');
});
$('checked').onchange = reflectDraft;
$('notes').oninput = reflectDraft;
$('cancel').onclick = () => { fillEditor(); closeSheet() };
$('closePerson').onclick = () => guard(closeSheet);
$('sheet').oncancel = e => { e.preventDefault(); guard(closeSheet) };
narrow.addEventListener('change',() => {
  if (!narrow.matches) closeSheet();
  else if (dirty()) showSheet();
  reflectDraft();
});

// A JSON handoff carries the complete desk. CSV follows the current view.
function download(name,value,type) {
  const url = URL.createObjectURL(new Blob([value],{type}));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),2000);
}
$('transfer').onclick = () => guard(() => {
  $('overview').textContent = (state.event || '未命名活動') + ' · 已報到 ' + countDone(state) + ' / ' + state.attendees.length + ' 位';
  $('csvCount').textContent = visible().length + ' 位';
  $('resume').hidden = !selected();
  if (selected()) $('resumeName').textContent = '目前選取　' + identity(selected());
  $('handoff').showModal();
});
$('resume').onclick = () => {
  $('handoff').close();
  openPerson(state.selectedId);
};
$('export').onclick = () => download('checkin.json',JSON.stringify(state,null,2),'application/json');
$('csv').onclick = () => {
  const keys=['id','name','organization','session','ticket','checkedIn','notes'];
  const quote = x => '"' + String(x).replaceAll('"','""') + '"';
  download('attendees.csv',[keys.join(','),...visible().map(x => keys.map(k => quote(x[k])).join(','))].join('\r\n'),'text/csv;charset=utf-8');
};
function validWork(s) {
  if (s?.format !== KEY || typeof s.event !== 'string' || !Array.isArray(s.attendees)) return false;
  const fields = ['name','organization','session','ticket','notes'];
  const ids = new Set();
  for (const x of s.attendees) {
    if (!x || x.id == null || ids.has(x.id) || typeof x.checkedIn !== 'boolean' || fields.some(k => typeof x[k] !== 'string')) return false;
    ids.add(x.id);
  }
  const f = s.filters;
  if (!f || typeof f.session !== 'string' || typeof f.query !== 'string' || !['all','done','waiting'].includes(f.status)) return false;
  if (s.selectedId !== null && !ids.has(s.selectedId)) return false;
  const u = s.undo;
  return u === null || !!(u && ids.has(u.id) && typeof u.previous?.checkedIn === 'boolean' && typeof u.previous?.notes === 'string');
}
function importWork(work,isSample) {
  if (!validWork(work)) return fileError();
  const apply = () => {
    if (!store(work)) return;
    $('handoff').close();
    startDesk();
  };
  if (!state || (!state.event && !state.attendees.length)) return apply();
  const name = work.event || '未命名活動';
  const stats = work.attendees.length + ' 位來賓，已報到 ' + countDone(work) + ' 位';
  ask(isSample ? '切換到示範活動？' : '匯入並取代目前活動？',
    '即將開啟「' + name + '」\n' + stats + '。\n\n這會取代此裝置上的「' + state.event + '」及其報到進度。要保留目前進度，請先下載活動。',
    isSample ? '開啟示範活動' : '匯入並取代',apply);
}
function fileError() {
  ask('無法匯入活動','請選擇從報到台下載的完整 JSON 活動檔。' + (state ? '目前的活動資料已保留。' : ''));
}
$('import').onclick = () => $('file').click();
$('file').onchange = async () => {
  const f = $('file').files[0];
  if (!f) return;
  $('file').value = '';
  let work;
  try { work = JSON.parse(await f.text()) } catch { return fileError() }
  importWork(work,false);
};
$('sample').onclick = async () => {
  let work;
  try { work = await fetch('sample.json').then(r => r.json()) }
  catch { return ask('無法開啟示範活動','請重新載入頁面再試。') }
  importWork(work,true);
};
document.querySelector('[data-close]').onclick = () => $('handoff').close();
for (const dlg of [$('sheet'),$('handoff')]) {
  dlg.addEventListener('click',e => {
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      if (dlg === $('sheet')) guard(closeSheet);
      else dlg.close();
    }
  });
}
function resize() {
  if (window.visualViewport && visualViewport.scale === 1) {
    document.documentElement.style.setProperty('--viewport',visualViewport.height + 'px');
  }
}
window.visualViewport?.addEventListener('resize',resize);
resize();
startDesk();
