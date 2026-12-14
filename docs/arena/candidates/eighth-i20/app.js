'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'northbank:' + location.pathname;
const readSaved = () => JSON.parse(localStorage.getItem(storageKey));
let work = readSaved() || structuredClone(sample);
let view = 'current';
const asset = id => work.assets.find(a => a.id === id);
const member = id => work.members.find(m => m.id === id);
const openLoan = loan => loan.items.some(item => !item.returnedOn);
const onLoan = id => work.loans.find(loan =>
  loan.items.some(item => item.assetId === id && !item.returnedOn));
const describe = entry => entry.name + ' · ' + entry.id;
const fold = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();
const matches = (text, query) => fold(text).includes(fold(query));
const toolCount = n => n + (n === 1 ? ' tool' : ' tools');

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + id);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

function identity(entry) {
  const label = node('span', entry.name, 'identity');
  label.append(node('small', entry.id, 'tag'));
  return label;
}

const filters = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial: loan => openLoan(loan) && loan.items.some(item => item.returnedOn),
  returned: loan => !openLoan(loan),
  all: () => true
};

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const tool = asset(item.assetId);
  row.append(identity(tool));
  if (item.returnedOn) {
    const done = node('span', 'Returned', 'returned');
    done.append(node('time', item.returnedOn));
    row.append(done);
  } else {
    const button = node('button', 'Return', 'return');
    button.setAttribute('aria-label', 'Return ' + describe(tool));
    button.onclick = () => {
      item.returnedOn = work.asOf;
      work.history.push({ type: 'return', loanId: loan.id, assetId: item.assetId });
      const remaining = loan.items.filter(i => !i.returnedOn).length;
      save(item.assetId + ' returned · ' + loan.id + (remaining ? ' · ' + remaining + ' still out' : ' completed'));
      byId('undo').focus({ preventScroll: true });
    };
    row.append(button);
  }
  return row;
}

function renderLoan(loan) {
  const row = node('tr');
  const borrower = node('th', '', 'member');
  borrower.scope = 'row';
  borrower.append(identity(member(loan.memberId)));
  const ref = node('td', loan.id, 'reference');
  const status = filters.returned(loan) ? 'Completed' : filters.partial(loan) ? 'Partial' : 'Open';
  const back = loan.items.filter(item => item.returnedOn).length;
  ref.append(node('small', status === 'Partial' ? 'Partial ' + back + '/' + loan.items.length : status, status.toLowerCase()));
  const due = node('td', loan.dueOn, 'due');
  if (openLoan(loan) && loan.dueOn <= work.asOf) {
    const late = loan.dueOn < work.asOf;
    due.append(node('small', late ? 'Overdue' : 'Today', late ? 'late' : 'today'));
    due.classList.add(late ? 'past' : 'now');
  }
  const tools = node('td', '', 'tools');
  for (const item of loan.items) tools.append(renderItem(loan, item));
  row.append(borrower, ref, node('td', loan.borrowedOn, 'borrowed'), due, node('td', loan.note, 'note'), tools);
  return row;
}

const search = byId('search');
const narrow = matchMedia('(max-width: 365px)');
function searchHint() { search.placeholder = narrow.matches ? 'Search loans' : 'Tool, member, ID or note'; }
narrow.onchange = searchHint;
searchHint();
const viewButtons = document.querySelectorAll('[data-view]');
function render() {
  byId('asOf').textContent = work.asOf;
  const last = work.history.at(-1);
  byId('undo').disabled = !last;
  byId('undo').title = last ? 'Undo ' + last.type + ' · ' + (last.assetId || last.loanId) + ' (Ctrl+Z)' : 'Nothing to undo';
  const loans = work.loans.filter(loan => {
    const terms = [loan.id, describe(member(loan.memberId)), loan.note, ...loan.items.map(i => describe(asset(i.assetId)))];
    return matches(terms.join(' '), search.value);
  });
  for (const button of viewButtons) {
    const key = button.dataset.view;
    button.setAttribute('aria-pressed', key === view);
    button.querySelector('span').textContent = loans.filter(filters[key]).length;
    if (key === view) byId('filterLabel').textContent = button.textContent;
  }
  const rows = loans.filter(filters[view]);
  byId('loans').replaceChildren(...rows.map(renderLoan));
  byId('empty').hidden = Boolean(rows.length);
}

