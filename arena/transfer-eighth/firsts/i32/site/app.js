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
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/([a-z])-?(?=\d)/g,'$1');
const matches = (value, query) => normalize(value).includes(normalize(query.trim()));

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

const form = byId('checkout');
const editor = byId('editor');
const search = byId('search');
const find = byId('find');
const results = byId('results');
const phone = matchMedia('(max-width: 740px)');
const partial = loan => openLoan(loan) && loan.items.some(i => i.returnedOn);
const shortSearch = matchMedia('(max-width: 510px)');
function searchHint() { search.placeholder = shortSearch.matches ? 'Name or ID' : 'Member, tool, ID or note'; }
shortSearch.addEventListener('change', searchHint);
searchHint();
const views = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial,
  returned: loan => !openLoan(loan),
  all: () => true
};
const shortDate = date => new Date(date).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC',
  year: date.slice(0,4) === work.asOf.slice(0,4) ? undefined : 'numeric'
});
function time(date) {
  const el = node('time', shortDate(date));
  el.dateTime = date;
  el.title = date;
  return el;
}

function toolLabel(container, id) {
  container.append(node('span', id, 'tag'), node('span', asset(id)?.name || 'Unavailable', 'toolName'));
}
function renderItem(loan, item) {
  const row = node('div', '', 'item');
  toolLabel(row, item.assetId);
  if (item.returnedOn) {
    row.classList.add('returned');
    const stamp = node('small','Returned');
    stamp.append(time(item.returnedOn));
    row.append(stamp);
  } else {
    const button = node('button', 'Return');
    button.setAttribute('aria-label', 'Return ' + describe(asset(item.assetId)));
    button.dataset.assetId = item.assetId;
    button.onclick = () => returnItem(loan, item);
    row.append(button);
  }
  return row;
}

function renderLoan(loan) {
  const row = node('tr');
  row.id = 'loan-' + loan.id;
  const borrower = member(loan.memberId);
  const active = openLoan(loan);
  const label = node('th', loan.id, 'loanId');
  label.scope = 'row';
  const name = node('td', borrower.name, 'member');
  name.append(node('small', borrower.id));
  const borrowed = node('td', '', 'borrowed');
  borrowed.append(time(loan.borrowedOn));
  const due = node('td', '', 'due');
  due.append(time(loan.dueOn));
  if (active && loan.dueOn <= work.asOf) {
    const late = loan.dueOn < work.asOf;
    due.append(node('small', late ? 'Overdue' : 'Today', late ? 'late' : 'today'));
  }
  const tools = node('td', '', 'tools');
  if (partial(loan)) {
    const out = loan.items.filter(i => !i.returnedOn).length;
    tools.append(node('small', 'Partially returned · ' + out + ' of ' + loan.items.length + ' out', 'progress'));
  }
  for (const item of loan.items) tools.append(renderItem(loan, item));
  row.append(label, name, borrowed, due, tools, node('td', loan.note, 'note'));
  return row;
}

function render() {
  byId('asOf').dateTime = work.asOf;
  byId('asOf').textContent = work.asOf;
  const last = work.history.at(-1);
  byId('undo').disabled = !last;
  byId('undoTarget').textContent = last ? last.assetId || last.loanId : '';
  byId('undo').title = last ? 'Undo ' + last.type + ' · ' + (last.assetId || last.loanId) + ' (Alt+Z)' : 'Nothing to undo';
  byId('view').value = view;
  const filtered = work.loans.filter(loan => {
    const terms = [loan.id, describe(member(loan.memberId)), loan.note, ...loan.items.map(i => describe(asset(i.assetId)))];
    return matches(terms.join(' '), search.value);
  });
  document.querySelectorAll('[data-view]').forEach((button, index) => {
    const key = button.dataset.view;
    button.setAttribute('aria-pressed', key === view);
    const count = filtered.filter(views[key]).length;
    let badge = button.querySelector('.count');
    if (!badge) {
      badge = node('span','','count');
      button.append(badge);
    }
    badge.textContent = count;
    const option = byId('view').options[index];
    option.textContent = button.firstChild.textContent + ' (' + count + ')';
  });
  const rows = byId('loans');
  rows.replaceChildren(...filtered.filter(views[view]).map(renderLoan));
  byId('empty').hidden = Boolean(rows.children.length);
  rows.closest('table').hidden = !rows.children.length;
}

