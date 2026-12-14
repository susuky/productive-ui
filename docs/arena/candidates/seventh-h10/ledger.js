'use strict';

const $ = selector => document.querySelector(selector);
const icon = name => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const escapeHTML = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = cents => currency.format(cents / 100);
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const compact = matchMedia('(max-width: 950px)');
const receipt = { items: 'receipts', key: 'receiptId', who: 'payer', what: 'reference', when: 'received', title: 'Receipts', balance: 'Available', button: $('#pickReceipt'), icon: 'receipt' };
const invoice = { items: 'invoices', key: 'invoiceId', who: 'client', what: 'project', when: 'due', title: 'Invoices', balance: 'Owed', button: $('#pickInvoice'), icon: 'invoice' };
const sides = [receipt, invoice];
const picker = $('#picker');
const amount = $('#amount');
const error = $('#error');
let ledger, storageKey, workspace, remaining, undoStack, activeList, timer;

function clearNotice() {
  clearTimeout(timer);
  $('#notice').hidden = true;
  $('#localMobile').textContent = $('#local').textContent;
}

function notice(message, bad = false, brief = '') {
  clearNotice();
  if (compact.matches && brief) {
    $('#localMobile').textContent = brief;
    timer = setTimeout(clearNotice, 2700);
    return;
  }
  const box = $('#notice');
  box.classList.toggle('bad', bad);
  box.textContent = message;
  box.hidden = false;
  timer = setTimeout(() => { box.hidden = true; }, bad ? 5200 : 2800);
}

function cents(text) {
  const value = text.trim();
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(value)) return null;
  const [units, fraction = ''] = value.split('.');
  const result = Number(units) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(result) ? result : null;
}

// Replaying the journal gives both the balances and the undo stack, including after a handoff.
function sameMatch(a, b) {
  return a && b && a.receiptId === b.receiptId && a.invoiceId === b.invoiceId && a.amountCents === b.amountCents;
}

function replay(data) {
  const rows = [], stack = [];
  const balances = new Map([...data.receipts, ...data.invoices].map(item => [item.id, item.amountCents]));
  function apply(event, reverse) {
    const { receiptId, invoiceId, amountCents } = event;
    const add = event.type === 'allocate';
    const index = add ? rows.length - Number(reverse) : event.index;
    if (add !== reverse) {
      if (!Number.isSafeInteger(amountCents) || amountCents <= 0 ||
          !data.receipts.some(r => r.id === receiptId) || !data.invoices.some(i => i.id === invoiceId) ||
          amountCents > balances.get(receiptId) || amountCents > balances.get(invoiceId) ||
          !Number.isInteger(index) || index < 0 || index > rows.length) throw Error('Invalid allocation');
      rows.splice(index, 0, { receiptId, invoiceId, amountCents });
    } else {
      if (!sameMatch(rows[index], event)) throw Error('Missing allocation');
      rows.splice(index, 1);
    }
    const delta = add !== reverse ? -amountCents : amountCents;
    for (const id of [receiptId, invoiceId]) balances.set(id, balances.get(id) + delta);
  }
  for (const action of data.history) {
    if (action.type === 'undo' && stack.length) {
      apply(stack.pop(), true);
    } else if (action.type === 'allocate' || action.type === 'remove') {
      apply(action, false);
      stack.push(action);
    } else {
      throw Error('Unknown action');
    }
  }
  return { rows, stack, balances };
}

function loadWorkspace(data) {
  if (data.ledgerId !== ledger.ledgerId || data.currency !== 'USD' || data.unit !== 'cent' ||
      !Array.isArray(data.history) || !Array.isArray(data.allocations)) throw Error('Wrong workspace');
  for (const side of sides) {
    const records = data[side.items];
    if (!Array.isArray(records) || records.length !== ledger[side.items].length ||
        !ledger[side.items].every(original => records.some(row =>
          row.id === original.id && row.amountCents === original.amountCents &&
          typeof row[side.who] === 'string' && typeof row[side.what] === 'string' &&
          Number.isFinite(Date.parse(row[side.when]))))) throw Error('Missing records');
  }
  const state = replay(data);
  if (data.allocations.length !== state.rows.length || !data.allocations.every((a, i) => sameMatch(a, state.rows[i]))) {
    throw Error('History does not match allocations');
  }
  return state;
}

