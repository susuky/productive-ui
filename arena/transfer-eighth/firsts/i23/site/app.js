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
const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
const matches = (value, query) => fold(query).split(/\s+/).every(word => fold(value).includes(word));
const outstanding = loan => loan.items.filter(item => !item.returnedOn).length;
const partial = loan => openLoan(loan) && loan.items.some(item => item.returnedOn);
const late = loan => openLoan(loan) && loan.dueOn < work.asOf;
const scopes = {
  current: ['Open', openLoan],
  overdue: ['Overdue', late],
  partial: ['Partial', partial],
  returned: ['Completed', loan => !openLoan(loan)],
  all: ['All', () => true]
};

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + name + '-icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

function time(date, full = false) {
  const year = full || date.slice(0, 4) !== work.asOf.slice(0, 4) ? 'numeric' : undefined;
  const label = new Date(date + 'T00:00:00Z').toLocaleDateString('en-US',
    {month:'short', day:'numeric', year, timeZone:'UTC'});
  const el = node('time', label);
  el.dateTime = el.title = date;
  return el;
}

function tag(id) { return node('code', id, 'tag'); }

function save(next, error = byId('message')) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    error.textContent = 'Couldn’t save locally. Free browser storage and try again.';
    error.classList.add('error');
    error.scrollIntoView({block:'nearest'});
    return false;
  }
  work = next;
  return true;
}

function message(text = '') {
  byId('message').classList.remove('error');
  byId('message').textContent = text;
}

function renderItem(loan, item) {
  const tool = asset(item.assetId);
  const row = node('div', '', 'item');
  row.append(tag(tool.id), node('span', tool.name, 'toolName'));
  if (item.returnedOn) {
    row.classList.add('back');
    const returned = node('small', 'Returned ');
    returned.append(time(item.returnedOn));
    row.append(returned);
  } else {
    const button = node('button', 'Return');
    button.setAttribute('aria-label', 'Return ' + describe(tool));
    button.dataset.return = tool.id;
    button.onclick = () => {
      const next = structuredClone(work);
      const current = next.loans.find(l => l.id === loan.id);
      current.items.find(i => i.assetId === tool.id).returnedOn = next.asOf;
      next.history.push({type:'return', loanId:loan.id, assetId:tool.id});
      if (!save(next)) return;
      const count = outstanding(current);
      message(tool.id + ' returned · ' + loan.id + (count ? ' · ' + count + ' still out' : ' complete'));
      render();
      byId('undo').focus({preventScroll:true});
    };
    row.append(button);
  }
  return row;
}

function renderLoan(loan) {
  const row = node('tr');
  row.dataset.loan = loan.id;
  const borrower = member(loan.memberId);
  const name = node('th', '', 'member');
  name.scope = 'row';
  const identity = node('div', '', 'identity');
  identity.append(node('strong', borrower.name), node('code', borrower.id));
  const info = node('div', '', 'loanId');
  info.append(node('code', loan.id));
  if (partial(loan)) {
    info.append(node('span', outstanding(loan) + ' of ' + loan.items.length + ' out', 'partial'));
  } else if (!openLoan(loan)) {
    info.append(node('span', 'Completed', 'done'));
  }
  name.append(identity, info);
  const dates = node('td', '', 'datesCell');
  const due = node('div', '', 'due');
  due.append('Due ', time(loan.dueOn));
  if (openLoan(loan) && loan.dueOn <= work.asOf) {
    due.classList.add(late(loan) ? 'late' : 'today');
    due.append(node('span', late(loan) ? 'Overdue' : 'Today'));
  }
  const borrowed = node('small', 'Out ');
  borrowed.append(time(loan.borrowedOn));
  dates.append(due, borrowed);
  const tools = node('td', '', 'tools');
  for (const item of loan.items) tools.append(renderItem(loan, item));
  row.append(name, dates, tools, node('td', loan.note, 'note'));
  return row;
}

