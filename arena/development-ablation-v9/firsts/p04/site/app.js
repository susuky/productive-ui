'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'northbank:' + location.pathname;
let stored = localStorage.getItem(storageKey);
let work = JSON.parse(stored) || structuredClone(sample);
let view = 'current';
const asset = id => work.assets.find(a => a.id === id);
const member = id => work.members.find(m => m.id === id);
const openLoan = loan => loan.items.some(item => !item.returnedOn);
const partial = loan => openLoan(loan) && loan.items.some(item => item.returnedOn);
const late = loan => openLoan(loan) && loan.dueOn < work.asOf;
const onLoan = id => work.loans.find(loan =>
  loan.items.some(item => item.assetId === id && !item.returnedOn));
const describe = entry => entry.name + ' · ' + entry.id;
const normalize = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const matches = (value, query) => normalize(query).split(/\s+/).every(word => normalize(value).includes(word));
const quantity = (n, text) => n + ' ' + text + (n === 1 ? '' : 's');
const options = [
  ['current', 'Open', openLoan],
  ['late', 'Overdue', late],
  ['partial', 'Partial', partial],
  ['returned', 'Completed', loan => !openLoan(loan)],
  ['all', 'All', () => true]
];
function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}
function stamp(id, type = 'tag') {
  return node('span', id, id.length > 8 ? type + ' long' : type);
}
function toolMark(tool) {
  const drawing = node('span', '', 'drawing');
  drawing.append(mark(tool.name, true));
  return drawing;
}
function date(iso, showYear = true) {
  return new Date(iso).toLocaleDateString('en-US', {
    month:'short', day:'numeric', year:showYear || iso.slice(0,4) !== work.asOf.slice(0,4) ? 'numeric' : undefined,
    timeZone:'UTC'
  });
}
function time(iso, showYear = true) {
  const el = node('time', date(iso, showYear));
  el.dateTime = el.title = iso;
  return el;
}
function message(text, error = false) {
  byId('message').className = error ? 'error' : '';
  byId('message').textContent = text;
}
function loanMatches(loan) {
  const terms = [loan.id, describe(member(loan.memberId)), loan.note, loan.borrowedOn, loan.dueOn,
    ...loan.items.map(i => describe(asset(i.assetId)))];
  return matches(terms.join(' '), byId('search').value);
}
function showLoan(loan) {
  if (!options.find(([id]) => id === view)[2](loan)) view = 'current';
  if (!loanMatches(loan)) byId('search').value = '';
}
function renderItem(loan, item) {
  const tool = asset(item.assetId);
  const row = node('div', '', 'item' + (item.returnedOn ? ' back' : ''));
  row.append(stamp(tool.id), toolMark(tool), node('span', tool.name, 'toolName'));
  if (item.returnedOn) {
    const returned = node('span', '', 'returned');
    const label = node('span', 'Returned');
    label.prepend(mark('check'));
    returned.append(label, time(item.returnedOn, false));
    row.append(returned);
  } else {
    const button = node('button', 'Return', 'return');
    button.setAttribute('aria-label', 'Return ' + describe(tool) + ' · ' + loan.id);
    button.onclick = () => returnItem(loan.id, tool.id);
    row.append(button);
  }
  return row;
}
function renderLoan(loan) {
  const borrower = member(loan.memberId);
  const row = node('tr');
  row.dataset.loan = loan.id;
  const person = node('th', '', 'person');
  person.scope = 'row';
  const memberInfo = node('span', borrower.name);
  memberInfo.append(stamp(borrower.id, 'memberId'));
  person.append(memberInfo);
  const info = node('td', '', 'loan');
  info.append(stamp(loan.id, 'loanId'));
  const borrowed = node('span', 'Out ', 'out');
  borrowed.append(time(loan.borrowedOn, false));
  info.append(borrowed);
  const due = node('td', '', 'due');
  const deadline = node('span');
  const caption = node('span', 'Due ', 'phone');
  deadline.append(caption, time(loan.dueOn, false));
  due.append(deadline);
  if (late(loan) || (openLoan(loan) && loan.dueOn === work.asOf)) {
    const state = node('span', late(loan) ? 'Overdue' : 'Today', late(loan) ? 'late' : 'today');
    state.prepend(mark('clock'));
    due.append(state);
  }
  if (partial(loan) || !openLoan(loan)) {
    const count = loan.items.filter(item => item.returnedOn).length;
    const progress = node('span', count + '/' + loan.items.length + ' back', 'progress');
    progress.setAttribute('title', openLoan(loan) ? 'Partially returned' : 'Completed');
    person.append(progress);
  }
  const tools = node('td', '', 'tools');
  for (const item of loan.items) tools.append(renderItem(loan, item));
  row.append(person, info, due, node('td', loan.note, 'note'), tools);
  return row;
}
function render() {
  byId('asOf').replaceChildren(mark('calendar'), date(work.asOf));
  byId('asOf').dateTime = byId('asOf').title = work.asOf;
  const last = work.history.at(-1);
  const loan = last && work.loans.find(l => l.id === last.loanId);
  const undo = byId('undo');
  undo.disabled = !loan;
  undo.title = loan ? 'Undo ' + (last.type === 'return' ? 'return of ' + last.assetId : 'checkout') +
    ' · ' + loan.id + ' · ' + describe(member(loan.memberId)) : 'No changes to undo';
  undo.setAttribute('aria-description',undo.title);
  undo.querySelector('small')?.remove();
  if (loan) undo.append(node('small', last.assetId || last.loanId));
  const rows = byId('loans');
  rows.replaceChildren();
  const loans = work.loans.filter(loanMatches);
  for (const [key, label, test] of options) {
    const count = loans.filter(test).length;
    const button = document.querySelector('[data-view="' + key + '"]');
    button.setAttribute('aria-pressed', key === view);
    button.querySelector('span').textContent = count;
    byId('status').querySelector('option[value="' + key + '"]').textContent = label + ' (' + count + ')';
    if (view === key) for (const loan of loans.filter(test)) rows.append(renderLoan(loan));
  }
  byId('status').value = view;
  byId('empty').hidden = Boolean(rows.children.length);
  rows.closest('table').hidden = !rows.children.length;
}
function filter(status) {
  view = status;
  message('');
  render();
}
const compactSearch = matchMedia('(max-width: 510px)');
function searchPrompt() {
  byId('search').placeholder = compactSearch.matches ? 'Search loans' : 'Tool, member, ID or note';
}
compactSearch.onchange = searchPrompt;
searchPrompt();
byId('search').oninput = () => filter(view);
for (const [id,label] of options) {
  const button = node('button',label);
  button.dataset.view = id;
  button.append(node('span'));
  button.onclick = () => filter(id);
  document.querySelector('nav').append(button);
  byId('status').append(new Option(label,id));
}
byId('status').onchange = event => filter(event.target.value);
byId('reset').onclick = () => {
  byId('search').value = '';
  filter('all');
  byId('search').focus();
};
function refresh(raw) {
  stored = raw;
  work = JSON.parse(stored) || structuredClone(sample);
  render();
  if (byId('editor').open) refreshDraft();
}
window.addEventListener('storage', event => {
  if (event.key === storageKey && event.newValue !== stored) {
    refresh(localStorage.getItem(storageKey));
    message('Library updated in another tab.');
  }
});

