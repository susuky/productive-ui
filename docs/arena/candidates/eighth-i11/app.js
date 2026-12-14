'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'northbank:' + location.pathname;
let stored = localStorage.getItem(storageKey);
let work = JSON.parse(stored) || structuredClone(sample);
let view = 'current';
const asset = id => work.assets.find(a => a.id === id);
const member = id => work.members.find(m => m.id === id);
const openLoan = loan => loan.items.some(item => !item.returnedOn);
const onLoan = id => work.loans.find(loan =>
  loan.items.some(item => item.assetId === id && !item.returnedOn));
const describe = entry => entry.name + ' · ' + entry.id;
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
const matches = (value, query) => normalize(value).includes(normalize(query));

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}
function action(text, label, handler, style = '') {
  const button = node('button', text, style);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.onclick = handler;
  return button;
}
const shortDate = new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',timeZone:'UTC'});
const fullDate = new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
function stamp(date, full = false) {
  const el = node('time', (full || date.slice(0,4) !== work.asOf.slice(0,4) ? fullDate : shortDate).format(new Date(date)));
  el.dateTime = el.title = date;
  return el;
}

const statusTests = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial: loan => openLoan(loan) && loan.items.some(i => i.returnedOn),
  returned: loan => !openLoan(loan),
  all: () => true
};
const filters = [...document.querySelectorAll('[data-view]')];
const search = byId('search');
const shortSearch = matchMedia('(max-width: 425px)');
function updateSearch() { search.placeholder = shortSearch.matches ? 'Search loans' : 'Tool, member, ID or note'; }
shortSearch.onchange = updateSearch;
updateSearch();
const statusButton = byId('statusButton');
const statusMenu = byId('statusMenu');
const undo = byId('undo');
const newLoan = byId('newLoan');
const message = byId('message');
const rows = byId('loans');
let messageTimer;
function tell(text) {
  clearTimeout(messageTimer);
  message.textContent = text;
  if (text) messageTimer = setTimeout(() => {message.textContent = '';}, 5500);
}

function renderItem(loan, item) {
  const tool = asset(item.assetId);
  const row = node('div', '', 'item');
  const label = node('span', tool.name);
  label.append(node('small', item.assetId, 'id'));
  row.append(toolIcon(tool.name), label);
  if (item.returnedOn) {
    const returned = node('span', 'Returned ', 'returned');
    returned.prepend(symbol('check'));
    returned.append(stamp(item.returnedOn));
    row.append(returned);
  } else {
    const button = action('Return', 'Return ' + describe(tool), () => returnTool(loan, item, button), 'return');
    button.prepend(symbol('return'));
    row.append(button);
  }
  return row;
}

function renderLoan(loan) {
  const borrower = member(loan.memberId);
  const row = node('tr');
  const name = node('th', borrower.name, 'member');
  name.scope = 'row';
  name.append(node('small', borrower.id, 'id'));
  const reference = node('td', loan.id, 'reference id');
  const borrowed = node('td', 'Out ', 'borrowed');
  borrowed.append(stamp(loan.borrowedOn));
  const due = node('td', '', 'due');
  due.append(stamp(loan.dueOn, true));
  if (openLoan(loan) && loan.dueOn <= work.asOf) {
    const late = loan.dueOn < work.asOf;
    const alert = node('small',late ? 'Overdue' : 'Today', late ? 'late' : 'today');
    alert.prepend(symbol('clock'));
    due.append(alert);
  }
  const tools = node('td', '', 'tools');
  if (statusTests.partial(loan)) {
    const count = loan.items.filter(i => i.returnedOn).length;
    tools.append(node('span', 'Partial · ' + count + ' of ' + loan.items.length + ' returned', 'partial'));
  }
  for (const item of loan.items) tools.append(renderItem(loan, item));
  row.append(name, reference, borrowed, due, node('td', loan.note, 'note'), tools);
  return row;
}

