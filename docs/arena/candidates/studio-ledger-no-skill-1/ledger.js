const original=[{"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},{"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},{"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},{"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},{"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},{"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},{"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},{"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}];

const key = 'studio-ledger-v1';
const state = JSON.parse(localStorage.getItem(key)) || {invoices: original, history: []};
const $ = selector => document.querySelector(selector);
const rows = $('#rows'), search = $('#search'), filter = $('#filter');
const payment = $('#payment'), client = $('#client'), amount = $('#amount'), nameInput = $('#name');
const balance = x => x.amountCents - x.paidCents;
const statusOf = x => !balance(x) ? 'paid' : x.paidCents ? 'partial' : 'unpaid';
const money = (cents, currency) => new Intl.NumberFormat('en-US',{style:'currency', currency}).format(cents / 100);
const dueDate = x => new Date(x.due + 'T00:00:00');
const dateLabel = new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',year:'numeric'});
const overdue = x => balance(x) > 0 && dueDate(x) < new Date().setHours(0,0,0,0);
let selected, noticeTimeout;

function save() {
  localStorage.setItem(key, JSON.stringify(state));
}
function note(message) {
  const status = $('#status');
  clearTimeout(noticeTimeout);
  status.textContent = message;
  status.classList.add('active');
  noticeTimeout = setTimeout(() => {
    status.classList.remove('active');
    status.textContent = '';
  }, 5500);
}

function renderSummary() {
  const lateCount = state.invoices.filter(overdue).length;
  $('#overdue span').textContent = lateCount + ' overdue';
  $('#overdue').disabled = lateCount === 0 && filter.value !== 'overdue';
  $('#overdue').setAttribute('aria-pressed', filter.value === 'overdue');
  $('#totals').replaceChildren();
  for (const currency of ['USD','EUR','TWD']) {
    const invoices = state.invoices.filter(x => x.currency === currency);
    const sum = list => list.reduce((total,x) => total + balance(x),0);
    const total = document.createElement('div');
    const unit = document.createElement('span');
    const value = document.createElement('strong');
    const late = document.createElement('span');
    unit.textContent = currency;
    value.textContent = money(sum(invoices), currency);
    late.textContent = 'Overdue ' + money(sum(invoices.filter(overdue)), currency);
    total.append(unit, value, late);
    $('#totals').append(total);
  }
}

function makeRow(x) {
  const tr = $('#invoice-row').content.firstElementChild.cloneNode(true);
  const find = selector => tr.querySelector(selector);
  tr.dataset.invoice = x.id;
  const edit = find('.edit'), pay = find('.pay');
  edit.setAttribute('aria-label', 'Edit client ' + x.id + ', ' + x.client);
  edit.title = 'Edit client ' + x.id;
  edit.querySelector('span').textContent = x.client;
  edit.onclick = () => {
    selected = x;
    $('#edit-info').textContent = 'Invoice ' + x.id;
    nameInput.value = x.client;
    setError(nameInput,'');
    client.showModal();
    nameInput.select();
  };
  find('.number').textContent = x.id;
  find('time').dateTime = x.due;
  find('time').textContent = dateLabel.format(dueDate(x));
  find('.late').hidden = !overdue(x);
  const status = statusOf(x);
  tr.dataset.state = status;
  find('.badge').textContent = {paid:'Paid', partial:'Partial', unpaid:'Unpaid'}[status];
  find('.amount .value').textContent = money(x.amountCents,x.currency);
  find('.paid .value').textContent = money(x.paidCents,x.currency);
  find('.balance strong').textContent = money(balance(x),x.currency);
  pay.setAttribute('aria-label','Record payment ' + x.id);
  pay.disabled = !balance(x);
  pay.onclick = () => {
    selected = x;
    $('#pay-info').textContent = x.id + ' · ' + x.client;
    $('#current').textContent = money(balance(x),x.currency);
    $('#unit').textContent = x.currency;
    amount.value = '';
    setError(amount,'');
    project();
    payment.showModal();
  };
  return tr;
}

function render() {
  const q = search.value.trim().toLowerCase();
  const mode = filter.value;
  const visible = state.invoices.filter(x => {
    if (!(x.id + ' ' + x.client).toLowerCase().includes(q)) return false;
    if (mode === 'open') return balance(x) > 0;
    if (mode === 'overdue') return overdue(x);
    return mode === 'all' || statusOf(x) === mode;
  }).sort((a,b) => Number(!balance(a)) - Number(!balance(b)) || a.due.localeCompare(b.due));
  rows.replaceChildren(...visible.map(makeRow));
  $('#empty').hidden = visible.length !== 0;
  $('#count').textContent = visible.length;
  $('#result').textContent = visible.length + (visible.length === 1 ? ' invoice' : ' invoices');
  $('#undo').disabled = !state.history.length;
  renderSummary();
}

