'use strict';
const $ = id => document.getElementById(id);
const KEY = 'checkin-desk/v1';
const mobile = matchMedia('(max-width: 880px)');
const statuses = [...$('status').querySelectorAll('input')];
const emptyFilters = () => ({session:'all',status:'all',query:''});
let state = JSON.parse(localStorage.getItem(KEY) || 'null') ||
  {format:KEY,event:'',attendees:[],filters:emptyFilters(),selectedId:null,undo:null};
let incoming;
let visibleIds = new Set();
let feedbackTimer;

function store() { localStorage.setItem(KEY, JSON.stringify(state)); }
function byId(id) { return state.attendees.find(x => x.id === id); }
function selected() { return byId(state.selectedId); }
function active() { return !!state.event || !!state.attendees.length; }
function matches() {
  const f = state.filters, q = f.query.toLocaleLowerCase();
  return state.attendees.filter(x => (f.session === 'all' || f.session === x.session) &&
    [x.name, x.organization, x.ticket].some(y => y.toLocaleLowerCase().includes(q)));
}
function visible(found = matches()) {
  const status = state.filters.status;
  return found.filter(x => status === 'all' || (status === 'done') === x.checkedIn);
}
function create(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}
function sessionLabel(s) {
  return ['上午','下午'].includes(s) ? s + '場' : s;
}
function describe(x) { return x.name + ' ' + x.ticket; }

function init() {
  const opened = active();
  document.body.classList.toggle('opened', opened);
  $('desk').hidden = $('files').hidden = $('overview').hidden = !opened;
  $('welcome').hidden = opened;
  if (!opened) {
    $('startActions').append($('loadActions'));
    return;
  }
  $('csv').after($('loadActions'));
  $('event').textContent = state.event || '活動報到台';
  document.title = $('event').textContent + ' · 活動報到台';
  const sessions = new Set(state.attendees.map(x => x.session));
  if (state.filters.session !== 'all') sessions.add(state.filters.session);
  $('session').replaceChildren(new Option('全部場次', 'all'));
  for (const s of sessions) $('session').add(new Option(sessionLabel(s), s));
  syncFilters();
  renderRows();
  showSelection();
  historyBar();
  $('scroll').scrollTop = 0;
}
function syncFilters() {
  $('query').value = state.filters.query;
  $('session').value = state.filters.session;
  for (const item of statuses) item.checked = item.value === state.filters.status;
}
function renderRows() {
  const found = matches(), rows = visible(found);
  visibleIds = new Set(rows.map(x => x.id));
  const n = state.attendees.length, done = state.attendees.filter(x => x.checkedIn).length;
  const counted = found.filter(x => x.checkedIn).length;
  $('summary').textContent = '已報到 ' + done + ' / ' + n;
  $('meter').max = n || 1;
  $('meter').value = done;
  $('clear').hidden = !state.filters.query;
  $('allCount').textContent = found.length;
  $('doneCount').textContent = counted;
  $('waitingCount').textContent = found.length - counted;
  $('count').textContent = '顯示 ' + rows.length + ' 位來賓';
  $('empty').hidden = rows.length > 0;
  $('emptyText').textContent = n ? '沒有符合條件的來賓' : '這場活動尚無來賓';
  $('reset').hidden = !n;
  $('fullSize').textContent = '完整交接檔 · 全部 ' + n + ' 位來賓與進度 · JSON';
  $('csvSize').textContent = '目前顯示的 ' + rows.length + ' 位來賓 · CSV';
  const fragment = document.createDocumentFragment();
  for (const x of rows) {
    const item = create('li', 'row');
    item.dataset.id = x.id;
    const open = create('button', 'open grid');
    open.setAttribute('aria-label', '開啟 ' + describe(x) + '，' + x.organization + '，' + x.session +
      (x.checkedIn ? '，已報到' : '，未報到') + (x.notes ? '，有備註' : ''));
    const name = create('span', 'name', x.name);
    if (x.notes) {
      const note = icon('note');
      note.classList.add('note');
      name.append(note);
    }
    const organization = create('span', 'org', x.organization);
    const session = create('span', 'session', x.session);
    const ticket = create('span', 'ticket', x.ticket);
    open.append(name, organization, session, ticket);
    open.onclick = () => openPerson(x);
    const action = create('button', x.checkedIn ? 'done' : 'checkin');
    action.append(icon(x.checkedIn ? 'done' : 'check'), x.checkedIn ? '已報到' : '報到');
    action.setAttribute('aria-label', x.checkedIn ? '已報到，編輯 ' + describe(x) : '報到 ' + describe(x));
    action.onclick = () => x.checkedIn ? openPerson(x) : checkIn(x, item);
    item.append(open, action);
    fragment.append(item);
  }
  $('rows').replaceChildren(fragment);
  markSelection();
}
function markSelection() {
  const current = selected();
  for (const row of $('rows').children) {
    const isSelected = !!current && row.dataset.id === String(current.id);
    row.dataset.selected = String(isSelected);
    row.firstElementChild.setAttribute('aria-current', String(isSelected));
  }
  $('outside').hidden = !current || visibleIds.has(current.id);
  $('resume').hidden = !current;
  if (current) {
    $('resumeTicket').textContent = current.ticket;
    $('resume').setAttribute('aria-label', '接續編輯 ' + describe(current));
  }
}
function filter(change) {
  Object.assign(state.filters, change);
  store();
  renderRows();
  $('scroll').scrollTop = 0;
}
$('query').oninput = e => filter({query:e.target.value});
$('query').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); };
$('session').onchange = e => filter({session:e.target.value});
$('status').onchange = e => filter({status:e.target.value});
$('clear').onclick = () => {
  $('query').value = '';
  filter({query:''});
  $('query').focus();
};
$('reset').onclick = () => { filter(emptyFilters()); syncFilters(); };

