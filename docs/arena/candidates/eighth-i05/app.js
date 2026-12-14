'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'northbank:' + location.pathname;
const currentWork = () => JSON.parse(localStorage.getItem(storageKey)) || structuredClone(sample);
let work = currentWork();
let view = 'current';
const asset = id => work.assets.find(a => a.id === id);
const member = id => work.members.find(m => m.id === id);
const openLoan = loan => loan.items.some(item => !item.returnedOn);
const onLoan = id => work.loans.find(loan =>
  loan.items.some(item => item.assetId === id && !item.returnedOn));
const describe = entry => entry.name + ' · ' + entry.id;
const simple = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const matches = (value, query) => simple(query).trim().split(/\s+/).every(term => simple(value).includes(term));
const quantity = n => n + (n === 1 ? ' tool' : ' tools');
const filters = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial: loan => openLoan(loan) && loan.items.some(item => item.returnedOn),
  returned: loan => !openLoan(loan),
  all: () => true
};

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}
function button(text, className) {
  const element = node('button', text, className);
  element.type = 'button';
  return element;
}

function toolLabel(entry) {
  const label = node('span', '', 'toolLabel');
  const copy = node('span', entry.name);
  copy.append(node('span', entry.id, 'tag'));
  label.append(illustration(entry.name), copy);
  return label;
}

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const entry = asset(item.assetId);
  row.append(toolLabel(entry));
  if (item.returnedOn) {
    const stamp = node('span', 'Returned', 'stamp');
    stamp.prepend(icon('tick'));
    stamp.append(node('small', item.returnedOn));
    row.classList.add('returned');
    row.append(stamp);
  } else {
    const action = button('Return', 'return');
    action.prepend(icon('return'));
    action.setAttribute('aria-label', 'Return ' + describe(entry) + ' · ' + loan.id);
    action.dataset.asset = item.assetId;
    action.onclick = () => takeReturn(loan.id, item.assetId);
    row.append(action);
  }
  return row;
}

function render() {
  byId('asOf').textContent = work.asOf;
  const last = work.history.at(-1);
  byId('undo').disabled = !last;
  byId('undo').title = last ? 'Undo ' + last.type + ' · ' + (last.assetId || last.loanId) : 'No recent changes';
  byId('redo').hidden = !work.redo?.length;
  if (work.redo?.length) byId('redo').title = 'Redo ' + work.redo.at(-1).action.type;
  const found = work.loans.filter(loan => {
    const terms = [loan.id, describe(member(loan.memberId)), loan.note, ...loan.items.map(i => describe(asset(i.assetId)))];
    return matches(terms.join(' '), byId('search').value);
  });
  document.querySelectorAll('[data-view]').forEach(tab => {
    const key = tab.dataset.view;
    tab.setAttribute('aria-pressed', key === view);
    tab.querySelector('span').textContent = found.filter(filters[key]).length;
  });
  const rows = byId('loans');
  rows.replaceChildren();
  for (const loan of found.filter(filters[view])) {
    const borrower = member(loan.memberId);
    const row = node('tr');
    row.dataset.loan = loan.id;
    const name = node('th', borrower.name, 'member');
    name.scope = 'row';
    name.append(node('small', borrower.id));
    const details = node('td', loan.id, 'loan');
    details.append(node('small', 'Out ' + loan.borrowedOn));
    const due = node('td', loan.dueOn, 'due');
    const count = loan.items.filter(item => item.returnedOn).length;
    if (!openLoan(loan)) {
      due.append(node('small', 'Completed', 'completed'));
    } else if (loan.dueOn <= work.asOf) {
      const late = loan.dueOn < work.asOf;
      due.append(node('small', late ? 'Overdue' : 'Today', late ? 'late' : 'todayDue'));
    }
    if (filters.partial(loan)) {
      name.append(node('small', count + '/' + loan.items.length + ' returned', 'partial'));
    }
    const tools = node('td', '', 'tools');
    for (const item of loan.items) tools.append(renderItem(loan, item));
    row.append(name, details, due, node('td', loan.note, 'note'), tools);
    rows.append(row);
  }
  byId('empty').hidden = Boolean(rows.children.length);
}

function showAllMatches(status) {
  view = status;
  byId('search').value = '';
}
function clearStatus() {
  byId('message').textContent = '';
}
byId('search').oninput = () => { clearStatus(); render(); };
byId('search').onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) byId('loans').querySelector('.return')?.focus();
};
document.querySelectorAll('[data-view]').forEach(tab => {
  tab.append(node('span'));
  tab.onclick = () => { view = tab.dataset.view; clearStatus(); render(); };
});
byId('clear').onclick = () => { showAllMatches('all'); clearStatus(); render(); byId('search').focus(); };
document.querySelectorAll('[data-close]').forEach(control => {
  control.onclick = () => control.closest('dialog').close();
});