function bySearch(loan) {
  const terms = [loan.id, describe(member(loan.memberId)), loan.note,
    ...loan.items.map(i => describe(asset(i.assetId)))];
  return matches(terms.join(' '), byId('search').value);
}

function render() {
  byId('asOf').textContent = time(work.asOf, true).textContent;
  byId('asOf').dateTime = work.asOf;
  const last = work.history.at(-1);
  const undo = byId('undo');
  undo.disabled = !last;
  byId('undoTarget').textContent = last ? last.assetId || last.loanId : '';
  undo.title = last ? (last.type === 'return' ? 'Undo return of ' + last.assetId + ' on ' : 'Undo checkout of ') + last.loanId : 'Undo';
  undo.setAttribute('aria-description', undo.title);
  const filtered = work.loans.filter(bySearch);
  for (const [key, [label, include]] of Object.entries(scopes)) {
    const count = filtered.filter(include).length;
    const button = document.querySelector('[data-view="' + key + '"]');
    button.querySelector('span').textContent = count;
    button.setAttribute('aria-pressed', key === view);
    byId('status').querySelector('[value="' + key + '"]').textContent = label + ' (' + count + ')';
  }
  byId('status').value = view;
  const rows = byId('loans');
  rows.replaceChildren(...filtered.filter(scopes[view][1]).map(renderLoan));
  byId('empty').hidden = Boolean(rows.children.length);
}

function filter(key) {
  view = key;
  message();
  render();
}
for (const [key, [label]] of Object.entries(scopes)) {
  const button = node('button', label);
  button.dataset.view = key;
  button.append(node('span'));
  button.onclick = () => filter(key);
  button.title = key === 'partial' ? 'Partially returned loans' : label + ' loans';
  document.querySelector('nav').append(button);
  byId('status').append(new Option(label, key));
}
byId('status').onchange = e => filter(e.target.value);
byId('search').oninput = () => filter(view);
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

function showCurrent() {
  view = 'current';
  byId('search').value = '';
  render();
  window.scrollTo(0, 0);
}

byId('undo').onclick = () => {
  const next = structuredClone(work);
  const last = next.history.pop();
  const index = next.loans.findIndex(loan => loan.id === last.loanId);
  const loan = next.loans[index];
  if (last.type === 'checkout') {
    next.loans.splice(index, 1);
  } else {
    loan.items.find(item => item.assetId === last.assetId).returnedOn = null;
  }
  if (!save(next)) return;
  if (last.type === 'return') {
    if (!scopes[view][1](loan)) view = 'current';
    if (!bySearch(loan)) byId('search').value = '';
    message(last.assetId + ' back on loan · ' + loan.id + ' · ' + describe(member(loan.memberId)));
    render();
    const restored = [...document.querySelectorAll('[data-return]')].find(b => b.dataset.return === last.assetId);
    restored?.focus();
  } else {
    message('Undid checkout · ' + loan.id + ' · ' + describe(member(loan.memberId)));
    render();
    byId('newLoan').focus();
  }
};
document.addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.key.toLowerCase() !== 'z') return;
  if (e.target.closest('input, textarea, select, dialog')) return;
  e.preventDefault();
  byId('undo').click();
});

// A draft lives outside the saved records until the whole basket is checked out.
const editor = byId('editor');
const picker = byId('picker');
const find = byId('find');
const results = byId('results');
const borrowed = byId('borrowed');
const due = byId('due');
const basket = new Set();
let personId = null;
let activeDraft = false;
let pickingTools = false;
let thenChooseTools = false;

function memberButton(button) {
  const person = member(personId);
  button.replaceChildren();
  if (!person) {
    button.textContent = 'Choose member';
    return;
  }
  button.append(node('code', person.id), node('strong', person.name), node('span', 'Change'));
  button.setAttribute('aria-description', 'Change member');
}