function render() {
  const date = byId('asOf');
  date.textContent = fullDate.format(new Date(work.asOf));
  date.dateTime = date.title = work.asOf;
  const last = work.history.at(-1);
  undo.disabled = !last;
  undo.title = last ? 'Undo ' + last.type + ' · ' + last.loanId + (last.assetId ? ' · ' + last.assetId : '') : 'No changes to undo';
  const filtered = work.loans.filter(loan => {
    const terms = [loan.id, describe(member(loan.memberId)), loan.note, ...loan.items.map(i => describe(asset(i.assetId)))];
    return matches(terms.join(' '), search.value);
  });
  for (const button of filters) {
    const key = button.dataset.view;
    const label = button.firstChild.textContent;
    const count = filtered.filter(statusTests[key]).length;
    const selected = key === view;
    button.setAttribute('aria-pressed', selected);
    button.replaceChildren(label, node('span', count, 'count'));
    if (selected) {
      statusButton.replaceChildren(label, node('span',count,'count'), symbol('down'));
      statusButton.setAttribute('aria-label', 'Loan status: ' + label + ' (' + count + ')');
    }
  }
  rows.replaceChildren(...filtered.filter(statusTests[view]).map(renderLoan));
  byId('empty').hidden = Boolean(rows.children.length);
}

function save(next, text, reset = false) {
  const current = localStorage.getItem(storageKey);
  if (current !== stored) {
    stored = current;
    work = JSON.parse(current) || structuredClone(sample);
    render();
    return 'Records changed in another tab. Review and try again.';
  }
  const value = JSON.stringify(next);
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    return 'Local storage is full or unavailable. Free space and try again.';
  }
  stored = value;
  work = next;
  if (reset) {
    view = 'current';
    search.value = '';
    window.scrollTo(0,0);
  }
  render();
  tell(text);
  return '';
}

function returnTool(loan, item, button) {
  const idx = [...rows.querySelectorAll('.return')].indexOf(button);
  const next = structuredClone(work);
  const record = next.loans.find(l => l.id === loan.id);
  record.items.find(i => i.assetId === item.assetId).returnedOn = work.asOf;
  next.history.push({ type: 'return', loanId: loan.id, assetId: item.assetId });
  const text = item.assetId + ' returned · ' + loan.id + (openLoan(record) ? ' partial' : ' complete');
  const error = save(next, text);
  if (error) return tell(error);
  const buttons = rows.querySelectorAll('.return');
  const target = buttons[idx] || buttons[buttons.length-1] || undo;
  target.focus({preventScroll:true});
  const bounds = target.getBoundingClientRect();
  if (bounds.top < document.querySelector('.title').offsetHeight || bounds.bottom > innerHeight) {
    target.scrollIntoView({block:'nearest'});
  }
}

undo.onclick = () => {
  const next = structuredClone(work);
  const last = next.history.pop();
  const index = next.loans.findIndex(loan => loan.id === last.loanId);
  if (last.type === 'checkout') {
    next.loans.splice(index, 1);
  } else {
    if (onLoan(last.assetId)) return tell(last.assetId + ' is already out.');
    next.loans[index].items.find(item => item.assetId === last.assetId).returnedOn = null;
  }
  const error = save(next,'Undid ' + last.type + ' · ' + (last.assetId || last.loanId), true);
  if (error) return tell(error);
  if (!work.history.length) newLoan.focus();
};

function menu(open) {
  statusButton.setAttribute('aria-expanded', open);
  if (open) byId('views').querySelector('[aria-pressed=true]').focus();
}
statusButton.onclick = () => menu(statusButton.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!statusMenu.contains(e.target)) menu(false); });
statusMenu.addEventListener('focusout', e => {
  if (e.relatedTarget && !statusMenu.contains(e.relatedTarget)) menu(false);
});
statusMenu.onkeydown = event => {
  if (event.key === 'Escape') { menu(false); statusButton.focus(); }
};
function filter(key) {
  view = key;
  menu(false);
  tell('');
  render();
}
for (const button of filters) {
  button.onclick = () => {
    filter(button.dataset.view);
    if (statusButton.offsetWidth) statusButton.focus();
  };
}
search.oninput = () => { tell(''); render(); };
search.onkeydown = e => {
  if (e.key !== 'Enter' || e.isComposing || !search.value.trim()) return;
  const targets = [...rows.querySelectorAll('.return')];
  const target = targets.find(button => normalize(button.closest('.item').querySelector('.id').textContent) === normalize(search.value));
  if (target) {
    e.preventDefault();
    target.focus();
    target.scrollIntoView({block:'nearest'});
  }
};
byId('clearFilters').onclick = () => { search.value = ''; filter('all'); search.focus(); };
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing || e.repeat || document.querySelector('dialog[open]') ||
      e.target.matches('input,textarea,select')) return;
  if (e.key === '/') { e.preventDefault(); search.focus(); search.select(); }
  if (e.key === 'n') { e.preventDefault(); newLoan.click(); }
});