function showSelection() {
  const x = selected();
  $('editor').hidden = !x;
  $('unselected').hidden = !!x;
  if (!x) return;
  $('person').textContent = x.name;
  $('ticket').textContent = x.ticket;
  $('context').textContent = [x.organization, sessionLabel(x.session)].filter(Boolean).join(' · ');
  $('checked').checked = x.checkedIn;
  $('notes').value = x.notes;
}
function changed(x, next) {
  return x.checkedIn !== next.checkedIn || x.notes !== next.notes;
}
function values() { return {checkedIn:$('checked').checked, notes:$('notes').value}; }
function discardOK() {
  const x = selected();
  return !x || !changed(x, values()) || window.confirm('捨棄 ' + describe(x) + ' 尚未儲存的變更？');
}
function openPerson(x) {
  if (x.id !== state.selectedId) {
    if (!discardOK()) return;
    state.selectedId = x.id;
    store();
    markSelection();
    showSelection();
  }
  if (mobile.matches) {
    $('details').showModal();
  } else {
    $('checked').focus({preventScroll:true});
  }
}
function positionEditor() {
  if (!mobile.matches && $('details').open) $('details').close();
  (mobile.matches ? $('details') : $('side')).append($('editor'));
}
mobile.addEventListener('change', positionEditor);
$('resume').onclick = () => openPerson(selected());
function closeEditor() {
  if (!discardOK()) return;
  showSelection();
  $('details').close();
}
$('closeEditor').onclick = closeEditor;
$('details').oncancel = event => { event.preventDefault(); closeEditor(); };
$('details').onclick = event => { if (event.target === $('details')) closeEditor(); };