function useWorkspace(data, state) {
  workspace = data;
  remaining = state.balances;
  undoStack = state.stack;
  $('#undo').disabled = !undoStack.length;
  const status = localSave(data) ? 'Saved locally' : 'Save JSON';
  $('#local').innerHTML = (status === 'Saved locally' ? icon('check') : '') + status;
  $('#localMobile').textContent = status;
  draw();
}
function localSave(data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function act(event) {
  const next = { ...workspace, history: [...workspace.history, event] };
  const state = replay(next);
  next.allocations = state.rows;
  amount.value = '';
  resetError();
  useWorkspace(next, state);
}

function fold(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function present(side) {
  const root = side.list;
  const records = workspace[side.items];
  const total = records.reduce((sum, item) => sum + remaining.get(item.id), 0);
  root.querySelector('.balance').innerHTML = side.balance + '<strong>' + money(total) + '</strong>';
  const terms = fold(side.search.value).trim().split(/\s+/);
  let count = 0;
  const markup = records.map(item => {
    const left = remaining.get(item.id);
    const stage = !left ? 'Full' : left === item.amountCents ? 'Open' : 'Partial';
    if (side.filter.value && side.filter.value !== stage.toLowerCase()) return '';
    const date = shortDate.format(new Date(item[side.when]));
    const haystack = fold([...Object.values(item), date, money(left), money(item.amountCents), stage].join(' '));
    if (!terms.every(term => haystack.includes(term))) return '';
    count++;
    const original = left !== item.amountCents ? `<small>of ${money(item.amountCents)}</small>` : '';
    return `<button class="record" data-id="${escapeHTML(item.id)}" aria-pressed="${side.selected === item.id}">
      <span class="choice">${icon('check')}</span>
      <span class="details">
        <strong>${escapeHTML(item[side.who])}</strong>
        <span>${escapeHTML(item[side.what])}</span>
        <small><code>${escapeHTML(item.id)}</code> · ${side === invoice ? 'Due ' : ''}${date}</small>
      </span>
      <span class="values"><strong aria-label="${side.balance} ${money(left)}">${money(left)}</strong>${original}<span class="state ${stage.toLowerCase()}">${stage}</span></span>
    </button>`;
  }).join('');
  side.results.innerHTML = count ? markup : `<div class="empty"><p>No matching ${side.items}</p><button>Clear filters</button></div>`;
}

function clearFilters(side) {
  side.search.value = '';
  side.filter.value = '';
}

function choose(side, id) {
  if (side.selected !== id) amount.value = '';
  side.selected = id;
  resetError();
  for (const row of side.results.querySelectorAll('.record')) row.setAttribute('aria-pressed', row.dataset.id === id);
  updateTicket();
  if (picker.open) picker.close();
}

function openList(side) {
  if (compact.matches) {
    activeList = side;
    picker.setAttribute('aria-label', side.title);
    picker.append(side.list);
    picker.showModal();
  } else {
    const chosen = side.results.querySelector('[aria-pressed="true"]');
    (chosen || side.search).focus();
  }
}
picker.addEventListener('close', () => {
  if (activeList === receipt) $('#lists').prepend(activeList.list);
  else $('#lists').append(activeList.list);
  activeList = null;
});
compact.addEventListener('change', () => { if (picker.open) picker.close(); setMenu(false); });

function setupList(side) {
  const list = $('#list').content.firstElementChild.cloneNode(true);
  $('#lists').append(list);
  side.list = list;
  side.search = list.querySelector('input');
  side.filter = list.querySelector('select');
  side.results = list.querySelector('.results');
  list.querySelector('h2').textContent = side.title;
  list.setAttribute('aria-label', side.title);
  side.search.placeholder = 'Search ' + side.items;
  side.search.setAttribute('aria-label', side.search.placeholder);
  side.filter.setAttribute('aria-label', side.icon + ' status');
  side.search.addEventListener('input', () => present(side));
  side.filter.addEventListener('change', () => present(side));
  side.search.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') side.results.querySelector('button')?.focus();
    if (e.key === 'Enter' && side.results.querySelectorAll('.record').length === 1) {
      e.preventDefault();
      side.results.querySelector('.record').click();
    }
  });
  side.results.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.id) choose(side, button.dataset.id);
    else {
      clearFilters(side);
      present(side);
      side.search.focus();
    }
  });
  side.results.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const target = e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling;
      target?.focus();
    }
  });
  list.querySelector('.close').addEventListener('click', () => picker.close());
  side.button.addEventListener('click', () => openList(side));
}