// Read and write the same native workspace inside a single lending operation.
function save(change, after, errorId = 'message') {
  const mutate = () => {
    const original = currentWork();
    work = structuredClone(original);
    const message = change();
    if (!message) { work = original; return; }
    try {
      localStorage.setItem(storageKey, JSON.stringify(work));
    } catch {
      work = original;
      byId(errorId).textContent = 'Could not save locally. Free some browser space and try again.';
      return;
    }
    render();
    byId('message').textContent = message;
    after();
  };
  if (navigator.locks) return navigator.locks.request(storageKey, mutate);
  mutate();
}

function takeReturn(loanId, assetId) {
  save(() => {
    const loan = work.loans.find(l => l.id === loanId);
    const item = loan?.items.find(i => i.assetId === assetId);
    if (!item || item.returnedOn) { render(); return; }
    item.returnedOn = work.asOf;
    work.history.push({ type: 'return', loanId, assetId });
    delete work.redo;
    const left = loan.items.filter(i => !i.returnedOn).length;
    return assetId + ' returned · ' + loanId + (left ? ' · ' + left + ' still out' : ' complete');
  }, () => byId('undo').focus({preventScroll: true}));
}

function historyChange(redo) {
  let target;
  save(() => {
    const step = redo ? work.redo?.pop() : {};
    const action = redo ? step?.action : work.history.pop();
    if (!action) return;
    const {type, loanId, assetId} = action;
    const index = work.loans.findIndex(loan => loan.id === loanId);
    if (type === 'checkout') {
      if (redo) {
        if (index >= 0 || step.loan.items.some(i => onLoan(i.assetId))) return;
        work.loans.splice(step.index, 0, step.loan);
      } else {
        if (index < 0) return;
        step.index = index;
        step.loan = work.loans.splice(index, 1)[0];
      }
    } else {
      const item = work.loans[index]?.items.find(i => i.assetId === assetId);
      if (!item || (!redo && onLoan(assetId))) return;
      if (!redo) step.returnedOn = item.returnedOn;
      item.returnedOn = redo ? step.returnedOn : null;
      if (!redo) target = assetId;
    }
    if (redo) {
      work.history.push(action);
      if (!work.redo.length) delete work.redo;
    } else {
      step.action = action;
      (work.redo ||= []).push(step);
    }
    return (redo ? 'Redid ' : 'Undid ') + type + ' · ' + loanId + (assetId ? ' · ' + assetId : '');
  }, () => {
    const restored = () => [...document.querySelectorAll('.return')].find(el => el.dataset.asset === target);
    if (target && !restored()) { showAllMatches('current'); render(); }
    (restored() || (byId('undo').disabled ? byId('newLoan') : byId('undo'))).focus();
  });
}
byId('undo').onclick = () => historyChange(false);
byId('redo').onclick = () => historyChange(true);