function applyChange(x, next) {
  if (!changed(x, next)) return;
  state.undo = {id:x.id, previous:{checkedIn:x.checkedIn,notes:x.notes}};
  Object.assign(x, next);
  store();
  renderRows();
  showSelection();
  historyBar();
}
function checkIn(x, item) {
  if (!discardOK()) return;
  const focusIndex = [...$('rows').children].indexOf(item);
  const keyboard = item.lastElementChild.matches(':focus-visible');
  state.selectedId = x.id;
  applyChange(x, {checkedIn:true,notes:x.notes});
  if (keyboard) {
    const next = $('rows').children[focusIndex] || $('rows').lastElementChild;
    (next ? next.firstElementChild : $('undo')).focus({preventScroll:true});
  }
}
$('editor').onsubmit = event => {
  event.preventDefault();
  const x = selected();
  if (!x) return;
  applyChange(x, values());
  if ($('details').open) $('details').close();
};
function historyBar(restored) {
  clearTimeout(feedbackTimer);
  const x = restored || (state.undo && byId(state.undo.id));
  $('history').hidden = !x;
  $('undo').hidden = $('undo').disabled = !state.undo;
  if (!x) return;
  let result;
  if (restored) {
    result = x.checkedIn ? '已復原 · 已報到' : '已復原 · 未報到';
    feedbackTimer = setTimeout(() => { $('history').hidden = true; }, 4500);
  } else {
    const prev = state.undo.previous;
    result = x.checkedIn === prev.checkedIn ? '已更新備註' : x.checkedIn ? '已報到' : '已取消報到';
    if (prev.checkedIn !== x.checkedIn && x.notes !== prev.notes) result += '、更新備註';
    $('undo').title = '復原上次修改 ' + describe(x);
    $('undo').setAttribute('aria-label', $('undo').title);
  }
  $('last').replaceChildren(create('strong', '', x.name), create('span', 'ticket', x.ticket), create('span', 'result', result));
}
$('undo').onclick = () => {
  if (!state.undo) return;
  const x = byId(state.undo.id);
  if (!x || (x === selected() && !discardOK())) return;
  Object.assign(x, state.undo.previous);
  state.undo = null;
  store();
  renderRows();
  if (x === selected()) showSelection();
  historyBar(x);
};

function download(name, value, type) {
  const url = URL.createObjectURL(new Blob([value], {type})), a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function saveFile() { download('checkin.json', JSON.stringify(state,null,2), 'application/json'); }
$('export').onclick = () => { saveFile(); $('actions').close(); };
$('backup').onclick = saveFile;
$('csv').onclick = () => {
  const keys = ['id','name','organization','session','ticket','checkedIn','notes'];
  const quote = value => '"' + String(value).replaceAll('"','""') + '"';
  download('attendees.csv', [keys.join(','), ...visible().map(x => keys.map(k => quote(x[k])).join(','))].join('\r\n'), 'text/csv;charset=utf-8');
  $('actions').close();
};
$('files').onclick = () => {
  $('loadError').hidden = true;
  $('actions').showModal();
};
for (const dialog of [$('actions'), $('replace')]) {
  dialog.onclick = e => {
    if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
  };
}
function load(candidate) {
  const f = candidate.filters;
  if (candidate.format !== KEY || typeof candidate.event !== 'string' ||
    !Array.isArray(candidate.attendees) || !f || typeof f.session !== 'string' ||
    !['all','waiting','done'].includes(f.status) || typeof f.query !== 'string' ||
    !candidate.attendees.every(x => x.id != null && typeof x.checkedIn === 'boolean' &&
      ['name','organization','ticket','session','notes'].every(k => typeof x[k] === 'string'))) {
    throw new Error('invalid event');
  }
  incoming = candidate;
  if (active()) {
    const progress = work => '「' + work.event + '」（已報到 ' +
      work.attendees.filter(x => x.checkedIn).length + ' / ' + work.attendees.length + '）';
    $('replaceText').textContent = '開啟' + progress(incoming) + '會取代本機' +
      progress(state) + '的名單、備註與進度。';
    $('actions').close();
    $('replace').showModal();
  } else useIncoming();
}
function useIncoming() {
  state = incoming;
  incoming = null;
  store();
  $('replace').close();
  init();
}
$('confirm').onclick = useIncoming;
function showError(message) {
  const error = active() ? $('loadError') : $('welcomeError');
  error.textContent = message;
  error.hidden = false;
}
$('import').onclick = () => $('file').click();
$('file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try { load(JSON.parse(await file.text())); }
  catch { showError('無法匯入。請選擇報到台下載的活動 JSON 檔。'); }
};
$('sample').onclick = async () => {
  try { load(await fetch('sample.json').then(response => response.json())); }
  catch { showError('無法開啟示範活動。'); }
};
positionEditor();
init();
