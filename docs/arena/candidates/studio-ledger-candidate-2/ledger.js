'use strict';
// Inline the supplied seed so the ledger also opens directly from disk.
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
];
const key = 'studio-ledger-v1';
const $ = selector => document.querySelector(selector);
const search = $('#search');
const filter = $('#filter');
const amount = $('#amount');
const clientName = $('#name');
const narrow = matchMedia('(max-width: 46rem)');
function fitTools() {
  search.placeholder = narrow.matches ? 'Search' : 'Search client or invoice';
  filter.querySelector('[value=open]').textContent = narrow.matches ? 'Open' : 'Unpaid or partial';
}
narrow.onchange = fitTools;
fitTools();
const payment = $('#payment');
const client = $('#client');
const undo = $('#undo');
const currencies = ['USD', 'EUR', 'TWD'];
const format = new Intl.NumberFormat('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
const date = new Intl.DateTimeFormat('en-US', {year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
const numeric = cents => format.format(cents / 100);
const money = (cents, currency) => ({USD:'$',EUR:'€',TWD:'NT$'}[currency] + numeric(cents));
const balance = x => x.amountCents - x.paidCents;
const records = new Map();
let state;
let active;
let noticeTimer;
function load() {
  return JSON.parse(localStorage.getItem(key)) || {invoices:original, history:[]};
}
function notify(message) {
  clearTimeout(noticeTimer);
  $('#status').textContent = message;
  noticeTimer = setTimeout(() => $('#status').textContent = '', 4400);
}
function makeTotals() {
  $('#scope').textContent = 'All ' + state.invoices.length + ' invoices';
  for(const currency of currencies) {
    const item = document.createElement('div');
    item.className = 'currency';
    item.dataset.currency = currency;
    item.innerHTML = '<div class="sum"><span>' + currency + '</span><b></b></div>' +
      '<div class="collection"><div class="ticks" aria-hidden="true"></div><span></span></div>';
    $('#totals').append(item);
  }
}
function totals() {
  for (const currency of currencies) {
    const group = state.invoices.filter(x => x.currency === currency);
    const sum = field => group.reduce((n,x) => n + x[field], 0);
    const total = sum('amountCents');
    const paid = sum('paidCents');
    const item = $('[data-currency="' + currency + '"]');
    const percent = paid === total ? 100 : Math.min(99, Math.round(100 * paid / total));
    item.querySelector('b').textContent = numeric(total - paid);
    item.querySelector('.ticks').style.setProperty('--paid', percent + '%');
    item.querySelector('.collection span').textContent = percent + '% paid';
  }
}
function makeRow(x) {
  const row = $('#entry').content.firstElementChild.cloneNode(true);
  const find = s => row.querySelector(s);
  row.dataset.invoice = x.id;
  find('.id').id = x.id;
  find('.id').textContent = x.id;
  row.setAttribute('aria-labelledby',x.id);
  find('time').dateTime = x.due;
  find('time').textContent = date.format(new Date(x.due));
  find('.edit').onclick = () => edit(x.id);
  find('.pay').onclick = () => record(x.id);
  find('.pay').setAttribute('aria-label','Record payment ' + x.id);
  $('#rows').append(row);
  records.set(x.id, row);
  return row;
}
function render() {
  const q = search.value.toLowerCase().trim();
  const today = new Date();
  const todayMs = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  let count = 0;
  let overdue = 0;
  for (const x of state.invoices) {
    const row = records.get(x.id) || makeRow(x);
    const find = s => row.querySelector(s);
    const left = balance(x);
    const status = !left ? 'Paid' : x.paidCents ? 'Partial' : 'Unpaid';
    const daysLate = (todayMs - Date.parse(x.due)) / 86400000;
    const late = left > 0 && daysLate > 0;
    if(late) overdue++;
    const match = filter.value === 'all' || filter.value === status.toLowerCase()
      || (filter.value === 'open' && left > 0) || (filter.value === 'late' && late);
    row.hidden = !match || ![x.id, x.client, x.currency].join(' ').toLowerCase().includes(q);
    if (!row.hidden) count++;
    find('.name').textContent = x.client;
    find('.edit').setAttribute('aria-label','Edit client ' + x.id + ', ' + x.client);
    find('.due strong').textContent = late ? daysLate + 'd overdue' : left && daysLate === 0 ? 'Due today' : '';
    find('.total .value').textContent = money(x.amountCents, x.currency);
    find('.paid .value').textContent = money(x.paidCents, x.currency);
    find('.balance .value').textContent = money(left, x.currency);
    row.dataset.status = status;
    find('.state span').textContent = status;
    find('.state i').style.setProperty('--portion', x.paidCents / x.amountCents * 100 + '%');
    find('.pay').disabled = !left;
  }
  $('#count').textContent = count;
  $('#empty').hidden = count !== 0;
  $('.labels').hidden = count === 0;
  filter.querySelector('[value=late]').textContent = 'Overdue (' + overdue + ')';
  undo.disabled = !state.history.length;
  const last = lastChange();
  undo.title = last ? 'Undo ' + last.type + ' for ' + last.id : 'No changes to undo';
  totals();
}
function lastChange() {
  const prev = state.history.at(-1);
  if (!prev) return null;
  for (const x of state.invoices) {
    const old = prev.find(v => v.id === x.id);
    if (old.client !== x.client) return {id:x.id, type:'client edit'};
    if (old.paidCents !== x.paidCents) return {id:x.id, type:'payment'};
  }
  return {id:'invoices', type:'change'};
}
function save(next, error) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    const message = 'Could not save. Check browser storage and retry.';
    if (error) error.textContent = message;
    else notify(message);
    return false;
  }
  state = next;
  render();
  remember();
  return true;
}
function commit(dialog, patch, message) {
  const now = state.invoices.find(x => x.id === active.id);
  const row = records.get(active.id);
  const next = state.invoices.map(x => x.id === active.id ? {...x, ...patch} : x);
  const changed = Object.entries(patch).some(([k,v]) => v !== now[k]);
  if (changed && !save({invoices:next, history:[...state.history, state.invoices]},dialog.querySelector('.error'))) return;
  dialog.close();
  const target = row.hidden ? undo : dialog === payment && balance(next.find(x => x.id === active.id)) ? row.querySelector('.pay') : row.querySelector('.edit');
  target.focus({preventScroll:true});
  if (changed) notify(active.id + ' · ' + message);
}
function paymentInfo() {
  const {id, client, currency, amountCents, paidCents} = active;
  $('#pay-for').textContent = id + ' · ' + client;
  $('#unit').textContent = currency;
  $('#original').textContent = money(amountCents,currency);
  $('#received').textContent = money(paidCents,currency);
  $('#remaining').textContent = money(balance(active),currency);
  amount.max = (balance(active) / 100).toFixed(2);
}
function record(id) {
  active = state.invoices.find(x => x.id === id);
  paymentInfo();
  amount.value = '';
  preview();
  payment.showModal();
}
function cents() {
  if(!/^\d*\.?\d{0,2}$/.test(amount.value) || amount.value === '') return 0;
  return Math.round(Number(amount.value) * 100);
}
function preview() {
  const value = cents();
  const left = balance(active) - value;
  amount.removeAttribute('aria-invalid');
  $('#pay-error').textContent = '';
  $('#preview').textContent = value > 0 && left >= 0 ? 'Remaining after payment   ' + money(left,active.currency) : '';
}
amount.oninput = preview;
$('#full').onclick = () => {
  amount.value = amount.max;
  preview();
  amount.focus();
  amount.select();
};
$('#payment-form').onsubmit = e => {
  e.preventDefault();
  const v = cents();
  if (!v || v > balance(active)) {
    $('#pay-error').textContent = 'Enter 0.01 to ' + numeric(balance(active)) + ' ' + active.currency + ' with up to two decimal places.';
    amount.setAttribute('aria-invalid','true');
    amount.focus();
    amount.select();
    return;
  }
  commit(payment, {paidCents:active.paidCents + v}, money(v,active.currency) + ' saved');
};
function edit(id) {
  active = state.invoices.find(x => x.id === id);
  $('#edit-for').textContent = id;
  clientName.value = active.client;
  clientName.removeAttribute('aria-invalid');
  $('#client-error').textContent = '';
  client.showModal();
  clientName.select();
}
clientName.oninput = () => {
  clientName.removeAttribute('aria-invalid');
  $('#client-error').textContent = '';
};
$('#client-form').onsubmit = e => {
  e.preventDefault();
  const name = clientName.value.trim();
  if (!name) {
    $('#client-error').textContent = 'Enter a client name.';
    clientName.setAttribute('aria-invalid','true');
    clientName.focus();
    return;
  }
  commit(client, {client:name}, 'Client saved');
};
$('#cancel-payment').onclick = () => payment.close();
$('#cancel-client').onclick = () => client.close();
undo.onclick = () => {
  const last = lastChange();
  if (!last) return;
  if (save({invoices:state.history.at(-1), history:state.history.slice(0,-1)})) {
    notify(last.id + ' · ' + (last.type === 'payment' ? 'Payment undone' : 'Edit undone'));
    if (undo.disabled) {
      const row = records.get(last.id);
      const target = row && !row.hidden ? row.querySelector(last.type === 'payment' ? '.pay' : '.edit') : search;
      const pos = target.getBoundingClientRect();
      (pos.top >= $('header').offsetHeight && pos.bottom <= innerHeight ? target : $('#export')).focus({preventScroll:true});
    }
  }
};
function csv(value) { return '"' + String(value).replaceAll('"','""') + '"'; }
$('#export').onclick = () => {
  const lines = [['id','client','currency','amountCents','paidCents','remainingCents','due'],
    ...state.invoices.map(x => [x.id,x.client,x.currency,x.amountCents,x.paidCents,balance(x),x.due])];
  const data = lines.map(row => row.map(csv).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([data], {type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'studio-ledger.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
function remember() {
  history.replaceState({query:search.value, status:filter.value, y:scrollY}, '');
}
function refine() {
  render();
  remember();
}
filter.onchange = refine;
search.oninput = refine;
$('#reset').onclick = () => {
  search.value = '';
  filter.value = 'all';
  refine();
  search.focus();
};
window.addEventListener('storage', e => {
  if (e.key !== key) return;
  state = load();
  render();
  if (payment.open || client.open) {
    const previous = active;
    active = state.invoices.find(x => x.id === previous.id);
    if (payment.open) {
      paymentInfo();
      preview();
      if (active.paidCents !== previous.paidCents) $('#pay-error').textContent = 'Balance changed in another tab. Review before saving.';
    } else if (previous.client !== active.client) {
      $('#client-error').textContent = 'Name changed to ' + active.client + ' in another tab. Save to replace it.';
    }
  }
});
state = load();
if (!localStorage.getItem(key)) {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { notify('Storage unavailable'); }
}
history.scrollRestoration = 'manual';
search.value = history.state?.query || '';
filter.value = history.state?.status || 'all';
makeTotals();
render();
scrollTo(0, history.state?.y || 0);
window.addEventListener('scrollend', remember);
