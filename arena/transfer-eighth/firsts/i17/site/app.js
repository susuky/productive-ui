// Northbank Tool Library
// Copyright (c) 2026 Northbank Tool Library contributors
// SPDX-License-Identifier: MIT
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
const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const matches = (value, query) => fold(value).includes(fold(query.trim()));
const statuses = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial: loan => openLoan(loan) && loan.items.some(item => item.returnedOn),
  returned: loan => !openLoan(loan),
  all: () => true
};
const toolCount = n => n + (n === 1 ? ' tool' : ' tools');
const filters = document.querySelectorAll('[data-view]');
for (const filter of filters) {
  const count = node('span');
  count.setAttribute('aria-hidden', 'true');
  filter.append(count);
}

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function icon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#' + id);
  svg.append(use);
  return svg;
}

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const label = node('span', asset(item.assetId).name);
  label.append(node('small', item.assetId));
  row.append(label);
  if (item.returnedOn) {
    const returned = node('small', 'Returned', 'returned');
    returned.append(node('time', item.returnedOn));
    row.append(returned);
  } else {
    const button = node('button', 'Return');
    button.setAttribute('aria-label', 'Return ' + describe(asset(item.assetId)));
    button.onclick = () => {
      item.returnedOn = work.asOf;
      work.history.push({ type: 'return', loanId: loan.id, assetId: item.assetId });
      const left = loan.items.filter(i => !i.returnedOn);
      save(item.assetId + ' returned · ' + loan.id + (left.length ? ' · ' + left.length + ' still out' : ' complete'));
      const next = byId('loans').querySelectorAll('tr');
      const remaining = [...next].find(tr => tr.dataset.loan === loan.id)?.querySelector('.item button');
      (remaining || byId('undo')).focus();
    };
    row.append(button);
  }
  return row;
}

function render() {
  byId('asOf').textContent = work.asOf;
  const last = work.history.at(-1);
  byId('undo').disabled = !last;
  byId('undo').title = last ? 'Undo ' + last.type + ' · ' + last.loanId + (last.assetId ? ' · ' + last.assetId : '') : 'Nothing to undo';
  const query = byId('search').value;
  const matching = work.loans.filter(loan => {
    const terms = [loan.id, describe(member(loan.memberId)), loan.note, ...loan.items.map(item => describe(asset(item.assetId)))];
    return matches(terms.join(' '), query);
  });
  filters.forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.view === view);
    button.querySelector('span').textContent = matching.filter(statuses[button.dataset.view]).length;
  });
  const rows = byId('loans');
  rows.replaceChildren();
  for (const loan of matching) {
    const current = openLoan(loan);
    if (!statuses[view](loan)) continue;
    const borrower = member(loan.memberId);

    const row = node('tr');
    row.dataset.loan = loan.id;
    const ticket = node('th', loan.id);
    ticket.scope = 'row';
    const outstanding = loan.items.filter(i => !i.returnedOn).length;
    ticket.append(node('small', !current ? 'Returned' :
      outstanding === loan.items.length ? outstanding + ' out' : outstanding + ' of ' + loan.items.length + ' out',
      statuses.partial(loan) ? 'partial' : ''));
    const name = node('td', borrower.name, 'member');
    name.append(node('small', borrower.id));
    const due = node('td', loan.dueOn, 'due');
    if (current && loan.dueOn <= work.asOf) {
      const late = loan.dueOn < work.asOf;
      due.append(node('small', late ? 'Overdue' : 'Today', late ? 'late' : 'today'));
    }
    const tools = node('td', '', 'tools');
    for (const item of loan.items) tools.append(renderItem(loan, item));
    row.append(name, ticket, node('td', loan.borrowedOn, 'borrowed'),
      due, node('td', loan.note, 'note'), tools);
    rows.append(row);
  }
  byId('empty').hidden = Boolean(rows.children.length);
}

function save(message) {
  localStorage.setItem(storageKey, JSON.stringify(work));
  byId('message').textContent = message;
  render();
}

