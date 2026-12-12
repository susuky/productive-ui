const original=[{"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},{"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},{"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},{"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},{"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},{"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},{"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},{"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}];

const key = 'studio-ledger-v1';
const state = JSON.parse(localStorage.getItem(key)) || { invoices: original, history: [] };
const viewKey = key + '/view/' + location.pathname;
const $ = selector => document.querySelector(selector);
const search = $('#search');
const filter = $('#filter');
const rows = $('#rows');
const amount = $('#amount');
const nameField = $('#name');
const payment = $('#payment');
const client = $('#client');
const shortDate = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
let selected;
let noteTimer;

function save() {
  localStorage.setItem(key, JSON.stringify(state));
}

function note(message) {
  clearTimeout(noteTimer);
  $('#status').textContent = message;
  noteTimer = setTimeout(() => $('#status').textContent = '', 4600);
}

const remaining = invoice => invoice.amountCents - invoice.paidCents;
function money(cents, currency) {
  return new Intl.NumberFormat('en-US', {style: 'currency', currency}).format(cents / 100);
}

function dayNumber(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

function daysLate(invoice) {
  return dayNumber(new Date()) - dayNumber(new Date(invoice.due + 'T00:00:00'));
}

function statusOf(invoice) {
  if (!remaining(invoice)) return 'Paid';
  return invoice.paidCents ? 'Partial' : 'Unpaid';
}

function overdue(invoice) {
  return remaining(invoice) > 0 && daysLate(invoice) > 0;
}

function matches(invoice, query) {
  if (!(invoice.id + ' ' + invoice.client + ' ' + invoice.currency).toLowerCase().includes(query)) return false;
  switch (filter.value) {
    case 'all': return true;
    case 'open': return remaining(invoice) > 0;
    case 'overdue': return overdue(invoice);
    default: return statusOf(invoice).toLowerCase() === filter.value;
  }
}

function pair(label, value) {
  const group = document.createElement('div');
  const term = document.createElement('dt');
  const number = document.createElement('dd');
  term.textContent = label;
  number.textContent = value;
  group.append(term, number);
  return group;
}

function renderTotals() {
  const open = state.invoices.filter(remaining);
  $('#open-count').textContent = open.length + (open.length === 1 ? ' open invoice' : ' open invoices');
  $('#balances').replaceChildren(...['USD', 'EUR', 'TWD'].map(currency => {
    const total = open.filter(x => x.currency === currency).reduce((sum, x) => sum + remaining(x), 0);
    return pair(currency, money(total, currency));
  }));
}

function renderInvoice(invoice) {
  const tr = $('#invoice').content.firstElementChild.cloneNode(true);
  const get = selector => tr.querySelector(selector);
  const {id, client, currency, due, amountCents, paidCents} = invoice;
  tr.dataset.invoice = id;
  get('.reference').textContent = id;
  get('.edit span').textContent = client;
  get('.edit').setAttribute('aria-label', 'Edit client ' + id + ', ' + client);
  get('.edit').title = 'Edit client';
  get('.edit').onclick = () => editClient(invoice);
  const time = get('time');
  time.dateTime = due;
  time.textContent = shortDate.format(new Date(due + 'T00:00:00'));
  const days = daysLate(invoice);
  if (overdue(invoice)) {
    get('.due strong').textContent = days + (days === 1 ? ' day overdue' : ' days overdue');
  } else if (days === 0 && remaining(invoice)) {
    get('.due strong').textContent = 'Due today';
  }
  get('.amount span:last-child').textContent = money(amountCents, currency);
  get('.paid span:last-child').textContent = money(paidCents, currency);
  get('.remaining span:last-child').textContent = money(remaining(invoice), currency);
  const status = statusOf(invoice);
  get('.state span').textContent = status;
  tr.dataset.state = status;
  if (status === 'Paid') {
    get('.action').replaceChildren();
  } else {
    get('.record').setAttribute('aria-label', 'Record payment ' + id);
    get('.record').onclick = () => recordPayment(invoice);
  }
  return tr;
}

function lastChange() {
  const previous = state.history.at(-1);
  if (!previous) return;
  for (const invoice of state.invoices) {
    const before = previous.find(x => x.id === invoice.id);
    if (before.paidCents !== invoice.paidCents) {
      return {id: invoice.id, label: money(invoice.paidCents - before.paidCents, invoice.currency) + ' payment', action: '.record'};
    }
    if (before.client !== invoice.client) return {id: invoice.id, label: 'client edit', action: '.edit'};
  }
}

function render() {
  const query = search.value.toLowerCase().trim();
  const visible = state.invoices.filter(x => matches(x, query));
  rows.replaceChildren(...visible.map(renderInvoice));
  $('#clear').hidden = !search.value;
  $('#empty').hidden = !!visible.length;
  $('#count').textContent = visible.length;
  $('#overdue span').textContent = state.invoices.filter(overdue).length + ' overdue';
  $('#overdue').setAttribute('aria-pressed', filter.value === 'overdue');
  const last = lastChange();
  $('#undo').disabled = !state.history.length;
  $('#undo').title = last ? 'Undo ' + last.label + ' for ' + last.id : 'Undo last change';
  renderTotals();
}

function change(field, value, dialog) {
  dialog.close();
  if (selected[field] === value) return;
  state.history.push(structuredClone(state.invoices));
  selected[field] = value;
  save();
  const last = lastChange();
  refreshAt(last);
  const label = field === 'paidCents'
    ? 'Payment saved for ' + selected.id + ', ' + money(remaining(selected), selected.currency) + ' left'
    : 'Client saved for ' + selected.id;
  note(label);
}

// Reuse the same row, or its neighbour if a filter removes it from the list.
function refreshAt(last) {
  const oldIndex = Array.from(rows.children).findIndex(r => r.dataset.invoice === last?.id);
  const before = rows.children[oldIndex]?.getBoundingClientRect().top;
  render();
  const current = Array.from(rows.children).find(r => r.dataset.invoice === last?.id);
  const row = current ?? rows.children[Math.min(oldIndex, rows.children.length - 1)];
  if (row) {
    if (before !== undefined) window.scrollBy(0, row.getBoundingClientRect().top - before);
    const next = row.querySelector(last.action) || row.querySelector('.edit');
    next.focus({preventScroll: true});
    const bounds = next.getBoundingClientRect();
    if (bounds.bottom > innerHeight || bounds.top < $('.toolbar').getBoundingClientRect().bottom) {
      next.scrollIntoView({block: 'center'});
    }
  } else {
    ($('#empty').hidden ? search : $('#reset')).focus();
  }
}

$('#undo').onclick = () => {
  if (!state.history.length) return;
  const last = lastChange();
  state.invoices = state.history.pop();
  save();
  refreshAt(last);
  note(last ? 'Undid ' + last.label + ' for ' + last.id : 'Last change undone');
};

function recordPayment(invoice) {
  $('#status').textContent = '';
  selected = invoice;
  $('#payment-form').reset();
  $('#pay-error').textContent = '';
  $('#pay-error').className = '';
  amount.removeAttribute('aria-invalid');
  $('#pay-detail').textContent = invoice.id + ' / ' + invoice.client;
  $('#currency').textContent = invoice.currency;
  $('#breakdown').replaceChildren(
    pair('Amount', money(invoice.amountCents, invoice.currency)),
    pair('Paid', money(invoice.paidCents, invoice.currency)),
    pair('Remaining', money(remaining(invoice), invoice.currency))
  );
  payment.showModal();
  amount.focus();
}

// Parse decimal digits directly. A fraction of a cent never rounds up to a valid payment.
function enteredCents() {
  const value = amount.value.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d{1,2})?$/.test(value)) return NaN;
  const [whole, fraction = ''] = value.replaceAll(',', '').split('.');
  return Number(whole + fraction.padEnd(2, '0'));
}