// Change only a copy until the whole edit is accepted by the local store.
function save(change, success, report = text => message(text, true), source = work) {
  const version = stored;
  function commit() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw !== version) {
        refresh(raw);
        report('Library changed in another tab. Review and retry.');
        return;
      }
      const next = structuredClone(source);
      const problem = change(next);
      if (problem) { report(problem); return; }
      const json = JSON.stringify(next);
      localStorage.setItem(storageKey, json);
      stored = json;
      work = next;
    } catch {
      report('Could not save. Free up local storage and retry.');
      return;
    }
    success();
  }
  if (navigator.locks) return navigator.locks.request(storageKey, commit);
  commit();
}
// Keep the changed record clear of the sticky controls, even when an ID wraps.
function revealLoan(row, item) {
  if (!row) return;
  const bar = document.querySelector('.workbar');
  const top = getComputedStyle(bar).position === 'sticky'
    ? bar.offsetHeight + 6
    : getComputedStyle(bar.firstElementChild).position === 'sticky' ? bar.firstElementChild.offsetHeight + 6 : 0;
  const target = row.offsetHeight > innerHeight - top && item ? item : row;
  const box = target.getBoundingClientRect();
  if (box.top < top) window.scrollBy(0, box.top - top);
  else if (box.bottom > innerHeight) window.scrollBy(0, Math.min(box.top - top, box.bottom - innerHeight));
}
function returnItem(loanId, assetId) {
  save(next => {
    const item = next.loans.find(l => l.id === loanId)?.items.find(i => i.assetId === assetId);
    if (!item || item.returnedOn) return 'Already returned.';
    item.returnedOn = work.asOf;
    next.history.push({type:'return',loanId,assetId});
  }, () => {
    const loan = work.loans.find(l => l.id === loanId);
    const left = loan.items.filter(i => !i.returnedOn).length;
    const anchor = [...byId('loans').rows].find(r => r.dataset.loan === loanId);
    const top = anchor?.getBoundingClientRect().top;
    message(assetId + ' returned · ' + loan.id + (left ? ' · ' + left + ' still out' : ' complete'));
    render();
    const row = [...byId('loans').rows].find(r => r.dataset.loan === loanId);
    if (row && anchor && window.scrollY) window.scrollBy(0,row.getBoundingClientRect().top - top);
    const target = row?.querySelector('.return') || byId('undo');
    target.focus({preventScroll:true});
    revealLoan(row, row?.querySelector('.return') || row?.querySelector('.item'));
  });
}
byId('undo').onclick = () => {
  const last = work.history.at(-1);
  if (!last) return;
  const loan = work.loans.find(l => l.id === last.loanId);
  save(next => {
    const index = next.loans.findIndex(l => l.id === last.loanId);
    if (index < 0) return 'Loan no longer exists.';
    if (last.type === 'checkout') next.loans.splice(index,1);
    else {
      const item = next.loans[index].items.find(i => i.assetId === last.assetId);
      if (!item?.returnedOn || onLoan(item.assetId)) return 'Cannot reopen this item while it is out.';
      item.returnedOn = null;
    }
    next.history.pop();
  }, () => {
    if (last.type === 'return') showLoan(work.loans.find(l => l.id === last.loanId));
    message((last.type === 'return' ? 'Return undone · ' + last.assetId + ' is out' : 'Checkout undone') +
      ' · ' + last.loanId + ' · ' + describe(member(loan.memberId)));
    render();
    if (last.type === 'return') {
      const row = [...byId('loans').rows].find(r => r.dataset.loan === last.loanId);
      revealLoan(row, row?.querySelector('.return'));
    }
    (byId('undo').disabled ? byId('newLoan') : byId('undo')).focus({preventScroll:true});
  });
};