function maximum() {
  return sides.every(s => s.selected) ? Math.min(...sides.map(s => remaining.get(s.selected))) : 0;
}

function updateTicket() {
  const limit = maximum();
  const value = cents(amount.value);
  $('#max').hidden = !limit;
  $('#max').textContent = 'Max ' + money(limit);
  for (const side of sides) {
    const item = workspace[side.items].find(record => record.id === side.selected);
    const left = remaining.get(side.selected);
    const preview = value > 0 && value <= limit ? `<span class="preview">After allocation ${money(left - value)}</span>` : '';
    const total = workspace[side.items].reduce((sum, row) => sum + remaining.get(row.id), 0);
    const summary = item ? `<span class="pair"><strong>${escapeHTML(item.id)}</strong><span>${side.balance} ${money(left)}</span></span>
      <small class="detail">${escapeHTML(item[side.who])} · ${escapeHTML(item[side.what])}</small>${preview}` :
      `<strong>Choose ${side.icon}</strong><small class="unselected">${money(total)} ${side.balance.toLowerCase()}</small>`;
    side.button.innerHTML = icon(side.icon) + '<span class="picked">' + summary + '</span>' + icon('next');
  }
}

function drawJournal() {
  const items = workspace.allocations;
  $('#count').textContent = '(' + items.length + ')';
  $('#total').textContent = money(items.reduce((sum, item) => sum + item.amountCents, 0));
  $('#entries').innerHTML = items.length ? items.map((row, index) => {
    const target = workspace.invoices.find(item => item.id === row.invoiceId);
    const ids = escapeHTML(row.receiptId) + ' to ' + escapeHTML(row.invoiceId);
    return `<div class="allocation">
      <span class="details">
        <span class="route"><code>${escapeHTML(row.receiptId)}</code>${icon('arrow')}<code>${escapeHTML(row.invoiceId)}</code></span>
        <small>${escapeHTML(target.client)} · ${escapeHTML(target.project)}</small>
      </span>
      <strong>${money(row.amountCents)}</strong>
      <button data-index="${index}" title="Remove allocation" aria-label="Remove ${ids}, ${money(row.amountCents)}">${icon('remove')}</button>
    </div>`;
  }).reverse().join('') : '<p class="empty">No allocations yet</p>';
}

function draw() {
  sides.forEach(present);
  updateTicket();
  drawJournal();
}

function resetError() {
  error.textContent = '';
  amount.removeAttribute('aria-invalid');
  clearNotice();
}
amount.addEventListener('input', () => { resetError(); updateTicket(); });
$('#max').addEventListener('click', () => {
  amount.value = (maximum() / 100).toFixed(2);
  resetError();
  updateTicket();
  if (!compact.matches) {
    amount.focus();
    amount.select();
  }
});
$('#ticket').addEventListener('submit', e => {
  e.preventDefault();
  resetError();
  const value = cents(amount.value);
  const missing = sides.filter(side => !side.selected);
  if (missing.length) {
    error.textContent = missing.length === 2 ? 'Choose a receipt and an invoice.' : 'Choose ' + (missing[0] === receipt ? 'a receipt.' : 'an invoice.');
    return;
  }
  if (!maximum()) {
    error.textContent = remaining.get(receipt.selected) ? 'This invoice is paid. Choose another invoice.' : 'This receipt is fully allocated. Choose another receipt.';
    return;
  }
  if (value === null || value <= 0) {
    error.textContent = 'Enter a positive USD amount with up to two decimal places.';
  } else if (value > maximum()) {
    error.textContent = remaining.get(invoice.selected) < remaining.get(receipt.selected)
      ? 'Only ' + money(maximum()) + ' is owed on ' + invoice.selected + '.'
      : 'Only ' + money(maximum()) + ' is available on ' + receipt.selected + '.';
  }
  if (error.textContent) {
    amount.setAttribute('aria-invalid', 'true');
    amount.focus();
    return;
  }
  act({ type: 'allocate', receiptId: receipt.selected, invoiceId: invoice.selected, amountCents: value });
  if (compact.matches) amount.blur();
  notice(money(value) + ' allocated to ' + invoice.selected + '.', false, money(value) + ' allocated');
});