function updateCounts() {
  const count = basket.size;
  byId('basketCount').replaceChildren(String(count), node('span', ' selected'));
  byId('review').disabled = !count;
  byId('basketLabel').textContent = 'Basket (' + count + ')';
  byId('submitLoan').textContent = 'Check out' + (count ? ' ' + count + (count === 1 ? ' tool' : ' tools') : '');
  byId('submitLoan').disabled = !(member(personId) && count);
}

function renderBasket() {
  byId('loanError').textContent = '';
  memberButton(byId('member'));
  updateCounts();
  const items = byId('basket');
  items.replaceChildren();
  if (!basket.size) items.append(node('p', 'Choose at least one tool.', 'emptyBasket'));
  for (const id of basket) {
    const tool = asset(id);
    const row = node('div', '', 'item');
    const remove = node('button', '', 'icon');
    remove.type = 'button';
    remove.append(icon('cross'));
    remove.setAttribute('aria-label', 'Remove ' + (tool ? describe(tool) : id));
    remove.onclick = () => {
      const index = [...basket].indexOf(id);
      basket.delete(id);
      renderBasket();
      const buttons = items.querySelectorAll('button');
      (buttons[index] || buttons[index - 1] || byId('asset')).focus();
    };
    const name = node('span', tool?.name || 'Unknown tool', 'toolName');
    if (!tool || onLoan(id)) name.append(node('small', 'Unavailable', 'late'));
    row.append(tag(id), name, remove);
    items.append(row);
  }
}

function markSelected(button, entry) {
  const selected = basket.has(entry.id);
  button.setAttribute('aria-pressed', selected);
  button.setAttribute('aria-description', selected ? 'Remove from basket' : 'Add to basket');
  button.querySelector('svg')?.remove();
  button.append(icon(selected ? 'check' : 'plus'));
}

function listChoices() {
  results.replaceChildren();
  const options = pickingTools ? work.assets : work.members;
  for (const entry of options) {
    if (!matches(describe(entry), find.value)) continue;
    const button = node('button', '', 'choice');
    const label = node('span', entry.name);
    button.append(pickingTools ? tag(entry.id) : node('code', entry.id), label);
    if (pickingTools) {
      const loan = onLoan(entry.id);
      if (loan) {
        button.disabled = true;
        label.append(node('small', 'On loan · ' + loan.memberId + ' · Due ' + loan.dueOn));
      } else {
        markSelected(button, entry);
        button.onclick = () => {
          if (basket.has(entry.id)) basket.delete(entry.id);
          else basket.add(entry.id);
          markSelected(button, entry);
          updateCounts();
          if (find.value) {
            find.focus();
            find.select();
          }
        };
      }
    } else {
      button.setAttribute('aria-pressed', personId === entry.id);
      button.append(icon(personId === entry.id ? 'check' : 'arrow'));
      button.onclick = () => {
        personId = entry.id;
        if (thenChooseTools) choose(true);
        else finishPicking();
      };
    }
    results.append(button);
  }
  if (!results.children.length) results.append(node('p', 'No matches.', 'emptyBasket'));
  results.scrollTop = 0;
}

function choose(tools, follow = false) {
  pickingTools = tools;
  thenChooseTools = follow;
  byId('pickTitle').textContent = tools ? 'Choose tools' : 'Choose member';
  byId('changeMember').hidden = !tools || !member(personId);
  if (tools) memberButton(byId('changeMember'));
  byId('toolActions').hidden = !tools;
  updateCounts();
  find.value = '';
  find.placeholder = tools ? 'Tool or ID' : 'Name or ID';
  find.setAttribute('aria-label', tools ? 'Search by tool name or asset ID' : 'Search by member name or ID');
  listChoices();
  if (!picker.open) picker.showModal();
  find.focus();
}