function save(message) {
  localStorage.setItem(storageKey, JSON.stringify(work));
  byId('message').textContent = message;
  render();
}

function showOpen() {
  view = 'current';
  search.value = '';
  window.scrollTo(0, 0);
}

const toggle = byId('statusButton');
function hideMenu() { toggle.setAttribute('aria-expanded', 'false'); }
toggle.onclick = () => toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
document.addEventListener('pointerdown', e => { if (!e.target.closest('.switcher')) hideMenu(); });
document.addEventListener('focusin', e => { if (!e.target.closest('.switcher')) hideMenu(); });

function applyFilters() {
  byId('message').textContent = '';
  render();
  window.scrollTo(0, 0);
}
search.oninput = applyFilters;
for (const button of viewButtons) {
  button.onclick = () => {
    view = button.dataset.view;
    if (toggle.offsetWidth) toggle.focus();
    hideMenu();
    applyFilters();
  };
}
byId('clear').onclick = () => { showOpen(); applyFilters(); search.focus(); };

byId('undo').onclick = () => {
  const last = work.history.at(-1);
  if (!last) return;
  const loan = work.loans.find(l => l.id === last.loanId);
  const item = loan?.items.find(i => i.assetId === last.assetId);
  if (!loan || (last.type === 'return' && (!item?.returnedOn || onLoan(last.assetId)))) {
    byId('message').textContent = 'Cannot undo this entry. Check ' + last.loanId + '.';
    return;
  }
  work.history.pop();
  if (last.type === 'checkout') work.loans.splice(work.loans.indexOf(loan), 1);
  else item.returnedOn = null;
  showOpen();
  save(last.type === 'return' ? 'Return undone · ' + last.assetId + ' back on ' + loan.id : 'Checkout undone · ' + loan.id);
  if (!work.history.length) byId('newLoan').focus();
};

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.isComposing || document.querySelector('dialog[open]')) return;
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    hideMenu();
    toggle.focus();
    return;
  }
  if (event.target.matches('input,textarea') || event.repeat || event.altKey) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key === 'z') { event.preventDefault(); byId('undo').click(); }
  } else if (event.key === 'n' || event.key === '/') {
    event.preventDefault();
    if (event.key === '/') { search.focus(); search.select(); }
    else byId('newLoan').click();
  }
});

// The basket is a draft until the entire loan passes the same checks.
const editor = byId('editor');
const form = byId('checkout');
const find = byId('find');
const results = byId('results');
const borrowed = byId('borrowed');
const due = byId('due');
const submit = byId('submitLoan');
const next = byId('reviewButton');
const small = matchMedia('(max-width: 760px)');
const draft = { memberId: '', tools: new Set(), resume: 'tools' };
const choosingMember = () => editor.dataset.screen === 'member';

function tell(message = '') { byId('announcement').textContent = message; }
function warn(message = '') { byId('formError').textContent = message; }

function showScreen(screen) {
  editor.dataset.screen = screen;
  byId('customer').hidden = !draft.memberId;
  if (draft.memberId) byId('person').replaceChildren(identity(member(draft.memberId)));
  byId('member').firstChild.textContent = choosingMember() ? 'Keep' : 'Change';
  byId('pickTitle').textContent = choosingMember() ? 'Choose member' : 'Add tools';
  find.placeholder = choosingMember() ? 'Member name or ID' : 'Tool name or asset ID';
  find.value = '';
  results.scrollTop = 0;
  byId('review').scrollTop = 0;
  tell();
  warn();
  displayResults();
  displayBasket();
  if (!editor.open) return;
  if (screen === 'review' && small.matches) byId('addMore').focus({ preventScroll: true });
  else find.focus();
}

