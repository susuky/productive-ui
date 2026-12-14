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
const normalize = value => value.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const matches = (value, query) => normalize(query).trim().split(/\s+/).every(part =>
  normalize(value).includes(part) || normalize(value).replaceAll('-', '').includes(part));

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

function labelFor(entry) {
  const label = node('span', entry.name, 'copy');
  label.append(node('small', entry.id, 'tag'));
  return label;
}

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const tool = asset(item.assetId);
  row.append(labelFor(tool));
  if (item.returnedOn) {
    const receipt = node('small', 'Returned', 'receipt');
    receipt.prepend(icon('check'));
    receipt.append(node('time', item.returnedOn));
    row.append(receipt);
  } else {
    const button = node('button', 'Return');
    button.setAttribute('aria-label', 'Return ' + describe(tool));
    button.onclick = () => {
      item.returnedOn = work.asOf;
      work.history.push({ type: 'return', loanId: loan.id, assetId: item.assetId });
      const n = remaining(loan);
      save(tool.name + ' ' + tool.id + ' returned · ' + loan.id + (n ? ' · ' + n + ' still out.' : ' completed.'));
      const sameLoan = [...byId('loans').children].find(r => r.dataset.id === loan.id);
      if (!compact.matches) (sameLoan?.querySelector('button') || byId('undo')).focus({ preventScroll: true });
    };
    row.append(button);
  }
  return row;
}

const compact = matchMedia('(max-width: 760px)');
const remaining = loan => loan.items.filter(item => !item.returnedOn).length;
const filters = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial: loan => openLoan(loan) && loan.items.some(i => i.returnedOn),
  returned: loan => !openLoan(loan),
  all: () => true
};
const views = document.querySelectorAll('[data-view]');
for (const button of views) {
  button.append(node('span', '', 'count'));
  button.onclick = () => {
    view = button.dataset.view;
    byId('message').textContent = '';
    render();
  };
}

function render() {
  byId('asOf').replaceChildren(icon('calendar'), work.asOf);
  byId('asOf').dateTime = work.asOf;
  const last = work.history.at(-1);
  byId('undo').disabled = !last;
  byId('undo').title = last ? 'Undo ' + last.type + ' · ' + last.loanId + (last.assetId ? ' · ' + last.assetId : '') + ' (Ctrl+Z)' : 'Nothing to undo';
  const rows = byId('loans');
  rows.replaceChildren();
  const query = byId('search').value;
  const found = work.loans.filter(loan => {
    const terms = [loan.id, describe(member(loan.memberId)), loan.note, ...loan.items.map(i => describe(asset(i.assetId)))];
    return matches(terms.join(' '), query);
  });
  for (const button of views) {
    button.setAttribute('aria-pressed', button.dataset.view === view);
    button.lastChild.textContent = found.filter(filters[button.dataset.view]).length;
  }

  for (const loan of found.filter(filters[view])) {
    const row = node('tr');
    row.dataset.id = loan.id;
    const borrower = member(loan.memberId);
    const name = node('td', borrower.name, 'member');
    name.append(node('small', borrower.id, 'tag'));
    const id = node('th', loan.id);
    const n = remaining(loan);
    const partial = n > 0 && n < loan.items.length;
    const status = !n ? 'Completed' : (partial ? 'Partial · ' : '') + n + ' out';
    id.append(node('small', status, partial ? 'partial' : ''));
    const due = node('td', loan.dueOn, 'due');
    if (n && loan.dueOn <= work.asOf) {
      const late = loan.dueOn < work.asOf;
      due.append(node('small', late ? 'Overdue' : 'Today', late ? 'late' : 'today'));
    }
    const items = node('td', '', 'tools');
    for (const item of loan.items) items.append(renderItem(loan, item));
    row.append(id, name, node('td', loan.borrowedOn, 'borrowed'),
      due, node('td', loan.note, 'note'), items);
    rows.append(row);
  }
  byId('empty').hidden = Boolean(rows.children.length);
}

function save(message) {
  localStorage.setItem(storageKey, JSON.stringify(work));
  byId('message').replaceChildren(icon('check'), message);
  render();
}