function preview() {
  const cents = enteredCents();
  amount.removeAttribute('aria-invalid');
  $('#pay-error').className = '';
  $('#pay-error').textContent = cents > 0 && cents <= remaining(selected)
    ? 'New balance ' + money(remaining(selected) - cents, selected.currency) : '';
}

amount.oninput = preview;
$('#fill').onclick = () => {
  amount.value = (remaining(selected) / 100).toFixed(2);
  preview();
  amount.focus();
  amount.select();
};

$('#payment-form').onsubmit = event => {
  event.preventDefault();
  const cents = enteredCents();
  const limit = remaining(selected);
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > limit) {
    amount.setAttribute('aria-invalid', 'true');
    $('#pay-error').className = 'error';
    $('#pay-error').textContent = Number.isNaN(cents)
      ? 'Enter a positive amount with up to two decimal places.'
      : 'Enter ' + money(1, selected.currency) + ' to ' + money(limit, selected.currency) + '.';
    amount.focus();
    amount.select();
    return;
  }
  change('paidCents', selected.paidCents + cents, payment);
};

function editClient(invoice) {
  $('#status').textContent = '';
  selected = invoice;
  $('#client-detail').textContent = invoice.id;
  nameField.value = invoice.client;
  nameField.removeAttribute('aria-invalid');
  $('#client-error').textContent = '';
  client.showModal();
  nameField.select();
}

