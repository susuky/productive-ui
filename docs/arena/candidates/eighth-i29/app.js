'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'northbank:' + location.pathname;
let work = JSON.parse(localStorage.getItem(storageKey)) || structuredClone(sample);
let view = 'current';
const asset = id => work.assets.find(a => a.id === id);
const member = id => work.members.find(m => m.id === id);
const openLoan = loan => loan.items.some(item => !item.returnedOn);
const onLoan = id => work.loans.find(loan =>
  loan.items.some(item => item.assetId === id && !item.returnedOn));
const describe = entry => entry.name + ' · ' + entry.id;
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/-/g, '');
const matches = (value, query) => {
  const text = normalize(value);
  return normalize(query.trim()).split(/\s+/).every(word => text.includes(word));
};
const plural = n => n + (n === 1 ? ' tool' : ' tools');
const search = byId('search');
const undo = byId('undo');
const newLoan = byId('newLoan');

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}
function button(label, action, className = '') {
  const b = node('button', '', className);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.onclick = action;
  return b;
}

function identity(entry) {
  const label = node('span', entry.name, 'identity');
  label.append(node('small', entry.id, 'id'));
  return label;
}

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const tool = asset(item.assetId);
  if (normalize(search.value.trim()) === normalize(tool.id)) row.classList.add('identified');
  row.append(toolIcon(tool), identity(tool));
  if (item.returnedOn) {
    const returned = node('span', 'Returned', 'returned');
    returned.append(node('small', item.returnedOn));
    row.append(returned);
  } else {
    const action = button('Return ' + describe(tool), () => returnItem(loan, item, action), 'return');
    action.textContent = 'Return';
    action.dataset.asset = item.assetId;
    row.append(action);
  }
  return row;
}

function returnItem(loan, item, action) {
  if (item.returnedOn || !action.isConnected) return;
  const index = [...document.querySelectorAll('.return')].indexOf(action);
  const keyboard = action.matches(':focus-visible');
  item.returnedOn = work.asOf;
  work.history.push({ type: 'return', loanId: loan.id, assetId: item.assetId });
  const left = loan.items.filter(i => !i.returnedOn).length;
  save(item.assetId + ' returned · ' + loan.id + (left ? ' · ' + left + ' still out' : ' completed'));
  const next = document.querySelectorAll('.return')[index];
  if (keyboard && next) next.focus();
  else undo.focus({preventScroll:true});
}

function renderRow(loan, borrower, current, partial, late) {
  const row = node('tr');
  const id = node('th', loan.id, 'loan-id');
  id.scope = 'row';
  if (partial) {
    const badge = node('small', 'Partial', 'flag partial');
    badge.title = loan.items.filter(i => i.returnedOn).length + ' of ' + loan.items.length + ' returned';
    id.append(badge);
  }
  if (!current) id.append(node('small', 'Completed', 'flag complete'));
  const name = node('td', borrower.name, 'member');
  name.append(node('small', borrower.id, 'id'));
  const due = node('td', loan.dueOn, 'due');
  if (current && loan.dueOn <= work.asOf) {
    due.append(node('small', late ? 'Overdue' : 'Today', 'flag ' + (late ? 'late' : 'today')));
  }
  const tools = node('td', '', 'tools');
  for (const item of loan.items) tools.append(renderItem(loan, item));
  row.append(id, name, node('td', loan.borrowedOn, 'borrowed'), due, node('td', loan.note, 'note'), tools);
  return row;
}

const statusButtons = document.querySelectorAll('[data-view]');
function render() {
  byId('asOf').dateTime = byId('asOf').textContent = work.asOf;
  const last = work.history.at(-1);
  undo.disabled = !last;
  undo.title = last ? 'Undo ' + last.type + ' ' + (last.assetId || last.loanId) + ' (Ctrl+Z)' : 'No action to undo';
  const rows = byId('loans');
  rows.replaceChildren();
  const counts = {current:0, overdue:0, partial:0, returned:0, all:0};
  for (const loan of work.loans) {
    const borrower = member(loan.memberId);
    const terms = [loan.id, describe(borrower), loan.note, ...loan.items.map(i => describe(asset(i.assetId)))];
    if (!matches(terms.join(' '), search.value)) continue;
    const current = openLoan(loan);
    const partial = current && loan.items.some(item => item.returnedOn);
    const overdue = current && loan.dueOn < work.asOf;
    const state = {current, overdue, partial, returned:!current, all:true};
    for (const key in counts) if (state[key]) counts[key]++;
    if (state[view]) rows.append(renderRow(loan, borrower, current, partial, overdue));
  }
  statusButtons.forEach(tab => {
    tab.setAttribute('aria-pressed', tab.dataset.view === view);
    tab.firstElementChild.textContent = counts[tab.dataset.view];
  });
  byId('empty').hidden = Boolean(rows.children.length);
}