function finishPicking() {
  picker.close();
  renderBasket();
  if (!member(personId)) byId('member').focus();
  else if (!basket.size) byId('asset').focus();
  else due.focus();
}
find.oninput = listChoices;
picker.onkeydown = e => {
  if (e.isComposing) return;
  if (e.key === 'Enter' && e.target === find) {
    e.preventDefault();
    const choices = results.querySelectorAll('button:enabled');
    if (choices.length === 1) choices[0].click();
    else choices[0]?.focus();
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const choices = [find, ...results.querySelectorAll('button:enabled')];
    const index = choices.indexOf(e.target);
    if (index < 0) return;
    e.preventDefault();
    choices[index + (e.key === 'ArrowDown' ? 1 : -1)]?.focus();
  }
};
picker.oncancel = e => { e.preventDefault(); finishPicking(); };
picker.querySelector('[data-close]').onclick = finishPicking;
byId('changeMember').onclick = () => choose(false, true);
byId('review').onclick = finishPicking;
byId('member').onclick = () => choose(false, !basket.size);
byId('asset').onclick = () => choose(true);
borrowed.oninput = () => { due.min = borrowed.value; };

function resetDraft() {
  activeDraft = false;
  basket.clear();
  personId = null;
  byId('member').removeAttribute('aria-description');
  byId('checkout').reset();
  byId('newLoan').querySelector('span').textContent = 'New loan';
}
byId('discard').onclick = () => {
  editor.close();
  resetDraft();
};
editor.onclose = () => {
  if (activeDraft) byId('newLoan').querySelector('span').textContent = 'Resume loan';
};
byId('newLoan').onclick = () => {
  const fresh = !activeDraft;
  if (fresh) {
    const end = new Date(work.asOf);
    end.setUTCDate(end.getUTCDate() + 7);
    borrowed.max = borrowed.value = work.asOf;
    due.min = work.asOf;
    due.value = end.toISOString().slice(0, 10);
    activeDraft = true;
  }
  renderBasket();
  editor.showModal();
  if (fresh) choose(false, true);
};

byId('checkout').onsubmit = event => {
  event.preventDefault();
  const error = byId('loanError');
  if (!editor.open) return;
  if (!member(personId) || !basket.size) {
    error.textContent = 'Choose a member and at least one tool.';
    return;
  }
  if (!borrowed.value || !due.value || borrowed.value > work.asOf || due.value < borrowed.value) {
    error.textContent = 'Check the borrowed and due dates.';
    return;
  }
  const unavailable = [...basket].filter(id => !asset(id) || onLoan(id));
  if (unavailable.length) {
    renderBasket();
    error.textContent = 'Remove unavailable tools · ' + unavailable.join(', ');
    return;
  }
  const number = 1 + Math.max(0, ...work.loans.map(loan => Number(loan.id.slice(2)) || 0));
  const loan = {
    id: 'L-' + String(number).padStart(3, '0'),
    memberId: personId,
    borrowedOn: borrowed.value,
    dueOn: due.value,
    note: byId('note').value,
    items: [...basket].map(assetId => ({assetId, returnedOn:null}))
  };
  const next = structuredClone(work);
  next.loans.unshift(loan);
  next.history.push({type:'checkout', loanId:loan.id});
  if (!save(next, error)) return;
  editor.close();
  resetDraft();
  showCurrent();
  message(loan.id + ' checked out to ' + describe(member(loan.memberId)) + ' · ' +
    loan.items.length + (loan.items.length === 1 ? ' tool' : ' tools'));
  byId('newLoan').focus();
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
  if (!data.asOf || ![data.assets, data.members, data.loans, data.history].every(Array.isArray)) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || !loan.items?.length) return false;
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId)) return false;
      if (!item.returnedOn) {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      }
    }
  }
  return true;
}

byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!isWorkspace(data)) throw Error();
    if (!save(data, byId('fileError'))) return;
  } catch {
    byId('fileError').textContent = 'Choose a Northbank workspace JSON file.';
    return;
  }
  byId('files').close();
  resetDraft();
  showCurrent();
  message('Opened ' + file.name + ' · ' + work.loans.length + ' loans');
};
window.addEventListener('storage', e => {
  if (e.key !== storageKey || !e.newValue) return;
  work = JSON.parse(e.newValue);
  render();
  if (editor.open) renderBasket();
  if (picker.open) listChoices();
});
render();