// The two layouts share the same draft. Switching member or view leaves the
// native date and note inputs intact until checkout or cancellation.
const editor = byId('editor');
const checkout = byId('checkout');
const find = byId('find');
const results = byId('results');
const basket = byId('basket');
const review = byId('review');
const submit = byId('submitLoan');
const borrowed = byId('borrowed');
const due = byId('due');
const loanError = byId('loanError');
const narrow = matchMedia('(max-width: 740px)');
let draft;
const amount = size => size + (size === 1 ? ' tool' : ' tools');

function showPage(page, focus = true) {
  editor.dataset.page = page;
  byId('editTitle').textContent = page === 'review' && narrow.matches ? 'Review loan' : 'New loan';
  const pickingMember = page === 'member';
  byId('pickTitle').textContent = pickingMember ? 'Choose member' : 'Choose tools';
  byId('back').hidden = !pickingMember || !draft.memberId;
  if (page !== 'review' || !narrow.matches) {
    find.placeholder = pickingMember ? 'Name or member ID' : 'Tool name or asset ID';
    find.value = '';
    renderResults();
    results.scrollTop = 0;
  }
  renderBasket();
  if (!focus) return;
  if (page === 'review') {
    if (narrow.matches) {
      document.querySelector('.reviewBody').scrollTop = 0;
      byId('asset').focus({preventScroll:true});
    } else {
      due.focus();
    }
  } else if (!narrow.matches || !matchMedia('(pointer:coarse)').matches) {
    find.focus();
  }
}
function changeMember() {
  draft.back = editor.dataset.page;
  showPage('member');
}
byId('member').onclick = changeMember;
byId('back').onclick = () => showPage(draft.back);
byId('asset').onclick = () => showPage('tools');
review.onclick = () => showPage('review');

function renderBasket() {
  const person = member(draft.memberId);
  const count = draft.ids.size;
  const pickingMember = editor.dataset.page === 'member';
  byId('borrower').hidden = !person;
  byId('member').hidden = pickingMember;
  byId('selectedMember').textContent = person ? describe(person) : '';
  byId('basketTitle').textContent = 'Basket' + (count ? ' (' + count + ')' : '');
  byId('asset').disabled = !person;
  byId('next').hidden = pickingMember;
  review.disabled = !count;
  review.replaceChildren('Review basket' + (count ? ' · ' + amount(count) : ''), symbol('right'));
  submit.disabled = pickingMember || !person || !count;
  submit.textContent = count ? 'Check out ' + amount(count) : 'Check out';
  basket.replaceChildren();
  if (!count) basket.append(node('p','No tools selected','muted'));
  for (const id of draft.ids) {
    const entry = asset(id);
    const row = node('div', '', 'item');
    const label = node('span', entry.name);
    label.append(node('small', id, 'id'));
    const remove = action('', 'Remove ' + describe(entry), () => {
      const idx = [...draft.ids].indexOf(id);
      draft.ids.delete(id);
      loanError.textContent = '';
      renderBasket();
      if (!pickingMember) renderResults();
      const options = basket.querySelectorAll('button');
      (options[idx] || options[idx-1] || (narrow.matches && !pickingMember ? byId('asset') : find)).focus();
    }, 'iconOnly');
    remove.append(symbol('close'));
    row.append(toolIcon(entry.name), label, remove);
    basket.append(row);
  }
}

function selectMember(entry) {
  const replacing = !!draft.memberId;
  draft.memberId = entry.id;
  loanError.textContent = '';
  showPage(replacing ? draft.back : 'tools');
}

