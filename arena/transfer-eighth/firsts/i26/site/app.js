'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'northbank:' + location.pathname;
let saved = localStorage.getItem(storageKey);
let work = JSON.parse(saved) || structuredClone(sample);
let view = 'current';
const asset = id => work.assets.find(a => a.id === id);
const member = id => work.members.find(m => m.id === id);
const openLoan = loan => loan.items.some(item => !item.returnedOn);
const onLoan = id => work.loans.find(loan =>
  loan.items.some(item => item.assetId === id && !item.returnedOn));
const describe = entry => entry.name + ' · ' + entry.id;
const fold = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const matches = (value, query) => fold(value).includes(fold(query.trim()));

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function action(text, fn, className = '') {
  const button = node('button', text, className);
  button.type = 'button';
  button.onclick = fn;
  return button;
}

const filters = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial: loan => openLoan(loan) && loan.items.some(i => i.returnedOn),
  returned: loan => !openLoan(loan),
  all: () => true
};
const search = byId('search');
const undo = byId('undo');
const newLoan = byId('newLoan');

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const tool = asset(item.assetId);
  const label = node('span', tool.name);
  label.append(node('small', tool.id, 'code'));
  row.append(label);
  if (item.returnedOn) {
    const date = node('small', 'Returned');
    date.append(node('time', item.returnedOn));
    row.append(date);
  } else {
    const button = action('Return', () => {
      if (refreshIfChanged()) return;
      item.returnedOn = work.asOf;
      work.history.push({ type: 'return', loanId: loan.id, assetId: item.assetId });
      const left = loan.items.filter(i => !i.returnedOn).length;
      save(item.assetId + ' returned · ' + loan.id + (left ? ' · ' + left + ' still out' : ' complete'));
      undo.focus({preventScroll: true});
    });
    button.setAttribute('aria-label', 'Return ' + describe(tool));
    row.append(button);
  }
  return row;
}

function matchesSearch(loan) {
  const terms = [loan.id, describe(member(loan.memberId)), loan.note,
    ...loan.items.map(i => describe(asset(i.assetId)))];
  return matches(terms.join(' '), search.value);
}

function render() {
  byId('asOf').textContent = work.asOf;
  undo.disabled = !work.history.length;
  const last = work.history.at(-1);
  undo.title = last ? 'Undo ' + last.type + ' · ' + last.loanId + (last.assetId ? ' · ' + last.assetId : '') : '';
  const found = work.loans.filter(matchesSearch);
  for (const button of document.querySelectorAll('[data-view]')) {
    const key = button.dataset.view;
    button.setAttribute('aria-pressed', key === view);
    button.dataset.count = found.filter(filters[key]).length;
  }
  const rows = byId('loans');
  rows.replaceChildren();
  for (const loan of found.filter(filters[view])) {
    const borrower = member(loan.memberId);
    const row = node('tr');
    const number = node('th', loan.id);
    number.scope = 'row';
    const state = !openLoan(loan) ? 'Returned' : filters.partial(loan) ? 'Partial' : 'Open';
    number.append(node('small', state, 'state ' + state.toLowerCase()));
    const name = node('td', borrower.name, 'member');
    name.append(node('small', borrower.id, 'code'));
    const due = node('td', loan.dueOn, 'due');
    if (openLoan(loan) && loan.dueOn <= work.asOf) {
      const late = loan.dueOn < work.asOf;
      due.append(node('small', late ? 'Overdue' : 'Today', late ? 'late' : 'today'));
    }
    const tools = node('td', '', 'tools');
    for (const item of loan.items) tools.append(renderItem(loan, item));
    row.append(number, name, node('td', loan.borrowedOn, 'borrowed'),
      due, node('td', loan.note, 'note'), tools);
    rows.append(row);
  }
  byId('empty').hidden = !!rows.children.length;
}

function save(message) {
  saved = JSON.stringify(work);
  localStorage.setItem(storageKey, saved);
  byId('message').textContent = message;
  render();
}

function showAllMatches(status) {
  view = status;
  search.value = '';
}

