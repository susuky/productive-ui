'use strict';
const $ = id => document.getElementById(id);
const KEY = 'checkin-desk/v1';
const mobile = matchMedia('(max-width: 839px)');
const tabs = Array.from(document.querySelectorAll('[data-status]'));
const selected = () => state?.attendees.find(x => x.id === state.selectedId);
const identify = x => x.name + ' · ' + x.ticket;
let state = null;
let incoming = null;
let messageTimer;

function problem(title, message) {
  $('problem-title').textContent = title;
  $('problem-message').textContent = message;
  $('problem').showModal();
}

function notice(message) {
  clearTimeout(messageTimer);
  $('notice').hidden = false;
  $('notice').textContent = message;
  messageTimer = setTimeout(() => { $('notice').hidden = true; }, 2500);
}

// Keep the original work object intact, including fields supplied by other desks.
function readWork(text) {
  const data = JSON.parse(text);
  const validStatus = x => x && typeof x.checkedIn === 'boolean' && typeof x.notes === 'string';
  const f = data?.filters;
  const ids = new Set();
  const validPerson = x => {
    if (!validStatus(x) || !['string', 'number'].includes(typeof x.id) || ids.has(x.id)) return false;
    ids.add(x.id);
    return ['name','organization','ticket','session'].every(k => typeof x[k] === 'string');
  };
  if (data?.format !== KEY || typeof data.event !== 'string' ||
      !Array.isArray(data.attendees) || !data.attendees.every(validPerson) ||
      !f || typeof f.session !== 'string' || typeof f.query !== 'string' ||
      !tabs.some(tab => tab.dataset.status === f.status) ||
      (data.selectedId !== null && !ids.has(data.selectedId)) ||
      (data.undo !== null && !(ids.has(data.undo?.id) && validStatus(data.undo.previous)))) {
    throw new Error('Invalid activity');
  }
  return data;
}

function store(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    state = next;
    return true;
  } catch {
    problem('無法儲存', '請檢查瀏覽器的儲存空間和網站資料權限，再試一次。');
    return false;
  }
}

function matches(f = state.filters) {
  const q = f.query.toLocaleLowerCase();
  return state.attendees.filter(x =>
    (f.session === 'all' || x.session === f.session) &&
    [x.name, x.organization, x.ticket].some(y => y.toLocaleLowerCase().includes(q))
  );
}

