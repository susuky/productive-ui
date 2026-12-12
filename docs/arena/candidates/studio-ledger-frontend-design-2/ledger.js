const original=[{"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},{"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},{"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},{"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},{"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},{"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},{"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},{"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}];

const $ = selector => document.querySelector(selector);
const search = $('#search');
const narrow = matchMedia('(max-width: 414px)');
function searchHint() {
  search.placeholder = narrow.matches ? 'Search invoices' : 'Search client or invoice';
}
searchHint();
narrow.addEventListener('change',searchHint);
const filter = $('#filter');
const rows = $('#rows');
const undo = $('#undo');
const clientName = $('#client-name');
const amount = $('#amount');
const key = 'studio-ledger-v1';
const state = JSON.parse(localStorage.getItem(key)) || { invoices: original, history: [] };
const viewKey = key + ':view';
const view = JSON.parse(sessionStorage.getItem(viewKey)) || {};
search.value = view.search || '';
filter.value = view.status || 'all';
let selected;
let noticeTimer;
const dateFormat = new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric', year:'numeric',timeZone:'UTC'});
const currencies = ['USD', 'EUR', 'TWD'];
const formats = Object.fromEntries(currencies.map(code => [code, new Intl.NumberFormat('en-US', {
  style: 'currency', currency: code, minimumFractionDigits: 2, maximumFractionDigits: 2
})]));
const money = (cents, code) => formats[code].format(cents/100);
const left = invoice => invoice.amountCents - invoice.paidCents;
const paymentState = invoice => left(invoice) === 0 ? 'paid' : invoice.paidCents ? 'partial' : 'unpaid';
function today() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}
function daysLate(invoice) {
  return left(invoice) ? (today() - Date.parse(invoice.due)) / 86400000 : 0;
}