search.oninput = () => { byId('message').textContent = ''; render(); };
search.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    byId('loans').querySelector('button')?.focus();
  }
};
for (const button of document.querySelectorAll('[data-view]')) {
  button.onclick = () => {
    view = button.dataset.view;
    byId('message').textContent = '';
    render();
  };
}
byId('clear').onclick = () => { showAllMatches('all'); render(); search.focus(); };
for (const button of document.querySelectorAll('[data-close]')) {
  button.onclick = () => button.closest('dialog').close();
}

undo.onclick = () => {
  if (refreshIfChanged() || !work.history.length) return;
  const last = work.history.at(-1);
  const index = work.loans.findIndex(loan => loan.id === last.loanId);
  const loan = work.loans[index];
  if (last.type === 'checkout') {
    work.loans.splice(index, 1);
  } else {
    const item = loan.items.find(i => i.assetId === last.assetId);
    if (!item.returnedOn || onLoan(last.assetId)) {
      byId('message').textContent = 'Cannot undo · ' + last.assetId + ' is already on loan.';
      return;
    }
    item.returnedOn = null;
    if (!filters[view](loan) || !matchesSearch(loan)) showAllMatches('current');
  }
  work.history.pop();
  save('Undid ' + last.type + ' · ' + last.loanId + (last.assetId ? ' · ' + last.assetId : ''));
  if (!work.history.length) newLoan.focus({preventScroll: true});
};

const editor = byId('editor');
const desk = byId('desk');
const find = byId('find');
const results = byId('results');
const basket = byId('basket');
const borrowed = byId('borrowed');
const due = byId('due');
const submit = byId('submitLoan');
const review = byId('reviewTools');
const compact = matchMedia('(max-width: 720px)');
const draft = { memberId: null, assets: new Set() };
const countTools = () => draft.assets.size + (draft.assets.size === 1 ? ' tool' : ' tools');

function startLookup(mode) {
  desk.dataset.mode = mode;
  updateSubmit();
  find.value = '';
  renderPicker();
  results.scrollTop = 0;
  find.focus();
}

function renderPicker() {
  const people = desk.dataset.mode === 'member';
  const title = people ? 'Choose member' : 'Choose tools';
  byId('pickTitle').textContent = title;
  byId('editTitle').textContent = compact.matches && desk.dataset.mode === 'review' ? 'Review loan' : 'New loan';
  byId('back').hidden = !people || !draft.memberId;
  byId('phoneMember').hidden = people;
  byId('reviewBar').hidden = people;
  find.placeholder = people ? 'Member name or ID' : 'Tool name or asset ID';
  find.setAttribute('aria-label', 'Search by ' + find.placeholder.toLowerCase());
  const previousTop = results.scrollTop;
  results.replaceChildren();
  let first = true;
  for (const entry of people ? work.members : work.assets) {
    if (!matches(describe(entry), find.value)) continue;
    const loan = !people && onLoan(entry.id);
    const option = action('', event => {
      if (people) {
        draft.memberId = entry.id;
        renderDraft();
        if (returnToReview && compact.matches) showReview();
        else startLookup('asset');
        return;
      }
      if (onLoan(entry.id)) return;
      if (draft.assets.has(entry.id)) draft.assets.delete(entry.id);
      else draft.assets.add(entry.id);
      const keyboard = event.detail === 0;
      const searched = !!find.value;
      if (searched) find.value = '';
      renderDraft();
      renderPicker();
      if (searched) results.scrollTop = 0;
      if (keyboard) {
        if (searched || document.activeElement === find) find.focus();
        else [...results.children].find(el => el.dataset.id === entry.id)?.focus({preventScroll:true});
      }
    }, 'option');
    option.dataset.id = entry.id;
    option.disabled = !!loan;
    option.tabIndex = first && !loan ? 0 : -1;
    if (!loan) first = false;
    option.append(node('span', entry.name), node('span', entry.id, 'code'));
    if (loan) {
      option.append(node('small', 'On loan to ' + loan.memberId + ' · Due ' + loan.dueOn));
    } else if (!people) {
      const chosen = draft.assets.has(entry.id);
      option.setAttribute('aria-pressed', chosen);
      const mark = node('span', chosen ? '✓' : '+', 'mark');
      mark.setAttribute('aria-hidden', 'true');
      option.append(mark);
    }
    results.append(option);
  }
  results.scrollTop = previousTop;
  if (!results.children.length) results.append(node('p', 'No matches. Try another name or ID.'));
}