function announce(message = '') {
  byId('notice').hidden = !message;
  byId('message').textContent = message;
}

function save(message) {
  localStorage.setItem(storageKey, JSON.stringify(work));
  announce(message);
  render();
}

function showAllMatches(status) {
  view = status;
  search.value = '';
  window.scrollTo(0,0);
}

search.oninput = () => { announce(); render(); };
search.onkeydown = e => {
  if (e.key === 'ArrowDown' || e.key === 'Enter') {
    e.preventDefault();
    const buttons = [...document.querySelectorAll('.return')];
    const exact = buttons.find(b => normalize(b.dataset.asset) === normalize(search.value.trim()));
    const target = exact || buttons.find(b => matches(b.getAttribute('aria-label'), search.value));
    if (target) target.focus();
    else if (!document.querySelector('.identified')) buttons[0]?.focus();
  }
};
statusButtons.forEach(tab => {
  tab.onclick = () => { view = tab.dataset.view; announce(); render(); };
});
byId('showAll').onclick = () => { showAllMatches('all'); announce(); render(); search.focus(); };
document.querySelectorAll('[data-close]').forEach(b => {
  b.onclick = () => b.closest('dialog').close();
});

undo.onclick = () => {
  const last = work.history.at(-1);
  if (!last) return;
  const index = work.loans.findIndex(loan => loan.id === last.loanId);
  if (index === -1) return;
  if (last.type === 'checkout') {
    work.loans.splice(index, 1);
  } else {
    const item = work.loans[index].items.find(item => item.assetId === last.assetId);
    if (!item || onLoan(last.assetId)) return;
    item.returnedOn = null;
  }
  work.history.pop();
  showAllMatches('current');
  save('Undid ' + last.type + ' · ' + last.loanId + (last.assetId ? ' · ' + last.assetId : ''));
  if (!work.history.length) newLoan.focus({preventScroll:true});
};

const editor = byId('editor');
const workspace = byId('workspace');
const find = byId('find');
const results = byId('results');
const review = byId('review');
const borrowed = byId('borrowed');
const due = byId('due');
const submitLoan = byId('submitLoan');
const smallScreen = matchMedia('(max-width: 750px)');
const draft = {memberId:null, tools:new Set()};
let pickerField = 'member';
let returnToReview = false;

function updateSelection() {
  const person = member(draft.memberId);
  for (const id of ['member','pickedMember']) {
    const field = byId(id);
    field.replaceChildren(icon('person'));
    if (person) {
      field.append(identity(person), node('span', 'Change', 'change'));
      field.setAttribute('aria-label', 'Change member ' + describe(person));
    } else {
      field.append(node('span', 'Choose member'), icon('right'));
      field.setAttribute('aria-label', 'Choose member');
    }
  }
}

function renderBasket() {
  const basket = byId('basket');
  const count = draft.tools.size;
  basket.replaceChildren();
  byId('basketTitle').textContent = 'Basket' + (count ? ' (' + count + ')' : '');
  if (!count) basket.append(node('li', 'No tools selected', 'empty-basket'));
  for (const assetId of draft.tools) {
    const tool = asset(assetId) || {id:assetId, name:'Unknown tool'};
    const row = node('li', '', 'item');
    const remove = button('Remove ' + describe(tool), () => {
      const index = [...draft.tools].indexOf(assetId);
      const keyboard = remove.matches(':focus-visible');
      draft.tools.delete(assetId);
      renderBasket();
      renderResults();
      if (keyboard) (basket.querySelectorAll('button')[index] || byId('asset')).focus();
    }, 'remove');
    remove.append(icon('remove'));
    row.append(toolIcon(tool), identity(tool), remove);
    if (onLoan(assetId)) row.classList.add('unavailable');
    basket.append(row);
  }
  review.textContent = count ? 'Review ' + plural(count) : 'Review basket';
  review.disabled = !count;
  submitLoan.textContent = count ? 'Check out ' + plural(count) : 'Check out';
  validate();
}

