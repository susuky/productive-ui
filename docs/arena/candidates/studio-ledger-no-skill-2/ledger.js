const original = [
  {
    "id": "INV-104",
    "client": "Mina Studio",
    "currency": "USD",
    "amountCents": 180000,
    "paidCents": 60000,
    "due": "2026-11-28"
  },
  {
    "id": "INV-105",
    "client": "North & South",
    "currency": "EUR",
    "amountCents": 240050,
    "paidCents": 0,
    "due": "2026-12-18"
  },
  {
    "id": "INV-106",
    "client": "Mina Studio",
    "currency": "USD",
    "amountCents": 95000,
    "paidCents": 0,
    "due": "2026-12-08"
  },
  {
    "id": "INV-107",
    "client": "河岸設計",
    "currency": "TWD",
    "amountCents": 8600000,
    "paidCents": 4300000,
    "due": "2026-12-04"
  },
  {
    "id": "INV-108",
    "client": "Small, Good Things",
    "currency": "EUR",
    "amountCents": 67500,
    "paidCents": 67500,
    "due": "2026-11-22"
  },
  {
    "id": "INV-109",
    "client": "Tomorrow Press",
    "currency": "USD",
    "amountCents": 320000,
    "paidCents": 150000,
    "due": "2027-01-05"
  },
  {
    "id": "INV-110",
    "client": "Room 12",
    "currency": "TWD",
    "amountCents": 2450000,
    "paidCents": 0,
    "due": "2026-12-20"
  },
  {
    "id": "INV-111",
    "client": "A \"New\" Form",
    "currency": "EUR",
    "amountCents": 125075,
    "paidCents": 25025,
    "due": "2026-12-01"
  }
]
;
'use strict';
const key = 'studio-ledger-v1';
const state = JSON.parse(localStorage.getItem(key)) || {invoices: original, history: []};
const $ = s => document.querySelector(s);
const query = $('#search'), filter = $('#filter');
const payment = $('#payment'), client = $('#client');
const amount = $('#amount'), nameInput = $('#client-name');
let selected, noticeTimer;
const viewKey = key + '-view';
const view = JSON.parse(sessionStorage.getItem(viewKey)) || {};
query.value = view.query || '';
filter.value = view.filter || 'all';
let sortBy = view.sortBy || 'id', ascending = view.ascending ?? true;
const dateFormat = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric', timeZone:'UTC'});
const currencies = ['USD', 'EUR', 'TWD'];
const formatters = Object.fromEntries(currencies.map(currency => [
  currency, new Intl.NumberFormat('en-US',{style:'currency',currency})
]));
const money = (cents, currency) => formatters[currency].format(cents / 100);
const balance = row => row.amountCents - row.paidCents;
const statusOf = row => !balance(row) ? 'paid' : row.paidCents ? 'partial' : 'unpaid';

function overdueDays(row) {
  if (!balance(row)) return 0;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, (today - Date.parse(row.due)) / 86400000);
}
function hideNotice() {
  clearTimeout(noticeTimer);
  $('#notice').hidden = true;
}
function note(message) {
  clearTimeout(noticeTimer);
  $('#notice').hidden = false;
  $('#status').textContent = message;
  noticeTimer = setTimeout(hideNotice, 4000);
}
$('#notice button').onclick = hideNotice;

