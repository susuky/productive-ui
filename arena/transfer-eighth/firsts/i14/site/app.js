'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'northbank:' + location.pathname;
const load = () => JSON.parse(localStorage.getItem(storageKey)) || structuredClone(sample);
let work = load();
let view = 'current';
const asset = id => work.assets.find(a => a.id === id);
const member = id => work.members.find(m => m.id === id);
const openLoan = loan => loan.items.some(item => !item.returnedOn);
const onLoan = (id, data = work) => data.loans.find(loan =>
  loan.items.some(item => item.assetId === id && !item.returnedOn));
const describe = entry => entry.name + ' · ' + entry.id;
const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const matches = (value, query) => fold(value).includes(fold(query.trim()));
const plural = n => n + (n === 1 ? ' tool' : ' tools');
const formatted = new Intl.DateTimeFormat('en-US', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function date(iso) {
  const time = node('time', formatted.format(new Date(iso)));
  time.dateTime = time.title = iso;
  return time;
}

function action(label, handler, className = '') {
  const button = node('button', label, className);
  button.type = 'button';
  button.onclick = handler;
  return button;
}

function tag(id) {
  return node('span', id, 'tag');
}

function toolLabel(entry) {
  const label = node('span', '', 'tool');
  label.append(drawing(entry.name), tag(entry.id), node('span', entry.name));
  return label;
}

const filters = {
  current: ['Open', openLoan],
  late: ['Overdue', l => openLoan(l) && l.dueOn < work.asOf],
  partial: ['Partial', l => openLoan(l) && l.items.some(i => i.returnedOn)],
  returned: ['Completed', l => !openLoan(l)],
  all: ['All', () => true]
};

function changeView(next) {
  view = next;
  byId('message').textContent = '';
  render();
}

for (const [key, [title]] of Object.entries(filters)) {
  const b = action(title, () => changeView(key));
  b.dataset.view = key;
  b.append(node('span'));
  byId('views').append(b);
  byId('status').add(new Option(title, key));
}
byId('status').onchange = e => changeView(e.target.value);
byId('search').oninput = () => changeView(view);
byId('reset').onclick = () => {
  byId('search').value = '';
  changeView('all');
  byId('search').focus();
};

function renderItem(loan, item) {
  const row = node('div', '', 'item');
  const entry = asset(item.assetId);
  row.append(toolLabel(entry));
  if (item.returnedOn) {
    const back = node('span', '', 'back');
    back.append(icon('check'), 'Returned', date(item.returnedOn));
    row.append(back);
    row.classList.add('returned');
  } else {
    const button = action('Return', () => returnItem(loan.id, item.assetId), 'return');
    button.setAttribute('aria-label', 'Return ' + describe(entry) + ' · ' + loan.id);
    row.append(button);
  }
  return row;
}

function renderLoan(loan) {
  const row = node('tr');
  row.dataset.loan = loan.id;
  const borrower = member(loan.memberId);
  const name = node('th', borrower.name, 'person');
  name.scope = 'row';
  name.append(node('span', borrower.id, 'id'));
  const ref = node('td', '', 'ref');
  ref.append(node('span', loan.id, 'id'));
  const borrowed = node('span', '', 'out');
  borrowed.append('Out ', date(loan.borrowedOn));
  ref.append(borrowed);
  const due = node('td', '', 'due');
  due.append(date(loan.dueOn));
  const left = loan.items.filter(i => !i.returnedOn).length;
  if (!left) {
    due.append(node('span', 'Completed', 'closed'));
  } else {
    if (loan.dueOn < work.asOf) {
      const warning = node('span', 'Overdue', 'late');
      warning.prepend(icon('clock'));
      due.append(warning);
    } else if (loan.dueOn === work.asOf) {
      due.append(node('span', 'Today', 'today'));
    }
    if (left < loan.items.length) {
      due.append(node('span', 'Partial · ' + left + '/' + loan.items.length + ' out', 'partial'));
    }
  }
  const tools = node('td', '', 'tools');
  for (const item of loan.items) tools.append(renderItem(loan, item));
  row.append(name, ref, due, node('td', loan.note, 'note'), tools);
  return row;
}

function render() {
  const last = work.history.at(-1);
  const undo = byId('undo');
  undo.disabled = !last;
  undo.title = last ? 'Undo ' + last.type + ' · ' + (last.assetId || last.loanId) : 'Undo';
  undo.setAttribute('aria-label', undo.title);
  byId('asOf').textContent = formatted.format(new Date(work.asOf));
  byId('asOf').dateTime = work.asOf;
  const query = byId('search').value.trim();
  const found = work.loans.filter(loan => !query || matches([
    loan.id, describe(member(loan.memberId)), loan.note,
    ...loan.items.map(i => describe(asset(i.assetId)))
  ].join(' '), query));
  for (const button of byId('views').children) {
    const key = button.dataset.view;
    const [title, test] = filters[key];
    const count = found.filter(test).length;
    button.setAttribute('aria-pressed', key === view);
    button.firstElementChild.textContent = count;
    byId('status').options[Array.from(byId('views').children).indexOf(button)].text = title + ' (' + count + ')';
  }
  byId('status').value = view;
  const loans = found.filter(filters[view][1]);
  byId('loans').replaceChildren(...loans.map(renderLoan));
  byId('empty').hidden = !!loans.length;
}

const editor = byId('editor');
const checkout = byId('checkout');
const files = byId('files');
const search = byId('find');
const results = byId('results');
const compact = matchMedia('(max-width: 780px)');
let draft;

function resetList() {
  view = 'current';
  byId('search').value = '';
}

function refresh() {
  work = load();
  render();
  if (editor.open) {
    if (draft.member) renderBasket();
    renderOptions();
  }
}

window.addEventListener('storage', e => {
  if (e.key === storageKey) refresh();
});

// Share the original history and storage object. Re-read inside the lock so a
// loan made in another tab cannot assign the same physical copy twice.
let writing = false;
async function save(update, onSaved) {
  if (writing) return;
  writing = true;
  const feedback = files.open ? byId('fileError') : editor.open ? byId('problem') : byId('message');
  try {
    const saved = await navigator.locks.request(storageKey, () => {
      const next = update(load());
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
    work = saved;
  } catch (error) {
    refresh();
    feedback.textContent = error instanceof DOMException
      ? 'Could not save locally. Free browser storage and try again.' : error.message;
    return;
  } finally {
    writing = false;
  }
  const message = onSaved();
  render();
  byId('message').textContent = message;
  if (undoAvailable()) byId('undo').focus({preventScroll:true});
  else byId('newLoan').focus({preventScroll:true});
}
function undoAvailable() {
  return work.history.length && document.activeElement !== byId('newLoan');
}

function returnItem(loanId, assetId) {
  save(next => {
    const item = next.loans.find(l => l.id === loanId)?.items.find(i => i.assetId === assetId);
    if (!item || item.returnedOn) throw Error(assetId + ' is no longer out on ' + loanId + '.');
    item.returnedOn = next.asOf;
    next.history.push({ type: 'return', loanId, assetId });
    return next;
  }, () => {
    const loan = work.loans.find(l => l.id === loanId);
    const left = loan.items.filter(i => !i.returnedOn).length;
    return assetId + ' returned · ' + (left ? left + ' still out' : loanId + ' complete');
  });
}

byId('undo').onclick = () => {
  const expected = work.history.at(-1);
  if (!expected) return;
  save(next => {
    const last = next.history.pop();
    const index = next.loans.findIndex(l => l.id === last?.loanId);
    if (index < 0 || last.type !== expected.type || last.loanId !== expected.loanId ||
        last.assetId !== expected.assetId) throw Error('The last action changed. Review it and try again.');
    if (last.type === 'checkout') {
      next.loans.splice(index, 1);
    } else {
      const item = next.loans[index].items.find(i => i.assetId === last.assetId);
      if (!item?.returnedOn || onLoan(last.assetId, next)) throw Error('This return cannot be undone.');
      item.returnedOn = null;
    }
    return next;
  }, () => {
    const loan = work.loans.find(l => l.id === expected.loanId);
    if (loan && !filters[view][1](loan)) view = 'current';
    return expected.type === 'return' ? expected.assetId + ' back on ' + expected.loanId :
      'Undid checkout · ' + expected.loanId;
  });
};

// One member, several individual asset IDs. Dates and note stay in the
// native form while choosing a different member or editing the basket.
const selectingMember = () => editor.dataset.stage === 'members';
const toolScreen = () => editor.dataset.stage === 'tools';

function setStage(stage) {
  editor.dataset.stage = stage;
  const memberMode = selectingMember();
  byId('member').hidden = memberMode;
  byId('editTitle').textContent = memberMode ? draft.member ? 'Change member' : 'New loan' : 'New loan';
  byId('pickTitle').textContent = memberMode ? 'Member' : 'Tools';
  search.placeholder = memberMode ? 'Member name or ID' : 'Tool name or asset ID';
  search.setAttribute('aria-label', search.placeholder);
  search.value = memberMode ? '' : draft.query;
  if (!memberMode) {
    const borrower = member(draft.member);
    const button = byId('member');
    button.replaceChildren(node('strong', borrower.name), node('span', borrower.id, 'id'), node('span', 'Change', 'change'));
    button.title = 'Change member';
    renderBasket();
  }
  byId('problem').textContent = '';
  renderOptions();
  results.scrollTop = memberMode ? 0 : draft.scroll;
  if (!editor.open) editor.showModal();
  if (stage === 'review' && compact.matches) {
    byId('ticket').scrollTop = 0;
    byId('asset').focus({preventScroll:true});
  } else {
    search.focus();
    search.select();
  }
}

byId('newLoan').onclick = () => {
  checkout.reset();
  draft = { member: null, items: new Set(), scroll: 0, query: '', from: 'tools' };
  const borrowed = byId('borrowed');
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput = () => { byId('due').min = borrowed.value; };
  borrowed.oninput();
  const due = new Date(work.asOf);
  due.setUTCDate(due.getUTCDate() + 7);
  byId('due').value = due.toISOString().slice(0, 10);
  setStage('members');
};

function rememberTools() {
  if (!toolScreen()) return;
  draft.scroll = results.scrollTop;
  draft.query = search.value;
}

byId('member').onclick = () => {
  rememberTools();
  draft.from = editor.dataset.stage;
  setStage('members');
};

function back() {
  if (selectingMember() && draft.member) {
    setStage(draft.from);
  } else {
    editor.close();
  }
}
byId('cancel').onclick = back;
editor.oncancel = e => { e.preventDefault(); back(); };
byId('review').onclick = () => {
  rememberTools();
  setStage('review');
};
byId('asset').onclick = () => {
  draft.query = '';
  draft.scroll = 0;
  setStage('tools');
};

function choose(entry) {
  if (selectingMember()) {
    draft.member = entry.id;
    setStage(draft.from);
    return;
  }
  if (!draft.items.delete(entry.id) && !onLoan(entry.id)) draft.items.add(entry.id);
  renderBasket();
  if (search.value.trim().toLowerCase() === entry.id.toLowerCase()) {
    search.value = '';
    results.scrollTop = 0;
  }
  renderOptions();
  search.focus({preventScroll:true});
  search.select();
}

function renderOptions() {
  const people = selectingMember();
  const options = people ? work.members : work.assets;
  const list = [];
  for (const entry of options) {
    if (!matches(describe(entry), search.value)) continue;
    const button = action('', () => choose(entry), 'option');
    button.dataset.id = entry.id;
    if (people) {
      button.append(node('span', entry.id, 'id'), node('span', entry.name), icon(entry.id === draft.member ? 'check' : 'arrow'));
    } else {
      const loan = onLoan(entry.id);
      const added = draft.items.has(entry.id);
      button.append(toolLabel(entry));
      if (loan) {
        button.disabled = true;
        const info = node('span', 'On loan · ' + loan.memberId + ' · Due ' + loan.dueOn, 'unavailable');
        button.append(info);
      } else {
        button.setAttribute('aria-pressed', added);
        button.title = added ? 'Remove from basket' : 'Add to basket';
        button.append(icon(added ? 'check' : 'add'));
      }
    }
    list.push(button);
  }
  if (!list.length) list.push(node('p', 'No matches. Try a different name or ID.', 'none'));
  results.replaceChildren(...list);
}

function renderBasket() {
  const entries = Array.from(draft.items);
  const count = entries.length;
  const unavailable = entries.filter(id => onLoan(id) || !asset(id));
  const basket = byId('basket');
  const buttons = [];
  for (const [idx, id] of entries.entries()) {
    const entry = asset(id) || {name:'Unknown tool', id};
    const row = node('div', '', 'item');
    const remove = action('', () => {
      draft.items.delete(id);
      renderBasket();
      renderOptions();
      const remaining = basket.querySelectorAll('button');
      (remaining[Math.min(idx, remaining.length - 1)] || byId('asset')).focus();
    }, 'remove');
    remove.append(icon('close'));
    remove.setAttribute('aria-label', 'Remove ' + describe(entry) + ' from basket');
    row.append(toolLabel(entry), remove);
    buttons.push(row);
  }
  basket.replaceChildren(...buttons);
  if (!count) basket.append(node('p', 'Choose a tool to add it here.', 'none'));
  byId('tags').replaceChildren(...entries.slice(-3).map(tag));
  byId('count').textContent = 'Basket · ' + plural(count);
  byId('review').textContent = count ? 'Review (' + count + ')' : 'Review';
  byId('review').append(icon('arrow'));
  byId('review').disabled = !count;
  byId('submitLoan').textContent = count ? 'Check out ' + plural(count) : 'Check out';
  byId('submitLoan').disabled = !count || !!unavailable.length || !member(draft.member);
  byId('problem').textContent = unavailable.length ?
    'No longer available. Remove ' + unavailable.join(', ') + '.' : '';
}

search.oninput = () => {
  renderOptions();
  results.scrollTop = 0;
};

function focusResult(direction, current) {
  const options = Array.from(results.querySelectorAll('button:enabled'));
  const idx = current ? options.indexOf(current) + direction : direction > 0 ? 0 : options.length - 1;
  (options[idx] || search).focus();
}

search.onkeydown = event => {
  if (event.isComposing) return;
  if (event.key === 'Tab' && !event.shiftKey && !selectingMember() &&
      !search.value && draft.items.size) {
    event.preventDefault();
    byId(compact.matches ? 'review' : 'due').focus();
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    focusResult(event.key === 'ArrowDown' ? 1 : -1);
  } else if (event.key === 'Enter') {
    event.preventDefault();
    const list = Array.from(results.querySelectorAll('button'));
    if (!search.value.trim() && !selectingMember() && draft.items.size) {
      if (compact.matches) byId('review').click();
      else byId('due').focus();
      return;
    }
    const exact = list.find(b => fold(b.dataset.id) === fold(search.value.trim()));
    if (exact || list.length === 1) (exact || list[0]).click();
    else focusResult(1);
  }
};
results.onkeydown = event => {
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    focusResult(event.key === 'ArrowDown' ? 1 : -1, event.target);
  }
};

checkout.onsubmit = event => {
  event.preventDefault();
  if (!draft.member || !draft.items.size || !checkout.reportValidity()) return;
  const borrowedOn = byId('borrowed').value;
  const dueOn = byId('due').value;
  const note = byId('note').value;
  const items = Array.from(draft.items, assetId => ({assetId, returnedOn: null}));
  const memberId = draft.member;
  save(data => {
    if (!data.members.some(m => m.id === memberId) || !items.length ||
        borrowedOn > data.asOf || dueOn < borrowedOn) throw Error('Check member and dates.');
    for (const {assetId} of items) {
      if (onLoan(assetId, data) || !data.assets.some(a => a.id === assetId)) {
        throw Error(assetId + ' unavailable. Remove it to continue.');
      }
    }
    const max = data.loans.reduce((n,l) => Math.max(n, Number(l.id.slice(2)) || 0), 0);
    const id = 'L-' + String(max + 1).padStart(3, '0');
    data.loans.unshift({ id, memberId, borrowedOn, dueOn, note, items });
    data.history.push({type:'checkout', loanId:id});
    return data;
  }, () => {
    editor.close();
    resetList();
    window.scrollTo(0, 0);
    byId('newLoan').focus();
    return work.loans[0].id + ' · ' + plural(items.length) + ' checked out to ' + memberId;
  });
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
function readWorkspace(data) {
  const day = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
    && new Date(s).toISOString().slice(0,10) === s;
  const id = entry => typeof entry.id === 'string' && entry.id.trim().length;
  const unique = group => Array.isArray(group) && group.every(id) &&
    new Set(group.map(e => e.id)).size === group.length;
  if (!day(data.asOf) || ![data.assets, data.members, data.loans].every(unique) ||
      !Array.isArray(data.history) || ![...data.members, ...data.assets].every(e => typeof e.name === 'string')) throw Error();
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) ||
        !day(loan.dueOn) || !day(loan.borrowedOn) || loan.dueOn < loan.borrowedOn ||
        typeof loan.note !== 'string' || !Array.isArray(loan.items) || !loan.items.length ||
        new Set(loan.items.map(i => i.assetId)).size !== loan.items.length) throw Error();
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId)) throw Error();
      if (item.returnedOn === null) {
        if (out.has(item.assetId)) throw Error();
        out.add(item.assetId);
      } else if (!day(item.returnedOn)) throw Error();
    }
  }
  for (const event of data.history) {
    const loan = data.loans.find(l => l.id === event.loanId);
    if (!loan || !['checkout', 'return'].includes(event.type) ||
      (event.type === 'return' && !loan.items.some(i => i.assetId === event.assetId && i.returnedOn))) throw Error();
  }
  return data;
}

byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let data;
  try {
    data = readWorkspace(JSON.parse(await file.text()));
  } catch {
    byId('fileError').textContent = 'Choose a valid Northbank workspace JSON. Each tool can be out only once.';
    return;
  }
  save(() => data, () => {
    files.close();
    resetList();
    return 'Opened ' + file.name + '.';
  });
};

const small = matchMedia('(max-width: 370px)');
function searchHint() {
  byId('search').placeholder = small.matches ? 'Search loans' : 'Tool, member, ID or note';
}
small.onchange = searchHint;
searchHint();

document.querySelectorAll('[data-icon]').forEach(el => el.replaceWith(icon(el.dataset.icon)));
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.addEventListener('keydown', event => {
  if (editor.open || files.open || event.isComposing || event.ctrlKey || event.altKey || event.metaKey ||
      event.target.matches('input, select, textarea')) return;
  if (event.key === '/') {
    event.preventDefault();
    byId('search').focus();
    byId('search').select();
  }
});

render();