function validate() {
  const unavailable = [...draft.tools].filter(id => !asset(id) || onLoan(id));
  if (borrowed.max !== work.asOf) borrowed.max = work.asOf;
  if (due.min !== borrowed.value) due.min = borrowed.value;
  let error = '';
  if (unavailable.length) error = 'Remove unavailable tools: ' + unavailable.join(', ');
  else if (!borrowed.value || !due.value) error = 'Enter both dates.';
  else if (borrowed.value > work.asOf) error = 'Borrowed must be on or before ' + work.asOf + '.';
  else if (due.value < borrowed.value) error = 'Due date must be on or after the borrowed date.';
  byId('loanError').textContent = error;
  submitLoan.disabled = !!error || !member(draft.memberId) || !draft.tools.size;
  return !submitLoan.disabled;
}
borrowed.oninput = due.oninput = validate;

function choose(field, fromReview = false) {
  pickerField = field;
  returnToReview = fromReview;
  const isTool = field === 'asset';
  workspace.dataset.step = field;
  byId('pickTitle').textContent = isTool ? 'Choose tools' : 'Choose member';
  byId('pickedMember').hidden = !isTool;
  byId('reviewActions').hidden = !isTool;
  byId('back').hidden = isTool || !draft.memberId;
  byId('back').textContent = fromReview ? 'Back to basket' : 'Back to tools';
  find.placeholder = isTool ? 'Tool name or asset ID' : 'Member name or ID';
  find.setAttribute('aria-label','Search by ' + find.placeholder.toLowerCase());
  find.value = '';
  renderResults();
  results.scrollTop = 0;
  find.focus();
}

function showReview() {
  if (smallScreen.matches) {
    workspace.dataset.step = 'review';
    byId('reviewBody').scrollTop = 0;
    byId('member').focus({preventScroll:true});
  } else {
    due.focus();
  }
}

function select(entry, keyboard) {
  if (pickerField === 'member') {
    const resume = returnToReview;
    draft.memberId = entry.id;
    updateSelection();
    validate();
    choose('asset');
    if (resume && smallScreen.matches) showReview();
    return;
  }
  if (onLoan(entry.id)) return;
  if (draft.tools.has(entry.id)) draft.tools.delete(entry.id);
  else draft.tools.add(entry.id);
  const unique = results.childElementCount === 1 && find.value;
  const scroll = results.scrollTop;
  if (unique) find.value = '';
  renderBasket();
  renderResults();
  results.scrollTop = unique ? 0 : scroll;
  if (keyboard) {
    find.focus();
    find.select();
  }
}

function renderResults() {
  const isTool = pickerField === 'asset';
  const options = isTool ? work.assets : work.members;
  results.replaceChildren();
  for (const entry of options) {
    if (!matches(describe(entry), find.value)) continue;
    const loan = isTool && onLoan(entry.id);
    const selected = isTool ? draft.tools.has(entry.id) : draft.memberId === entry.id;
    const b = button(describe(entry), e => select(entry, !e.detail), 'option');
    b.append(isTool ? toolIcon(entry) : icon('person'), identity(entry));
    if (isTool) b.setAttribute('aria-pressed', selected);
    if (selected) b.classList.add('chosen');
    if (loan) {
      b.disabled = true;
      b.append(node('span','On loan','busy'),node('small', loan.memberId + ' · Due ' + loan.dueOn,'holder'));
      b.setAttribute('aria-label',describe(entry) + ' · On loan to ' + loan.memberId + ' · Due ' + loan.dueOn);
    } else {
      b.append(icon(selected ? 'check' : isTool ? 'plus' : 'right'));
    }
    results.append(b);
  }
  if (!results.children.length) results.append(node('p','No matches.'));
  // Arrow keys move inside the list. Tab leaves it in one step.
  const available = results.querySelectorAll('button:enabled');
  available.forEach((b, i) => { b.tabIndex = i ? -1 : 0; });
  const goToDue = isTool && draft.tools.size && !find.value.trim();
  const single = available.length === 1 && results.childElementCount === 1;
  const action = goToDue ? 'Due date' : single ? (isTool ? 'Select tool' : 'Select member') : '';
  byId('keyAction').textContent = action ? '↵  ' + action : '';
  byId('keys').hidden = !byId('back').hidden || !available.length;
}
find.oninput = () => { renderResults(); results.scrollTop = 0; };
byId('picker').onkeydown = event => {
  const key = event.key;
  const target = event.target;
  const options = [...results.querySelectorAll('button:enabled')];
  if (target === find && key === 'Enter') {
    event.preventDefault();
    if (!find.value.trim() && pickerField === 'asset' && draft.tools.size) showReview();
    else if (options.length === 1 && results.childElementCount === 1) options[0].click();
    else options[0]?.focus();
  }
  if ((target === find || results.contains(target)) && ['ArrowDown','ArrowUp'].includes(key)) {
    event.preventDefault();
    const i = options.indexOf(target);
    const next = key === 'ArrowDown' ? options[i+1] || options[0] : options[i-1];
    options.forEach((b,j) => { b.tabIndex = next ? (b === next ? 0 : -1) : (j ? -1 : 0); });
    (next || find).focus();
  }
};
byId('member').onclick = () => choose('member', smallScreen.matches);
byId('pickedMember').onclick = () => choose('member');
byId('asset').onclick = () => choose('asset');
byId('back').onclick = () => {
  const resume = returnToReview;
  choose('asset');
  if (resume && smallScreen.matches) showReview();
};
review.onclick = showReview;
newLoan.onclick = () => {
  byId('checkout').reset();
  draft.memberId = null;
  draft.tools.clear();
  borrowed.value = work.asOf;
  const end = new Date(work.asOf);
  end.setUTCDate(end.getUTCDate() + 7);
  due.value = end.toISOString().slice(0, 10);
  updateSelection();
  renderBasket();
  choose('member');
  editor.showModal();
  byId('reviewBody').scrollTop = 0;
  find.focus();
};