function element(tag, className, value) {
  const el = document.createElement(tag);
  el.className = className;
  if (value != null) el.textContent = value;
  return el;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden','true');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}

function engrave() {
  // Offset curves give the balance strip its banknote edge.
  const background = $('#engraving');
  for (let n = 0; n <= 28; n++) {
    const line = document.createElementNS(background.namespaceURI, 'path');
    const t = n / 28;
    line.setAttribute('d', 'M-10 ' + (78+85*t) +
      ' C80 ' + (210-85*t) + ' 153 ' + (44+190*t) + ' 296 128' +
      ' S515 ' + (100+105*t) + ' 646 ' + (117-15*t) +
      ' S885 ' + (180-128*t) + ' 1008 ' + (119+31*t) +
      ' S1133 ' + (56-165*t) + ' 1220 ' + (70-125*t));
    background.append(line);
  }
}

function note(text) {
  clearTimeout(noticeTimer);
  $('#status').textContent = text;
  noticeTimer = setTimeout(() => $('#status').textContent = '', 3500);
}
function save() {
  localStorage.setItem(key, JSON.stringify(state));
}
function rememberView() {
  sessionStorage.setItem(viewKey, JSON.stringify({search:search.value,status:filter.value,y:scrollY}));
}
function change(patch, message) {
  const button = $('dialog[open]').id === 'payment' ? '.pay' : '.edit';
  const order = state.invoices.indexOf(selected);
  const row = rows.querySelector('[data-invoice="' + selected.id + '"]');
  const index = row.sectionRowIndex;
  const top = row.getBoundingClientRect().top;
  state.history.push(structuredClone(state.invoices));
  Object.assign(state.invoices[order],patch);
  save();
  $('dialog[open]').close();
  render();
  // Keep the invoice in place. When it leaves a filtered list, continue at its neighbour.
  const current = rows.querySelector('[data-invoice="' + selected.id + '"]');
  const neighbour = rows.children[Math.min(index,rows.children.length-1)];
  const target = current && current.sectionRowIndex === index ? current : neighbour;
  if (target) {
    const action = target.querySelector(button + ':enabled') || target.querySelector('.edit');
    action.focus({preventScroll:true});
    window.scrollBy(0, target.getBoundingClientRect().top - top);
  } else {
    $('#reset').focus();
  }
  note(message + (current ? '' : ' · Outside current filter'));
}
function lastEdit() {
  const prev = state.history.at(-1);
  if (!prev) return '';
  const changed = state.invoices.find((x,i) => x.client !== prev[i].client || x.paidCents !== prev[i].paidCents);
  if (!changed) return 'last change';
  const before = prev.find(x => x.id === changed.id);
  return (before.client !== changed.client ? 'client edit' : 'payment') + ' for ' + changed.id;
}
undo.onclick = () => {
  if (!state.history.length) return;
  const what = lastEdit();
  state.invoices = state.history.pop();
  save();
  render();
  note('Undid ' + what);
  if (undo.disabled) search.focus({preventScroll:true});
};

function balances() {
  const open = state.invoices.filter(left).length;
  $('#open-count').textContent = open + ' open invoice' + (open === 1 ? '' : 's');
  $('#totals').replaceChildren(...currencies.map(code => {
    const cents = state.invoices.filter(x => x.currency === code).reduce((sum, x) => sum + left(x), 0);
    const group = element('div','currency');
    group.append(element('span','code',code), element('strong','sum',money(cents,code)));
    return group;
  }));
}

function invoiceRow(invoice) {
  const {id, client, due, currency, amountCents, paidCents} = invoice;
  const status = paymentState(invoice);
  const tr = element('tr',status);
  tr.dataset.invoice = id;
  const idCell = element('th','id',id);
  idCell.scope = 'row';
  const name = element('td','name');
  const edit = element('button','edit');
  edit.setAttribute('aria-label','Edit client ' + id);
  edit.title = 'Edit client ' + id;
  edit.append(element('span','',client),icon('pencil'));
  edit.onclick = () => editClient(invoice);
  name.append(edit);
  const dueCell = element('td','due');
  const time = element('time','',dateFormat.format(new Date(due)));
  time.dateTime = due;
  dueCell.append(time);
  const days = daysLate(invoice);
  if (days > 0) dueCell.append(element('span','late',days + (days === 1 ? ' day late' : ' days late')));
  else if (days === 0 && left(invoice)) dueCell.append(element('span','today','Due today'));
  const statusCell = element('td','status');
  const tag = element('span','label',status[0].toUpperCase() + status.slice(1));
  tag.prepend(icon(status));
  statusCell.append(tag);
  tr.append(idCell,name,dueCell,statusCell);
  for (const [label,cents] of [['Amount',amountCents],['Paid',paidCents],['Remaining',left(invoice)]]) {
    const number = element('td','number ' + label.toLowerCase(),money(cents,currency));
    number.prepend(element('span','mobile-label',label));
    tr.append(number);
  }
  const actions = element('td','actions');
  const payment = element('button','pay',left(invoice) ? 'Record payment' : 'Paid in full');
  payment.prepend(icon(left(invoice) ? 'plus' : 'tick'));
  payment.setAttribute('aria-label',(left(invoice) ? 'Record payment ' : 'Paid in full ') + id);
  payment.disabled = !left(invoice);
  payment.onclick = () => recordPayment(invoice);
  actions.append(payment);
  tr.append(actions);
  return tr;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const status = filter.value;
  const visible = state.invoices.filter(x => {
    const matches = (x.id + ' ' + x.client + ' ' + x.currency).toLowerCase().includes(query);
    if (!matches) return false;
    if (status === 'open') return left(x) > 0;
    if (status === 'overdue') return daysLate(x) > 0;
    return status === 'all' || status === paymentState(x);
  });
  visible.sort((a,b) => Number(!left(a)) - Number(!left(b)) || a.due.localeCompare(b.due));
  rows.replaceChildren(...visible.map(invoiceRow));
  $('#clear').hidden = !search.value;
  $('kbd').hidden = !!search.value;
  $('#empty').hidden = !!visible.length;
  $('table').hidden = !visible.length;
  $('#count').textContent = visible.length;
  undo.disabled = !state.history.length;
  undo.title = undo.disabled ? 'Undo' : 'Undo ' + lastEdit();
  $('.filter').classList.toggle('selected',filter.value !== 'all');
  balances();
}
function updateList() {
  render();
  $('#status').textContent = '';
  const stickyHeader = getComputedStyle($('header')).position === 'sticky' ? $('header').offsetHeight : 0;
  const listStart = $('.balances').getBoundingClientRect().bottom - stickyHeader;
  if (listStart < 0) window.scrollBy(0,listStart);
  rememberView();
}
search.oninput = filter.onchange = updateList;
$('#clear').onclick = () => { search.value = ''; updateList(); search.focus(); };
$('#reset').onclick = () => { filter.value = 'all'; $('#clear').click(); };
window.addEventListener('pagehide',rememberView);
document.addEventListener('keydown',e => {
  if ($('dialog[open]') || e.target.matches('input,select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); search.focus(); search.select(); }
});

function setError(input,message) {
  input.setAttribute('aria-invalid',String(!!message));
  $(input === amount ? '#pay-error' : '#client-error').textContent = message;
  if (message) input.focus();
}
function editClient(invoice) {
  selected = invoice;
  $('#client-context').textContent = 'Invoice ' + invoice.id;
  setError(clientName,'');
  clientName.value = invoice.client;
  $('#client').showModal();
  clientName.select();
}
clientName.oninput = () => setError(clientName,'');
$('#client-form').onsubmit = e => {
  e.preventDefault();
  const client = clientName.value.trim();
  if (!client) return setError(clientName,'Enter a client name.');
  if (client === selected.client) return $('#client').close();
  change({client}, 'Client saved for ' + selected.id);
};
$('#cancel-client').onclick = () => $('#client').close();

function recordPayment(invoice) {
  selected = invoice;
  $('#pay-context').textContent = invoice.id + ' / ' + invoice.client;
  $('#balance').textContent = money(left(invoice),invoice.currency);
  $('#unit').textContent = invoice.currency;
  amount.value = '';
  setError(amount,'');
  $('#payment').showModal();
}
function parseCents(value) {
  const cleaned = value.trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(cleaned)) return NaN;
  const [whole, fraction = ''] = cleaned.split('.');
  return Number(whole)*100 + Number(fraction.padEnd(2,'0'));
}
amount.oninput = () => setError(amount,'');
$('#full').onclick = () => {
  amount.value = (left(selected)/100).toFixed(2);
  setError(amount,'');
  amount.focus();
  amount.select();
};
$('#payment-form').onsubmit = e => {
  e.preventDefault();
  const cents = parseCents(amount.value);
  const limit = left(selected);
  if (!(cents > 0)) return setError(amount,'Enter a positive amount with up to two decimal places.');
  if (cents > limit) return setError(amount,'Enter ' + money(limit,selected.currency) + ' or less.');
  const remaining = limit - cents;
  change({paidCents:selected.paidCents + cents},
    selected.id + (remaining ? ' · Payment saved, ' + money(remaining,selected.currency) + ' left' : ' paid in full'));
};
$('#cancel-payment').onclick = () => $('#payment').close();

function csv(value) {
  return '"' + String(value).replaceAll('"','""') + '"';
}
$('#export').onclick = () => {
  const lines = [['id','client','currency','amountCents','paidCents','remainingCents','due'],
    ...state.invoices.map(x => [x.id,x.client,x.currency,x.amountCents,x.paidCents,left(x),x.due])];
  const blob = new Blob([lines.map(line => line.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'studio-ledger.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
engrave();
save();
render();
if (view.y) window.scrollTo(0,view.y);

