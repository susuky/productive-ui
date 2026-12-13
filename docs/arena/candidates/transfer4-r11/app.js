'use strict';
const $ = id => document.getElementById(id);
const KEY = 'checkin-desk/v1';
const mobile = matchMedia('(max-width: 800px)');
const fields = ['id','name','organization','session','ticket','checkedIn','notes'];
const initialFilters = {session:'all', status:'all', query:''};
let state = null;
let drafts = new Map();
let rows = new Map();
let toast, retry, composing = false;

const byId = id => state.attendees.find(p => p.id === id);
const current = () => byId(state.selectedId);
const statusText = p => p.checkedIn ? '已報到' : '未報到';
const label = p => p.name + ' · ' + p.ticket;
const savedFields = p => ({checkedIn:p.checkedIn, notes:p.notes});
const changed = (a,b) => a.checkedIn !== b.checkedIn || a.notes !== b.notes;
const normalize = text => text.replace(/\r\n?/g,'\n');

function visible(f = state.filters) {
  const q = f.query.toLocaleLowerCase();
  return state.attendees.filter(p =>
    (f.session === 'all' || p.session === f.session) &&
    (f.status === 'all' || (f.status === 'done') === p.checkedIn) &&
    [p.name, p.organization, p.ticket].some(v => v.toLocaleLowerCase().includes(q)));
}

function activity(data) {
  const text = v => typeof v === 'string';
  const saved = p => p && typeof p.checkedIn === 'boolean' && text(p.notes);
  const ids = new Set();
  const valid = data?.format === KEY && text(data.event) && Array.isArray(data.attendees)
    && data.attendees.every(p => {
      if (!saved(p) || ![p.name,p.organization,p.session,p.ticket].every(text)
          || !(text(p.id) || Number.isFinite(p.id)) || ids.has(p.id)) return false;
      ids.add(p.id);
      return true;
    })
    && text(data.filters?.session) && text(data.filters.query)
    && ['all','waiting','done'].includes(data.filters.status)
    && (data.selectedId === null || ids.has(data.selectedId))
    && (data.undo === null || (ids.has(data.undo?.id) && saved(data.undo.previous)));
  if (!valid) throw new Error('活動檔格式有誤');
  return data;
}

function announce(message) {
  clearTimeout(toast);
  $('notice').textContent = message;
  if (message) toast = setTimeout(() => $('notice').textContent = '',2800);
}

function clearError() {
  $('error').hidden = true;
  retry = null;
}
function error(message, action) {
  announce('');
  const parent = $('manager').open ? 'fileError' : $('detail').open ? 'localError' : state ? 'sources' : 'start';
  $(parent).append($('error'));
  $('errorText').textContent = message;
  $('error').hidden = false;
  $('retry').hidden = !action;
  retry = action;
}
$('retry').onclick = () => retry?.();
$('hideError').onclick = clearError;

// Save the original, complete object in one write. Announce only committed changes.
function commit(next, onSuccess) {
  try {
    localStorage.setItem(KEY,JSON.stringify(next));
  } catch {
    error('尚未儲存。請檢查裝置空間後重試。', () => commit(next,onSuccess));
    return false;
  }
  state = next;
  clearError();
  onSuccess();
  return true;
}

// A draft belongs to a single ticket. It never changes the portable activity file.
function storeDrafts() {
  try {
    if (!drafts.size) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY,JSON.stringify({event:state.event, items:[...drafts]}));
  } catch { /* The current page retains the edits. */ }
}
function loadDrafts() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    if (saved?.event === state.event) {
      drafts = new Map(saved.items.filter(([id,d]) => byId(id)?.ticket === d.ticket && changed(byId(id),d)));
    }
  } catch { drafts.clear(); }
}

function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('aria-hidden','true');
  const use = document.createElementNS(s.namespaceURI,'use');
  use.setAttribute('href','#' + name);
  s.append(use);
  return s;
}
function el(tag, cls, text) {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  if (text != null) x.textContent = text;
  return x;
}

function makeRow(p) {
  const item = el('li'), open = el('button','open'), check = el('button','check');
  const stub = el('span','stub'), info = el('span','info');
  stub.append(el('b','',p.ticket),el('span','',p.session));
  info.append(el('strong','',p.name),el('span','org',p.organization),el('span','memo'));
  open.append(el('span','visually-hidden','開啟 '),stub,info,icon('right'));
  item.append(open,check);
  open.onclick = () => openPerson(p.id);
  check.onclick = () => {
    const person = byId(p.id);
    if (person.checkedIn || drafts.has(person.id)) openPerson(person.id);
    else update(person,{checkedIn:true,notes:person.notes},'check');
  };
  return item;
}

