const original=[{"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},{"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},{"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},{"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},{"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},{"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},{"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},{"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}];
const $ = selector => document.querySelector(selector);
const key = 'studio-ledger-v1';
const state = JSON.parse(localStorage.getItem(key)) || {invoices:original, history:[]};
const search = $('#search');
const filter = $('#filter');
const rows = $('#rows');
const payment = $('#payment');
const client = $('#client');
const amount = $('#amount');
const nameInput = $('#name');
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

function money(cents, currency) {
  return new Intl.NumberFormat('en-US', {
    style:'currency', currency, minimumFractionDigits:2, maximumFractionDigits:2
  }).format(cents / 100);
}

const outstanding = x => x.amountCents - x.paidCents;
const statusOf = x => !outstanding(x) ? 'paid' : x.paidCents ? 'partial' : 'unpaid';
const dueDate = x => new Date(x.due + 'T00:00:00');
function overdue(x) {
  const now = new Date();
  return outstanding(x) > 0 && dueDate(x) < now.setHours(0,0,0,0);
}

function matches(x, q, status) {
  const text = [x.id, x.client, x.currency].join(' ').toLowerCase();
  return q.every(word => text.includes(word)) && (
    status === 'all' ||
    (status === 'open' && outstanding(x) > 0) ||
    (status === 'overdue' && overdue(x)) ||
    status === statusOf(x)
  );
}

function renderSummary() {
  const open = state.invoices.filter(x => outstanding(x) > 0);
  const late = open.filter(overdue);
  $('#open-count').textContent = open.length + ' open';
  $('#overdue-count').textContent = late.length + ' overdue';
  $('#overdue').disabled = !late.length;
  $('#currencies').replaceChildren();
  for (const unit of ['USD','EUR','TWD']) {
    const sum = list => list.filter(x => x.currency === unit).reduce((n,x) => n + outstanding(x), 0);
    const el = document.createElement('div');
    const code = document.createElement('span');
    const total = document.createElement('strong');
    const past = document.createElement('small');
    code.textContent = unit;
    total.textContent = money(sum(open), unit);
    const amountLate = sum(late);
    past.textContent = amountLate ? money(amountLate,unit) + ' overdue' : 'None overdue';
    el.append(code, total, past);
    $('#currencies').append(el);
  }
}

function renderList() {
  const q = search.value.trim().toLowerCase().split(/\s+/);
  const visible = state.invoices.filter(x => matches(x, q, filter.value));
  $('#empty').hidden = visible.length !== 0;
  $('#count').textContent = visible.length;
  rows.replaceChildren();
  for (const x of visible) {
    const row = $('#record').content.firstElementChild.cloneNode(true);
    row.dataset.invoice = x.id;
    const at = selector => row.querySelector(selector);
    at('.invoice').textContent = x.id;
    at('.edit span').textContent = x.client;
    at('.edit').setAttribute('aria-label','Edit client ' + x.id + ' · ' + x.client);
    at('.edit').title = 'Edit client ' + x.id;
    at('.edit').onclick = () => openClient(x);
    at('time').dateTime = x.due;
    at('time').textContent = dueDate(x).toLocaleDateString('en-US',{month:'short', day:'numeric', year:'numeric'});
    const late = overdue(x);
    at('.due-label').textContent = late ? 'Overdue' : 'Due ';
    at('.due').classList.toggle('late', late);
    const status = statusOf(x);
    at('.state > span').classList.add(status);
    at('.state span span').textContent = status[0].toUpperCase() + status.slice(1);
    at('.amount').textContent = money(x.amountCents,x.currency);
    at('.paid-sum span').textContent = money(x.paidCents,x.currency);
    at('.of-total').textContent = ' paid of ' + at('.amount').textContent;
    at('.remaining strong').textContent = money(outstanding(x),x.currency);
    at('.remaining').title = x.currency + ' remaining';
    const pay = at('.pay');
    pay.setAttribute('aria-label','Record payment ' + x.id);
    pay.onclick = () => openPayment(x);
    if (!outstanding(x)) {
      pay.disabled = true;
      pay.lastChild.textContent = 'Settled';
      pay.querySelector('use').setAttribute('href','#check');
      pay.setAttribute('aria-label','Paid in full ' + x.id);
    }
    rows.append(row);
  }
}

function lastChange() {
  const previous = state.history.at(-1);
  if (!previous) return;
  for (const [i,x] of state.invoices.entries()) {
    if (x.paidCents !== previous[i].paidCents) return {id:x.id, type:'payment', action:'.pay'};
    if (x.client !== previous[i].client) return {id:x.id, type:'client edit', action:'.edit'};
  }
}

function render() {
  renderSummary();
  renderList();
  $('#undo').disabled = !state.history.length;
  const last = lastChange();
  $('#undo').title = last ? 'Undo ' + last.type + ' on ' + last.id : 'Undo last change';
}