function updateView() {
  history.replaceState({query:search.value, filter:filter.value}, '');
  render();
}
search.oninput = filter.onchange = updateView;
$('#reset').onclick = () => {
  search.value = '';
  filter.value = 'all';
  updateView();
  search.focus();
};
$('#overdue').onclick = () => {
  filter.value = filter.value === 'overdue' ? 'all' : 'overdue';
  updateView();
};

// Keep the original snapshot format, including edits made in previous sessions.
function commit(dialog, apply, message) {
  const index = Array.from(rows.children).findIndex(row => row.dataset.invoice === selected.id);
  state.history.push(structuredClone(state.invoices));
  apply();
  save();
  dialog.close();
  render();
  // A newly settled invoice sorts to the end. Keep the user at the same list position.
  const target = rows.children[Math.min(index, rows.children.length - 1)];
  const next = dialog === payment && target?.querySelector('.pay:enabled');
  const focus = next || target?.querySelector('.edit') || $('#reset');
  focus.focus({preventScroll:true});
  (target || focus).scrollIntoView({block:'nearest'});
  note(message);
}

function setError(input, message) {
  $(input === amount ? '#pay-error' : '#client-error').textContent = message;
  input.setAttribute('aria-invalid', Boolean(message));
  if (message) input.focus();
}
function enteredCents() {
  const s = amount.value.trim();
  if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(s)) return NaN;
  const [whole, fraction = ''] = s.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}
function project() {
  const n = enteredCents(), remaining = balance(selected);
  const valid = n > 0 && n <= remaining;
  $('#after').textContent = valid ? money(remaining - n,selected.currency) : '—';
  return valid;
}
amount.oninput = () => {
  setError(amount,'');
  project();
};
$('#full').onclick = () => {
  amount.value = (balance(selected) / 100).toFixed(2);
  amount.oninput();
  amount.focus();
  amount.select();
};
$('#payment-form').onsubmit = e => {
  e.preventDefault();
  if (!project()) {
    const limit = money(balance(selected),selected.currency);
    setError(amount, 'Enter a positive amount up to ' + limit + ' with at most 2 decimals.');
    return;
  }
  const n = enteredCents();
  commit(payment, () => selected.paidCents += n,
    selected.id + ' · ' + (n === balance(selected) ? 'Paid in full' : money(n,selected.currency) + ' saved'));
};
$('#cancel-payment').onclick = () => payment.close();
nameInput.oninput = () => setError(nameInput,'');
$('#client-form').onsubmit = e => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return setError(nameInput,'Enter a client name.');
  if (name === selected.client) return client.close();
  commit(client, () => selected.client = name, selected.id + ' · Client saved');
};
$('#cancel-client').onclick = () => client.close();

$('#undo').onclick = () => {
  const snapshot = state.history.pop();
  if (!snapshot) return;
  const previous = state.invoices;
  const changed = snapshot.find((x,i) =>
    x.paidCents !== previous[i]?.paidCents || x.client !== previous[i]?.client);
  state.invoices = snapshot;
  save();
  render();
  const row = Array.from(rows.children).find(r => r.dataset.invoice === changed?.id);
  const paymentUndone = changed && changed.paidCents !== previous.find(x => x.id === changed.id)?.paidCents;
  note(changed ? changed.id + (paymentUndone ? ' · Payment undone' : ' · Name restored') : 'Change undone');
  row?.scrollIntoView({block:'nearest'});
  if ($('#undo').disabled) {
    const next = paymentUndone && row?.querySelector('.pay:enabled');
    (next || row?.querySelector('.edit') || search).focus({preventScroll:true});
  }
};

function csv(v) { return '"' + String(v).replaceAll('"','""') + '"'; }
$('#export').onclick = () => {
  const lines = [
    ['id','client','currency','amountCents','paidCents','remainingCents','due'],
    ...state.invoices.map(x => [x.id,x.client,x.currency,x.amountCents,x.paidCents,balance(x),x.due])
  ];
  const data = lines.map(row => row.map(csv).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([data], {type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'studio-ledger.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};

search.value = history.state?.query ?? '';
filter.value = history.state?.filter ?? 'all';
save();
render();