function paintRow(p) {
  const row = rows.get(p.id), pending = drafts.has(p.id);
  const open = row.querySelector('.open'), check = row.querySelector('.check');
  const identity = [p.name,p.ticket,p.organization,p.session].join(' ');
  const selected = state.selectedId === p.id;
  row.dataset.selected = String(selected);
  open.setAttribute('aria-current',String(selected));
  open.title = '開啟 ' + identity;
  open.setAttribute('aria-description',statusText(p));
  const memo = row.querySelector('.memo');
  memo.hidden = !pending && !p.notes;
  memo.classList.toggle('draft',pending);
  if (!memo.hidden) {
    const snippet = p.notes.trim().split(/\r?\n/).slice(0,2).join('\n');
    const preview = Array.from(snippet).slice(0,48).join('');
    const more = preview.length < normalize(p.notes.trim()).length;
    memo.replaceChildren(icon('note'),el('span','',pending ? '未儲存' : preview + (more ? '…' : '')));
  } else memo.replaceChildren();
  check.classList.toggle('done',p.checkedIn);
  const text = p.checkedIn ? '已報到' : pending ? '編輯' : '報到';
  check.replaceChildren(...(p.checkedIn ? [icon('tick'),text] : [text]));
  check.setAttribute('aria-label',text + ' ' + identity + (p.checkedIn ? '，修改狀態' : ''));
  check.title = p.checkedIn ? '修改報到狀態' : pending ? '接續編輯' : '直接報到';
}

function paintHeader() {
  const n = state.attendees.length, count = state.attendees.filter(p => p.checkedIn).length;
  $('event').textContent = state.event || '活動報到台';
  $('amount').textContent = '已報到 ' + count + ' / ' + n;
  $('meter').hidden = !n;
  $('meter').style.setProperty('--fraction',(100 * count / n || 0) + '%');
  $('meter').style.setProperty('--step',n && n <= 20 ? (100 / n) + '%' : '100%');
  const undo = state.undo, p = undo && byId(undo.id);
  $('last').replaceChildren();
  $('undo').disabled = !p;
  if (p) {
    $('last').append(el('span','',p.name),el('b','',p.ticket));
    const before = undo.previous;
    const description = [
      p.checkedIn !== before.checkedIn ? '恢復為' + statusText(before) : '',
      p.notes !== before.notes ? '恢復原備註' : ''
    ].filter(Boolean).join('、');
    $('undo').title = '復原上次修改 ' + label(p) + '，' + description;
  } else $('undo').title = '沒有可復原的修改';
  $('undo').setAttribute('aria-description',$('undo').title);
}

function editorState(p) {
  const pending = drafts.has(p.id);
  $('phase').textContent = pending ? '未儲存' : '';
  $('phase').classList.toggle('pending',pending);
  $('discard').hidden = !pending;
}
function paintEditor(p) {
  $('choose').hidden = !!p;
  $('editor').hidden = !p;
  if (!p) {
    if ($('detail').open) closePerson();
    return;
  }
  const values = drafts.get(p.id) || p;
  $('person').textContent = p.name;
  $('context').textContent = p.organization;
  $('slot').textContent = p.session;
  $('ticket').textContent = p.ticket;
  $('checked').checked = values.checkedIn;
  if ($('notes').value !== normalize(values.notes)) $('notes').value = values.notes;
  editorState(p);
}

