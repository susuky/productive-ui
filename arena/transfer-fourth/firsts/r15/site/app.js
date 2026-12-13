const $ = id => document.getElementById(id);
const KEY = 'checkin-desk/v1';
const columns = ['id','name','organization','session','ticket','checkedIn','notes'];
const compact = matchMedia('(max-width:939px)');
const selected = () => state.attendees.find(x => x.id === state.selectedId);
const identity = x => x.name + ' ' + x.ticket;
const statusName = checked => checked ? '已報到' : '未報到';
const statusButtons = document.querySelectorAll('#status button');
let state = null, timeout;

function issue(title, message) {
  $('issueTitle').textContent = title;
  $('message').textContent = message;
  $('issue').showModal();
}
function store(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    state = next;
    return true;
  } catch {
    issue('這次變更未儲存', '請騰出裝置空間，或允許瀏覽器儲存網站資料後再試。');
    return false;
  }
}
function valid(data) {
  if (!data || data.format !== KEY || typeof data.event !== 'string' || !Array.isArray(data.attendees)) return false;
  const f = data.filters;
  if (!f || typeof f.query !== 'string' || typeof f.session !== 'string' || !['all','waiting','done'].includes(f.status)) return false;
  const ids = new Set();
  for (const x of data.attendees) {
    if (!x || x.id == null || ids.has(x.id) || typeof x.checkedIn !== 'boolean' ||
      !['name','organization','session','ticket','notes'].every(k => typeof x[k] === 'string')) return false;
    ids.add(x.id);
  }
  const u = data.undo;
  return (data.selectedId === null || ids.has(data.selectedId)) &&
    (u === null || (ids.has(u?.id) && typeof u.previous?.checkedIn === 'boolean' && typeof u.previous.notes === 'string'));
}
function dismiss() {
  clearTimeout(timeout);
  $('toast').hidden = true;
}
function notice(message, undoable = false) {
  dismiss();
  $('quickUndo').hidden = !undoable;
  $('toast').hidden = false;
  $('notice').textContent = message;
  timeout = setTimeout(dismiss, undoable ? 6500 : 3500);
}
$('dismiss').onclick = dismiss;

