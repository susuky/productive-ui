'use strict';

const original = [
  {"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},
  {"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},
  {"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},
  {"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},
  {"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},
  {"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},
  {"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},
  {"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}
];
const key = 'studio-ledger-v1';
const state = JSON.parse(localStorage.getItem(key)) || {invoices: original, history: []};
const $ = selector => document.querySelector(selector);
const search = $('#search'), filter = $('#filter'), rows = $('#rows');
const undo = $('#undo'), payment = $('#payment'), client = $('#client');
const amount = $('#amount'), nameField = $('#client-name');
const dueFormat = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric'});
const currencies = ['USD', 'EUR', 'TWD'];
const formats = Object.fromEntries(currencies.map(currency =>
  [currency, new Intl.NumberFormat('en-US', {style:'currency', currency})]
));
const money = (cents, currency) => formats[currency].format(cents / 100);
const balance = x => x.amountCents - x.paidCents;
const statusOf = x => balance(x) === 0 ? 'paid' : x.paidCents ? 'partial' : 'unpaid';
const save = () => localStorage.setItem(key, JSON.stringify(state));
let selected, noticeTimer;

function note(message) {
  clearTimeout(noticeTimer);
  $('#status').textContent = message;
  noticeTimer = setTimeout(() => $('#status').textContent = '', 6500);
}

// The statement always covers the full register, including hidden invoices.
function statement() {
  const open = state.invoices.filter(x => balance(x) > 0).length;
  $('#open-count').textContent = open + (open === 1 ? ' open invoice' : ' open invoices');
  $('#totals').replaceChildren(...currencies.map(currency => {
    const cents = state.invoices.reduce((total, x) =>
      x.currency === currency ? total + balance(x) : total, 0);
    const sum = document.createElement('div');
    sum.className = 'sum';
    sum.innerHTML = '<span class="currency"></span><span class="figure"></span>';
    sum.firstChild.textContent = currency;
    sum.lastChild.textContent = money(cents, currency);
    return sum;
  }));
}

function makeRow(x, late) {
  const tr = $('#invoice').content.firstElementChild.cloneNode(true);
  const find = selector => tr.querySelector(selector);
  const status = statusOf(x);
  tr.dataset.invoice = x.id;
  find('.id').textContent = x.id;
  const edit = find('.edit'), pay = find('.pay');
  find('.edit span').textContent = x.client;
  edit.setAttribute('aria-label', 'Edit client ' + x.id + ', ' + x.client);
  edit.title = 'Edit client';
  edit.onclick = () => {
    selected = x;
    $('#client-for').textContent = x.id;
    nameField.value = x.client;
    clearError(nameField);
    client.showModal();
    nameField.select();
  };
  const date = find('time');
  date.dateTime = x.due;
  date.textContent = dueFormat.format(new Date(x.due + 'T00:00:00'));
  find('.due span').hidden = !late;
  find('.badge').classList.add(status);
  find('.badge span').textContent = status[0].toUpperCase() + status.slice(1);
  find('.amount').textContent = money(x.amountCents, x.currency);
  find('.number .paid').textContent = money(x.paidCents, x.currency);
  find('.remaining').textContent = money(balance(x), x.currency);
  if (status === 'paid') {
    pay.disabled = true;
    pay.textContent = 'Paid in full';
    find('.badge i').innerHTML = '<svg class="icon" aria-hidden="true"><use href="#tick"/></svg>';
  } else {
    pay.setAttribute('aria-label', 'Record payment ' + x.id);
    pay.onclick = () => {
      selected = x;
      $('#payment-for').textContent = x.id + ' / ' + x.client;
      $('#available').textContent = money(balance(x), x.currency);
      $('#unit').textContent = x.currency;
      amount.value = '';
      clearError(amount);
      payment.showModal();
    };
  }
  return tr;
}

function render() {
  const q = search.value.trim().toLowerCase(), choice = filter.value;
  const today = new Date();
  today.setHours(0,0,0,0);
  const visible = [];
  for (const x of state.invoices) {
    const late = balance(x) > 0 && new Date(x.due + 'T00:00:00') < today;
    if (!(x.id + ' ' + x.client).toLowerCase().includes(q)) continue;
    const matches = choice === 'all' || choice === statusOf(x) ||
      (choice === 'open' && balance(x) > 0) || (choice === 'overdue' && late);
    if (!matches) continue;
    visible.push(makeRow(x, late));
  }
  rows.replaceChildren(...visible);
  $('#count').textContent = q || choice !== 'all'
    ? visible.length + ' of ' + state.invoices.length : String(visible.length);
  $('#empty').hidden = Boolean(visible.length);
  undo.disabled = !state.history.length;
  statement();
}

// Keep view preferences on this browser history entry, apart from the invoice data.
function applyFilter() {
  history.replaceState({search:search.value, filter:filter.value}, '');
  render();
  if (window.scrollY > $('.statement').offsetHeight) {
    window.scrollTo(0, $('.statement').offsetHeight);
  }
}
search.oninput = filter.onchange = applyFilter;
$('#reset').onclick = () => {
  search.value = '';
  filter.value = 'all';
  applyFilter();
  search.focus();
};

function change(field, value, dialog, message) {
  state.history.push(structuredClone(state.invoices));
  selected[field] = value;
  save();
  dialog.close();
  render();
  const target = rows.querySelector('[data-invoice="' + selected.id + '"]');
  if (target) {
    const button = field === 'paidCents' && balance(selected)
      ? target.querySelector('.pay') : target.querySelector('.edit');
    button.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  } else {
    undo.focus({preventScroll:true});
  }
  note(message);
}

function clearError(input) {
  input.removeAttribute('aria-invalid');
  input.form.querySelector('.error').textContent = '';
}
function invalid(input, text) {
  input.setAttribute('aria-invalid', 'true');
  input.form.querySelector('.error').textContent = text;
  input.focus();
}
for (const input of [amount, nameField]) input.oninput = () => clearError(input);

$('#payment-form').onsubmit = event => {
  event.preventDefault();
  const text = amount.value.trim();
  if (!/^(?:\d+(\.\d{0,2})?|\.\d{1,2})$/.test(text)) {
    return invalid(amount, 'Enter a positive amount with up to two decimal places.');
  }
  const [whole, fraction = ''] = text.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2,'0'));
  if (cents < 1 || cents > balance(selected)) {
    return invalid(amount, 'Enter between ' + money(1, selected.currency) + ' and ' +
      money(balance(selected), selected.currency) + '.');
  }
  const message = selected.id + ' ' + (cents === balance(selected) ? 'paid in full'
    : money(cents, selected.currency) + ' saved');
  change('paidCents', selected.paidCents + cents, payment, message);
};
$('#client-form').onsubmit = event => {
  event.preventDefault();
  const name = nameField.value.trim();
  if (!name) return invalid(nameField, 'Enter a client name.');
  if (name === selected.client) return client.close();
  change('client', name, client, selected.id + ' client saved');
};
$('#cancel-payment').onclick = () => payment.close();
$('#cancel-client').onclick = () => client.close();

undo.onclick = () => {
  const prior = state.history.pop();
  const affected = prior.find((x, i) => x.paidCents !== state.invoices[i].paidCents ||
    x.client !== state.invoices[i].client);
  state.invoices = prior;
  save();
  render();
  note(affected ? affected.id + ' change undone' : 'Change undone');
  if (undo.disabled) $('#export').focus({preventScroll:true});
};

function csv(value) {
  return '"' + String(value).replaceAll('"', '""') + '"';
}
$('#export').onclick = () => {
  const lines = [['id','client','currency','amountCents','paidCents','remainingCents','due'],
    ...state.invoices.map(x => [x.id,x.client,x.currency,x.amountCents,x.paidCents,balance(x),x.due])];
  const contents = lines.map(row => row.map(csv).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([contents], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'studio-ledger.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Fine engraved curves echo the printed pattern on a banknote.
const engraving = $('#engraving');
for (let i = 0; i < 38; i++) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M-70 15 C 0 ' + (285-i*2) + ' ' + (85+i*3) +
    ' ' + (32+i*6) + ' 237 ' + (175-i*4) + ' S 310 ' + (31-i*5) + ' 420 100');
  path.setAttribute('stroke','currentColor');
  path.setAttribute('stroke-width','.85');
  path.setAttribute('opacity','.48');
  path.setAttribute('fill','none');
  engraving.append(path);
}
search.value = history.state?.search || '';
filter.value = history.state?.filter || 'all';
save();
render();