function summary() {
  const totals = $('#totals');
  totals.replaceChildren();
  for (const currency of currencies) {
    const due = state.invoices.reduce((sum,x) => x.currency === currency ? sum + balance(x) : sum, 0);
    const block = document.createElement('div');
    const code = document.createElement('dt');
    const value = document.createElement('dd');
    code.textContent = currency;
    value.textContent = money(due,currency);
    block.append(code,value);
    totals.append(block);
  }
  const late = state.invoices.filter(overdueDays).length;
  $('#overdue span').textContent = late + ' overdue';
  $('#overdue').disabled = !late && filter.value !== 'overdue';
  $('#overdue').setAttribute('aria-pressed',filter.value === 'overdue');
}
function invoiceRow(x) {
  const tr = $('#invoice-row').content.firstElementChild.cloneNode(true);
  const cell = s => tr.querySelector(s);
  tr.dataset.invoice = x.id;
  cell('.id').textContent = x.id;
  cell('.client span').textContent = x.client;
  cell('time').dateTime = x.due;
  cell('time').textContent = dateFormat.format(new Date(x.due));
  const days = overdueDays(x);
  if (days) cell('.late').textContent = days + (days === 1 ? ' day' : ' days') + ' overdue';
  const status = statusOf(x);
  cell('.badge').dataset.status = status;
  cell('.badge').textContent = status.charAt(0).toUpperCase() + status.slice(1);
  cell('.amount span:last-child').textContent = money(x.amountCents,x.currency);
  cell('.paid span:last-child').textContent = money(x.paidCents,x.currency);
  cell('.remaining span:last-child').textContent = money(balance(x),x.currency);
  const pay = cell('.pay'), edit = cell('.edit');
  pay.disabled = !balance(x);
  pay.setAttribute('aria-label','Record payment ' + x.id);
  edit.setAttribute('aria-label','Edit client ' + x.id);
  edit.title = 'Edit client for ' + x.id;
  pay.onclick = () => {
    openForm(x);
    $('#payment .context').textContent = x.id + ' · ' + x.client;
    $('#unit').textContent = x.currency;
    $('#balance').textContent = money(balance(x),x.currency);
    amount.value = '';
    preview(false);
    payment.showModal();
  };
  edit.onclick = () => {
    openForm(x);
    $('#client .context').textContent = x.id;
    nameInput.value = x.client;
    $('#client-error').textContent = '';
    nameInput.removeAttribute('aria-invalid');
    client.showModal();
    nameInput.select();
  };
  return tr;
}

function render() {
  summary();
  const q = query.value.toLowerCase().trim();
  const kind = filter.value;
  const matches = state.invoices.filter(x => {
    if (!(x.id + ' ' + x.client + ' ' + x.currency).toLowerCase().includes(q)) return false;
    if (kind === 'open') return balance(x) > 0;
    if (kind === 'overdue') return overdueDays(x) > 0;
    return kind === 'all' || statusOf(x) === kind;
  });
  matches.sort((a,b) => (ascending ? 1 : -1) * a[sortBy].localeCompare(b[sortBy], 'en', {numeric:true}));
  $('#rows').replaceChildren(...matches.map(invoiceRow));
  $('#empty').hidden = matches.length !== 0;
  $('#count').textContent = matches.length;
  $('#count').setAttribute('aria-label', matches.length + ' of ' + state.invoices.length + ' invoices');
  $('#clear').hidden = !query.value;
  filter.classList.toggle('filtered',kind !== 'all');
  const label = kind === 'open' ? 'Open' : kind === 'all' && innerWidth < 480 ? 'All' : filter.selectedOptions[0].text;
  $('#filter-label').textContent = innerWidth <= 720 ? label + ' (' + matches.length + ')' : label;
  for(const button of document.querySelectorAll('[data-sort]')) {
    const active = sortBy === button.dataset.sort;
    button.parentElement.setAttribute('aria-sort',active ? (ascending ? 'ascending' : 'descending') : 'none');
    button.querySelector('use').setAttribute('href',active ? '#chevron' : '#sort');
  }
  const last = previousChange();
  $('#undo').disabled = !last;
  $('#undo').title = last ? 'Undo ' + last.action + ' for ' + last.id : 'Nothing to undo';
  $('#undo-description').textContent = $('#undo').title;
}
function filterRows() {
  hideNotice();
  render();
  window.scrollTo(0,Math.min(window.scrollY, $('.toolbar').getBoundingClientRect().top + window.scrollY - $('.masthead').offsetHeight));
}
query.oninput = filterRows;
filter.onchange = filterRows;
$('#clear').onclick = () => { query.value = ''; filterRows(); query.focus() };
$('#reset').onclick = () => { query.value = ''; filter.value = 'all'; filterRows(); query.focus() };
$('#overdue').onclick = () => {
  filter.value = filter.value === 'overdue' ? 'all' : 'overdue';
  filterRows();
};
for (const button of document.querySelectorAll('[data-sort]')) {
  button.onclick = () => {
    ascending = sortBy !== button.dataset.sort || !ascending;
    sortBy = button.dataset.sort;
    filterRows();
  };
}