function showAllMatches(status) {
  view = status;
  search.value = '';
}
function status(message, error = false) {
  byId('message').textContent = message;
  byId('message').classList.toggle('late', error);
}
function save(next, errorAt = byId('message')) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    errorAt.textContent = 'Could not save locally. Free space and try again.';
    return false;
  }
  work = next;
  return true;
}
function setView(value) {
  view = value;
  status('');
  render();
  window.scrollTo(0,0);
}
search.oninput = () => { status(''); render(); };
byId('view').onchange = e => setView(e.target.value);
byId('clearFilters').onclick = () => {
  search.value = '';
  setView('all');
  search.focus();
};
document.querySelectorAll('[data-view]').forEach(button => {
  button.onclick = () => setView(button.dataset.view);
});
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

function returnItem(loan, item) {
  const id = item.assetId;
  const next = structuredClone(work);
  next.loans.find(l => l.id === loan.id).items.find(i => i.assetId === id).returnedOn = work.asOf;
  next.history.push({type: 'return', loanId: loan.id, assetId: id});
  if (!save(next)) return;
  const saved = work.loans.find(l => l.id === loan.id);
  const out = saved.items.filter(i => !i.returnedOn).length;
  status(id + ' returned · ' + loan.id + (out ? ' · ' + out + ' still out' : ' complete'));
  render();
  const remaining = byId('loan-' + loan.id)?.querySelector('button');
  (remaining || byId('undo')).focus({preventScroll: true});
}

byId('undo').onclick = () => {
  const next = structuredClone(work);
  const last = next.history.pop();
  if (!last) return;
  const index = next.loans.findIndex(loan => loan.id === last.loanId);
  if (last.type === 'checkout') {
    next.loans.splice(index, 1);
  } else {
    if (onLoan(last.assetId)) {
      status(last.assetId + ' is already out on another loan.', true);
      return;
    }
    next.loans[index].items.find(item => item.assetId === last.assetId).returnedOn = null;
  }
  if (!save(next)) return;
  status('Undid ' + last.type + ' · ' + [last.loanId,last.assetId].filter(Boolean).join(' · '));
  render();
  if (last.type === 'return') {
    if (!byId('loan-' + last.loanId)) {
      showAllMatches('current');
      render();
    }
    const restored = byId('loan-' + last.loanId);
    const button = [...restored.querySelectorAll('button')].find(b => b.dataset.assetId === last.assetId);
    button?.focus({preventScroll: true});
    button?.scrollIntoView({block:'nearest'});
  } else {
    byId('newLoan').focus();
  }
};

// The catalog and the review share one draft, even across viewport changes.
const draft = {};
const toolCount = count => count + (count === 1 ? ' tool' : ' tools');
const reviewing = () => !phone.matches || draft.stage === 'review';

function updateBasket() {
  const count = draft.ids.length;
  const selected = draft.memberId && member(draft.memberId);
  const borrower = byId('member');
  borrower.replaceChildren();
  if (selected) {
    borrower.append(node('strong', selected.name), node('span', selected.id, 'hint'), node('span','Change','change'));
  } else {
    borrower.textContent = 'No member selected';
  }
  borrower.disabled = draft.stage === 'member';
  borrower.title = selected ? 'Change member' : 'Choose a member';
  byId('basketTitle').textContent = count ? 'Basket · ' + toolCount(count) : 'Basket';
  const basket = byId('basket');
  basket.replaceChildren();
  for (const id of draft.ids) {
    const item = node('div','','item');
    toolLabel(item,id);
    const remove = node('button', '×', 'remove');
    remove.type = 'button';
    remove.title = 'Remove ' + describe(asset(id));
    remove.setAttribute('aria-label', remove.title);
    remove.onclick = () => {
      const position = draft.ids.indexOf(id);
      toggleTool(id);
      const buttons = basket.querySelectorAll('button');
      (buttons[position] || buttons[buttons.length-1] || (phone.matches ? byId('asset') : find)).focus();
    };
    item.append(remove);
    basket.append(item);
  }
  if (!count) basket.append(node('p', draft.memberId ? 'Select tools to add them here.' : 'No tools selected.', 'hint'));
  byId('review').textContent = count ? 'Review ' + toolCount(count) : 'Select tools to review';
  byId('review').disabled = !count;
  byId('submitLoan').textContent = count ? 'Check out ' + toolCount(count) : 'Check out';
  byId('submitLoan').disabled = !(selected && count && draft.stage !== 'member' && reviewing());
}

function updateToolButton(button,id) {
  const chosen = draft.ids.includes(id);
  button.setAttribute('aria-pressed', chosen);
  button.title = (chosen ? 'Remove ' : 'Add ') + id + ' ' + asset(id).name;
}

function toggleTool(id) {
  const index = draft.ids.indexOf(id);
  if (index >= 0) draft.ids.splice(index, 1);
  else if (asset(id) && !onLoan(id)) draft.ids.push(id);
  byId('editError').textContent = '';
  updateBasket();
  const button = [...results.children].find(button => button.dataset.id === id);
  if (button && !button.disabled) updateToolButton(button,id);
}