function select(entry, fromKeyboard) {
  if (choosingMember()) {
    draft.memberId = entry.id;
    showScreen(draft.resume);
    return;
  }
  if (onLoan(entry.id) || draft.tools.has(entry.id)) return;
  draft.tools.add(entry.id);
  const reset = Boolean(find.value);
  find.value = '';
  displayResults();
  if (reset) results.scrollTop = 0;
  displayBasket();
  tell(entry.id + ' added');
  if (fromKeyboard || !small.matches) find.focus({ preventScroll: true });
}

function displayResults() {
  const people = choosingMember();
  const options = people ? work.members : work.assets;
  const list = document.createDocumentFragment();
  let active = false;
  for (const entry of options) {
    if (!matches(describe(entry), find.value)) continue;
    const button = node('button', '', 'option');
    button.type = 'button';
    button.append(identity(entry));
    const loan = !people && onLoan(entry.id);
    const selected = !people && draft.tools.has(entry.id);
    if (loan) {
      button.disabled = true;
      button.append(node('small', 'On loan · ' + loan.memberId + ' · Due ' + loan.dueOn, 'unavailable'));
    } else if (selected) {
      button.disabled = true;
      button.classList.add('selected');
      button.append(node('span', 'In basket', 'chosen'), icon('check'));
    } else {
      if (people && draft.memberId === entry.id) button.append(icon('check'));
      if (!people) button.append(icon('plus'));
      // One tab stop for the list. Arrow keys visit each available copy.
      button.tabIndex = active ? -1 : 0;
      button.onclick = event => select(entry, event.detail === 0);
      active = true;
    }
    list.append(button);
  }
  if (!list.childElementCount) list.append(node('p', people ? 'No matching members.' : 'No matching tools.', 'quiet'));
  results.replaceChildren(list);
}

find.oninput = () => { tell(); displayResults(); results.scrollTop = 0; };
byId('picker').onkeydown = event => {
  if (event.defaultPrevented || event.isComposing) return;
  const options = [...results.querySelectorAll('button:enabled')];
  if (event.key === 'Enter' && event.target === find) {
    event.preventDefault();
    if (!event.repeat && find.value.trim() && options.length) options[0].click();
    return;
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const index = options.indexOf(event.target);
  const target = index < 0 && event.key === 'ArrowUp' ? options.length - 1 :
    index + (event.key === 'ArrowDown' ? 1 : -1);
  (options[target] || find).focus();
};

function displayBasket() {
  const count = draft.tools.size;
  const basket = byId('basket');
  byId('basketCount').textContent = count;
  basket.replaceChildren();
  if (!count) basket.append(node('p', 'No tools selected', 'quiet'));
  let conflict = false;
  for (const id of draft.tools) {
    const entry = asset(id);
    const row = node('div', '', 'item');
    const label = identity(entry || { name: 'Unknown tool', id });
    if (!entry || onLoan(id)) {
      label.append(node('small', 'Unavailable', 'late'));
      conflict = true;
    }
    const remove = node('button', '', 'remove plain');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove ' + describe(entry || { name: 'tool', id }));
    remove.title = 'Remove ' + id;
    remove.append(icon('cross'));
    remove.onclick = () => {
      const index = [...draft.tools].indexOf(id);
      draft.tools.delete(id);
      warn();
      displayResults();
      displayBasket();
      tell(id + ' removed');
      const choices = basket.querySelectorAll('button');
      if (choices.length) (choices[index] || choices[index - 1]).focus({ preventScroll: true });
      else if (small.matches) byId('addMore').focus({ preventScroll: true });
      else find.focus();
    };
    row.append(label, remove);
    basket.append(row);
  }
  if (conflict) warn('Remove unavailable tools to continue.');
  next.disabled = !count;
  next.textContent = 'Review basket (' + count + ')';
  submit.disabled = !draft.memberId || !count || conflict || choosingMember();
  submit.querySelector('span').textContent = count ? 'Check out ' + toolCount(count) : 'Check out';
}

byId('member').onclick = () => {
  if (choosingMember()) showScreen(draft.resume);
  else {
    draft.resume = editor.dataset.screen;
    showScreen('member');
  }
};
byId('addMore').onclick = () => showScreen('tools');
next.onclick = () => showScreen('review');

byId('newLoan').onclick = () => {
  form.reset();
  draft.memberId = '';
  draft.tools.clear();
  draft.resume = 'tools';
  borrowed.max = borrowed.value = work.asOf;
  due.min = borrowed.value;
  const date = new Date(work.asOf);
  date.setUTCDate(date.getUTCDate() + 7);
  due.value = date.toISOString().slice(0, 10);
  showScreen('member');
  editor.showModal();
  find.focus();
};
borrowed.oninput = () => { due.min = borrowed.value; warn(); };
due.oninput = () => warn();
form.addEventListener('invalid', event => {
  warn(!event.target.value ? 'Enter both dates.' : event.target === borrowed ?
    'Borrowed date must be on or before ' + work.asOf + '.' :
    'Due date must be on or after ' + borrowed.value + '.');
}, true);

form.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
    event.preventDefault();
    if (!small.matches && !submit.disabled && !event.repeat) form.requestSubmit(submit);
  }
}, true);