function visible(matched = matches()) {
  const status = state.filters.status;
  return matched.filter(x => status === 'all' || (status === 'done') === x.checkedIn);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

function makeRow(x) {
  const li = el('li','row');
  li.dataset.selected = String(x.id === state.selectedId);
  const open = el('button','open');
  const label = [x.name, x.ticket, x.organization, x.session].join(' ');
  open.setAttribute('aria-label', '開啟 ' + label + (x.checkedIn ? ' 已報到' : ' 未報到') + (x.notes ? '，有備註' : ''));
  open.onclick = () => openGuest(x.id);
  const stub = el('span','stub');
  stub.append(el('b','',x.ticket), el('span','',x.session));
  const details = el('span','details');
  const name = el('strong','',x.name);
  name.append(icon('arrow'));
  details.append(name, el('span','unit',x.organization));
  if (x.notes) {
    const note = el('span','note');
    note.append(icon('note'), el('span','',x.notes));
    details.append(note);
  }
  open.append(stub, details, icon('arrow'));
  const action = el('button',x.checkedIn ? 'action done' : 'action');
  if (x.checkedIn) {
    action.append(icon('done'), '已報到');
    action.setAttribute('aria-label', label + ' 已報到，編輯資料');
    action.onclick = open.onclick;
  } else {
    action.append('報到');
    action.setAttribute('aria-label', '報到 ' + label);
    action.onclick = () => {
      if (!canLeave()) return;
      save(x,{checkedIn:true, notes:x.notes});
    };
  }
  li.append(open, action);
  return li;
}

function renderResults() {
  const f = state.filters;
  if ($('query').value !== f.query) $('query').value = f.query;
  $('clear').hidden = !f.query;
  $('session').value = f.session;
  const found = matches();
  const shown = visible(found);
  const done = found.filter(x => x.checkedIn).length;
  const counts = { all:found.length, done, waiting:found.length - done };
  for (const tab of tabs) {
    const key = tab.dataset.status;
    tab.setAttribute('aria-pressed', String(key === f.status));
    tab.querySelector('span').textContent = counts[key];
  }
  $('summary').textContent = '顯示 ' + shown.length + ' 位來賓';
  $('rows').replaceChildren(...shown.map(makeRow));
  $('empty').hidden = shown.length > 0;
  $('empty-title').textContent = !state.attendees.length ? '這場活動尚無來賓' :
    found.length && f.status === 'waiting' ? '符合條件的來賓都已報到' : '沒有符合條件的來賓';
  $('reset').hidden = !state.attendees.length;
  if (!shown.length) {
    // Preserve a useful search when only a session or status is hiding it.
    const allSessions = f.query && matches({...f,session:'all'}).length;
    if (f.query && found.length) {
      $('reset').textContent = '顯示全部狀態（' + found.length + ' 位）';
      $('reset').onclick = () => filter({status:'all'});
    } else if (allSessions) {
      $('empty-title').textContent = '其他場次有 ' + allSessions + ' 位符合搜尋';
      $('reset').textContent = '在全部場次與狀態中查看';
      $('reset').onclick = () => filter({session:'all',status:'all'});
    } else {
      $('reset').textContent = '清除所有篩選';
      $('reset').onclick = () => filter({query:'',session:'all',status:'all'});
    }
  }
  const current = selected();
  $('resume').hidden = !current || shown.includes(current) || !mobile.matches;
  if (current) $('resume').textContent = '上次選取　' + identify(current) + '　›';
}

function renderProgress() {
  const count = state.attendees.filter(x => x.checkedIn).length;
  const size = state.attendees.length;
  $('attendance').textContent = '全場已報到 ' + count + ' / ' + size;
  $('meter').max = size || 1;
  $('meter').value = count;
}

function renderLast() {
  const u = state.undo;
  $('history').hidden = !u;
  $('undo').disabled = !u;
  if (!u) return;
  const x = state.attendees.find(a => a.id === u.id);
  const changes = [];
  if (x.checkedIn !== u.previous.checkedIn) changes.push(x.checkedIn ? '已報到' : '已取消報到');
  if (x.notes !== u.previous.notes) changes.push('已更新備註');
  $('who').textContent = identify(x);
  $('change').textContent = '上次修改 · ' + (changes.join('、') || '已儲存');
  const label = '復原上次修改 ' + identify(x);
  $('undo').setAttribute('aria-label', label);
  $('undo').title = label;
}

function renderEditor() {
  const x = selected();
  $('pick').hidden = !!x;
  $('editor').hidden = !x;
  $('checked').checked = !!x?.checkedIn;
  $('notes').value = x?.notes || '';
  $('person').textContent = x?.name || '';
  $('org').textContent = x?.organization || '';
  $('when').textContent = x?.session || '';
  $('ticket').textContent = x?.ticket || '';
  editorChanged();
}

function render() {
  renderProgress();
  renderResults();
  renderEditor();
  renderLast();
}

function showWork() {
  $('home').hidden = true;
  for (const id of ['overview','manage','work']) $(id).hidden = false;
  $('event').textContent = state.event || '活動報到台';
  document.title = $('event').textContent + ' · 活動報到台';
  const sessions = new Set(state.attendees.map(x => x.session));
  sessions.add(state.filters.session);
  sessions.delete('all');
  $('session').replaceChildren(new Option('全部場次','all'));
  for (const name of sessions) {
    const label = ['上午','下午'].includes(name) ? name + '場' : name;
    $('session').add(new Option(label, name));
  }
  $('notice').hidden = true;
  render();
  window.scrollTo(0,0);
}

function filter(patch) {
  store({...state, filters:{...state.filters, ...patch}});
  renderResults();
  const y = $('work').getBoundingClientRect().top;
  if (y < 0) window.scrollBy(0, y);
}

$('query').oninput = e => filter({query:e.target.value});
$('query').onkeydown = e => {
  if (e.key === 'Enter' && !e.isComposing) e.target.blur();
};
$('session').onchange = e => filter({session:e.target.value});
for (const tab of tabs) tab.onclick = () => filter({status:tab.dataset.status});
$('clear').onclick = () => { filter({query:''}); $('query').focus(); };
$('resume').onclick = () => openGuest(state.selectedId);


// A textarea normalizes CRLF. Leave the original notes untouched on status-only saves.
function editorValue(x) {
  const text = $('notes').value;
  return {
    checkedIn: $('checked').checked,
    notes: text === x.notes.replace(/\r\n?/g, '\n') ? x.notes : text
  };
}

function dirty() {
  const x = selected();
  if (!x) return false;
  const value = editorValue(x);
  return x.checkedIn !== value.checkedIn || x.notes !== value.notes;
}

function editorChanged() {
  $('save').disabled = !dirty();
  $('cancel').disabled = !mobile.matches && !dirty();
}

function canLeave() {
  return !dirty() || confirm('捨棄尚未儲存的修改？');
}

function openGuest(id) {
  if (id !== state.selectedId) {
    if (!canLeave() || !store({...state, selectedId:id})) return;
    const shown = visible();
    for (const [i,row] of Array.from($('rows').children).entries()) {
      row.dataset.selected = String(shown[i].id === id);
    }
    $('resume').hidden = true;
    renderEditor();
  }
  if (mobile.matches) $('detail').showModal();
  else if ($('desk').getBoundingClientRect().bottom < 0) $('desk').scrollIntoView();
}

function arrangeEditor() {
  if ($('detail').open) $('detail').close();
  (mobile.matches ? $('detail') : $('desk')).append($('editor'));
  editorChanged();
  if (state) renderResults();
}
mobile.addEventListener('change',arrangeEditor);
arrangeEditor();

function closeEditor() {
  if ($('detail').open) $('detail').close();
  renderEditor();
}

$('checked').onchange = editorChanged;
$('notes').oninput = editorChanged;
$('dismiss').onclick = () => { if (canLeave()) closeEditor(); };
$('cancel').onclick = closeEditor;
$('detail').oncancel = e => { e.preventDefault(); $('dismiss').click(); };
$('editor').onsubmit = e => {
  e.preventDefault();
  const x = selected();
  if (x && dirty()) save(x,editorValue(x));
};

function save(x, value) {
  const undo = { id:x.id, previous:{checkedIn:x.checkedIn,notes:x.notes} };
  const attendees = state.attendees.map(a => a.id === x.id ? {...a,...value} : a);
  if (!store({...state,attendees,selectedId:x.id,undo})) return;
  if ($('detail').open) $('detail').close();
  $('notice').hidden = true;
  render();
  $('live').textContent = identify(x) + '，' + $('change').textContent + '，可復原';
  $('history').classList.add('updated');
}
$('history').onanimationend = () => $('history').classList.remove('updated');

$('undo').onclick = () => {
  const u = state.undo;
  if (!u || !canLeave()) return;
  const original = state.attendees.find(x => x.id === u.id);
  const attendees = state.attendees.map(x => x.id === u.id ?
    {...x,checkedIn:u.previous.checkedIn,notes:u.previous.notes} : x);
  if (!store({...state,attendees,undo:null})) return;
  render();
  notice('已復原 ' + identify(original) + ' 的修改');
};

function download(name, value, type) {
  const url = URL.createObjectURL(new Blob([value], {type}));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function exportWork() {
  download('checkin.json',JSON.stringify(state,null,2),'application/json');
}
$('export').onclick = () => { exportWork(); $('files').close(); };
$('backup').onclick = exportWork;
$('csv').onclick = () => {
  const keys = ['id','name','organization','session','ticket','checkedIn','notes'];
  const quote = x => '"' + String(x).replaceAll('"','""') + '"';
  const records = visible().map(x => keys.map(k => quote(x[k])).join(','));
  download('attendees.csv',[keys.join(','),...records].join('\r\n'),'text/csv;charset=utf-8');
  $('files').close();
};

$('manage').onclick = () => {
  if (dirty()) {
    problem('還有未儲存的修改', '請先儲存或取消 ' + identify(selected()) + ' 的修改。');
    return;
  }
  $('total').textContent = 'JSON · 全部 ' + state.attendees.length + ' 位、篩選條件和復原紀錄';
  $('shown').textContent = 'CSV · 篩選後的 ' + visible().length + ' 位來賓';
  $('files').showModal();
};

for (const close of document.querySelectorAll('.close:not(#dismiss)')) {
  close.onclick = () => close.closest('dialog').close();
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      if (dialog === $('detail')) $('dismiss').click();
      else dialog.close();
    }
  });
}