const editor = byId('editor');
const query = byId('memberQuery');
const find = byId('find');
const narrow = matchMedia('(max-width: 760px)');
const draft = {memberId: null, tools: new Set()};
let editingMember = false;
function chooseMember() {
  editingMember = Boolean(draft.memberId);
  byId('back').hidden = !editingMember;
  byId('members').hidden = false;
  byId('details').hidden = true;
  editor.classList.remove('wide');
  query.value = '';
  listPeople();
  query.focus();
}
function showTools() {
  editingMember = false;
  byId('members').hidden = true;
  byId('details').hidden = false;
  editor.classList.add('wide');
  const borrower = member(draft.memberId);
  const name = byId('memberName');
  name.textContent = borrower.name;
  name.append(node('small', borrower.id));
  byId('member').title = 'Change member';
  refreshDraft();
  if (narrow.matches && editor.classList.contains('reviewing')) byId('member').focus();
  else { find.focus(); find.select(); }
}
function listPeople() {
  const results = byId('people');
  results.replaceChildren();
  for (const person of work.members) {
    if (!matches(describe(person), query.value)) continue;
    const row = button(person.name);
    row.append(node('span', person.id, 'hint'), icon(person.id === draft.memberId ? 'tick' : 'right'));
    row.onclick = () => { draft.memberId = person.id; showTools(); };
    results.append(row);
  }
  if (!results.children.length) results.append(node('p', 'No matches. Try a member ID.'));
  results.scrollTop = 0;
}
function listTools() {
  const results = byId('results');
  const scroll = results.scrollTop;
  results.replaceChildren();
  for (const entry of work.assets) {
    if (!matches(describe(entry), find.value)) continue;
    const row = button('');
    row.append(toolLabel(entry));
    const loan = onLoan(entry.id);
    const chosen = draft.tools.has(entry.id);
    if (loan) {
      row.disabled = true;
      const unavailable = node('span', 'On loan · ' + loan.memberId, 'availability');
      unavailable.append(node('small', 'Due ' + loan.dueOn));
      row.append(unavailable);
    } else {
      row.setAttribute('aria-pressed', chosen);
      row.prepend(node('span', chosen ? 'Remove ' : 'Add ', 'sr'));
      row.append(icon(chosen ? 'tick' : 'plus'));
      row.onclick = () => {
        if (chosen) removeTool(entry.id);
        else {
          draft.tools.add(entry.id);
          byId('selectionMessage').textContent = entry.id + ' added. ' + quantity(draft.tools.size) + ' in basket.';
          if (find.value.trim().toLowerCase() === entry.id.toLowerCase()) find.value = '';
          refreshDraft();
        }
        find.focus({preventScroll:true});
        find.select();
      };
    }
    results.append(row);
  }
  if (!results.children.length) results.append(node('p', 'No matches. Try an asset ID.'));
  results.scrollTop = scroll;
}
function removeTool(id) {
  draft.tools.delete(id);
  byId('editError').textContent = '';
  byId('selectionMessage').textContent = id + ' removed. ' + quantity(draft.tools.size) + ' in basket.';
  refreshDraft();
}
function refreshDraft() {
  const chosen = byId('chosen');
  chosen.replaceChildren();
  const n = draft.tools.size;
  byId('basketTitle').textContent = 'Basket · ' + n;
  byId('reviewLabel').textContent = n ? 'Review basket · ' + quantity(n) : 'Review basket';
  byId('review').disabled = !n;
  byId('submitLoan').disabled = !(n && member(draft.memberId)) || [...draft.tools].some(id => !asset(id) || onLoan(id));
  byId('submitLoan').textContent = n ? 'Check out ' + quantity(n) : 'Check out';
  if (!n) chosen.append(node('p', 'Add a tool to start the loan.'));
  for (const id of draft.tools) {
    const entry = asset(id) || {id, name:'Unavailable'};
    const row = node('div', '', 'item');
    const remove = button('', 'quiet remove');
    remove.append(icon('remove'));
    remove.setAttribute('aria-label', 'Remove ' + describe(entry) + ' from basket');
    remove.onclick = () => {
      const index = [...draft.tools].indexOf(id);
      removeTool(id);
      const controls = chosen.querySelectorAll('button');
      (controls[index] || controls[index - 1] || byId('asset')).focus();
    };
    row.append(toolLabel(entry), remove);
    if (onLoan(id)) row.prepend(node('small', 'On loan', 'late'));
    chosen.append(row);
  }
  listTools();
}
query.oninput = listPeople;
find.oninput = () => { listTools(); byId('results').scrollTop = 0; };
byId('member').onclick = chooseMember;
byId('back').onclick = showTools;
byId('asset').onclick = () => {
  editor.classList.remove('reviewing');
  find.focus();
  find.select();
};
byId('review').onclick = () => {
  editor.classList.add('reviewing');
  byId('asset').focus();
};
for (const [input, id] of [[query, 'people'], [find, 'results']]) {
  const list = byId(id);
  input.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === 'Enter' || event.key === 'ArrowDown') {
      event.preventDefault();
      const available = [...list.querySelectorAll('button:enabled')];
      if (event.key === 'ArrowDown') available[0]?.focus();
      else {
        const add = available.filter(el => el.getAttribute('aria-pressed') !== 'true');
        if (add.length === 1) add[0].click();
        else (add[0] || available[0])?.focus();
      }
    }
    if (event.key === 'Tab' && !event.shiftKey && input === find && draft.tools.size) {
      event.preventDefault();
      byId(narrow.matches ? 'review' : 'asset').focus();
    }
  };
  list.onkeydown = event => {
    if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const buttons = [...list.querySelectorAll('button:enabled')];
    const next = buttons.indexOf(event.target) + (event.key === 'ArrowUp' ? -1 : 1);
    (buttons[next] || input).focus();
  };
}