function paint() {
  const list = visible(), active = document.activeElement;
  paintHeader();
  for (const key of ['session','status','query']) {
    if ($(key).value !== state.filters[key]) $(key).value = state.filters[key];
  }
  $('clear').hidden = !state.filters.query;
  $('summary').textContent = list.length + ' 位';
  const f = state.filters;
  const extra = f.query && (f.session !== 'all' || f.status !== 'all')
    ? visible({...initialFilters,query:f.query}).length - list.length : 0;
  $('broaden').hidden = !extra;
  $('broaden').textContent = extra ? '另有 ' + extra + ' 位' : '';
  $('broaden').title = '顯示所有場次和狀態的搜尋結果';
  $('broaden').setAttribute('aria-description',$('broaden').title);
  $('empty').hidden = !!list.length;
  $('emptyTitle').textContent = state.attendees.length ? '沒有符合條件的來賓' : '這場活動尚無來賓';
  $('reset').hidden = !state.attendees.length;
  const matches = new Set(list.map(p => p.id));
  for (const [id,item] of rows) if (!matches.has(id)) item.remove();
  let previous = null;
  for (const p of list) {
    if (!rows.has(p.id)) rows.set(p.id,makeRow(p));
    const row = rows.get(p.id);
    if (!row.isConnected) $('rows').insertBefore(row,previous ? previous.nextSibling : $('rows').firstChild);
    paintRow(p);
    previous = row;
  }
  paintEditor(matches.has(state.selectedId) ? current() : null);
  if (!active.isConnected) {
    const target = state.undo ? $('undo') : $('query');
    target.focus({preventScroll:true});
  }
}

function start() {
  $('welcome').hidden = true;
  $('work').hidden = $('top').hidden = false;
  $('loaders').append($('actions'));
  document.title = state.event ? state.event + ' · 活動報到台' : '活動報到台';
  const sessions = new Set(state.attendees.map(p => p.session));
  if (state.filters.session !== 'all') sessions.add(state.filters.session);
  $('session').replaceChildren(new Option('全部場次','all'), ...[...sessions].map(s => new Option(s,s)));
  rows.clear();
  $('rows').replaceChildren();
  paint();
}

function filter(patch) {
  announce('');
  const next = {...state,filters:{...state.filters,...patch}};
  // Filtering remains usable when device storage is full.
  state = next;
  paint();
  try {
    localStorage.setItem(KEY,JSON.stringify(state));
    clearError();
  } catch {
    error('篩選條件尚未儲存到此裝置。',() => filter({}));
  }
}
for (const key of ['session','status']) $(key).onchange = () => filter({[key]:$(key).value});
$('query').oninput = () => { if (!composing) filter({query:$('query').value}); };
$('query').oncompositionstart = () => { composing = true; };
$('query').oncompositionend = () => { composing = false; filter({query:$('query').value}); };
$('clear').onclick = () => {filter({query:''});$('query').focus();};
$('broaden').onclick = () => {
  filter({status:'all',session:'all'});
  $('query').focus({preventScroll:true});
};
$('reset').onclick = () => {filter(initialFilters);$('query').focus();};

function openPerson(id) {
  announce('');
  const open = () => {
    paint();
    if (mobile.matches) {
      $('detail').append($('editor'));
      $('detail').showModal();
      $('detail').scrollTop = 0;
      $('dismiss').focus({preventScroll:true});
    } else {
      $('checked').focus({preventScroll:true});
      if ($('checked').getBoundingClientRect().top < $('top').offsetHeight) $('editor').scrollIntoView({block:'center'});
    }
  };
  if (state.selectedId === id) open();
  else commit({...state,selectedId:id},open);
}
function closePerson() {
  if (!$('detail').open) return;
  $('detail').close();
  $('dock').append($('editor'));
  if (!$('error').hidden && $('localError').contains($('error'))) $('sources').append($('error'));
  const trigger = rows.get(state.selectedId)?.querySelector('.open');
  (trigger?.isConnected ? trigger : state.undo ? $('undo') : $('query')).focus({preventScroll:true});
}
$('dismiss').onclick = closePerson;
$('detail').oncancel = e => { e.preventDefault();closePerson(); };
$('detail').onclick = e => { if (e.target === $('detail')) closePerson(); };
mobile.onchange = () => {
  if ($('detail').open) { closePerson(); $('checked').focus({preventScroll:true}); }
  else if (mobile.matches && $('editor').contains(document.activeElement) && current()) openPerson(state.selectedId);
};

function readEdit() {
  const p = current(), notes = $('notes').value;
  return {checkedIn:$('checked').checked,notes:notes === normalize(p.notes) ? p.notes : notes};
}
function draft() {
  const p = current(), values = readEdit();
  if (changed(p,values)) drafts.set(p.id,{...values,ticket:p.ticket});
  else drafts.delete(p.id);
  storeDrafts();
  if (!$('error').hidden) clearError();
  announce('');
  editorState(p);
  paintRow(p);
}
$('checked').onchange = draft;
$('notes').oninput = draft;
$('discard').onclick = () => {
  const p = current();
  drafts.delete(p.id);
  storeDrafts();
  clearError();
  paintEditor(p);
  paintRow(p);
  $('notes').focus();
};