function showAllMatches(status) {
  view = status;
  byId('search').value = '';
}

byId('resetView').onclick = () => {
  showAllMatches('all');
  byId('message').textContent = '';
  render();
  byId('search').focus();
};
byId('search').oninput = () => { byId('message').textContent = ''; render(); };
byId('search').onkeydown = event => {
  if (event.key === 'Enter' || event.key === 'ArrowDown') {
    event.preventDefault();
    byId('loans').querySelector('button')?.focus();
  }
};
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

byId('undo').onclick = () => {
  const last = work.history.at(-1);
  if (!last) return;
  const index = work.loans.findIndex(loan => loan.id === last.loanId);
  const loan = work.loans[index];
  if (last.type === 'checkout') {
    work.loans.splice(index, 1);
  } else {
    const item = loan.items.find(i => i.assetId === last.assetId);
    if (!item?.returnedOn || onLoan(last.assetId)) {
      byId('message').textContent = 'Undo the newer loan of ' + last.assetId + ' first.';
      return;
    }
    item.returnedOn = null;
  }
  work.history.pop();
  showAllMatches('current');
  save(last.type === 'return' ? last.assetId + ' back on loan · ' + loan.id + '.' : 'Undid checkout · ' + loan.id + '.');
  if (!work.history.length) byId('newLoan').focus({ preventScroll: true });
  window.scrollTo(0, 0);
};

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.isComposing || event.altKey || document.querySelector('dialog[open]') ||
      event.target.matches('input, textarea') || event.repeat) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z' && !event.shiftKey && work.history.length) {
      event.preventDefault();
      byId('undo').click();
    }
    return;
  }
  if (event.key === '/') {
    event.preventDefault();
    byId('search').focus();
    byId('search').select();
  } else if (event.key.toLowerCase() === 'n') {
    event.preventDefault();
    byId('newLoan').click();
  }
});

// One draft, with physical asset IDs as its keys. Only check out at the end.
const editor = byId('editor');
const form = byId('checkout');
const find = byId('find');
const results = byId('results');
const borrowed = byId('borrowed');
const due = byId('due');
const draft = { member: null, assets: new Set() };
const choosingMember = () => form.dataset.stage === 'members';

function updateBasket() {
  const count = draft.assets.size;
  const who = draft.member && member(draft.member);
  byId('selectedMember').replaceChildren(who ? labelFor(who) : 'Choose a member');
  byId('member').hidden = !who || choosingMember();
  byId('basketCount').textContent = count;
  byId('showBasket').textContent = 'Review basket (' + count + ')';
  byId('showBasket').disabled = !count;
  byId('submitLoan').disabled = !count || !who || choosingMember();
  byId('submitLoan').textContent = 'Check out' + (count ? ' ' + count + (count === 1 ? ' tool' : ' tools') : '');
  const shortcut = node('kbd', 'Ctrl ↵');
  shortcut.setAttribute('aria-hidden','true');
  byId('submitLoan').append(shortcut);
  const basket = byId('basket');
  basket.replaceChildren();
  if (!count) basket.append(node('p', 'No tools selected', 'no-choice'));
  for (const id of draft.assets) {
    const tool = asset(id) || {id, name:'Unknown tool'};
    const row = node('div', '', 'item');
    const remove = node('button', '', 'remove quiet');
    remove.type = 'button';
    remove.title = 'Remove ' + describe(tool);
    remove.setAttribute('aria-label', remove.title);
    remove.append(icon('close'));
    remove.onclick = event => {
      const index = [...draft.assets].indexOf(id);
      draft.assets.delete(id);
      byId('loanError').textContent = '';
      updateBasket();
      listChoices();
      if (!event.detail) (basket.children[Math.min(index, draft.assets.size - 1)]?.querySelector('button')
        || (compact.matches ? byId('asset') : find)).focus();
    };
    row.append(labelFor(tool), remove);
    basket.append(row);
  }
}