function showAllMatches(status) {
  view = status;
  byId('search').value = '';
}

byId('resetSearch').onclick = () => {
  showAllMatches('all');
  render();
  byId('search').focus();
};
byId('search').oninput = () => { byId('message').textContent = ''; render(); };
filters.forEach(button => {
  button.onclick = () => {
    view = button.dataset.view;
    byId('message').textContent = '';
    render();
  };
});
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

byId('undo').onclick = () => {
  const last = work.history.pop();
  const index = work.loans.findIndex(loan => loan.id === last.loanId);
  if (last.type === 'checkout') {
    work.loans.splice(index, 1);
  } else {
    work.loans[index].items.find(item => item.assetId === last.assetId).returnedOn = null;
  }
  showAllMatches('current');
  save('Undid ' + last.type + ' · ' + last.loanId + (last.assetId ? ' · ' + last.assetId : ''));
  if (!work.history.length) byId('newLoan').focus();
};

// A draft keeps IDs only. The ledger and history change together at checkout.
const editor = byId('editor');
const checkout = byId('checkout');
const find = byId('find');
const results = byId('results');
const borrowed = byId('borrowed');
const due = byId('due');
const touchDesk = matchMedia('(pointer: coarse)');
let draft;
let step;
let memberOrigin;
let beforeAdding;

function show(next) {
  step = next;
  const choosingMember = step === 'members';
  const reviewing = step === 'review';
  byId('editTitle').textContent = choosingMember ? 'Choose member' : reviewing ? 'Review loan' : 'Choose tools';
  byId('cancel').textContent = choosingMember && memberOrigin ? 'Back' : 'Cancel';
  byId('member').hidden = choosingMember;
  byId('picker').hidden = reviewing;
  byId('selection').hidden = step !== 'tools';
  checkout.hidden = !reviewing;
  byId('loanError').textContent = '';
  if (!choosingMember) {
    const selected = member(draft.memberId);
    byId('who').replaceChildren(node('strong', selected?.name || 'Choose member'), node('span', draft.memberId, 'tag'));
  }
  if (reviewing) {
    renderBasket();
    checkout.querySelector('.details').scrollTop = 0;
    const dueVisible = due.getBoundingClientRect().bottom <= checkout.querySelector('.details').getBoundingClientRect().bottom;
    (draft.assets.size && dueVisible && !touchDesk.matches ? due : byId('asset')).focus({preventScroll:true});
  } else {
    find.placeholder = choosingMember ? 'Member name or ID' : 'Tool name or asset ID';
    find.setAttribute('aria-label', find.placeholder);
    find.value = '';
    renderOptions();
    if (!touchDesk.matches) find.focus();
  }
}

function selectMember(id) {
  draft.memberId = id;
  show(memberOrigin || 'tools');
  memberOrigin = null;
}

function updateSelection() {
  const ids = [...draft.assets];
  const count = ids.length;
  byId('review').disabled = !count;
  const summary = byId('summary');
  summary.replaceChildren(node('strong', count + ' selected'));
  if (count) summary.append(node('small', ids.slice(-2).join(', ') + (count > 2 ? ' +' + (count - 2) : '')));
}

function toggleAsset(id, button) {
  if (draft.assets.has(id)) draft.assets.delete(id);
  else if (!onLoan(id)) draft.assets.add(id);
  button.setAttribute('aria-pressed', draft.assets.has(id));
  button.disabled = !!onLoan(id) && !draft.assets.has(id);
  updateSelection();
  if (find.value && results.children.length === 1) {
    find.value = '';
    renderOptions();
    if (!touchDesk.matches) find.focus();
  }
}