function openForm(invoice) {
  hideNotice();
  selected = invoice;
}
function focusRow(id,selector) {
  const row = Array.from($('#rows').rows).find(tr => tr.dataset.invoice === id);
  const button = row?.querySelector(selector + ':enabled') || row?.querySelector('.edit') || filter;
  button.focus({preventScroll:true});
  if (row) row.scrollIntoView({block:'nearest'});
}
function previousChange() {
  const before = state.history.at(-1);
  if (!before) return null;
  for (const x of state.invoices) {
    const old = before.find(i => i.id === x.id);
    if (old.paidCents !== x.paidCents) return {id:x.id,action:money(x.paidCents-old.paidCents,x.currency) + ' payment',selector:'.pay'};
    if (old.client !== x.client) return {id:x.id,action:'client edit',selector:'.edit'};
  }
  return {id:before[0].id,action:'last change',selector:'.edit'};
}
function save() {
  localStorage.setItem(key, JSON.stringify(state));
  render();
}
function change(dialog,update,confirmation) {
  state.history.push(structuredClone(state.invoices));
  update();
  dialog.close();
  save();
  focusRow(selected.id,dialog === payment ? '.pay' : '.edit');
  note(confirmation + ' · ' + selected.id);
}
$('#undo').onclick = () => {
  const last = previousChange();
  if (!last) return;
  state.invoices = state.history.pop();
  save();
  focusRow(last.id,last.selector);
  note('Undid ' + last.action + ' · ' + last.id);
};
$('#cancel-client').onclick = () => client.close();
$('#cancel-payment').onclick = () => payment.close();
nameInput.oninput = () => { $('#client-error').textContent = ''; nameInput.removeAttribute('aria-invalid') };
$('#client-form').onsubmit = event => {
  event.preventDefault();
  const value = nameInput.value.trim();
  if (!value) {
    $('#client-error').textContent = 'Enter a client name.';
    nameInput.setAttribute('aria-invalid','true');
    nameInput.focus();
  } else if (value === selected.client) {
    client.close();
  } else {
    change(client, () => selected.client = value, 'Client saved');
  }
};

// Read the decimal digits directly so validation never rounds a sub-cent amount.
function preview(submit) {
  const v = amount.value.trim();
  const [whole,decimal = ''] = v.split('.');
  const cents = Number(whole) * 100 + Number(decimal.padEnd(2,'0'));
  const remaining = balance(selected);
  let error = '';
  if (!v && !submit) {
    $('.after b').textContent = money(remaining,selected.currency);
  } else if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(v) || cents <= 0) {
    error = 'Enter a positive amount with up to two decimal places.';
  } else if (cents > remaining) {
    error = 'Enter at most ' + money(remaining,selected.currency) + ' to match the remaining balance.';
  } else {
    $('.after b').textContent = money(remaining-cents,selected.currency);
  }
  $('#pay-error').textContent = error;
  amount.setAttribute('aria-invalid',String(!!error));
  return error ? null : cents;
}
amount.oninput = () => preview(false);
$('#full').onclick = () => {
  amount.value = (balance(selected)/100).toFixed(2);
  preview(false);
  amount.focus();
  amount.select();
};
$('#payment-form').onsubmit = event => {
  event.preventDefault();
  const cents = preview(true);
  if (!cents) { amount.focus(); return }
  change(payment, () => selected.paidCents += cents, money(cents,selected.currency) + ' payment saved');
};

function csv(value) { return '"' + String(value).replaceAll('"','""') + '"' }
$('#export').onclick = () => {
  const lines = [
    ['id','client','currency','amountCents','paidCents','remainingCents','due'],
    ...state.invoices.map(x => [x.id,x.client,x.currency,x.amountCents,x.paidCents,balance(x),x.due])
  ];
  const content = lines.map(line => line.map(csv).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'studio-ledger.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
window.addEventListener('pagehide',() => {
  sessionStorage.setItem(viewKey,JSON.stringify({query:query.value,filter:filter.value,sortBy,ascending,y:window.scrollY}));
});
const lines = [];
for(let n = 0; n < 32; n++) {
  lines.push('<path d="M0 ' + (210+n*3) + ' C200 ' + (210-n*5) + ' 205 ' + (32+n*8) + ' 350 ' + (100+n*3) + ' S530 ' + (-70+n*6) + ' 575 18"/>');
}
$('.engraving').innerHTML = lines.join('');
query.placeholder = innerWidth <= 480 ? 'Search invoices' : 'Search client or invoice';
save();
if (view.y) window.scrollTo(0,view.y);