function findOptions() {
  const isTool = draft.stage !== 'member';
  const options = isTool ? work.assets : [...work.members].sort((a,b) => a.name.localeCompare(b.name));
  results.replaceChildren();
  for (const entry of options) {
    if (!matches(describe(entry), find.value)) continue;
    const button = node('button');
    button.type = 'button';
    button.dataset.id = entry.id;
    if (isTool) {
      button.className = 'toolOption';
      toolLabel(button,entry.id);
      const loan = onLoan(entry.id);
      if (loan) {
        button.disabled = true;
        button.append(node('small', 'On loan · ' + loan.memberId + ' · Due ' + shortDate(loan.dueOn)));
      } else {
        const mark = node('span','','mark');
        mark.setAttribute('aria-hidden','true');
        button.append(mark);
        updateToolButton(button,entry.id);
        button.onclick = e => {
          toggleTool(entry.id);
          if (e.detail === 0 || results.children.length === 1) {
            find.focus();
            find.select();
          }
        };
      }
    } else {
      button.className = 'memberOption';
      button.append(node('span',entry.name), node('span',entry.id,'hint'));
      if (draft.memberId === entry.id) button.setAttribute('aria-pressed','true');
      button.onclick = () => {
        draft.memberId = entry.id;
        choose(draft.returnTo || 'tools');
      };
    }
    button.tabIndex = results.querySelector('button:enabled') ? -1 : 0;
    results.append(button);
  }
  if (!results.children.length) results.append(node('p','No matches. Try a name or ID.','hint'));
  results.scrollTop = 0;
}

function layoutEditor() {
  const pickingMember = draft.stage === 'member';
  form.dataset.stage = draft.stage;
  byId('pickTitle').textContent = pickingMember ? 'Choose member' : 'Choose tools';
  byId('editTitle').textContent = !phone.matches ? 'New loan' : draft.stage === 'review' ? 'Review loan' : byId('pickTitle').textContent;
  byId('back').hidden = !(pickingMember && draft.memberId);
  find.placeholder = pickingMember ? 'Member name or ID' : 'Tool name or asset ID';
  find.setAttribute('aria-label',find.placeholder);
  updateBasket();
}
function choose(stage) {
  if (draft.stage === 'tools' && stage === 'member') {
    draft.catalog = {query: find.value, top: results.scrollTop};
  }
  if (stage === 'member') draft.returnTo = draft.stage;
  draft.stage = stage;
  layoutEditor();
  const returning = stage === 'tools' && draft.catalog;
  find.value = returning ? draft.catalog.query : '';
  findOptions();
  if (returning) {
    results.scrollTop = draft.catalog.top;
    draft.catalog = null;
  }
  byId('summary').scrollTop = 0;
  if (editor.open) {
    if (stage === 'review') byId('member').focus({preventScroll:true});
    else { find.focus(); find.select(); }
  }
}
phone.addEventListener('change', () => {
  if (!editor.open) return;
  if (!phone.matches && draft.stage === 'review') draft.stage = 'tools';
  layoutEditor();
});