function applyWork(data) {
  if (!store(data)) return;
  $('replace').close();
  showWork();
}

function offerWork(text, demo) {
  let next;
  try { next = readWork(text); }
  catch {
    problem('無法匯入活動', '請選擇由報到台下載的 JSON 活動交接檔。' + (state ? '目前的活動已保留。' : ''));
    return;
  }
  if (!state) return applyWork(next);
  incoming = next;
  $('replace-title').textContent = demo ? '開啟示範活動？' : '匯入活動？';
  $('replace-text').textContent = '將以「' + next.event + '」的 ' + next.attendees.length +
    ' 位來賓和報到進度，覆蓋本機「' + state.event + '」的資料。';
  $('apply').textContent = demo ? '開啟示範活動' : '確認匯入';
  $('replace').showModal();
}
$('apply').onclick = () => applyWork(incoming);
$('replace').onclose = () => { incoming = null; };

for (const button of document.querySelectorAll('[data-import]')) {
  button.onclick = () => {
    $('files').close();
    $('file').click();
  };
}
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  try { offerWork(await file.text(),false); }
  catch { problem('無法讀取檔案','請重新選擇活動交接檔。'); }
};
for (const button of document.querySelectorAll('[data-sample]')) {
  button.onclick = async () => {
    $('files').close();
    try {
      const response = await fetch('sample.json');
      if (!response.ok) throw new Error();
      offerWork(await response.text(),true);
    } catch {
      problem('無法開啟示範活動','請重新載入頁面後再試一次。');
    }
  };
}

try {
  const existing = localStorage.getItem(KEY);
  if (existing && existing !== 'null') state = readWork(existing);
} catch {
  problem('無法讀取原有活動','請檢查瀏覽器儲存權限，或重新匯入活動交接檔。');
}
if (state) showWork();