function invalidDraft() {
  if (!draft.memberId || !member(draft.memberId) || desk.dataset.mode === 'member') return 'Choose a member.';
  if (!draft.assets.size) return 'Choose at least one tool.';
  for (const id of draft.assets) {
    if (!asset(id) || onLoan(id)) return id + ' is unavailable. Remove it from the basket.';
  }
  if (!borrowed.value || !borrowed.validity.valid) return 'Choose a borrowed date on or before ' + work.asOf + '.';
  if (!due.value || !due.validity.valid || due.value < borrowed.value) return 'Choose a due date on or after the borrowed date.';
  return '';
}

function updateSubmit() {
  if (due.min !== borrowed.value) due.min = borrowed.value;
  const problem = invalidDraft();
  byId('draftError').textContent = draft.memberId && draft.assets.size && desk.dataset.mode !== 'member' ? problem : '';
  submit.disabled = !!problem;
  submit.textContent = draft.assets.size ? 'Check out ' + countTools() : 'Check out';
  if (!problem && !compact.matches) {
    const hint = node('kbd', 'Ctrl + Enter');
    hint.setAttribute('aria-hidden', 'true');
    submit.append(hint);
  }
  review.disabled = !draft.assets.size;
  review.textContent = draft.assets.size ? 'Review ' + countTools() : 'Review basket';
}

function renderDraft() {
  const borrower = member(draft.memberId);
  for (const button of [byId('member'), byId('phoneMember')]) {
    button.replaceChildren();
    const label = node('span', borrower ? borrower.name : 'Choose a member');
    if (borrower) {
      label.append(node('span', borrower.id, 'code'));
      button.append(label, node('span', 'Change', 'change'));
    } else button.append(label);
    button.disabled = !borrower;
  }
  basket.replaceChildren();
  byId('basketLabel').textContent = 'Basket' + (draft.assets.size ? ' · ' + draft.assets.size : '');
  for (const id of draft.assets) {
    const item = node('li', '', 'item');
    const tool = asset(id);
    const label = node('span', tool?.name || id);
    label.append(node('small', id, 'code'));
    if (!tool || onLoan(id)) label.append(node('small', 'Unavailable', 'late'));
    const remove = action('Remove', () => {
      const index = [...draft.assets].indexOf(id);
      draft.assets.delete(id);
      renderDraft();
      renderPicker();
      const next = basket.querySelectorAll('button');
      (next[index] || next[index-1] || (compact.matches ? byId('asset') : find)).focus();
    });
    remove.setAttribute('aria-label', 'Remove ' + (tool ? describe(tool) : id));
    item.append(label, remove);
    basket.append(item);
  }
  if (!draft.assets.size) basket.append(node('li', 'No tools selected', 'empty'));
  updateSubmit();
}

let returnToReview = false;
function changeMember() {
  returnToReview = desk.dataset.mode === 'review';
  startLookup('member');
}
function showReview() {
  desk.dataset.mode = 'review';
  updateSubmit();
  renderPicker();
  const paper = document.querySelector('.paper');
  paper.scrollTop = 0;
  if (compact.matches) byId('member').focus();
  else due.focus();
}
byId('member').onclick = byId('phoneMember').onclick = changeMember;
byId('asset').onclick = () => startLookup('asset');
byId('back').onclick = () => returnToReview ? showReview() : startLookup('asset');
review.onclick = showReview;
find.oninput = () => { renderPicker(); results.scrollTop = 0; };
borrowed.oninput = due.oninput = updateSubmit;

// Keep the long list to a single Tab stop. Arrows select a row, exact ID + Enter adds it.
byId('picker').onkeydown = event => {
  if (event.isComposing || event.ctrlKey || event.metaKey || (event.target !== find && !results.contains(event.target))) return;
  const options = [...results.querySelectorAll('button:enabled')];
  if (event.key === 'Enter' && event.target === find) {
    event.preventDefault();
    if (options.length === 1 && results.children.length === 1) options[0].click();
    else options[0]?.focus();
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const index = options.indexOf(event.target);
    const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? options.length - 1 : index - 1;
    (options[next] || find).focus();
  }
};