byId('checkout').onsubmit = event => {
  event.preventDefault();
  if (!editor.open || !validate()) return;
  const max = work.loans.reduce((n,l) => Math.max(n, /^L-\d+$/.test(l.id) ? Number(l.id.slice(2)) : 0), 0);
  const loan = {
    id: 'L-' + String(max+1).padStart(3, '0'),
    memberId: draft.memberId,
    borrowedOn: borrowed.value,
    dueOn: due.value,
    note: byId('note').value,
    items: [...draft.tools].map(assetId => ({assetId, returnedOn:null}))
  };
  work.loans.unshift(loan);
  work.history.push({ type: 'checkout', loanId: loan.id });
  editor.close();
  showAllMatches('current');
  save(loan.id + ' · ' + plural(loan.items.length) + ' checked out to ' + describe(member(loan.memberId)));
  newLoan.focus({preventScroll:true});
};

window.addEventListener('storage', e => {
  if (e.key !== storageKey || !e.newValue) return;
  work = JSON.parse(e.newValue);
  announce('Library updated in another tab.');
  render();
  if (editor.open) {
    updateSelection();
    renderBasket();
    renderResults();
  }
});

document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || e.altKey || document.querySelector('dialog[open]')) return;
  if (e.target.matches('input, textarea')) return;
  if (e.ctrlKey || e.metaKey) {
    if (e.key.toLowerCase() === 'z' && !e.shiftKey && !undo.disabled) {e.preventDefault(); undo.click();}
    return;
  }
  if (e.key === '/') { e.preventDefault(); search.focus(); search.select(); }
  if (e.key.toLowerCase() === 'n') { e.preventDefault(); newLoan.click(); }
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
function validLibrary(data) {
  const date = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
    !isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
  const identified = list => list.every(row => typeof row.id === 'string' && row.id) &&
    new Set(list.map(row => row.id)).size === list.length;
  if (!date(data.asOf) || ![data.assets,data.members,data.loans,data.history].every(Array.isArray)
      || ![data.assets,data.members,data.loans].every(identified)
      || ![...data.assets,...data.members].every(row => typeof row.name === 'string')) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || typeof loan.note !== 'string'
        || !date(loan.borrowedOn) || !date(loan.dueOn) || loan.borrowedOn > loan.dueOn
        || !Array.isArray(loan.items) || !loan.items.length) return false;
    const copies = new Set();
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId) || copies.has(item.assetId)) return false;
      copies.add(item.assetId);
      if (item.returnedOn === null) {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      } else if (!date(item.returnedOn)) return false;
    }
  }
  return data.history.every(h => data.loans.some(l => l.id === h.loanId &&
    (h.type === 'checkout' || (h.type === 'return' && l.items.some(i => i.assetId === h.assetId)))));
}

byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!validLibrary(data)) throw Error();
    work = data;
  } catch {
    byId('fileError').textContent = 'Choose a valid Northbank workspace JSON file. Your loans are unchanged.';
    return;
  }
  byId('files').close();
  showAllMatches('current');
  save('Opened ' + file.name + ' · ' + work.loans.length + ' loans');
};

render();
