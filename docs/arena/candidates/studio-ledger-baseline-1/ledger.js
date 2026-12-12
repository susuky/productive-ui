const original=[{"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},{"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},{"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},{"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},{"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},{"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},{"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},{"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}];
const key='studio-ledger-v1';

const $ = selector => document.querySelector(selector);
const search = $('#search'), filter = $('#filter'), undo = $('#undo');
const payment = $('#payment'), client = $('#client');
const amountInput = $('#payment-input'), nameInput = $('#client-input');
const balance = x => x.amountCents - x.paidCents;
const viewKey = key + ':view';
const view = JSON.parse(sessionStorage.getItem(viewKey) || '{}');
let state = JSON.parse(localStorage.getItem(key)) || {invoices: original, history: []};
let selected;
search.value = view.search || '';
filter.value = view.filter || 'all';
function remember() {
  sessionStorage.setItem(viewKey, JSON.stringify({search:search.value, filter:filter.value, top:scrollY}));
}
function money(cents, currency) {
  return (currency === 'USD' ? '$' : currency === 'EUR' ? '€' : 'NT$') +
    (cents / 100).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
}
function status(x) {
  return !balance(x) ? 'Paid' : x.paidCents ? 'Partial' : 'Unpaid';
}
function late(x) {
  return balance(x) > 0 && new Date(x.due + 'T23:59:59.999') < new Date();
}
function shown(x) {
  const query = search.value.trim().toLowerCase();
  if (!(x.id+' '+x.client+' '+x.currency).toLowerCase().includes(query)) return false;
  switch(filter.value) {
    case 'all': return true;
    case 'open': return balance(x)>0;
    case 'overdue': return late(x);
    default: return status(x).toLowerCase()===filter.value;
  }
}
function note(message,id) {
  const target = id && rows.get(id);
  const notice = $('#status');
  if(target && !target.hidden) target.append(notice);
  else $('.toolbar').after(notice);
  notice.textContent = message;
}
function find(id) {
  return state.invoices.find(x => x.id === id);
}
function newRow(id) {
  const row = document.createElement('article');
  row.dataset.invoice = id;
  row.setAttribute('aria-labelledby','name-'+id+' id-'+id);
  row.innerHTML = '<div class="who"><button class="edit"><span></span><svg aria-hidden="true"><use href="#pen"/></svg></button><span class="number"></span></div>'+
    '<div class="date"><span class="small">Due </span><time></time><span class="late">Overdue</span></div>'+
    '<span class="state"></span><div class="total"><span class="small">Amount </span><span></span></div>'+
    '<div class="paid"><span class="small">Paid </span><span></span></div>'+
    '<div class="remaining"><span class="small">Remaining </span><strong></strong></div>'+
    '<button class="record"><svg aria-hidden="true"><use href="#plus"/></svg>Record payment</button>';
  row.querySelector('.number').id = 'id-'+id;
  row.querySelector('.number').textContent = id;
  row.querySelector('.edit span').id = 'name-'+id;
  row.querySelector('.edit').onclick = () => {
    selected = id;
    $('#client .identity').textContent = id;
    nameInput.value = find(id).client;
    clearError(nameInput);
    client.showModal();
    nameInput.select();
  };
  row.querySelector('.record').onclick = () => {
    selected = id;
    amountInput.value = '';
    showBalance();
    payment.showModal();
  };
  row.querySelector('.record').setAttribute('aria-label','Record payment '+id);
  $('#rows').append(row);
  return row;
}
const rows = new Map(state.invoices.map(x => [x.id, newRow(x.id)]));
function render() {
  const totals = $('#totals');
  totals.replaceChildren();
  for(const unit of ['USD','EUR','TWD']) {
    const value = state.invoices.filter(x=>x.currency===unit).reduce((sum,x)=>sum+balance(x),0);
    const group = document.createElement('div');
    group.innerHTML = '<span>'+unit+'</span> <strong>'+money(value,unit)+'</strong>';
    totals.append(group);
  }
  let count=0;
  for(const x of state.invoices) {
    const row = rows.get(x.id);
    row.hidden = !shown(x);
    if(row.hidden) continue;
    count++;
    const part = selector => row.querySelector(selector);
    const fmt = cents => money(cents,x.currency);
    part('.edit span').textContent = x.client;
    part('.edit').setAttribute('aria-label','Edit client '+x.id+' · '+x.client);
    part('.edit').title = 'Edit client';
    part('time').dateTime = x.due;
    part('time').textContent = new Date(x.due+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    part('.late').hidden = !late(x);
    part('.state').textContent = status(x);
    row.dataset.state = status(x);
    part('.total span:last-child').textContent = fmt(x.amountCents);
    part('.paid span:last-child').textContent = fmt(x.paidCents);
    part('.remaining strong').textContent = fmt(balance(x));
    part('.record').hidden = !balance(x);
  }
  $('#count').textContent = count;
  $('#empty').hidden = count>0;
  const changed = lastChange();
  undo.disabled = !state.history.length;
  undo.title = changed ? 'Undo '+(changed.client===find(changed.id).client?'payment':'client edit')+' for '+changed.id : 'Undo';
  undo.setAttribute('aria-label',undo.title);
}
function lastChange() {
  return state.history.at(-1)?.find(x => x.paidCents!==find(x.id).paidCents || x.client!==find(x.id).client);
}
function filterRows() {
  note('');
  render();
  if (scrollY>$('header').offsetHeight) window.scrollTo(0, $('header').offsetHeight);
  remember();
}
search.oninput = filterRows;
filter.onchange = filterRows;
$('#clear').onclick = () => {
  search.value = '';
  filter.value = 'all';
  filterRows();
  search.focus();
};
function error(input, message) {
  $(input===amountInput?'#pay-error':'#client-error').textContent = message;
  input.setAttribute('aria-invalid','true');
  input.focus();
}
function clearError(input) {
  $(input===amountInput?'#pay-error':'#client-error').textContent = '';
  input.removeAttribute('aria-invalid');
}
function showBalance() {
  const x = find(selected);
  $('#payment .identity').textContent = x.id+' · '+x.client;
  $('#amount').textContent = money(x.amountCents,x.currency);
  $('#paid').textContent = money(x.paidCents,x.currency);
  $('#remaining').textContent = money(balance(x),x.currency);
  $('#unit').textContent = x.currency;
  preview();
}
function cents() {
  const input = amountInput.value.trim();
  if(!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(input)) return null;
  const [whole, part=''] = input.split('.');
  return Number(whole)*100 + Number(part.padEnd(2,'0'));
}
function preview() {
  clearError(amountInput);
  const x=find(selected), v=cents();
  $('#after').textContent = (v>0 && v<=balance(x)) || !amountInput.value
    ? money(balance(x)-(v||0),x.currency) : '—';
}
amountInput.oninput = preview;
nameInput.oninput = () => clearError(nameInput);
$('#full').onclick = () => {
  amountInput.value = (balance(find(selected))/100).toFixed(2);
  preview();
  amountInput.focus();
  amountInput.select();
};
function save(next, input) {
  try {
    localStorage.setItem(key,JSON.stringify(next));
    state = next;
    return true;
  } catch {
    const message='Could not save. Free up browser storage and try again.';
    if(input) error(input,message);
    else note(message);
    return false;
  }
}
function change(next, dialog, message) {
  const invoices = state.invoices.map(x=>x.id===next.id? next : x);
  const history = [...state.history, state.invoices];
  if(!save({...state, invoices, history},dialog.querySelector('input'))) return;
  dialog.close();
  const row=rows.get(next.id), top=row.getBoundingClientRect().top;
  render();
  const out = row.hidden;
  if(out || !balance(next)) {
    const target = out ? undo : row.querySelector('.edit');
    target.focus({preventScroll:true});
  }
  note(message+(out?' · Outside this view':''),next.id);
  if(out) $('#status').scrollIntoView({block:'nearest'});
  else {
    scrollBy(0,row.getBoundingClientRect().top-top);
    if(row.offsetHeight<innerHeight-$('.toolbar').offsetHeight) row.scrollIntoView({block:'nearest'});
  }
  remember();
}
$('#payment-form').onsubmit = event => {
  event.preventDefault();
  const x = find(selected), v=cents();
  if(!v) return error(amountInput,'Enter a positive amount with up to two decimals.');
  if(v>balance(x)) return error(amountInput,'Enter at most '+money(balance(x),x.currency)+'.');
  change({...x,paidCents:x.paidCents+v},payment,
    x.id+' · '+money(v,x.currency)+' saved · '+(balance(x)===v?'Paid in full':money(balance(x)-v,x.currency)+' left'));
};
$('#client-form').onsubmit = event => {
  event.preventDefault();
  const x = find(selected), value=nameInput.value.trim();
  if(!value) return error(nameInput,'Enter a client name.');
  if(value===x.client) return client.close();
  change({...x,client:value},client,x.id+' · Client updated');
};
$('#cancel-payment').onclick = () => payment.close();
$('#cancel-client').onclick = () => client.close();
undo.onclick = () => {
  if(!state.history.length) return;
  const restored = lastChange();
  const message = !restored ? 'Last change undone' : restored.client===find(restored.id).client
    ? restored.id+' · Payment undone · '+money(balance(restored),restored.currency)+' left'
    : restored.id+' · Client restored';
  const invoices = state.history.at(-1);
  if(!save({...state, invoices, history:state.history.slice(0,-1)})) return;
  render();
  note(message,restored?.id);
  if(undo.disabled) filter.focus({preventScroll:true});
};
function csv(x) {return '"'+String(x).replaceAll('"','""')+'"'}
$('#export').onclick = () => {
  const lines = [['id','client','currency','amountCents','paidCents','remainingCents','due'],
    ...state.invoices.map(x=>[x.id,x.client,x.currency,x.amountCents,x.paidCents,balance(x),x.due])];
  const url = URL.createObjectURL(new Blob([lines.map(row=>row.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a');
  a.href=url;
  a.download='studio-ledger.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
window.addEventListener('storage',event=>{
  if(event.key!==key || !event.newValue) return;
  state=JSON.parse(event.newValue);
  render();
  if(payment.open) showBalance();
});
if(!localStorage.getItem(key)) save(state);
render();
if(view.top) scrollTo(0,view.top);
window.addEventListener('pagehide',remember);

