const $ = selector => document.querySelector(selector);
const storageKey = 'studio-ledger-v1';
const viewKey = storageKey + '-view';
const seed = JSON.parse($('#seed').textContent);
const pick = (id, list = state.invoices) => list.find(invoice => invoice.id === id);
const remaining = invoice => invoice.amountCents - invoice.paidCents;
const progress = invoice => !remaining(invoice) ? 'paid' : invoice.paidCents ? 'partial' : 'unpaid';
const overdue = invoice => remaining(invoice) > 0 && new Date(invoice.due + 'T23:59:59.999') < new Date();
const number = new Intl.NumberFormat('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
const money = (cents, currency) => ({USD:'$',EUR:'€',TWD:'NT$'}[currency] || currency+' ') + number.format(cents/100);
const date = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'});
const write = data => localStorage.setItem(storageKey, JSON.stringify(data));
const read = () => JSON.parse(localStorage.getItem(storageKey));

let state = read() || {invoices: seed, history: []};
let selected, trigger, statusTimer;
const search = $('#search'), filter = $('#filter');
const payment = $('#payment'), client = $('#client');
const amount = $('#amount'), clientName = $('#client-name');
const rows = new Map();
const labels = {all:'All',open:'Open',overdue:'Overdue',paid:'Paid',partial:'Partial',unpaid:'Unpaid'};

// The fine lines follow the curves of an engraved banknote.
for (let i=0; i<34; i++) {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  const y = 75 + 2.8*i;
  path.setAttribute('d','M-20 '+y+' C170 '+(235-i*3)+' 205 -10 400 '+y+
    ' S700 '+(64-i)+' 810 '+y+' S1075 '+(110+i*4)+' 1220 '+(-50+i*4));
  $('#engraving').append(path);
}

function notice(message) {
  clearTimeout(statusTimer);
  $('#status').textContent = message;
  statusTimer = setTimeout(() => $('#status').textContent = '', 4800);
}

function matches(invoice) {
  const terms = [invoice.id, invoice.client, invoice.currency].join(' ').toLocaleLowerCase();
  return terms.includes(search.value.trim().toLocaleLowerCase()) &&
    (filter.value === 'all' || (filter.value === 'open' && remaining(invoice)>0) ||
    (filter.value === 'overdue' && overdue(invoice)) || progress(invoice) === filter.value);
}

function buildRow(id) {
  const row = $('#row').content.firstElementChild.cloneNode(true);
  row.dataset.invoice = id;
  row.querySelector('.ref span').textContent = id;
  row.querySelector('.pay').setAttribute('aria-label','Record payment '+id);
  row.querySelector('.pay').onclick = event => edit(id, payment, event.currentTarget);
  row.querySelector('.edit').onclick = event => edit(id, client, event.currentTarget);
  rows.set(id,row);
  $('#rows').append(row);
  return row;
}

function updateRow(invoice) {
  const row = rows.get(invoice.id) || buildRow(invoice.id);
  const cell = sel => row.querySelector(sel);
  row.dataset.state = progress(invoice);
  cell('.ref small').textContent = labels[progress(invoice)];
  cell('.edit span').textContent = invoice.client;
  cell('.edit').setAttribute('aria-label','Edit client '+invoice.id+', '+invoice.client);
  cell('.edit').title = 'Edit client';
  cell('time').dateTime = invoice.due;
  cell('time').textContent = date.format(new Date(invoice.due+'T12:00:00'));
  cell('.due small').hidden = !overdue(invoice);
  cell('.amount bdi').textContent = money(invoice.amountCents,invoice.currency);
  cell('.paid bdi').textContent = money(invoice.paidCents,invoice.currency);
  cell('.remaining bdi').textContent = money(remaining(invoice),invoice.currency);
  cell('.pay').hidden = !remaining(invoice);
  cell('.settled').hidden = remaining(invoice) > 0;
  row.hidden = !matches(invoice);
  return !row.hidden;
}

function lastChange() {
  const before = state.history.at(-1);
  if (!before) return null;
  for (const item of state.invoices) {
    const previous = pick(item.id,before);
    if (item.paidCents !== previous.paidCents) return {text:'payment', id:item.id, field:'.pay'};
    if (item.client !== previous.client) return {text:'client edit', id:item.id, field:'.edit'};
  }
  return {text:'change',id:'',field:'.edit'};
}

function render() {
  const all = state.invoices;
  const count = all.filter(updateRow).length;
  $('#empty').hidden = count > 0;
  $('#count').textContent = count;
  $('#result').textContent = count+' of '+all.length+' invoices';
  $('.select span').textContent = labels[filter.value]+' ('+count+')';
  $('#scope').textContent = 'All '+all.length+' invoices';
  const late = all.filter(overdue).length;
  $('#late span').textContent = late+' overdue';
  $('#late').setAttribute('aria-pressed',String(filter.value==='overdue'));
  $('#totals').replaceChildren();
  for (const currency of new Set(all.map(invoice => invoice.currency))) {
    const outstanding = all.filter(item => item.currency===currency).reduce((total,item)=>total+remaining(item),0);
    const unit = document.createElement('dt'), value = document.createElement('dd');
    unit.textContent = currency;
    value.textContent = number.format(outstanding/100);
    const pair = document.createElement('div');
    pair.append(unit,value);
    $('#totals').append(pair);
  }
  const change = lastChange();
  $('#undo').disabled = !change;
  $('#undo').title = change ? ('Undo '+change.text+' '+change.id).trim() : 'No changes to undo';
}

function applyView() {
  render();
  sessionStorage.setItem(viewKey, JSON.stringify({query:search.value, filter:filter.value}));
}
search.oninput = filter.onchange = applyView;
$('#late').onclick = () => {
  filter.value = filter.value==='overdue' ? 'all' : 'overdue';
  applyView();
};
$('#clear').onclick = () => {
  search.value = '';
  filter.value = 'all';
  applyView();
  search.focus();
};

function edit(id, dialog, button) {
  selected = pick(id);
  trigger = button;
  clearTimeout(statusTimer);
  $('#status').textContent = '';
  dialog.querySelector('[role=alert]').textContent = '';
  dialog.querySelector('input').removeAttribute('aria-invalid');
  if (dialog === payment) {
    $('#payment-info').textContent = id+' · '+selected.client;
    $('#balance').textContent = money(remaining(selected),selected.currency);
    $('#currency').textContent = selected.currency;
    amount.value = '';
    $('#after').textContent = '';
  } else {
    $('#client-info').textContent = id;
    clientName.value = selected.client;
  }
  dialog.showModal();
  if (dialog === client) clientName.select();
}
$('#cancel-client').onclick = () => client.close();
$('#cancel-payment').onclick = () => payment.close();

function fail(input, message) {
  input.form.querySelector('[role=alert]').textContent = message;
  input.setAttribute('aria-invalid','true');
  input.focus();
}

// Parse cents as digits. Never round a fractional cent into a valid payment.
function paymentCents() {
  const text = amount.value.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d{0,2})?$/.test(text)) return NaN;
  const [whole,fraction=''] = text.replaceAll(',','').split('.');
  return Number(whole)*100 + Number(fraction.padEnd(2,'0'));
}