newLoan.onclick = () => {
  byId('checkout').reset();
  draft.memberId = null;
  draft.assets.clear();
  returnToReview = false;
  borrowed.max = borrowed.value = work.asOf;
  const date = new Date(work.asOf);
  date.setUTCDate(date.getUTCDate() + 7);
  due.value = date.toISOString().slice(0,10);
  renderDraft();
  startLookup('member');
  editor.showModal();
  document.querySelector('.paper').scrollTop = 0;
};
editor.oncancel = event => {
  if (desk.dataset.mode === 'member' && draft.memberId) {
    event.preventDefault();
    byId('back').click();
  } else if (compact.matches && desk.dataset.mode === 'review') {
    event.preventDefault();
    startLookup('asset');
  }
};
compact.onchange = () => {
  if (editor.open) { renderPicker(); updateSubmit(); }
};
editor.onkeydown = event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
    event.preventDefault();
    if (!submit.disabled && !compact.matches) byId('checkout').requestSubmit(submit);
  }
};

byId('checkout').onsubmit = event => {
  event.preventDefault();
  if (!editor.open || (compact.matches && desk.dataset.mode !== 'review')) return;
  if (refreshIfChanged()) return;
  updateSubmit();
  if (invalidDraft()) return;
  const next = 1 + Math.max(0, ...work.loans.map(loan => Number(loan.id.slice(2)) || 0));
  const loan = {
    id: 'L-' + String(next).padStart(3, '0'),
    memberId: draft.memberId,
    borrowedOn: borrowed.value,
    dueOn: due.value,
    note: byId('note').value,
    items: [...draft.assets].map(assetId => ({assetId, returnedOn:null}))
  };
  work.loans.unshift(loan);
  work.history.push({type:'checkout', loanId:loan.id});
  editor.close();
  showAllMatches('current');
  save(loan.id + ' · ' + countTools() + ' checked out to ' + describe(member(loan.memberId)));
  window.scrollTo(0,0);
  newLoan.focus();
};

// A second desk tab can lend a copy while this basket is still being assembled.
function refreshIfChanged() {
  const current = localStorage.getItem(storageKey);
  if (!current || current === saved) return false;
  saved = current;
  work = JSON.parse(current);
  byId('message').textContent = 'Loans updated in another tab.';
  render();
  if (editor.open) {
    borrowed.max = work.asOf;
    if (!member(draft.memberId)) {
      draft.memberId = null;
      startLookup('member');
    }
    renderPicker();
    renderDraft();
  }
  return true;
}
window.addEventListener('storage', event => {
  if (event.key === storageKey) refreshIfChanged();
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

function isWorkspace(data) {
  const isDate = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  if (!isDate(data.asOf) || ![data.assets,data.members,data.loans,data.history].every(Array.isArray)) return false;
  const unique = rows => rows.every(row => typeof row.id === 'string' && row.id)
    && new Set(rows.map(row => row.id)).size === rows.length;
  if (![data.assets,data.members,data.loans].every(unique)
      || ![...data.assets,...data.members].every(row => typeof row.name === 'string')) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || typeof loan.note !== 'string'
        || !isDate(loan.borrowedOn) || !isDate(loan.dueOn) || loan.borrowedOn > loan.dueOn
        || !Array.isArray(loan.items) || !loan.items.length) return false;
    const ids = new Set();
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId) || ids.has(item.assetId)) return false;
      ids.add(item.assetId);
      if (item.returnedOn === null) {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      } else if (!isDate(item.returnedOn)) return false;
    }
  }
  return data.history.every(change => {
    const loan = data.loans.find(l => l.id === change.loanId);
    return loan && (change.type === 'checkout' || (change.type === 'return'
      && loan.items.some(i => i.assetId === change.assetId && i.returnedOn)));
  });
}

byId('filesButton').onclick = () => {
  byId('fileError').textContent = '';
  byId('files').showModal();
};
byId('exportWork').onclick = () => download('northbank.json', JSON.stringify(work, null, 2), 'application/json');
byId('exportRows').onclick = () => download('loan-items.csv', csv(), 'text/csv;charset=utf-8');
byId('importWork').onclick = () => byId('upload').click();
byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!isWorkspace(data)) throw Error();
    work = data;
  } catch {
    byId('fileError').textContent = 'Choose a Northbank workspace JSON file.';
    return;
  }
  byId('files').close();
  showAllMatches('current');
  save('Opened ' + file.name + '.');
};

render();