function renderOptions() {
  const tools = step === 'tools';
  const options = tools ? work.assets : work.members;
  results.replaceChildren();
  let tabStop = true;
  for (const entry of options) {
    if (!matches(describe(entry), find.value)) continue;
    const button = node('button', '', 'option');
    const loan = tools && onLoan(entry.id);
    const label = node('span', entry.name);
    if (tools) {
      const selected = draft.assets.has(entry.id);
      button.setAttribute('aria-pressed', selected);
      button.disabled = Boolean(loan && !selected);
      if (loan) {
        label.append(node('small', 'On loan · ' + loan.memberId + ' · Due ' + loan.dueOn));
      } else {
        const box = node('span', '', 'box');
        box.append(icon('check'));
        button.append(box);
      }
      // One Tab stop for the tool list. Arrows browse copies, Tab reaches review.
      if (!button.disabled && tabStop) tabStop = false;
      else button.tabIndex = -1;
      button.onclick = () => toggleAsset(entry.id, button);
    } else {
      button.onclick = () => selectMember(entry.id);
    }
    button.append(label, node('span', entry.id, 'tag'));
    results.append(button);
  }
  if (!results.children.length) results.append(node('p', tools ? 'No matching tools.' : 'No matching members.'));
  results.scrollTop = 0;
  if (tools) updateSelection();
}

find.oninput = renderOptions;
byId('picker').onkeydown = event => {
  const buttons = [...results.querySelectorAll('button:enabled')];
  const source = event.target;
  if (source === find && event.key === 'Enter') {
    event.preventDefault();
    if (buttons.length === 1 && results.childElementCount === 1) buttons[0].click();
    else buttons[0]?.focus();
  } else if ((source === find || results.contains(source)) && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
    event.preventDefault();
    const down = event.key === 'ArrowDown';
    const index = source === find ? (down ? 0 : buttons.length - 1) : buttons.indexOf(source) + (down ? 1 : -1);
    const next = buttons[index] || find;
    if (step === 'tools' && next !== find) {
      buttons.forEach(button => { button.tabIndex = button === next ? 0 : -1; });
    }
    next.focus();
  }
};

function renderBasket() {
  const basket = byId('basket');
  basket.replaceChildren();
  let unavailable = false;
  for (const id of draft.assets) {
    const tool = asset(id);
    const row = node('div', '', 'item');
    const label = node('span', tool?.name || 'Unknown tool');
    label.append(node('span', id, 'tag'));
    if (!tool || onLoan(id)) {
      unavailable = true;
      label.append(node('small', 'Unavailable', 'late'));
    }
    const remove = node('button', '', 'quiet remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove ' + (tool ? describe(tool) : id));
    remove.append(icon('cross'));
    remove.onclick = () => {
      const index = [...draft.assets].indexOf(id);
      draft.assets.delete(id);
      renderBasket();
      const buttons = basket.querySelectorAll('button');
      (buttons[index] || buttons[index-1] || byId('asset')).focus();
    };
    row.append(label, remove);
    basket.append(row);
  }
  if (!draft.assets.size) basket.append(node('p', 'Add at least one tool.'));
  byId('quantity').textContent = toolCount(draft.assets.size);
  byId('loanError').textContent = unavailable ? 'Remove unavailable tools to check out.' :
    !member(draft.memberId) ? 'Choose a current member.' : '';
  byId('submitLoan').disabled = !draft.assets.size || unavailable || !member(draft.memberId);
}

byId('member').onclick = () => {
  memberOrigin = step;
  show('members');
};
byId('asset').onclick = () => {
  beforeAdding = structuredClone(draft);
  show('tools');
};
byId('review').onclick = () => {
  beforeAdding = null;
  show('review');
};
byId('cancel').onclick = () => {
  if (step === 'members' && memberOrigin) {
    show(memberOrigin);
    memberOrigin = null;
  } else if (step === 'tools' && beforeAdding) {
    draft = beforeAdding;
    beforeAdding = null;
    show('review');
  } else editor.close();
};
editor.oncancel = event => {
  event.preventDefault();
  byId('cancel').click();
};
borrowed.oninput = () => { due.min = borrowed.value; };
byId('newLoan').onclick = () => {
  checkout.reset();
  beforeAdding = null;
  draft = { memberId:null, assets:new Set() };
  memberOrigin = null;
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput();
  const deadline = new Date(work.asOf);
  deadline.setUTCDate(deadline.getUTCDate() + 7);
  due.value = deadline.toISOString().slice(0, 10);
  show('members');
  editor.showModal();
  if (!touchDesk.matches) find.focus();
};