function matching() {
  const f = state.filters, q = f.query.toLocaleLowerCase();
  return state.attendees.filter(x => (f.session === 'all' || x.session === f.session) &&
    [x.name,x.organization,x.ticket].some(y => y.toLocaleLowerCase().includes(q)));
}
function visible(people = matching()) {
  const s = state.filters.status;
  return s === 'all' ? people : people.filter(x => x.checkedIn === (s === 'done'));
}
function row(x) {
  const el = $('row').content.firstElementChild.cloneNode(true);
  const part = selector => el.querySelector(selector);
  el.dataset.selected = String(x.id === state.selectedId);
  el.dataset.id = x.id;
  part('.name').textContent = x.name;
  part('.ticket').textContent = x.ticket;
  part('.org').textContent = x.organization;
  part('.time').textContent = x.session;
  part('.memo').hidden = !x.notes;
  part('.memo span').textContent = x.notes;
  const profile = part('.profile');
  profile.setAttribute('aria-label', ['開啟', identity(x), x.organization, x.session, statusName(x.checkedIn), x.notes].join(' '));
  profile.setAttribute('aria-current',el.dataset.selected);
  profile.onclick = () => openPerson(x);
  part('.more').setAttribute('aria-label','編輯 ' + identity(x));
  part('.more').onclick = profile.onclick;
  const action = part('.check');
  action.classList.toggle('done', x.checkedIn);
  part('.check span').textContent = x.checkedIn ? '已報到' : '報到';
  action.setAttribute('aria-label', (x.checkedIn ? '已報到，查看 ' : '報到 ') + identity(x));
  action.onclick = x.checkedIn ? profile.onclick : () => {
    if (canLeave()) save(x, true, x.notes);
  };
  return el;
}
function renderList() {
  const f = state.filters;
  if ($('query').value !== f.query) $('query').value = f.query;
  $('clear').hidden = !f.query;
  $('session').value = f.session;
  const matches = matching(), list = visible(matches);
  const done = matches.filter(x => x.checkedIn).length;
  const counts = {all:matches.length, waiting:matches.length - done, done};
  for (const b of statusButtons) {
    const key = b.dataset.status;
    b.setAttribute('aria-pressed',String(key === f.status));
    b.querySelector('span').textContent = counts[key];
  }
  $('summary').textContent = state.event + ' · ' + list.length + ' 位來賓';
  $('rows').replaceChildren(...list.map(row));
  $('empty').hidden = list.length > 0;
  $('nothing').textContent = !state.attendees.length ? '活動名單是空的' :
    f.status === 'waiting' && matches.length ? '符合條件的來賓都已報到' : '沒有符合條件的來賓';
  $('reset').hidden = !state.attendees.length;
  const x = selected();
  $('outside').hidden = !x || list.includes(x);
  $('editor-title').textContent = $('outside').hidden ? '來賓資料' : '來賓資料 · 篩選範圍外';
  if (!$('outside').hidden) $('outside').textContent = '上次選取 · ' + identity(x) + '（篩選範圍外）';
}
function renderEditor() {
  const x = selected();
  $('unselected').hidden = !!x;
  $('editor').hidden = !x;
  if (!x) return;
  $('person').textContent = x.name;
  $('code').textContent = x.ticket;
  $('context').textContent = [x.session,x.organization].filter(Boolean).join(' · ');
  $('checked').checked = x.checkedIn;
  $('notes').value = x.notes;
  updateControls();
}
function render() {
  const total = state.attendees.length;
  const done = state.attendees.filter(x => x.checkedIn).length;
  const bar = document.querySelector('progress');
  bar.max = total || 1;
  bar.value = done;
  $('progress').textContent = done + ' / ' + total;
  $('undo').disabled = !state.undo;
  const last = state.undo && state.attendees.find(x => x.id === state.undo.id);
  const label = '復原上次修改' + (last ? ' · ' + identity(last) : '');
  $('undo').title = label;
  $('undo').setAttribute('aria-label',label);
  renderList();
  renderEditor();
}
function openDesk() {
  $('welcome').hidden = true;
  $('actions').hidden = $('desk').hidden = false;
  $('event').textContent = state.event;
  document.title = state.event + ' · 活動報到台';
  const sessions = new Set([...state.attendees.map(x => x.session), state.filters.session]);
  sessions.delete('all');
  $('session').replaceChildren(new Option('全部場次','all'), ...Array.from(sessions, s => new Option(s,s)));
  render();
  window.scrollTo(0,0);
}
function filter(changes) {
  dismiss();
  if (store({...state,filters:{...state.filters,...changes}})) window.scrollTo(0,0);
  renderList();
}
$('query').oninput = e => filter({query:e.target.value});
$('query').onkeydown = e => {
  if (e.key === 'Enter' && !e.isComposing) e.target.blur();
};
$('clear').onclick = () => { filter({query:''}); $('query').focus(); };
$('session').onchange = e => filter({session:e.target.value});
for (const b of statusButtons) b.onclick = () => filter({status:b.dataset.status});
$('reset').onclick = () => filter({session:'all',status:'all',query:''});
$('outside').onclick = () => openPerson(selected());