nameField.oninput = () => {
  nameField.removeAttribute('aria-invalid');
  $('#client-error').textContent = '';
};
$('#client-form').onsubmit = event => {
  event.preventDefault();
  const value = nameField.value.trim();
  if (!value) {
    nameField.setAttribute('aria-invalid', 'true');
    $('#client-error').textContent = 'Enter a client name.';
    nameField.focus();
    return;
  }
  change('client', value, client);
};

$('#cancel-payment').onclick = () => payment.close();
$('#cancel-client').onclick = () => client.close();

function updateView() {
  $('#status').textContent = '';
  sessionStorage.setItem(viewKey, JSON.stringify({search: search.value, filter: filter.value}));
  render();
  window.scrollTo(0, 0);
}

const compact = matchMedia('(max-width: 385px)');
function fitToolbar() {
  search.placeholder = compact.matches ? 'Client or ID' : 'Search invoice or client';
  filter.querySelector('[value=open]').textContent = innerWidth <= 460 ? 'Open' : 'Unpaid or partial';
}
fitToolbar();
window.addEventListener('resize', fitToolbar);
search.oninput = updateView;
filter.onchange = updateView;
$('#clear').onclick = () => {
  search.value = '';
  search.focus();
  updateView();
};
$('#reset').onclick = () => {
  filter.value = 'all';
  $('#clear').click();
};
$('#overdue').onclick = () => {
  filter.value = filter.value === 'overdue' ? 'all' : 'overdue';
  updateView();
};

function csv(value) {
  return '"' + String(value).replaceAll('"', '""') + '"';
}

$('#export').onclick = () => {
  const lines = [
    ['id', 'client', 'currency', 'amountCents', 'paidCents', 'remainingCents', 'due'],
    ...state.invoices.map(x => [x.id, x.client, x.currency, x.amountCents, x.paidCents, remaining(x), x.due])
  ];
  const text = lines.map(row => row.map(csv).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([text], {type: 'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'studio-ledger.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Interlocked curves printed into the balance strip.
for (let i = 0; i < 42; i++) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M-15 ' + (80 + i * 3) + ' C130 ' + (225 - i * 6) +
    ' 150 ' + (-188 + i * 9) + ' 263 ' + (18 + i * 2.6) + ' S370 ' + (132 - i * 6) +
    ' 472 ' + (12 + i * 4));
  $('.print').append(path);
}

const view = JSON.parse(sessionStorage.getItem(viewKey));
if (view) {
  search.value = view.search;
  filter.value = view.filter;
}
save();
render();