checkout.onsubmit = event => {
  event.preventDefault();
  if (step !== 'review' || !checkout.reportValidity()) return;
  if (!draft.assets.size || !member(draft.memberId) ||
      [...draft.assets].some(id => !asset(id) || onLoan(id))) {
    renderBasket();
    return;
  }
  const next = 1 + Math.max(0, ...work.loans.map(loan => /^L-\d+$/.test(loan.id) ? Number(loan.id.slice(2)) : 0));
  const loan = {
    id: 'L-' + String(next).padStart(3, '0'),
    memberId: draft.memberId,
    borrowedOn: borrowed.value,
    dueOn: due.value,
    note: byId('note').value,
    items: [...draft.assets].map(assetId => ({assetId, returnedOn:null}))
  };
  work.loans.unshift(loan);
  work.history.push({ type:'checkout', loanId:loan.id });
  editor.close();
  showAllMatches('current');
  save(loan.id + ' · ' + toolCount(loan.items.length) + ' checked out to ' + describe(member(loan.memberId)));
  byId('newLoan').focus();
  window.scrollTo(0, 0);
};

// Refresh availability if another local desk tab has recorded a loan.
window.addEventListener('storage', event => {
  if (event.key !== storageKey || !event.newValue) return;
  work = JSON.parse(event.newValue);
  render();
  if (editor.open) {
    borrowed.max = work.asOf;
    if (step === 'review') renderBasket();
    else renderOptions();
  }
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

// Check the loan relationships before replacing a working library.
function workspaceError(data) {
  const invalid = 'Choose a Northbank workspace JSON file.';
  const date = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
  const named = entry => typeof entry.name === 'string';
  if (!date(data.asOf) || ![data.assets, data.members, data.loans, data.history].every(Array.isArray)) return invalid;
  for (const collection of [data.assets, data.members, data.loans]) {
    if (!collection.every(row => typeof row.id === 'string' && row.id)
        || new Set(collection.map(row => row.id)).size !== collection.length) return invalid;
  }
  if (!data.members.every(named) || !data.assets.every(named)) return invalid;
  const active = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || !Array.isArray(loan.items) || !loan.items.length
        || !date(loan.borrowedOn) || !date(loan.dueOn) || loan.borrowedOn > loan.dueOn
        || loan.borrowedOn > data.asOf || typeof loan.note !== 'string') return invalid;
    const basket = new Set();
    for (const item of loan.items) {
      const id = item.assetId;
      if (!data.assets.some(a => a.id === id) || basket.has(id)) return invalid;
      basket.add(id);
      if (item.returnedOn === null) {
        if (active.has(id)) return id + ' has two open loans. Your library is unchanged.';
        active.add(id);
      } else if (!date(item.returnedOn) || item.returnedOn < loan.borrowedOn || item.returnedOn > data.asOf) return invalid;
    }
  }
  // Walk Undo in reverse to catch histories that would lend a copy twice.
  for (const action of [...data.history].reverse()) {
    const loan = data.loans.find(l => l.id === action.loanId);
    if (!loan || !['return', 'checkout'].includes(action.type)) return invalid;
    if (action.type === 'return') {
      if (active.has(action.assetId) || !loan.items.some(i => i.assetId === action.assetId && i.returnedOn)) return invalid;
      active.add(action.assetId);
    } else {
      for (const item of loan.items) active.delete(item.assetId);
    }
  }
  return '';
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
    const error = workspaceError(data);
    if (error) {
      byId('fileError').textContent = error;
      return;
    }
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