function listChoices() {
  results.replaceChildren();
  const members = choosingMember();
  const options = members ? work.members : work.assets;
  const query = find.value;
  let enabled = 0;
  for (const entry of options) {
    if (!matches(describe(entry), query)) continue;
    const button = node('button', '', 'option');
    button.type = 'button';
    button.dataset.id = entry.id;
    button.append(labelFor(entry));
    const loan = !members && onLoan(entry.id);
    const selected = members ? entry.id === draft.member : draft.assets.has(entry.id);
    if (loan) {
      button.disabled = true;
      button.append(node('small', 'On loan to ' + loan.memberId + ' · Due ' + loan.dueOn));
    } else {
      button.tabIndex = enabled++ ? -1 : 0;
      if (!members) button.setAttribute('aria-pressed', selected);
      if (selected) button.classList.add('chosen');
      button.append(icon(selected ? 'check' : members ? 'next' : 'plus'));
      button.onclick = event => select(entry, !event.detail);
    }
    results.append(button);
  }
  byId('matchCount').textContent = enabled + (members ? (enabled === 1 ? ' member' : ' members') : ' available');
  if (!results.children.length) results.append(node('p', members ? 'No matching members.' : 'No matching tools.', 'no-choice'));
}

function stage(name, focus = true) {
  form.dataset.stage = name;
  const members = choosingMember();
  byId('cancel').textContent = members && draft.member ? 'Back' : 'Cancel';
  byId('editTitle').textContent = name === 'review' && compact.matches ? 'Review loan' : 'New loan';
  byId('pickTitle').textContent = members ? 'Choose member' : 'Choose tools';
  byId('pickAction').textContent = members ? 'Choose' : 'Add or remove';
  find.placeholder = members ? 'Member name or ID' : 'Tool name or asset ID';
  find.setAttribute('aria-label', members ? 'Search members by name or ID' : 'Search tools by name or asset ID');
  find.value = '';
  byId('loanError').textContent = '';
  updateBasket();
  listChoices();
  results.scrollTop = 0;
  byId('review').scrollTop = 0;
  if (name !== 'review' && focus) find.focus();
}

let returnStage;
function select(entry, keyboard) {
  byId('loanError').textContent = '';
  if (choosingMember()) {
    draft.member = entry.id;
    stage(returnStage, keyboard || !compact.matches);
    if (returnStage === 'review' && keyboard && compact.matches) byId('asset').focus();
    return;
  }
  if (onLoan(entry.id)) return;
  const added = !draft.assets.delete(entry.id);
  if (added) draft.assets.add(entry.id);
  const typed = !!find.value;
  const fromFind = document.activeElement === find;
  if (typed && results.children.length === 1) find.value = '';
  updateBasket();
  if (added) byId('basket').scrollTop = byId('basket').scrollHeight;
  listChoices();
  if (keyboard) {
    if (typed || fromFind) {
      find.focus();
      find.select();
    } else {
      const current = [...results.children].find(b => b.dataset.id === entry.id);
      current.focus();
    }
  }
}

find.oninput = () => { listChoices(); results.scrollTop = 0; };
find.onkeydown = event => {
  if (event.isComposing || event.ctrlKey || event.metaKey || !['ArrowDown','ArrowUp','Enter'].includes(event.key)) return;
  event.preventDefault();
  const choices = results.querySelectorAll('button:enabled');
  if (!choices.length) return;
  if (event.key === 'Enter' && results.children.length === 1 && find.value.trim()) {
    choices[0].click();
  } else {
    choices[event.key === 'ArrowUp' ? choices.length - 1 : 0].focus();
  }
};
results.onkeydown = event => {
  if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
  event.preventDefault();
  const buttons = [...results.querySelectorAll('button:enabled')];
  const index = buttons.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1);
  if (index < 0) find.focus();
  else buttons[Math.min(index, buttons.length - 1)].focus();
};
results.onfocusin = event => {
  const active = results.querySelector('button[tabindex="0"]');
  if (active) active.tabIndex = -1;
  event.target.tabIndex = 0;
};