// The date controls and note remain mounted while choosing or correcting items.
const editor = byId('editor');
const form = byId('checkout');
const find = byId('find');
const results = byId('results');
const borrowed = byId('borrowed');
const due = byId('due');
let draft;
function editError(text) { byId('editError').textContent = text; }
function showIdentity() {
  const borrower = member(draft.memberId);
  const id = stamp(draft.memberId || '', 'memberId');
  byId('borrower').replaceChildren(borrower?.name || 'Choose member', id);
}
function updateTray() {
  const ids = [...draft.ids];
  const count = ids.length;
  byId('selected').textContent = count ? quantity(count,'tool') + ' selected' : 'No tools selected';
  if (count) byId('selected').append(node('small',ids.slice(-2).join(' · ')));
  byId('review').disabled = !count && !draft.editing;
  byId('review').title = 'Review loan (Ctrl+Enter)';
}
function option(entry, tools) {
  const selected = tools ? draft.ids.has(entry.id) : entry.id === draft.memberId;
  const loan = tools && onLoan(entry.id);
  const button = node('button','','option' + (tools ? ' tool' : ''));
  button.append(stamp(entry.id, tools ? 'tag' : 'memberId'));
  if (tools) button.append(toolMark(entry));
  const name = node('span', entry.name, 'optionName');
  // Keep the current asset tags beside namesakes in the member picker.
  if (!tools && work.members.some(m => m !== entry && normalize(m.name) === normalize(entry.name))) {
    const out = work.loans.filter(l => l.memberId === entry.id)
      .flatMap(l => l.items.filter(i => !i.returnedOn).map(i => i.assetId));
    name.append(node('small', out.length ? 'Out · ' + out.join(' · ') : 'No tools out'));
  }
  button.append(name);
  if (loan && !selected) {
    button.disabled = true;
    name.append(node('small','On loan · ' + loan.memberId + ' · Due ' + date(loan.dueOn,false)));
    return button;
  }
  button.setAttribute('aria-pressed', selected);
  button.prepend(node('span', tools ? (selected ? 'Remove ' : 'Add ') : 'Choose ', 'srOnly'));
  const indicator = node('span','','indicator');
  indicator.append(mark(selected ? 'check' : tools ? 'plus' : 'arrow'));
  button.append(indicator);
  button.onclick = () => {
    if (!tools) {
      draft.memberId = entry.id;
      if (draft.from === 'review') review();
      else choose('tools');
      return;
    }
    if (selected) draft.ids.delete(entry.id);
    else if (!onLoan(entry.id)) draft.ids.add(entry.id);
    const updated = option(entry, true);
    const focused = button === document.activeElement;
    button.replaceWith(updated);
    if (focused) updated.focus({preventScroll:true});
    updateTray();
  };
  return button;
}
function listOptions() {
  const tools = draft.step === 'tools';
  const entries = tools ? work.assets : [...work.members].sort((a,b) =>
    a.name.localeCompare(b.name,'en') || a.id.localeCompare(b.id));
  results.replaceChildren();
  for (const entry of entries) {
    if (matches(describe(entry),find.value)) results.append(option(entry,tools));
  }
  if (!results.children.length) {
    const empty = node('div', tools ? 'No matching tools.' : 'No matching members.', 'noMatch');
    const clear = node('button','Clear search','plain');
    clear.onclick = () => { find.value = ''; listOptions(); find.focus(); };
    empty.append(clear);
    results.append(empty);
  }
  results.scrollTop = 0;
}
// Changing a member or revisiting a basket should not restart an inventory search.
function rememberStep() {
  if (draft.step === 'review') {
    draft.reviewTop = form.querySelector('.reviewDetails').scrollTop;
  } else if (draft.step) {
    draft[draft.step] = {query:find.value, top:results.scrollTop};
  }
}
function choose(step) {
  rememberStep();
  const tools = step === 'tools';
  draft.from = draft.step;
  draft.step = step;
  byId('editTitle').textContent = tools ? 'Choose tools' : 'Choose member';
  byId('cancel').textContent = !tools && draft.memberId ? 'Back' : 'Cancel';
  form.hidden = true;
  byId('picker').hidden = false;
  byId('identity').hidden = byId('tray').hidden = !tools;
  if (tools) { showIdentity(); updateTray(); }
  const previous = draft[step];
  find.value = previous?.query || '';
  find.placeholder = tools ? 'Tool name or asset ID' : 'Member name or ID';
  find.setAttribute('aria-label', find.placeholder);
  listOptions();
  if (!editor.open) editor.showModal();
  results.scrollTop = previous?.top || 0;
  if (previous && matchMedia('(pointer: coarse)').matches) {
    // Do not summon the keyboard over a list the user was browsing.
    byId(tools ? 'member' : 'cancel').focus({preventScroll:true});
  } else {
    find.focus();
    if (previous) find.select();
  }
}
find.oninput = listOptions;
find.onkeydown = event => {
  if (event.isComposing || event.ctrlKey || event.metaKey) return;
  const buttons = results.querySelectorAll('button:enabled');
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    buttons[0]?.focus();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    if (draft.step === 'tools' && !find.value && draft.ids.size) { review(); return; }
    if (buttons.length === 1 && results.querySelectorAll('.option').length === 1) {
      const tool = draft.step === 'tools';
      buttons[0].click();
      if (tool) { find.value = ''; listOptions(); find.focus(); }
    } else buttons[0]?.focus();
  }
};
results.onkeydown = event => {
  if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
  event.preventDefault();
  const buttons = [...results.querySelectorAll('button:enabled')];
  const target = buttons.indexOf(event.target) + (event.key === 'ArrowUp' ? -1 : 1);
  if (target < 0) find.focus();
  else if (target === buttons.length && !byId('tray').hidden) byId('review').focus();
  else buttons[target]?.focus();
};
function drawBasket() {
  const basket = byId('basket');
  basket.replaceChildren();
  let blocked = false;
  for (const [index,id] of [...draft.ids].entries()) {
    const tool = asset(id) || {id, name:'Missing tool'};
    const row = node('div','','item');
    const name = node('span',tool.name,'toolName');
    if (onLoan(id) || !asset(id)) {
      blocked = true;
      name.append(node('small','Unavailable · remove to continue','error'));
    }
    const remove = node('button','','remove');
    remove.type = 'button';
    remove.title = 'Remove ' + describe(tool);
    remove.setAttribute('aria-label',remove.title);
    remove.append(mark('remove'));
    remove.onclick = () => {
      draft.ids.delete(id);
      editError('');
      drawBasket();
      const buttons = basket.querySelectorAll('button');
      (buttons[index] || buttons[index - 1] || byId('asset')).focus();
    };
    row.append(stamp(id),toolMark(tool),name,remove);
    basket.append(row);
  }
  const count = draft.ids.size;
  byId('basketTitle').textContent = 'Basket (' + count + ')';
  if (!count) basket.append(node('p','Add a tool to continue.'));
  byId('submitLoan').title = 'Check out (Ctrl+Enter)';
  byId('submitLoan').textContent = count ? 'Check out ' + quantity(count,'tool') : 'Check out';
  byId('submitLoan').disabled = !count || blocked || !member(draft.memberId);
}
function review() {
  rememberStep();
  draft.step = 'review';
  draft.editing = true;
  byId('cancel').textContent = 'Cancel';
  byId('editTitle').textContent = 'Review loan';
  byId('picker').hidden = true;
  form.hidden = byId('identity').hidden = false;
  showIdentity();
  drawBasket();
  editError('');
  form.querySelector('.reviewDetails').scrollTop = draft.reviewTop || 0;
  if (matchMedia('(pointer: fine)').matches && !byId('submitLoan').disabled) due.focus({preventScroll:true});
  else byId('member').focus({preventScroll:true});
}
function refreshDraft() {
  showIdentity();
  if (draft.step === 'review') drawBasket();
  else {
    const top = results.scrollTop;
    listOptions();
    results.scrollTop = top;
  }
}
function cancel() {
  if (draft.step === 'members' && draft.memberId) {
    if (draft.from === 'review') review();
    else choose('tools');
  } else editor.close();
}
editor.oncancel = event => { event.preventDefault(); cancel(); };
byId('cancel').onclick = cancel;
byId('member').onclick = () => choose('members');
byId('asset').onclick = () => choose('tools');
byId('review').onclick = review;
byId('newLoan').onclick = () => {
  form.reset();
  draft = {memberId:null,ids:new Set(),editing:false};
  borrowed.max = borrowed.value = due.min = work.asOf;
  const nextWeek = new Date(work.asOf);
  nextWeek.setUTCDate(nextWeek.getUTCDate() + 7);
  due.value = nextWeek.toISOString().slice(0,10);
  choose('members');
};
borrowed.oninput = () => { due.min = borrowed.value; };
document.addEventListener('keydown', event => {
  if (event.isComposing || event.repeat) return;
  if (!document.querySelector('dialog[open]') && event.altKey && event.key.toLowerCase() === 'n') {
    event.preventDefault();
    byId('newLoan').click();
  }
  if (editor.open && (event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    if (draft.step === 'tools' && !byId('review').disabled) review();
    else if (draft.step === 'review') form.requestSubmit();
  }
});
form.onsubmit = event => {
  event.preventDefault();
  if (!editor.open || draft.step !== 'review' || !form.reportValidity()) return;
  const ids = [...draft.ids];
  const borrower = member(draft.memberId);
  if (!borrower || !ids.length || ids.some(id => !asset(id) || onLoan(id))) {
    drawBasket();
    editError('Choose a member and at least one available tool.');
    return;
  }
  if (borrowed.value > work.asOf || due.value < borrowed.value) {
    editError('Check the borrowed and due dates.');
    return;
  }
  const nextId = 1 + work.loans.reduce((n,loan) => Math.max(n,Number(loan.id.match(/^L-(\d+)$/)?.[1] || 0)), 0);
  const loan = {
    id:'L-' + String(nextId).padStart(3,'0'),
    memberId:borrower.id,
    borrowedOn:borrowed.value,
    dueOn:due.value,
    note:byId('note').value,
    items:ids.map(assetId => ({assetId,returnedOn:null}))
  };
  save(next => {
    next.loans.unshift(loan);
    next.history.push({type:'checkout',loanId:loan.id});
  }, () => {
    editor.close();
    showLoan(loan);
    message(loan.id + ' · ' + quantity(ids.length,'tool') + ' lent to ' + describe(borrower));
    render();
    window.scrollTo(0,0);
    byId('newLoan').focus({preventScroll:true});
  }, editError);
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

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
    && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}
function validWorkspace(data) {
  if (!validDate(data.asOf) || ![data.members,data.assets,data.loans,data.history].every(Array.isArray)) return false;
  for (const list of [data.members,data.assets,data.loans]) {
    if (!list.every(e => typeof e.id === 'string' && e.id)
      || new Set(list.map(e => e.id)).size !== list.length) return false;
  }
  if (![...data.assets,...data.members].every(e => typeof e.name === 'string')) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || !validDate(loan.borrowedOn)
        || !validDate(loan.dueOn) || loan.borrowedOn > loan.dueOn || typeof loan.note !== 'string'
        || !Array.isArray(loan.items) || !loan.items.length
        || new Set(loan.items.map(i => i.assetId)).size !== loan.items.length) return false;
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId)) return false;
      if (item.returnedOn !== null) {
        if (!validDate(item.returnedOn)) return false;
      } else {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      }
    }
  }
  return data.history.every(h => data.loans.some(loan => h.loanId === loan.id &&
    (h.type === 'checkout' || (h.type === 'return' && loan.items.some(i => i.assetId === h.assetId)))));
}
byId('filesButton').onclick = () => {
  byId('totals').textContent = quantity(work.loans.length,'loan') + ' · ' +
    quantity(work.loans.flatMap(loan => loan.items).length,'item') + ' · ' + date(work.asOf);
  byId('fileError').textContent = '';
  byId('files').showModal();
};
document.querySelector('[data-close]').onclick = () => byId('files').close();
byId('exportWork').onclick = () => download('northbank.json', JSON.stringify(work, null, 2), 'application/json');
byId('exportRows').onclick = () => download('loan-items.csv', csv(), 'text/csv;charset=utf-8');
byId('importWork').onclick = () => byId('upload').click();
byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!validWorkspace(data)) throw Error();
  } catch {
    byId('fileError').textContent = 'Invalid library or duplicate loan item. Choose a Northbank JSON file.';
    return;
  }
  save(() => null, () => {
    byId('files').close();
    byId('search').value = '';
    view = 'current';
    message('Imported ' + quantity(work.loans.length,'loan') + ' from ' + file.name);
    render();
    byId('newLoan').focus();
  }, text => { byId('fileError').textContent = text; }, data);
};
render();