function focusRow(id, action, index) {
  const row = Array.from(rows.children).find(r => r.dataset.invoice === id)
    || rows.children[Math.min(index,rows.children.length - 1)];
  const target = row?.querySelector(action + ':enabled') || row?.querySelector('.edit') || $('#clear');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
}

function commit(modal, patch, message) {
  const index = Array.from(rows.children).findIndex(r => r.dataset.invoice === selected.id);
  state.history.push(structuredClone(state.invoices));
  Object.assign(selected,patch);
  save();
  modal.close();
  render();
  focusRow(selected.id, modal === client ? '.edit' : '.pay', index);
  note(message);
}

$('#undo').onclick = () => {
  const last = lastChange();
  if (!state.history.length) return;
  state.invoices = state.history.pop();
  save();
  render();
  if (last && $('#undo').disabled) {
    const row = Array.from(rows.children).find(r => r.dataset.invoice === last.id);
    if (row) focusRow(last.id, last.action, 0);
    else filter.focus({preventScroll:true});
  }
  note(last ? last.id + ' · Change undone' : 'Last change undone');
};

function openPayment(x) {
  selected = x;
  $('#pay-label').textContent = x.id + ' · ' + x.client;
  $('#before').textContent = money(outstanding(x), x.currency);
  $('#unit').textContent = x.currency;
  amount.value = '';
  preview();
  payment.showModal();
}

// Split the decimal before calculating cents so extra decimal places are never rounded.
function readCents() {
  const value = amount.value.trim();
  if (!/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(value)) return NaN;
  const [whole,fraction=''] = value.split(/[.,]/);
  return Number(whole)*100 + Number(fraction.padEnd(2,'0'));
}

function preview() {
  const cents = readCents();
  const left = outstanding(selected) - cents;
  amount.removeAttribute('aria-invalid');
  $('#pay-error').textContent = '';
  $('#preview').textContent = cents > 0 && left >= 0
    ? 'Remaining after payment  ' + money(left, selected.currency)
    : '';
}
amount.oninput = preview;
$('#full').onclick = () => {
  amount.value = (outstanding(selected)/100).toFixed(2);
  preview();
  amount.focus();
  amount.select();
};
$('#payment-form').onsubmit = event => {
  event.preventDefault();
  const cents = readCents();
  let error = '';
  if (!Number.isFinite(cents)) error = 'Use a positive amount with up to two decimal places.';
  else if (cents <= 0) error = 'Enter a payment greater than zero.';
  else if (cents > outstanding(selected)) error = 'Maximum payment is ' + money(outstanding(selected),selected.currency) + '.';
  if (error) {
    $('#pay-error').textContent = error;
    amount.setAttribute('aria-invalid','true');
    amount.focus();
    amount.select();
    return;
  }
  commit(payment, {paidCents:selected.paidCents + cents},
    selected.id + ' · ' + money(cents, selected.currency) + ' saved');
};
$('#cancel-payment').onclick = () => payment.close();

function openClient(x) {
  selected = x;
  $('#client-invoice').textContent = x.id;
  nameInput.value = x.client;
  clearNameError();
  client.showModal();
  nameInput.select();
}

function clearNameError() {
  $('#client-error').textContent = '';
  nameInput.removeAttribute('aria-invalid');
}
nameInput.oninput = clearNameError;
$('#client-form').onsubmit = event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    $('#client-error').textContent = 'Enter a client name.';
    nameInput.setAttribute('aria-invalid','true');
    nameInput.focus();
    return;
  }
  if (name === selected.client) return client.close();
  commit(client, {client:name}, selected.id + ' · Client saved');
};
$('#cancel-client').onclick = () => client.close();

function applyFilters() {
  sessionStorage.setItem(key + '-view', JSON.stringify({q:search.value,status:filter.value}));
  renderList();
  window.scrollTo(0,0);
}
search.oninput = applyFilters;
filter.onchange = applyFilters;
function showAll(status) {
  search.value = '';
  filter.value = status;
  applyFilters();
  filter.focus({preventScroll:true});
}
$('#clear').onclick = () => showAll('all');
$('#overdue').onclick = () => showAll('overdue');
document.addEventListener('keydown', e => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !payment.open && !client.open && e.target !== search) {
    e.preventDefault();
    search.focus();
    search.select();
  }
});
const view = JSON.parse(sessionStorage.getItem(key + '-view'));
if (view) {
  search.value = view.q;
  filter.value = view.status;
}
const compact = matchMedia('(max-width: 550px)');
function updatePlaceholder() {
  search.placeholder = compact.matches ? 'Find invoice' : 'Search client, invoice or currency';
}
compact.onchange = updatePlaceholder;
updatePlaceholder();
function csv(x){return '"'+String(x).replaceAll('"','""')+'"'}
$('#export').onclick=()=>{const lines=[['id','client','currency','amountCents','paidCents','remainingCents','due'],...state.invoices.map(x=>[x.id,x.client,x.currency,x.amountCents,x.paidCents,x.amountCents-x.paidCents,x.due])];const url=URL.createObjectURL(new Blob([lines.map(row=>row.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='studio-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};

save();
render();