function leaveMemberPicker() {
  if (!choosingMember() || !draft.member) return false;
  stage(returnStage, !compact.matches);
  if (compact.matches) byId('member').focus();
  return true;
}
byId('cancel').onclick = () => {
  if (!leaveMemberPicker()) editor.close();
};
editor.oncancel = event => {
  if (leaveMemberPicker()) event.preventDefault();
};
byId('member').onclick = () => {
  returnStage = form.dataset.stage;
  stage('members');
};
byId('asset').onclick = () => stage('tools', !compact.matches);
byId('showBasket').onclick = () => stage('review');
borrowed.oninput = () => { due.min = borrowed.value; };
byId('newLoan').onclick = () => {
  form.reset();
  draft.member = null;
  draft.assets.clear();
  returnStage = 'tools';
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput();
  const nextWeek = new Date(work.asOf);
  nextWeek.setUTCDate(nextWeek.getUTCDate() + 7);
  due.value = nextWeek.toISOString().slice(0, 10);
  stage('members', false);
  editor.showModal();
};
form.onkeydown = event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    if (compact.matches && form.dataset.stage === 'tools') byId('showBasket').click();
    else byId('submitLoan').click();
  }
};

form.onsubmit = event => {
  event.preventDefault();
  if (!editor.open || !draft.assets.size || !member(draft.member) || choosingMember() ||
      (compact.matches && form.dataset.stage !== 'review')) return;
  if (!form.reportValidity()) return;
  for (const id of draft.assets) {
    if (!asset(id) || onLoan(id)) {
      byId('loanError').textContent = id + ' is unavailable. Remove it from the basket.';
      return;
    }
  }
  const next = 1 + work.loans.reduce((max, loan) => Math.max(max, Number(loan.id.slice(2)) || 0), 0);
  const loan = {
    id: 'L-' + String(next).padStart(3, '0'),
    memberId: draft.member,
    borrowedOn: borrowed.value,
    dueOn: due.value,
    note: byId('note').value,
    items: Array.from(draft.assets, assetId => ({ assetId, returnedOn: null }))
  };
  work.loans.unshift(loan);
  work.history.push({ type: 'checkout', loanId: loan.id });
  editor.close();
  showAllMatches('current');
  const count = loan.items.length;
  save(loan.id + ' · ' + count + (count === 1 ? ' tool' : ' tools') + ' checked out to ' + describe(member(draft.member)) + '.');
  byId('newLoan').focus({ preventScroll: true });
  window.scrollTo(0, 0);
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
  const day = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
  const unique = entries => Array.isArray(entries) && entries.every(e => typeof e.id === 'string' && e.id) &&
    new Set(entries.map(e => e.id)).size === entries.length;
  if (!day(data.asOf) || ![data.assets, data.members, data.loans].every(unique) ||
      !Array.isArray(data.history) || ![...data.members,...data.assets].every(e => typeof e.name === 'string')) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || typeof loan.note !== 'string' ||
        !day(loan.borrowedOn) || !day(loan.dueOn) || loan.dueOn < loan.borrowedOn ||
        !Array.isArray(loan.items) || !loan.items.length ||
        new Set(loan.items.map(i => i.assetId)).size !== loan.items.length) return false;
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId)) return false;
      if (item.returnedOn) {
        if (!day(item.returnedOn)) return false;
      } else {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      }
    }
  }
  return data.history.every(h => {
    const loan = data.loans.find(l => l.id === h.loanId);
    return loan && (h.type === 'checkout' || (h.type === 'return' &&
      loan.items.some(i => i.assetId === h.assetId && i.returnedOn)));
  });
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
    byId('fileError').textContent = 'Choose a valid Northbank workspace JSON file. The current library is unchanged.';
    return;
  }
  byId('files').close();
  showAllMatches('current');
  save('Opened ' + file.name + '.');
  window.scrollTo(0, 0);
};

// A second desk tab can return or lend a copy while this basket is open.
window.addEventListener('storage', event => {
  if (event.key !== storageKey || !event.newValue) return;
  work = JSON.parse(event.newValue);
  render();
  if (editor.open) {
    if (draft.member && !member(draft.member)) {
      draft.member = null;
      returnStage = 'tools';
      stage('members');
    }
    updateBasket();
    listChoices();
    borrowed.max = work.asOf;
    byId('loanError').textContent = 'Loans changed in another tab. Review the basket.';
  }
});

render();