find.oninput = findOptions;
find.onkeydown = event => {
  if (event.isComposing) return;
  if (!['Enter','ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const options = results.querySelectorAll('button:enabled');
  if (event.key === 'Enter' && options.length === 1) options[0].click();
  else options[0]?.focus();
};
results.onfocusin = event => {
  for (const option of results.querySelectorAll('button')) option.tabIndex = option === event.target ? 0 : -1;
};
results.onkeydown = event => {
  if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const options = [...results.querySelectorAll('button:enabled')];
  const dest = options.indexOf(event.target) + (event.key === 'ArrowUp' ? -1 : 1);
  (dest < 0 ? find : options[dest])?.focus();
};
byId('member').onclick = () => choose('member');
byId('asset').onclick = () => choose('tools');
byId('back').onclick = () => choose(draft.returnTo);
byId('review').onclick = () => choose('review');
byId('newLoan').onclick = () => {
  form.reset();
  Object.assign(draft, {memberId: null, ids: [], stage: null, catalog: null});
  byId('editError').textContent = '';
  const borrowed = byId('borrowed');
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput = () => { byId('due').min = borrowed.value; };
  borrowed.oninput();
  const due = new Date(work.asOf);
  due.setUTCDate(due.getUTCDate() + 7);
  byId('due').value = due.toISOString().slice(0, 10);
  choose('member');
  editor.showModal();
  find.focus();
};
document.addEventListener('keydown', event => {
  if (event.isComposing || event.repeat) return;
  if (editor.open && (event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    if (!byId('submitLoan').disabled) form.requestSubmit();
    else if (draft.stage === 'tools' && !byId('review').disabled) choose('review');
  }
  if (event.altKey && !event.ctrlKey && !event.metaKey && !document.querySelector('dialog[open]')) {
    if (event.code === 'KeyN') { event.preventDefault(); byId('newLoan').click(); }
    if (event.code === 'KeyZ') { event.preventDefault(); byId('undo').click(); }
  }
});

form.onsubmit = event => {
  event.preventDefault();
  const error = byId('editError');
  if (!editor.open || !reviewing() || draft.stage === 'member' || !form.reportValidity()) return;
  if (!member(draft.memberId) || !draft.ids.length || new Set(draft.ids).size !== draft.ids.length) {
    error.textContent = 'Choose a member and at least one tool.';
    return;
  }
  const unavailable = draft.ids.find(id => !asset(id) || onLoan(id));
  if (unavailable) {
    error.textContent = unavailable + ' is unavailable. Remove it from the basket.';
    return;
  }
  const number = 1 + Math.max(0, ...work.loans.map(loan => Number(loan.id.slice(2)) || 0));
  const loan = {
    id: 'L-' + String(number).padStart(3, '0'),
    memberId: draft.memberId,
    borrowedOn: byId('borrowed').value,
    dueOn: byId('due').value,
    note: byId('note').value,
    items: draft.ids.map(assetId => ({assetId, returnedOn: null}))
  };
  const next = structuredClone(work);
  next.loans.unshift(loan);
  next.history.push({type:'checkout', loanId:loan.id});
  if (!save(next,error)) return;
  editor.close();
  showAllMatches('current');
  render();
  status(loan.id + ' · ' + toolCount(loan.items.length) + ' checked out to ' + describe(member(loan.memberId)));
  window.scrollTo(0,0);
  byId('newLoan').focus({preventScroll:true});
};

window.addEventListener('storage', event => {
  if (event.key !== storageKey || !event.newValue) return;
  work = JSON.parse(event.newValue);
  render();
  if (editor.open) {
    if (draft.memberId && !member(draft.memberId)) {
      draft.memberId = null;
      choose('member');
    }
    byId('borrowed').max = work.asOf;
    findOptions();
    updateBasket();
    byId('editError').textContent = 'Loans changed in another tab. Review your basket.';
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

byId('filesButton').onclick = () => {
  byId('fileError').textContent = '';
  byId('totals').textContent = work.loans.length + ' loans · ' + work.loans.reduce((n,l) => n+l.items.length,0) + ' loan items · All statuses';
  byId('files').showModal();
};
byId('exportWork').onclick = () => download('northbank.json', JSON.stringify(work, null, 2), 'application/json');
byId('exportRows').onclick = () => download('loan-items.csv', csv(), 'text/csv;charset=utf-8');
byId('importWork').onclick = () => byId('upload').click();

function validWorkspace(data) {
  const hasDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
    && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
  if (!hasDate(data.asOf) || ![data.assets, data.members, data.loans, data.history].every(Array.isArray)) return false;
  for (const list of [data.assets, data.members, data.loans]) {
    if (!list.every(o => typeof o.id === 'string' && o.id) || new Set(list.map(o => o.id)).size !== list.length) return false;
  }
  if (![...data.members,...data.assets].every(o => typeof o.name === 'string')) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || !hasDate(loan.borrowedOn) || !hasDate(loan.dueOn)
      || loan.borrowedOn > data.asOf || loan.dueOn < loan.borrowedOn || typeof loan.note !== 'string'
      || !Array.isArray(loan.items) || !loan.items.length) return false;
    const ids = new Set();
    for (const item of loan.items) {
      if (!data.assets.some(a => a.id === item.assetId) || ids.has(item.assetId)) return false;
      ids.add(item.assetId);
      if (item.returnedOn !== null) {
        if (!hasDate(item.returnedOn)) return false;
      } else {
        if (out.has(item.assetId)) return false;
        out.add(item.assetId);
      }
    }
  }
  return data.history.every(event => {
    const loan = data.loans.find(l => l.id === event.loanId);
    return loan && (event.type === 'checkout' || (event.type === 'return' && loan.items.some(i => i.assetId === event.assetId && i.returnedOn)));
  });
}

byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!validWorkspace(data)) throw Error();
  } catch {
    byId('fileError').textContent = 'Choose a valid Northbank workspace JSON file. Your loans are unchanged.';
    return;
  }
  if (!save(data,byId('fileError'))) return;
  byId('files').close();
  showAllMatches('current');
  render();
  status('Opened ' + file.name + ' · ' + work.loans.length + ' loans');
  window.scrollTo(0,0);
};
render();