function toggleTool(entry, source) {
  const selected = draft.ids.has(entry.id);
  if (!selected && onLoan(entry.id)) return;
  if (selected) draft.ids.delete(entry.id);
  else draft.ids.add(entry.id);
  loanError.textContent = '';
  const reset = !!find.value && (results.children.length === 1 || normalize(entry.id) === normalize(find.value));
  if (reset) find.value = '';
  renderBasket();
  renderResults();
  if (!selected && !narrow.matches) {
    const area = document.querySelector('.reviewBody');
    const end = basket.lastElementChild.getBoundingClientRect().bottom;
    const bottom = area.getBoundingClientRect().bottom;
    if (end > bottom) area.scrollTop += end - bottom + 10;
  }
  if (source === find || reset) {
    if (reset) results.scrollTop = 0;
    if (source === find || !narrow.matches) find.focus();
  } else {
    const target = [...results.children].find(b => b.dataset.id === entry.id);
    if (target && !narrow.matches) focusResult(target);
  }
}

function renderResults() {
  const isTool = editor.dataset.page !== 'member';
  const all = isTool ? work.assets : work.members;
  const top = results.scrollTop;
  const fragment = document.createDocumentFragment();
  let first = true;
  for (const entry of all) {
    if (!matches(describe(entry), find.value)) continue;
    const loan = isTool && onLoan(entry.id);
    const selected = isTool ? draft.ids.has(entry.id) : draft.memberId === entry.id;
    const button = node('button', '', 'option');
    button.type = 'button';
    button.dataset.id = entry.id;
    button.disabled = !!loan;
    button.tabIndex = first && !loan ? 0 : -1;
    if (!loan) first = false;
    const text = node('span',entry.name,'optionText');
    if (loan) {
      text.append(node('small','On loan to ' + loan.memberId + ' · Due ' + loan.dueOn));
    }
    if (isTool) button.append(toolIcon(entry.name));
    button.append(text, node('span',entry.id,'id'));
    if (!loan) button.append(symbol(selected ? 'check' : isTool ? 'plus' : 'right'));
    button.setAttribute('aria-pressed', selected);
    button.onclick = () => isTool ? toggleTool(entry,button) : selectMember(entry);
    fragment.append(button);
  }
  if (!fragment.childElementCount) fragment.append(node('p','No matches.','muted'));
  results.replaceChildren(fragment);
  results.scrollTop = top;
}
function focusResult(target) {
  if (!target) return;
  const old = results.querySelector('button[tabindex="0"]');
  if (old) old.tabIndex = -1;
  target.tabIndex = 0;
  target.focus();
}
find.oninput = () => { renderResults(); results.scrollTop = 0; };
find.onkeydown = e => {
  if (e.isComposing) return;
  const first = results.querySelector('button:enabled');
  if (e.key === 'ArrowDown') { e.preventDefault(); focusResult(first); }
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (!find.value.trim() && !review.disabled && editor.dataset.page !== 'member') return review.click();
  const choices = [...results.querySelectorAll('button')];
  const exact = choices.find(b => normalize(b.dataset.id) === normalize(find.value));
  const target = exact || (choices.length === 1 ? choices[0] : null);
  if (!target || target.disabled) return focusResult(first);
  if (editor.dataset.page === 'member') selectMember(member(target.dataset.id));
  else toggleTool(asset(target.dataset.id),find);
};
results.onkeydown = e => {
  if (!['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
  e.preventDefault();
  const options = [...results.querySelectorAll('button:enabled')];
  const i = options.indexOf(e.target);
  if (e.key === 'ArrowUp' && i === 0) return find.focus();
  if (e.key === 'Home') return focusResult(options[0]);
  if (e.key === 'End') return focusResult(options.at(-1));
  focusResult(options[i + (e.key === 'ArrowUp' ? -1 : 1)]);
};
editor.addEventListener('cancel', e => {
  if (editor.dataset.page === 'member' && draft.memberId) {
    e.preventDefault();
    showPage(draft.back);
  }
});
narrow.onchange = () => {
  if (editor.open) byId('editTitle').textContent = editor.dataset.page === 'review' && narrow.matches ? 'Review loan' : 'New loan';
};

borrowed.oninput = () => { due.min = borrowed.value; };
newLoan.onclick = () => {
  tell('');
  checkout.reset();
  draft = {memberId:null, ids:new Set()};
  loanError.textContent = '';
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput();
  const initialDue = new Date(work.asOf);
  initialDue.setUTCDate(initialDue.getUTCDate() + 7);
  due.value = initialDue.toISOString().slice(0,10);
  showPage('member', false);
  editor.showModal();
  document.querySelector('.reviewBody').scrollTop = 0;
};

checkout.onsubmit = event => {
  event.preventDefault();
  const person = member(draft.memberId);
  const entries = [...draft.ids];
  if (submit.disabled || !person || !entries.length || !checkout.reportValidity()) return;
  if (entries.some(id => !asset(id) || onLoan(id))) {
    loanError.textContent = 'Remove any unavailable tools before checking out.';
    return;
  }
  const serial = work.loans.reduce((max,loan) => Math.max(max, Number(loan.id.slice(2)) || 0), 0) + 1;
  const loan = {
    id: 'L-' + String(serial).padStart(3,'0'),
    memberId: person.id,
    borrowedOn: borrowed.value,
    dueOn: due.value,
    note: byId('note').value,
    items: entries.map(assetId => ({assetId,returnedOn:null}))
  };
  const next = structuredClone(work);
  next.loans.unshift(loan);
  next.history.push({type:'checkout',loanId:loan.id});
  const error = save(next,loan.id + ' · ' + amount(entries.length) + ' out to ' + person.id,true);
  if (error) {
    loanError.textContent = error;
    renderResults();
    return;
  }
  editor.close();
  newLoan.focus();
};

function download(filename, content, type) {
  const link = node('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function csv() {
  const rows = [['Loan ID', 'Member ID', 'Member', 'Asset tag', 'Tool', 'Borrowed', 'Due', 'Status', 'Returned', 'Note']];
  for (const loan of work.loans) {
    for (const item of loan.items) {
      rows.push([loan.id, loan.memberId, member(loan.memberId).name, item.assetId, asset(item.assetId).name,
        loan.borrowedOn, loan.dueOn, item.returnedOn ? 'Returned' : 'On loan', item.returnedOn || '', loan.note]);
    }
  }
  const quote = value => '"' + value.replaceAll('"', '""') + '"';
  return rows.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
}

byId('filesButton').onclick = () => {
  byId('fileError').textContent = '';
  byId('files').showModal();
};
byId('exportWork').onclick = () => download('northbank.json', JSON.stringify(work, null, 2), 'application/json');
byId('exportRows').onclick = () => download('loan-items.csv', csv(), 'text/csv;charset=utf-8');
byId('importWork').onclick = () => byId('upload').click();

function validWorkspace(data) {
  const date = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
    && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
  if (!date(data.asOf) || ![data.assets,data.members,data.loans,data.history].every(Array.isArray)) return false;
  const entries = array => array.every(item => typeof item.id === 'string' && item.id && typeof item.name === 'string') &&
    array.length === new Set(array.map(item => item.id)).size;
  if (!entries(data.members) || !entries(data.assets)) return false;
  const occupied = new Set();
  const loans = new Map();
  for (const loan of data.loans) {
    if (typeof loan.id !== 'string' || !loan.id || loans.has(loan.id) ||
        !data.members.some(m => m.id === loan.memberId) ||
        !date(loan.borrowedOn) || !date(loan.dueOn) || loan.dueOn < loan.borrowedOn ||
        typeof loan.note !== 'string' || !Array.isArray(loan.items) || !loan.items.length) return false;
    loans.set(loan.id,loan);
    const copies = new Set();
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId) || copies.has(item.assetId)) return false;
      copies.add(item.assetId);
      if (item.returnedOn) {
        if (!date(item.returnedOn)) return false;
      } else {
        if (occupied.has(item.assetId)) return false;
        occupied.add(item.assetId);
      }
    }
  }
  return data.history.every(entry => {
    const loan = loans.get(entry.loanId);
    return loan && (entry.type === 'checkout' ||
      (entry.type === 'return' && loan.items.some(i => i.assetId === entry.assetId && i.returnedOn)));
  });
}
byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!validWorkspace(data)) throw Error();
    const error = save(data, 'Opened ' + file.name + '.', true);
    if (error) { byId('fileError').textContent = error; return; }
  } catch {
    byId('fileError').textContent = 'Choose a valid Northbank workspace JSON file.';
    return;
  }
  byId('files').close();
};
render();