function dirty() {
  const x = selected();
  return !!x && (x.checkedIn !== $('checked').checked || x.notes.replace(/\r\n?/g,'\n') !== $('notes').value);
}
function updateControls() {
  $('checkState').textContent = statusName($('checked').checked);
  const changed = dirty();
  $('save').disabled = !changed;
  $('cancel').hidden = !compact.matches && !changed;
  document.querySelector('.synced').hidden = changed;
}
function canLeave() {
  return !dirty() || window.confirm('放棄 ' + identity(selected()) + ' 尚未儲存的修改？');
}
function openPerson(x) {
  dismiss();
  if (x.id !== state.selectedId) {
    if (!canLeave() || !store({...state,selectedId:x.id})) return;
    for (const li of $('rows').children) {
      li.dataset.selected = String(li.dataset.id === String(x.id));
      li.querySelector('.profile').setAttribute('aria-current',li.dataset.selected);
    }
    $('outside').hidden = true;
    $('editor-title').textContent = '來賓資料';
    renderEditor();
  }
  if (compact.matches) {
    $('mobile').append($('editor'));
    $('mobile').showModal();
  } else {
    $('checked').focus({preventScroll:true});
    $('detail').scrollIntoView({block:'nearest'});
  }
}
function closeEditor() {
  if ($('mobile').open) {
    $('mobile').close();
    $('detail').append($('editor'));
  }
}
function cancelEditor() {
  closeEditor();
  renderEditor();
}
$('closeEditor').onclick = () => { if (canLeave()) cancelEditor(); };
$('cancel').onclick = cancelEditor;
$('mobile').oncancel = event => {event.preventDefault(); $('closeEditor').click();};
compact.onchange = () => {
  if (!state) return;
  if (!compact.matches) closeEditor();
  else if (dirty()) openPerson(selected());
  updateControls();
};
$('editor').oninput = updateControls;
$('editor').onsubmit = e => {
  e.preventDefault();
  const x = selected();
  if (x && dirty()) save(x,$('checked').checked,$('notes').value);
};
function save(x, checkedIn, notes) {
  const undo = {id:x.id,previous:{checkedIn:x.checkedIn,notes:x.notes}};
  const attendees = state.attendees.map(item => item.id === x.id ? {...item,checkedIn,notes} : item);
  if (!store({...state,attendees,selectedId:x.id,undo})) return;
  closeEditor();
  render();
  notice(identity(x) + ' ' + (x.checkedIn === checkedIn ? '備註已儲存' : checkedIn ? '已報到' : '已取消報到'), true);
}
function confirmAction(title,subject,info,details,label,action) {
  $('confirmTitle').textContent = title;
  const content = $('description');
  content.replaceChildren();
  for (const [tag,copy] of [['strong',subject],['p',info],['p',details]]) {
    const el = document.createElement(tag);
    el.textContent = copy;
    content.append(el);
  }
  content.lastChild.className = 'change';
  $('confirm').textContent = label;
  $('confirm').onclick = () => { $('confirmDialog').close(); action(); };
  $('confirmDialog').showModal();
}
for (const button of document.querySelectorAll('dialog .close')) {
  button.onclick = () => button.closest('dialog').close();
}
function undo() {
  if (!state.undo || !canLeave()) return;
  const {id,previous} = state.undo;
  const x = state.attendees.find(item => item.id === id);
  const attendees = state.attendees.map(item => item.id === id ? {...item,checkedIn:previous.checkedIn,notes:previous.notes} : item);
  if (!store({...state,attendees,undo:null})) return;
  render();
  notice('已復原 ' + identity(x) + ' 的修改');
}
$('quickUndo').onclick = undo;
$('undo').onclick = () => {
  if (!state.undo) return;
  const {id,previous} = state.undo;
  const x = state.attendees.find(item => item.id === id);
  const changes = [];
  if (previous.checkedIn !== x.checkedIn) changes.push(statusName(x.checkedIn) + ' → ' + statusName(previous.checkedIn));
  if (previous.notes !== x.notes) changes.push(previous.notes ? '還原備註\n' + previous.notes : '清除備註');
  confirmAction('復原上次修改？',identity(x),x.session + ' · ' + x.organization,changes.join('\n\n'),'確認復原',undo);
};

function download(name,value,type) {
  const url = URL.createObjectURL(new Blob([value],{type})), a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),2000);
  $('fileMenu').close();
}
$('files').onclick = () => {
  dismiss();
  $('currentFile').textContent = state.event + ' · 共 ' + state.attendees.length + ' 位來賓' +
    (dirty() ? '（僅下載已儲存的資料）' : '');
  $('csvCount').textContent = '符合目前篩選的 ' + visible().length + ' 位來賓 · CSV';
  $('fileMenu').showModal();
};
$('export').onclick = () => download('checkin.json',JSON.stringify(state,null,2),'application/json');
$('csv').onclick = () => {
  const quote = value => '"' + String(value).replaceAll('"','""') + '"';
  const csv = [columns.join(','),...visible().map(x => columns.map(key => quote(x[key])).join(','))];
  download('attendees.csv',csv.join('\r\n'),'text/csv;charset=utf-8');
};
function loadWork(data,demo) {
  if (!valid(data)) {
    issue('活動檔格式不符','請選擇從報到台「下載活動」取得的完整 JSON 檔。');
    return;
  }
  $('fileMenu').close();
  const open = () => {
    if (!store(data)) return;
    dismiss();
    openDesk();
  };
  if (!state) return open();
  const total = data.attendees.length;
  const done = data.attendees.filter(x => x.checkedIn).length;
  confirmAction(demo ? '開啟示範活動？' : '匯入活動？', data.event,
    '共 ' + total + ' 位來賓 · 已報到 ' + done + ' 位',
    '這會取代此裝置上的「' + state.event + '」及目前的報到進度。',demo ? '開啟示範' : '確認匯入',open);
}
$('import').onclick = $('startImport').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  try { loadWork(JSON.parse(await file.text()),false); }
  catch { issue('無法讀取活動檔','請重新選取完整的 JSON 活動檔。'); }
};
$('sample').onclick = $('startSample').onclick = async () => {
  try { loadWork(await fetch('sample.json').then(r => r.json()),true); }
  catch { issue('無法開啟示範活動','請重新載入頁面後再試。'); }
};
$('welcome').hidden = false;
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (valid(saved)) {
    state = saved;
    openDesk();
  }
} catch {
  issue('無法讀取本機紀錄','請由活動檔匯入上次的進度。');
}