form.onsubmit = event => {
  event.preventDefault();
  if (!editor.open || choosingMember()) return;
  if (small.matches && editor.dataset.screen !== 'review') { if (draft.tools.size) next.click(); return; }
  const ids = [...draft.tools];
  if (!member(draft.memberId) || !ids.length || !form.reportValidity()) return;
  if (borrowed.value > work.asOf || due.value < borrowed.value) return;
  if (ids.some(id => !asset(id) || onLoan(id))) { displayBasket(); return; }
  const number = 1 + Math.max(0, ...work.loans.map(loan => Number(loan.id.slice(2)) || 0));
  const loan = {
    id: 'L-' + String(number).padStart(3, '0'),
    memberId: draft.memberId,
    borrowedOn: borrowed.value,
    dueOn: due.value,
    note: byId('note').value,
    items: ids.map(assetId => ({ assetId, returnedOn: null }))
  };
  work.loans.unshift(loan);
  work.history.push({ type: 'checkout', loanId: loan.id });
  editor.close();
  showOpen();
  save(loan.id + ' · ' + toolCount(ids.length) + ' checked out to ' + loan.memberId);
  byId('newLoan').focus();
};

// Keep a second desk tab's in-progress basket, including any newly unavailable IDs.
window.addEventListener('storage', event => {
  if (event.key !== storageKey || !event.newValue) return;
  work = JSON.parse(event.newValue);
  render();
  if (editor.open) {
    borrowed.max = work.asOf;
    if (draft.memberId && !member(draft.memberId)) {
      draft.memberId = '';
      showScreen('member');
    } else {
      displayResults();
      displayBasket();
    }
  }
});

document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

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
  const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  if (!isDate(data.asOf) || ![data.assets, data.members, data.loans, data.history].every(Array.isArray)) return false;
  const names = list => list.every(entry => entry.id && typeof entry.name === 'string');
  if (!names(data.assets) || !names(data.members)) return false;
  const assets = new Set(data.assets.map(a => a.id));
  const members = new Set(data.members.map(m => m.id));
  const loans = new Set(data.loans.map(l => l.id));
  if (assets.size !== data.assets.length || members.size !== data.members.length || loans.size !== data.loans.length) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!loan.id || !members.has(loan.memberId) || !isDate(loan.borrowedOn) || !isDate(loan.dueOn) ||
        loan.dueOn < loan.borrowedOn || typeof loan.note !== 'string' || !Array.isArray(loan.items) || !loan.items.length) return false;
    const copies = new Set();
    for (const item of loan.items) {
      if (!assets.has(item.assetId) || copies.has(item.assetId)) return false;
      copies.add(item.assetId);
      if (item.returnedOn) {
        if (!isDate(item.returnedOn)) return false;
      } else {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      }
    }
  }
  return data.history.every(h => loans.has(h.loanId) && (h.type === 'checkout' ||
    (h.type === 'return' && assets.has(h.assetId))));
}

byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!validWorkspace(data)) throw Error();
    work = data;
  } catch {
    byId('fileError').textContent = 'Choose a valid Northbank workspace JSON file.';
    return;
  }
  byId('files').close();
  showOpen();
  save('Opened ' + file.name + '.');
};
render();