function update(p, values, action) {
  const modified = changed(p,values);
  const next = {...state,selectedId:p.id};
  if (modified) {
    next.attendees = state.attendees.map(a => a.id === p.id ? {...a,...values} : a);
    next.undo = {id:p.id,previous:savedFields(p)};
  }
  commit(next,() => {
    drafts.delete(p.id);
    storeDrafts();
    closePerson();
    paint();
    const row = rows.get(p.id);
    if (action === 'save' && row?.isConnected) row.querySelector('.open').focus({preventScroll:true});
    if (!row?.isConnected) $('undo').focus({preventScroll:true});
    const result = p.checkedIn !== values.checkedIn ? statusText(values) : modified ? '備註已儲存' : '沒有變更';
    announce(label(p) + '　' + result);
  });
}
$('editor').onsubmit = e => {
  e.preventDefault();
  const p = current();
  if (p && !$('editor').hidden) update(p,readEdit(),'save');
};
$('undo').onclick = () => {
  const u = state.undo;
  if (!u) return;
  const p = byId(u.id);
  const next = {...state,undo:null,attendees:state.attendees.map(a => a.id === u.id ? {...a,...savedFields(u.previous)} : a)};
  commit(next,() => {
    paint();
    const row = rows.get(p.id);
    const target = row?.isConnected ? row.querySelector('.open') : $('event');
    target.focus({preventScroll:true});
    const result = [
      p.checkedIn !== u.previous.checkedIn ? statusText(u.previous) : '',
      p.notes !== u.previous.notes ? '原備註' : ''
    ].filter(Boolean).join('、');
    announce(label(p) + '　已復原' + (result ? '為' + result : ''));
  });
};

function download(name,value,type) {
  const url = URL.createObjectURL(new Blob([value],{type})), a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),2000);
}
$('export').onclick = () => {
  download('checkin.json',JSON.stringify(state,null,2),'application/json');
};
$('csv').onclick = () => {
  const quote = x => '"' + String(x).replaceAll('"','""') + '"';
  const csv = [fields.join(','), ...visible().map(p => fields.map(k => quote(p[k])).join(','))].join('\r\n');
  download('attendees.csv',csv,'text/csv;charset=utf-8');
};
$('files').onclick = () => {
  announce('');
  $('transfer').textContent = '進度儲存在此瀏覽器。換裝置交班時，下載活動檔並在新裝置匯入。'
    + (drafts.size ? '有 ' + drafts.size + ' 筆未儲存，下載與匯出僅含已儲存的資料。' : '');
  $('allCount').textContent = '全部 ' + state.attendees.length + ' 位、篩選與復原紀錄 · JSON';
  $('visibleCount').textContent = '篩選結果 ' + visible().length + ' 位 · CSV';
  $('manager').showModal();
};
$('dismissFiles').onclick = () => $('manager').close();
$('manager').onclose = () => { if ($('fileError').contains($('error'))) clearError(); };
$('manager').onclick = e => {
  if (e.target !== $('manager')) return;
  const r = e.target.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
};

async function importActivity(file) {
  let data;
  try {
    const source = file || await fetch('sample.json');
    if (!file && !source.ok) throw new Error();
    data = activity(JSON.parse(await source.text()));
  } catch {
    error(file ? '無法匯入，請選擇格式完整的活動 JSON 檔。' : '無法開啟示範活動。',file ? null : () => importActivity());
    return;
  }
  if (state && !confirm('以「' + data.event + '」取代目前活動？'
    + (drafts.size ? '\n有 ' + drafts.size + ' 筆未儲存的修改將被清除。' : '')
    + '\n若要保留目前進度，請先取消並下載活動檔。')) return;
  commit(data,() => {
    drafts.clear();
    storeDrafts();
    if ($('manager').open) $('manager').close();
    start();
    window.scrollTo(0,0);
    if (!mobile.matches) $('query').focus({preventScroll:true});
  });
}
$('import').onclick = () => $('file').click();
$('file').onchange = () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (file) importActivity(file);
};
$('sample').onclick = () => importActivity();

$('start').append($('actions'));
try {
  const data = JSON.parse(localStorage.getItem(KEY));
  if (data) {
    state = activity(data);
    loadDrafts();
    start();
  }
} catch {
  error('無法讀取原有進度，請匯入已下載的活動檔。');
}