$('#entries').addEventListener('click', event => {
  const button = event.target.closest('button[data-index]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const allocation = workspace.allocations[index];
  for (const side of sides) side.selected = allocation[side.key];
  act({ type: 'remove', index, ...allocation });
  notice('Removed ' + money(allocation.amountCents) + '. Undo to restore.', false, money(allocation.amountCents) + ' removed');
});
function undo() {
  if (!undoStack?.length) return;
  const action = undoStack.at(-1);
  for (const side of sides) side.selected = action[side.key];
  act({ type: 'undo' });
  const note = (action.type === 'allocate' ? 'Undid ' : 'Restored ') + money(action.amountCents);
  notice(note + ' for ' + action.invoiceId + '.', false, note);
}
$('#undo').addEventListener('click', undo);

function setMenu(open) {
  $('#filesToggle').setAttribute('aria-expanded', String(open));
}
$('#filesToggle').addEventListener('click', e => setMenu(e.currentTarget.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => { if (!e.target.closest('#filesToggle')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#filesToggle').getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    $('#filesToggle').focus();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey &&
      !e.target.matches('input,select') && !$('dialog[open]')) {
    e.preventDefault();
    undo();
  }
});

function download(name, type, contents) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([contents], { type }));
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('#save').addEventListener('click', () => {
  download(workspace.ledgerId + '.json', 'application/json', JSON.stringify(workspace, null, 2) + '\n');
});
$('#csv').addEventListener('click', () => {
  const rows = workspace.allocations.map(a => [a.receiptId, a.invoiceId, a.amountCents].join(','));
  download(workspace.ledgerId + '-allocations.csv', 'text/csv;charset=utf-8', ['receiptId,invoiceId,amountCents', ...rows, ''].join('\r\n'));
});
$('#open').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  let imported, state;
  try {
    imported = JSON.parse(await file.text());
    state = loadWorkspace(imported);
  } catch {
    notice('Open a valid ' + ledger.ledgerId + ' workspace JSON with its matching history.', true);
    return;
  }
  if (workspace.history.length) {
    const confirm = $('#replace');
    $('#confirmText').textContent = 'Replace the current workspace with ' + imported.allocations.length + ' allocations from ' + file.name + '?';
    confirm.returnValue = 'cancel';
    confirm.showModal();
    await new Promise(resolve => confirm.addEventListener('close', resolve, { once: true }));
    if (confirm.returnValue !== 'open') return;
  }
  for (const side of sides) {
    clearFilters(side);
    side.selected = null;
  }
  amount.value = '';
  resetError();
  useWorkspace(imported, state);
  notice('Opened ' + imported.ledgerId + '.', false, 'JSON opened');
});

async function start() {
  ledger = await (await fetch('./ledger.json')).json();
  storageKey = 'receipts:' + new URL('.', location.href).pathname + ledger.ledgerId;
  let data = ledger, state = replay(ledger);
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const candidate = JSON.parse(saved);
      state = loadWorkspace(candidate);
      data = candidate;
    }
  } catch {
    notice('Could not read local work. Open your saved JSON to continue.', true);
  }
  sides.forEach(setupList);
  useWorkspace(data, state);
  $('main').hidden = false;
}
start().catch(() => notice('Could not load the ledger. Reload this page.', true));