const borrowed = byId('borrowed');
const due = byId('due');
borrowed.oninput = () => { due.min = borrowed.value; byId('editError').textContent = ''; };
due.oninput = () => { byId('editError').textContent = ''; };
byId('newLoan').onclick = () => {
  byId('checkout').reset();
  draft.memberId = null;
  draft.tools.clear();
  editor.classList.remove('reviewing');
  byId('editError').textContent = '';
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput();
  const next = new Date(work.asOf);
  next.setUTCDate(next.getUTCDate() + 7);
  due.value = next.toISOString().slice(0, 10);
  chooseMember();
  editor.showModal();
  query.focus();
};
editor.oncancel = event => {
  if (editingMember) { event.preventDefault(); showTools(); }
  else if (narrow.matches && editor.classList.contains('reviewing')) {
    event.preventDefault();
    byId('asset').click();
  }
};

byId('checkout').onsubmit = event => {
  event.preventDefault();
  if (!editor.open || byId('details').hidden || !draft.tools.size || !draft.memberId) return;
  if (narrow.matches && !editor.classList.contains('reviewing')) return;
  const error = byId('editError');
  if (!borrowed.value || borrowed.value > work.asOf) {
    error.textContent = 'Borrowed must be on or before ' + work.asOf + '.';
    borrowed.focus(); return;
  }
  if (!due.value || due.value < borrowed.value) {
    error.textContent = 'Choose a due date on or after ' + borrowed.value + '.';
    due.focus(); return;
  }
  const ids = [...draft.tools];
  const memberId = draft.memberId;
  const borrowedOn = borrowed.value, dueOn = due.value, note = byId('note').value;
  save(() => {
    if (!editor.open) return;
    const conflict = ids.find(id => onLoan(id) || !asset(id));
    if (conflict || !member(memberId) || borrowedOn > work.asOf) {
      error.textContent = conflict ? conflict + ' is unavailable. Remove it to continue.' : 'Check the member and dates.';
      refreshDraft();
      return;
    }
    const next = 1 + Math.max(0, ...work.loans.map(loan => Number(loan.id.slice(2)) || 0));
    const loan = {
      id: 'L-' + String(next).padStart(3, '0'), memberId, borrowedOn, dueOn, note,
      items: ids.map(assetId => ({ assetId, returnedOn: null }))
    };
    work.loans.unshift(loan);
    work.history.push({ type: 'checkout', loanId: loan.id });
    delete work.redo;
    return loan.id + ' · ' + quantity(ids.length) + ' checked out to ' + describe(member(memberId));
  }, () => {
    editor.close();
    showAllMatches('current');
    render();
    window.scrollTo(0,0);
    byId('newLoan').focus();
  }, 'editError');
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
function isWorkspace(data) {
  const dated = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
  const unique = entries => new Set(entries.map(entry => entry.id)).size === entries.length;
  if (!dated(data.asOf) || ![data.assets,data.members,data.loans,data.history].every(Array.isArray)
      || ![data.assets,data.members,data.loans].every(unique)) return false;
  if (![...data.assets,...data.members].every(x => x.id && typeof x.id === 'string' && typeof x.name === 'string')) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!loan.id || typeof loan.id !== 'string' || !data.members.some(m => m.id === loan.memberId) ||
        !dated(loan.borrowedOn) || !dated(loan.dueOn) || loan.dueOn < loan.borrowedOn ||
        typeof loan.note !== 'string' || !Array.isArray(loan.items) || !loan.items.length) return false;
    const seen = new Set();
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId) || seen.has(item.assetId)) return false;
      seen.add(item.assetId);
      if (item.returnedOn !== null) { if (!dated(item.returnedOn)) return false; }
      else {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      }
    }
  }
  return data.history.every(entry => {
    const loan = data.loans.find(l => l.id === entry.loanId);
    return loan && (entry.type === 'checkout' ||
      (entry.type === 'return' && loan.items.some(i => i.assetId === entry.assetId && i.returnedOn)));
  });
}
byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!isWorkspace(data)) throw Error();
  } catch {
    byId('fileError').textContent = 'Choose a valid Northbank workspace JSON file. Check for missing records or duplicate loans.';
    return;
  }
  save(() => {
    work = data;
    return 'Opened ' + file.name + ' · ' + work.loans.length + ' loans';
  }, () => {
    byId('files').close();
    showAllMatches('current');
    render();
    byId('search').focus();
  }, 'fileError');
};

document.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || document.querySelector('dialog[open]') ||
      event.target.matches('input,textarea,[contenteditable]')) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') {
      event.preventDefault();
      byId(event.shiftKey ? 'redo' : 'undo').click();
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
window.addEventListener('storage', event => {
  if (event.key !== storageKey) return;
  work = currentWork();
  render();
  if (editor.open) {
    if (!byId('members').hidden) listPeople();
    else {
      refreshDraft();
      const lost = [...draft.tools].find(id => !asset(id) || onLoan(id));
      byId('editError').textContent = lost ? lost + ' is unavailable. Remove it to continue.' : '';
    }
  }
});
render();