function preview() {
  amount.removeAttribute('aria-invalid');
  $('#pay-error').textContent = '';
  const cents = paymentCents();
  const after = remaining(selected)-cents;
  $('#after').textContent = cents>0 && after>=0 ? 'After payment: '+money(after,selected.currency)+' remaining' : '';
}
amount.oninput = preview;
$('#full').onclick = () => {
  amount.value = (remaining(selected)/100).toFixed(2);
  preview();
  amount.focus();
  amount.select();
};
clientName.oninput = () => {
  clientName.removeAttribute('aria-invalid');
  $('#client-error').textContent = '';
};

function restorePosition(id, field) {
  const row = rows.get(id);
  const target = row?.querySelector(field);
  if (target && !row.hidden) {
    (target.hidden ? row.querySelector('.edit') : target).focus({preventScroll:true});
  } else {
    search.focus();
  }
}

function commit(dialog, changed, message) {
  const next = {
    invoices: state.invoices.map(item => item.id===changed.id ? changed : item),
    history:[...state.history,state.invoices]
  };
  try {
    write(next);
  } catch {
    fail(dialog.querySelector('input'),'Not saved. Free browser storage and try again.');
    return;
  }
  state = next;
  dialog.close();
  render();
  if (!trigger.getClientRects().length) restorePosition(changed.id, '.edit');
  notice(message);
}

$('#payment-form').onsubmit = event => {
  event.preventDefault();
  const cents = paymentCents();
  const current = pick(selected.id);
  const limit = remaining(current);
  if (current.paidCents !== selected.paidCents) {
    selected = current;
    $('#balance').textContent = money(limit,current.currency);
    $('#after').textContent = '';
    return fail(amount,'Balance changed in another tab. Review before saving.');
  }
  if (!(cents>0 && cents<=limit)) {
    return fail(amount,'Enter 0.01 to '+number.format(limit/100)+' with up to 2 decimal places.');
  }
  commit(payment, {...current,paidCents:current.paidCents+cents}, current.id+' · '+money(cents,current.currency)+' saved');
};
$('#client-form').onsubmit = event => {
  event.preventDefault();
  const name = clientName.value.trim(), current = pick(selected.id);
  if (!name) return fail(clientName,'Enter a client name.');
  if (name === current.client) return client.close();
  if (current.client !== selected.client) {
    selected = current;
    return fail(clientName,'Client is now '+current.client+'. Save again to replace.');
  }
  commit(client,{...current,client:name},current.id+' · Client saved');
};
$('#undo').onclick = () => {
  const change = lastChange();
  if (!change) return;
  const next = {invoices:state.history.at(-1),history:state.history.slice(0,-1)};
  try {
    write(next);
  } catch {
    return notice('Undo failed. Free browser storage.');
  }
  state = next;
  render();
  notice(change.id+' · Undone');
  if ($('#undo').disabled) restorePosition(change.id, change.field);
};

function exportCSV() {
  const rows = [
    ['id','client','currency','amountCents','paidCents','remainingCents','due'],
    ...state.invoices.map(item => [
      item.id,item.client,item.currency,item.amountCents,item.paidCents,remaining(item),item.due
    ])
  ];
  const quote = item => '"' + String(item).replaceAll('"','""') + '"';
  const csv = rows.map(row => row.map(quote).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'studio-ledger.csv';
  link.click();
  setTimeout(()=> URL.revokeObjectURL(url),1000);
}
$('#export').onclick=exportCSV;

window.addEventListener('storage', event => {
  if (event.key===storageKey && event.newValue) {
    state = JSON.parse(event.newValue);
    render();
  }
});
const view = JSON.parse(sessionStorage.getItem(viewKey) || 'null');
if (view) {
  search.value = view.query;
  filter.value = view.filter;
}
if (!localStorage.getItem(storageKey)) {
  try { write(state); } catch { notice('Storage full'); }
}
render();

