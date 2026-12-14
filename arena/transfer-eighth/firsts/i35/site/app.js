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
const normalize = value => value.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase();
const matches = (value, query) => normalize(query).trim().split(/\s+/).every(term => normalize(value).includes(term));
const countTools = n => n + (n === 1 ? ' tool' : ' tools');
const formatter = new Intl.DateTimeFormat('en-US', {timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}
function time(date) {
  const el = node('time', formatter.format(new Date(date)));
  el.dateTime = date;
  return el;
}
function button(name, action, cls) {
  const b = node('button', name, cls);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function tag(id) {
  return node('span', id, 'tag');
}
function toolLabel(entry) {
  const label = node('span', '', 'toolLabel');
  label.append(toolArt(entry), node('span',entry.name), tag(entry.id));
  return label;
}

document.querySelectorAll('[data-icon]').forEach(el => el.prepend(icon(el.dataset.icon)));

// Each open loan can independently be partial and overdue.
const filters = {
  current: openLoan,
  overdue: loan => openLoan(loan) && loan.dueOn < work.asOf,
  partial: loan => openLoan(loan) && loan.items.some(i => i.returnedOn),
  returned: loan => !openLoan(loan),
  all: () => true
};
const tabs = [...document.querySelectorAll('[data-view]')];
for (const tab of tabs) {
  const key = tab.dataset.view;
  tab.onclick = () => changeView(key);
  byId('status').add(new Option(tab.textContent,key));
  tab.append(node('span','','count'));
}
byId('status').onchange = event => changeView(event.target.value);
byId('search').oninput = () => changeView(view);
byId('clear').onclick = () => {
  byId('search').value = '';
  changeView('all');
  byId('search').focus();
};
function changeView(next) {
  view = next;
  byId('message').textContent = '';
  render();
}
function searchMatch(loan) {
  const terms = [loan.id,describe(member(loan.memberId)),loan.note,...loan.items.map(i => describe(asset(i.assetId)))];
  return matches(terms.join(' '), byId('search').value);
}
function historyLabel(action) {
  if (!action) return '';
  return action.type === 'checkout' ? 'checkout ' + action.loanId : 'return ' + action.assetId;
}
function renderItem(loan, item) {
  const entry = asset(item.assetId);
  const row = node('div', '', 'item');
  row.dataset.asset = entry.id;
  row.append(toolLabel(entry));
  if (item.returnedOn) {
    const status = node('div', '', 'returned');
    const label = node('span','Returned');
    label.prepend(icon('check'));
    status.append(label, time(item.returnedOn));
    row.append(status);
  } else {
    const giveBack = button('Return', () => returnItem(loan, item), 'giveBack');
    giveBack.setAttribute('aria-label', 'Return ' + describe(entry) + ' · ' + loan.id);
    row.append(giveBack);
  }
  return row;
}
function renderLoan(loan) {
  const row = node('article','', 'loan');
  row.dataset.loan = loan.id;
  const person = member(loan.memberId);
  const name = node('div','','person');
  name.append(node('h2',person.name),node('span',person.id,'code'));
  const current = openLoan(loan);
  const order = node('div','','order');
  const ref = node('span',loan.id,'code');
  const state = current ? filters.partial(loan) ? 'Partial' : 'Open' : 'Completed';
  order.append(ref,node('span',state,'state '+state.toLowerCase()));
  const dates = node('div','','loanDates');
  const due = node('div','','due');
  due.append(node('span','Due ','phone'),time(loan.dueOn));
  const out = node('div','Out ','out');
  out.append(time(loan.borrowedOn));
  dates.append(due, out);
  if (current && loan.dueOn <= work.asOf) {
    const late = loan.dueOn < work.asOf;
    const flag = node('span',late?'Overdue':'Due today',late?'flag late':'flag today');
    flag.prepend(icon('late'));
    dates.append(flag);
  }
  const tools = node('div','','tools');
  for (const item of loan.items) tools.append(renderItem(loan,item));
  row.append(name,order,dates,node('p',loan.note,'note'),tools);
  return row;
}
function render() {
  const clock = byId('asOf');
  clock.dateTime = work.asOf;
  clock.textContent = time(work.asOf).textContent;
  const undo = byId('undo'), redo = byId('redo');
  const last = work.history.at(-1);
  undo.disabled = !last;
  undo.title = ('Undo ' + historyLabel(last)).trim();
  redo.hidden = !work.redo?.length;
  redo.title = 'Redo ' + historyLabel(work.redo?.at(-1));
  redo.setAttribute('aria-label',redo.title);
  const matches = work.loans.filter(searchMatch);
  tabs.forEach(tab => {
    const key = tab.dataset.view;
    tab.setAttribute('aria-pressed', key === view);
    tab.lastElementChild.textContent = matches.filter(filters[key]).length;
  });
  byId('status').value = view;
  const visible = matches.filter(filters[view]);
  byId('loans').replaceChildren(...visible.map(renderLoan));
  byId('empty').hidden = visible.length > 0;
}
function save(next, message, error = byId('message')) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    error.textContent = 'Could not save locally. Free some browser storage and try again.';
    return false;
  }
  work = next;
  byId('message').textContent = message + ' Saved locally.';
  return true;
}
function record(next, action, message, error) {
  next.history.push(action);
  delete next.redo;
  return save(next,message,error);
}
function reveal() {
  view = 'current';
  byId('search').value = '';
  render();
  window.scrollTo(0,0);
}
function focusTool(id) {
  const control = [...document.querySelectorAll('.item')].find(row => row.dataset.asset === id && row.querySelector('button'))?.querySelector('button');
  (control || byId('newLoan')).focus({preventScroll:true});
  if (control) control.scrollIntoView({block:'nearest'});
}
function returnItem(loan,item) {
  if (item.returnedOn) return;
  const next = structuredClone(work);
  const changed = next.loans.find(l => l.id === loan.id);
  changed.items.find(i => i.assetId === item.assetId).returnedOn = work.asOf;
  const remaining = changed.items.filter(i => !i.returnedOn);
  const message = item.assetId + ' returned · ' + loan.id + (remaining.length ? ' · '+remaining.length+' still out.' : ' completed.');
  if (!record(next,{type:'return',loanId:loan.id,assetId:item.assetId},message)) return;
  render();
  if (remaining.length && filters[view](changed)) {
    focusTool(remaining[0].assetId);
  } else {
    byId('undo').focus();
  }
}
function moveHistory(redo) {
  const next = structuredClone(work);
  const action = (redo ? next.redo : next.history)?.pop();
  if (!action) return;
  const index = next.loans.findIndex(l => l.id === action.loanId);
  const entry = {...action};
  let target;
  if (action.type === 'checkout') {
    if (redo) {
      if (!action.loan || index !== -1 || action.loan.items.some(i => onLoan(i.assetId))) return;
      next.loans.splice(action.index,0,action.loan);
      delete entry.loan;
      delete entry.index;
    } else {
      if (index < 0) return;
      entry.index = index;
      entry.loan = next.loans.splice(index,1)[0];
    }
  } else if (action.type === 'return') {
    const item = next.loans[index]?.items.find(i => i.assetId === action.assetId);
    if (!item || (!redo && onLoan(item.assetId))) return;
    if (redo) {
      item.returnedOn = action.returnedOn;
      delete entry.returnedOn;
    } else {
      entry.returnedOn = item.returnedOn;
      item.returnedOn = null;
      target = item.assetId;
    }
  } else return;
  if (redo) {
    next.history.push(entry);
    if (!next.redo.length) delete next.redo;
  } else {
    (next.redo ||= []).push(entry);
  }
  if (!save(next,(redo ? 'Redid ' : 'Undid ') + historyLabel(action) + '.')) return;
  const affected = work.loans.find(l => l.id === action.loanId);
  if (affected && !filters[view](affected)) view = openLoan(affected)?'current':'returned';
  if (affected && !searchMatch(affected)) byId('search').value = '';
  if (!affected && !work.loans.some(l => filters[view](l) && searchMatch(l))) {
    byId('search').value = '';
    view = 'current';
  }
  render();
  if (target) focusTool(target);
  else (redo && work.redo?.length ? byId('redo') : byId('newLoan')).focus();
}
byId('undo').onclick = () => moveHistory(false);
byId('redo').onclick = () => moveHistory(true);
document.addEventListener('keydown', event => {
  if (event.isComposing || event.target.matches('input,textarea,select') || document.querySelector('dialog[open]')) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    moveHistory(event.shiftKey);
  } else if (event.key === '/') {
    event.preventDefault();
    byId('search').focus();
    byId('search').select();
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


// Keep the same date and text controls while changing borrower or basket.
const editor = byId('editor'), form = byId('checkout');
const find = byId('find'), results = byId('results');
const due = byId('due'), borrowed = byId('borrowed'), note = byId('note');
const small = matchMedia('(max-width: 760px)');
let borrower, copies, returnTo, toolQuery, toolScroll;
const pickingMember = () => editor.dataset.mode === 'member';
function adjustLayout() {
  byId('search').placeholder = small.matches ? 'Search loans' : 'Tool, member, ID or note';
  if (small.matches && editor.dataset.mode === 'review') {
    byId('cancel').before(byId('member'));
  } else {
    form.querySelector('.ticket').prepend(byId('member'));
  }
}
small.addEventListener('change',adjustLayout);
adjustLayout();

function searchPrompt() {
  adjustLayout();
  const people = pickingMember();
  byId('pickTitle').textContent = people ? 'Choose a member' : 'Tools';
  byId('back').hidden = !people || !borrower;
  const prompt = people ? 'Member name or ID' : 'Tool name or asset ID';
  find.placeholder = prompt;
  find.setAttribute('aria-label',prompt);
}
function rememberSearch() {
  if (editor.dataset.mode === 'tools') {
    toolQuery = find.value;
    toolScroll = results.scrollTop;
  }
}
function pickMember() {
  rememberSearch();
  returnTo = editor.dataset.mode === 'review' ? 'review' : 'tools';
  editor.dataset.mode = 'member';
  searchPrompt();
  find.value = '';
  renderResults();
  find.focus();
}
function pickTools() {
  editor.dataset.mode = 'tools';
  searchPrompt();
  find.value = toolQuery;
  renderBasket();
  renderResults();
  results.scrollTop = toolScroll;
  find.focus();
  find.select();
}
function review() {
  rememberSearch();
  editor.dataset.mode = 'review';
  adjustLayout();
  renderBasket();
  byId('member').focus();
}
function resume() {
  if (returnTo === 'review' && small.matches) review();
  else pickTools();
}
function selectMember(entry) {
  borrower = entry.id;
  byId('changes').textContent = describe(entry) + ' selected.';
  resume();
}
function labelMember(id) {
  const entry = member(borrower);
  const b = byId(id);
  b.replaceChildren(node('strong',entry.name),node('span',entry.id,'code'),node('span','Change','change'));
  b.lastElementChild.append(node('span',' member','sr'));
}
function renderBasket() {
  if (!borrower || !member(borrower)) return;
  labelMember('member');
  labelMember('pickedMember');
  const selected = [...copies];
  byId('tags').replaceChildren(...selected.map(tag));
  byId('review').disabled = !selected.length;
  byId('review').textContent = selected.length ? 'Review '+countTools(selected.length) : 'Review basket';
  byId('basketTitle').textContent = 'Basket · '+selected.length;
  const basket = byId('basket');
  basket.replaceChildren();
  for (const [i,id] of selected.entries()) {
    const entry = asset(id);
    const row = node('div','','item');
    const remove = button('',() => {
      toggleTool(id);
      const buttons = basket.querySelectorAll('button');
      (buttons[Math.min(i,buttons.length-1)] || byId('asset')).focus();
    },'remove');
    remove.setAttribute('aria-label','Remove '+describe(entry));
    remove.append(icon('remove'));
    row.append(toolLabel(entry),remove);
    basket.append(row);
  }
  if (!selected.length) basket.append(node('p','Choose at least one available tool.','emptyBasket'));
  byId('submitLoan').disabled = !selected.length || selected.some(id => onLoan(id));
  byId('submitLoan').textContent = selected.length ? 'Check out '+countTools(selected.length) : 'Check out';
}
function markChoice(b) {
  const selected = copies.has(b.dataset.id);
  b.setAttribute('aria-pressed',String(selected));
  b.lastElementChild.replaceChildren(icon(selected?'check':'plus'));
}
function toggleTool(id) {
  const remove = copies.has(id);
  if (remove) copies.delete(id);
  else if (asset(id) && !onLoan(id)) copies.add(id);
  else return;
  const changed = [...results.children].find(b => b.dataset.id === id);
  if (changed && !changed.disabled) markChoice(changed);
  byId('changes').textContent = id + (remove?' removed. ':' added. ') + countTools(copies.size) + ' in basket.';
  byId('loanError').textContent = '';
  renderBasket();
}
function renderResults() {
  const people = pickingMember();
  const choices = (people ? work.members : work.assets).filter(entry => matches(describe(entry),find.value));
  results.replaceChildren();
  for (const entry of choices) {
    const b = button('',() => {
      if (people) selectMember(entry);
      else toggleTool(entry.id);
    },'choice');
    b.dataset.id = entry.id;
    if (people) {
      b.append(node('span',entry.name),node('span',entry.id,'code'),icon(borrower === entry.id ? 'check' : 'next'));
    } else {
      const loan = onLoan(entry.id);
      b.append(toolLabel(entry));
      if (loan) {
        b.disabled = true;
        b.append(node('span','On loan · '+loan.memberId+' · Due '+time(loan.dueOn).textContent,'unavailable'));
      } else {
        b.append(node('span','','tick'));
        markChoice(b);
      }
    }
    b.tabIndex = -1;
    results.append(b);
  }
  const first = results.querySelector('button:enabled');
  if (first) first.tabIndex = 0;
  if (!choices.length) results.append(node('p','No matches. Try another name or ID.','noResults'));
  results.scrollTop = 0;
}
find.oninput = renderResults;
find.onfocus = () => find.select();
function stepResult(event) {
  if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
  const choices = [...results.querySelectorAll('button:enabled')];
  const index = choices.indexOf(event.target);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const pos = index + (event.key === 'ArrowDown' ? 1 : -1);
    if (pos < 0) find.focus();
    else choices[Math.min(pos,choices.length-1)]?.focus();
  } else if (event.key === 'Enter' && event.target === find) {
    event.preventDefault();
    if (!pickingMember() && !find.value && copies.size) {
      if (small.matches) review();
      else due.focus();
    } else if (choices.length === 1) {
      const tool = !pickingMember();
      choices[0].click();
      if (tool) {
        find.value = '';
        renderResults();
      }
    } else choices[0]?.focus();
  } else if (index >= 0 && event.key === 'Enter' && !pickingMember()) {
    event.preventDefault();
    choices[index].click();
    find.focus();
    find.select();
  }
}
results.onkeydown = find.onkeydown = stepResult;
byId('member').onclick = byId('pickedMember').onclick = pickMember;
byId('back').onclick = resume;
byId('asset').onclick = () => {
  if (editor.dataset.mode === 'tools') {
    find.focus();
    find.select();
  } else pickTools();
};
byId('review').onclick = review;
byId('cancel').onclick = () => editor.close();
editor.oncancel = event => {
  if (pickingMember() && borrower) {
    event.preventDefault();
    resume();
  } else if (editor.dataset.mode === 'review') {
    event.preventDefault();
    pickTools();
  }
};
borrowed.oninput = () => { due.min = borrowed.value; };
byId('newLoan').onclick = () => {
  form.reset();
  borrower = null;
  copies = new Set();
  toolQuery = '';
  toolScroll = 0;
  editor.dataset.mode = 'member';
  byId('loanError').textContent = byId('changes').textContent = '';
  byId('submitLoan').disabled = true;
  borrowed.max = borrowed.value = work.asOf;
  borrowed.oninput();
  const nextWeek = new Date(work.asOf);
  nextWeek.setUTCDate(nextWeek.getUTCDate()+7);
  due.value = nextWeek.toISOString().slice(0,10);
  pickMember();
  editor.showModal();
  find.focus();
};
function nextLoanId() {
  const n = work.loans.reduce((max,l) => /^L-\d+$/.test(l.id) ? Math.max(max,Number(l.id.slice(2))) : max,0);
  return 'L-'+String(n+1).padStart(3,'0');
}
// Another desk tab may have checked out a copy since the basket was opened.
window.addEventListener('storage', event => {
  if (event.key !== storageKey || !event.newValue || editor.open) return;
  work = JSON.parse(event.newValue);
  byId('message').textContent = '';
  render();
});
editor.addEventListener('close', () => {
  const current = localStorage.getItem(storageKey);
  if (current && current !== JSON.stringify(work)) {
    work = JSON.parse(current);
    render();
  }
});
form.onsubmit = event => {
  event.preventDefault();
  if (navigator.locks) navigator.locks.request(storageKey, commitLoan);
  else commitLoan();
};
function commitLoan() {
  const error = byId('loanError');
  const ids = [...copies];
  if (!editor.open || !member(borrower) || !ids.length || !form.reportValidity()) return;
  const library = JSON.parse(localStorage.getItem(storageKey)) || work;
  const replaced = !library.members.some(m => m.id === borrower) ||
    ids.some(id => !library.assets.some(a => a.id === id));
  if (replaced) {
    error.textContent = 'Workspace replaced in another tab. Cancel and choose from the new library.';
    return;
  }
  work = library;
  if (borrowed.value > work.asOf || due.value < borrowed.value) {
    error.textContent = 'Choose a due date on or after the borrowed date.';
    return;
  }
  const blocked = ids.find(id => !asset(id) || onLoan(id));
  if (blocked) {
    render();
    renderResults();
    renderBasket();
    error.textContent = blocked+' is now on loan. Remove it to continue.';
    return;
  }
  const loan = {
    id: nextLoanId(),memberId:borrower,borrowedOn:borrowed.value,dueOn:due.value,note:note.value,
    items:ids.map(assetId => ({assetId,returnedOn:null}))
  };
  const next = structuredClone(work);
  next.loans.unshift(loan);
  const message = loan.id+' · '+countTools(ids.length)+' checked out to '+describe(member(borrower))+'.';
  if (!record(next,{type:'checkout',loanId:loan.id},message,error)) return;
  editor.close();
  reveal();
  byId('newLoan').focus();
}

byId('filesButton').onclick = () => {
  byId('fileError').textContent = '';
  byId('scope').textContent = 'All '+work.loans.length+' loans · '+work.loans.reduce((n,l)=>n+l.items.length,0)+' loan items';
  byId('files').showModal();
};
byId('files').querySelector('[data-close]').onclick = () => byId('files').close();
byId('exportWork').onclick = () => download('northbank.json', JSON.stringify(work,null,2),'application/json');
byId('exportRows').onclick = () => download('loan-items.csv',csv(),'text/csv;charset=utf-8');
byId('importWork').onclick = () => byId('upload').click();
function validWorkspace(data) {
  if (![data.assets,data.members,data.loans,data.history].every(Array.isArray)) return false;
  const day = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s));
  const named = list => list.every(e => typeof e.id === 'string' && typeof e.name === 'string');
  if (!day(data.asOf) || !named(data.assets) || !named(data.members)) return false;
  const out = new Set();
  for (const loan of data.loans) {
    if (!data.members.some(m => m.id === loan.memberId) || typeof loan.id !== 'string' ||
        !day(loan.dueOn) || !day(loan.borrowedOn) || typeof loan.note !== 'string' ||
        !Array.isArray(loan.items) || !loan.items.length) return false;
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
  return true;
}
byId('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  const error = byId('fileError');
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!validWorkspace(data)) throw Error();
  } catch {
    error.textContent = 'Choose a Northbank workspace JSON file with valid loans.';
    return;
  }
  if (!save(data,'Opened '+file.name+'.',error)) return;
  byId('files').close();
  reveal();
};

render();
