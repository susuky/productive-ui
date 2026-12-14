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
const matches = (value, query) => value.toLowerCase().includes(query.trim().toLowerCase());

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const label = node('span', asset(item.assetId).name);
  label.append(node('small', item.assetId));
  row.append(label);
  if (item.returnedOn) {
    row.append(node('small', 'Returned ' + item.returnedOn));
  } else {
    const button = node('button', 'Return');
    button.setAttribute('aria-label', 'Return ' + describe(asset(item.assetId)));
    button.onclick = () => {
      item.returnedOn = work.asOf;
      work.history.push({ type: 'return', loanId: loan.id, assetId: item.assetId });
      save(item.assetId + ' returned on ' + work.asOf + '.');
      byId('undo').focus();
    };
    row.append(button);
  }
  return row;
}

function render() {
  byId('asOf').textContent = work.asOf;
  byId('undo').disabled = !work.history.length;
  document.querySelectorAll('[data-view]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.view === view);
  });
  const rows = byId('loans');
  rows.replaceChildren();
  for (const loan of work.loans) {
    const current = openLoan(loan);
    if (view !== 'all' && current !== (view === 'current')) continue;
    const borrower = member(loan.memberId);
    const terms = [loan.id, describe(borrower), loan.note, ...loan.items.map(i => describe(asset(i.assetId)))];
    if (!matches(terms.join(' '), byId('search').value)) continue;

    const row = node('tr');
    const name = node('td', borrower.name, 'member');
    name.append(node('small', borrower.id));
    const due = node('td', loan.dueOn, 'due');
    if (current && loan.dueOn <= work.asOf) {
      const late = loan.dueOn < work.asOf;
      due.append(node('small', late ? 'Overdue' : 'Today', late ? 'late' : 'today'));
    }
    const tools = node('td', '', 'tools');
    for (const item of loan.items) tools.append(renderItem(loan, item));
    row.append(node('th', loan.id), name, node('td', loan.borrowedOn, 'borrowed'),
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

byId('search').oninput = () => { byId('message').textContent = ''; render(); };
document.querySelectorAll('[data-view]').forEach(button => {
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
  save('Undid ' + last.type + ' for ' + last.loanId + '.');
  if (!work.history.length) byId('newLoan').focus();
};

// Select one member and one physical copy for the new loan.
const draft = {};
function select(field, entry) {
  draft[field] = entry;
  byId(field).textContent = entry ? describe(entry) : field === 'asset' ? 'Choose tool' : 'Choose member';
  byId('submitLoan').disabled = !(draft.member && draft.asset);
}

function choose(field) {
  const isTool = field === 'asset';
  const options = isTool ? work.assets : work.members;
  const find = byId('find');
  const results = byId('results');
  byId('pickTitle').textContent = isTool ? 'Choose tool' : 'Choose member';
  find.value = '';
  find.oninput = () => {
    results.replaceChildren();
    for (const entry of options) {
      if (!matches(describe(entry), find.value)) continue;
      const button = node('button', entry.name);
      button.append(node('span', entry.id, 'hint'));
      const loan = isTool && onLoan(entry.id);
      if (loan) {
        button.disabled = true;
        button.append(node('small', 'On loan to ' + loan.memberId + ' · Due ' + loan.dueOn));
      }
      button.onclick = () => {
        select(field, entry);
        byId('picker').close();
      };
      results.append(button);
    }
    if (!results.children.length) results.textContent = 'No matches.';
    results.scrollTop = 0;
  };
  find.oninput();
  byId('picker').showModal();
}

byId('member').onclick = () => choose('member');
byId('asset').onclick = () => choose('asset');
byId('newLoan').onclick = () => {
  byId('checkout').reset();
  select('member', null);
  select('asset', null);
  const borrowed = byId('borrowed');
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput = () => { byId('due').min = borrowed.value; };
  borrowed.oninput();
  const due = new Date(work.asOf);
  due.setUTCDate(due.getUTCDate() + 7);
  byId('due').value = due.toISOString().slice(0, 10);
  byId('editor').showModal();
};

byId('checkout').onsubmit = event => {
  event.preventDefault();
  const next = 1 + Math.max(0, ...work.loans.map(loan => Number(loan.id.slice(2))));
  const loan = {
    id: 'L-' + String(next).padStart(3, '0'),
    memberId: draft.member.id,
    borrowedOn: byId('borrowed').value,
    dueOn: byId('due').value,
    note: byId('note').value,
    items: [{ assetId: draft.asset.id, returnedOn: null }]
  };
  work.loans.unshift(loan);
  work.history.push({ type: 'checkout', loanId: loan.id });
  byId('editor').close();
  showAllMatches('current');
  save(loan.id + ' · ' + draft.asset.id + ' checked out to ' + describe(draft.member) + '.');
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
byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!data.asOf || ![data.assets, data.members, data.loans, data.history].every(Array.isArray)
        || !data.loans.every(loan => Array.isArray(loan.items))) throw Error();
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
