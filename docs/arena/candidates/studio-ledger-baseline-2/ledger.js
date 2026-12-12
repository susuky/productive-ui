const $ = selector => document.querySelector(selector);
const original=[{"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},{"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},{"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},{"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},{"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},{"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},{"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},{"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}];
function csv(x){return '"'+String(x).replaceAll('"','""')+'"'}
$('#export').onclick=()=>{const lines=[['id','client','currency','amountCents','paidCents','remainingCents','due'],...state.invoices.map(x=>[x.id,x.client,x.currency,x.amountCents,x.paidCents,x.amountCents-x.paidCents,x.due])];const url=URL.createObjectURL(new Blob([lines.map(row=>row.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='studio-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const key = 'studio-ledger-v1';
const viewKey = 'studio-ledger-view';
const search = $('#search'), filter = $('#filter'), rows = $('#rows');
const payment = $('#payment'), client = $('#client'), amount = $('#amount'), nameField = $('#name');
const currencies = ['USD','EUR','TWD'];
const formats = Object.fromEntries(currencies.map(c => [c,new Intl.NumberFormat('en-US',{style:'currency',currency:c})]));
const dateFormat = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const money = (cents,currency) => formats[currency].format(cents / 100);
const balance = x => x.amountCents - x.paidCents;
const load = () => JSON.parse(localStorage.getItem(key));
let state = load() || {invoices:original,history:[]};
if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(state));
const view = JSON.parse(sessionStorage.getItem(viewKey)) || {query:'',filter:'all',order:'id',reverse:false,scroll:0};
const statuses = {all:'All',open:'Open',overdue:'Overdue',partial:'Partial',unpaid:'Unpaid',paid:'Paid'};
const stage = x => !balance(x) ? 'paid' : x.paidCents ? 'partial' : 'unpaid';
function overdue(x) {
  const now = new Date();
  now.setHours(0,0,0,0);
  return balance(x)>0 && new Date(x.due+'T00:00:00') < now;
}
function matches(x,which) {
  if (which==='all') return true;
  if (which==='open') return balance(x)>0;
  if (which==='overdue') return overdue(x);
  return stage(x)===which;
}
function saveView() {
  view.scroll = window.scrollY;
  sessionStorage.setItem(viewKey,JSON.stringify(view));
}
window.addEventListener('pagehide',saveView);
let timer;
function notify(message) {
  clearTimeout(timer);
  $('#status').textContent=message;
  timer=setTimeout(()=>$('#status').textContent='',3800);
}
search.value=view.query;
search.oninput=()=>{view.query=search.value;render();saveView()};
function filterBy(value) {
  view.filter=value;
  render();
  saveView();
}
filter.onchange=()=>filterBy(filter.value);
for (const [value,label] of Object.entries(statuses)) {
  filter.add(new Option(label,value));
  const tab = document.createElement('button');
  tab.value=value;
  tab.append(label,document.createElement('span'));
  tab.onclick=()=>filterBy(value);
  $('#tabs').append(tab);
}
$('#clear').onclick=()=>{
  search.value=view.query='';
  filterBy('all');
  search.focus();
};
for(const btn of document.querySelectorAll('[data-sort]')){
  btn.onclick=()=>{
    view.reverse = view.order===btn.dataset.sort && !view.reverse;
    view.order=btn.dataset.sort;
    render();
    saveView();
  };
}
function rowFor(x) {
  const row=$('#row').content.firstElementChild.cloneNode(true);
  const find=selector=>row.querySelector(selector);
  row.dataset.invoice=x.id;
  row.dataset.status=stage(x);
  find('.edit span').textContent=x.client;
  find('.invoice').textContent=x.id;
  find('time').dateTime=x.due;
  find('time').textContent=dateFormat.format(new Date(x.due));
  find('.late').hidden=!overdue(x);
  find('.progress span').textContent=statuses[stage(x)];
  find('.total span:last-child').textContent=money(x.amountCents,x.currency);
  find('.paid span:last-child').textContent=money(x.paidCents,x.currency);
  find('.remaining strong').textContent=money(balance(x),x.currency);
  const edit=find('.edit'),pay=find('.pay');
  edit.setAttribute('aria-label','Edit client '+x.id+' · '+x.client);
  edit.title='Edit client';
  edit.onclick=()=>openDialog(client,x);
  pay.disabled=!balance(x);
  pay.setAttribute('aria-label','Record payment '+x.id);
  if(pay.disabled){
    pay.lastChild.textContent='Paid in full';
    pay.querySelector('use').setAttribute('href','#check');
    pay.setAttribute('aria-label','Paid in full '+x.id);
  }
  pay.onclick=()=>openDialog(payment,x);
  return row;
}
function describe(from,to) {
  const changed=to.find(x=>{
    const prior=from.find(y=>x.id===y.id);
    return prior && (prior.paidCents!==x.paidCents || prior.client!==x.client);
  });
  if(!changed) return '';
  const old=from.find(x=>x.id===changed.id);
  return changed.id+' · '+(old.client!==changed.client?'client name':money(Math.abs(old.paidCents-changed.paidCents),changed.currency)+' payment');
}
function render() {
  const data=state.invoices;
  for (const tab of $('#tabs').children) {
    const count=data.filter(x=>matches(x,tab.value)).length;
    tab.lastChild.textContent=count;
    tab.setAttribute('aria-pressed',tab.value===view.filter);
    filter.querySelector('[value="'+tab.value+'"]').textContent=statuses[tab.value]+' ('+count+')';
  }
  filter.value=view.filter;
  for(const column of ['id','due']){
    const th=$('#by-'+column);
    if(column===view.order) th.setAttribute('aria-sort',view.reverse?'descending':'ascending');
    else th.removeAttribute('aria-sort');
  }
  const q=view.query.toLowerCase().trim();
  const visible=data.filter(x=>matches(x,view.filter) && [x.id,x.client,x.currency].join(' ').toLowerCase().includes(q));
  visible.sort((a,b)=>a[view.order].localeCompare(b[view.order])*(view.reverse?-1:1));
  rows.replaceChildren(...visible.map(rowFor));
  $('#count').textContent=visible.length+' of '+data.length+' invoices';
  $('#empty').hidden=!!visible.length;
  $('#totals').replaceChildren(...currencies.map(c=>{
    const group=document.createElement('div');
    const title=document.createElement('dt'),value=document.createElement('dd');
    title.textContent=c;
    value.textContent=money(data.filter(x=>x.currency===c).reduce((sum,x)=>sum+balance(x),0),c);
    group.append(title,value);
    return group;
  }));
  for(const [id,stack] of [['undo',state.history],['redo',state.redo]]) {
    const btn=$('#'+id), action=id==='undo'?'Undo':'Redo';
    btn.disabled=!stack?.length;
    btn.title=btn.disabled?'Nothing to '+id:action+' '+describe(data,stack.at(-1));
    btn.setAttribute('aria-label',btn.disabled?action:btn.title);
  }
}

let target;
function showError(dialog,text='') {
  const input=dialog.querySelector('input');
  dialog.querySelector('.error').textContent=text;
  input.setAttribute('aria-invalid',!!text);
  if (text) input.focus();
}
function openDialog(dialog,x) {
  target=x;
  $('#status').textContent='';
  showError(dialog);
  dialog.querySelector('.subject').textContent=x.id+' · '+x.client;
  if(dialog===payment) {
    $('#unit').textContent=x.currency;
    $('#available').textContent=money(balance(x),x.currency);
    amount.value='';
    preview();
  } else {
    nameField.value=x.client;
  }
  dialog.showModal();
  if(dialog===client)nameField.select();
}
$('#cancel-payment').onclick=()=>payment.close();
$('#cancel-client').onclick=()=>client.close();
function parseAmount() {
  const s=amount.value.trim();
  if(!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(s))return NaN;
  const [whole,fraction='']=s.split('.');
  return Number(whole)*100+Number(fraction.padEnd(2,'0'));
}
function preview(){
  showError(payment);
  const value=parseAmount();
  $('#after').textContent=value>0 && value<=balance(target)?money(balance(target)-value,target.currency):'—';
}
amount.oninput=preview;
nameField.oninput=()=>showError(client);
$('#full').onclick=()=>{
  amount.value=(balance(target)/100).toFixed(2);
  preview();
  amount.focus();
  amount.select();
};
function persist(next,dialog) {
  try {localStorage.setItem(key,JSON.stringify(next))}
  catch {
    const message='Could not save in this browser. Check available storage and try again.';
    if(dialog)showError(dialog,message);else notify(message);
    return false;
  }
  state=next;
  return true;
}
function focusAfter(id,action,index) {
  const row=Array.from(rows.children).find(r=>r.dataset.invoice===id) || rows.children[Math.min(index,rows.childElementCount-1)];
  const control=row?.querySelector(action+':enabled') || row?.querySelector('.edit') || $('#clear');
  control.focus({preventScroll:true});
  const pos=control.getBoundingClientRect();
  if (pos.top < $('header').offsetHeight || pos.bottom>innerHeight) control.scrollIntoView({block:'nearest'});
}
function commit(dialog,changes,message) {
  const latest=load();
  const current=latest.invoices.find(x=>x.id===target.id);
  if(current.client!==target.client || current.paidCents!==target.paidCents) {
    state=latest;
    render();
    target=current;
    dialog.querySelector('.subject').textContent=current.id+' · '+current.client;
    if(dialog===payment) {
      $('#available').textContent=money(balance(current),current.currency);
      preview();
    }
    showError(dialog,'Updated in another tab. Check the new details before saving.');
    return;
  }
  const index=Array.from(rows.children).findIndex(row=>row.dataset.invoice===target.id);
  const invoices=latest.invoices.map(x=>x.id===target.id?{...x,...changes}:x);
  if (!persist({...latest,invoices,history:[...latest.history,latest.invoices],redo:[]},dialog)) return;
  dialog.close();
  render();
  focusAfter(target.id,dialog===payment?'.pay':'.edit',index);
  notify(target.id+' · '+message);
  saveView();
}
$('#payment-form').onsubmit=e=>{
  e.preventDefault();
  const value=parseAmount();
  if(!(value>0))return showError(payment,'Enter a positive amount with up to two decimal places.');
  if(value>balance(target))return showError(payment,'Enter at most '+money(balance(target),target.currency)+'.');
  commit(payment,{paidCents:target.paidCents+value},money(value,target.currency)+' recorded · '+money(balance(target)-value,target.currency)+' remaining');
};
$('#client-form').onsubmit=e=>{
  e.preventDefault();
  const name=nameField.value.trim();
  if(!name)return showError(client,'Enter a client name.');
  if(name===target.client)return client.close();
  commit(client,{client:name},'Client saved');
};
function travel(undo) {
  const prev=load(), history=[...prev.history], redo=[...(prev.redo||[])];
  const invoices=(undo?history:redo).pop();
  if(!invoices)return;
  (undo?redo:history).push(prev.invoices);
  const action=describe(prev.invoices,invoices);
  const active=document.activeElement;
  const row=active.closest('[data-invoice]');
  if(!persist({...prev,invoices,history,redo}))return;
  render();
  if(active.disabled)$(undo?'#redo':'#undo').focus({preventScroll:true});
  if(row)focusAfter(row.dataset.invoice,active.matches('.pay')?'.pay':'.edit',0);
  notify((undo?'Undone · ':'Redone · ')+action);
}
$('#undo').onclick=()=>travel(true);
$('#redo').onclick=()=>travel(false);
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.target.matches('input,select,textarea')||$('dialog[open]'))return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();
    travel(!e.shiftKey);
  }
});
window.addEventListener('storage',e=>{
  if(e.key===key && e.newValue && !$('dialog[open]')) {
    state=load();
    render();
  }
});
function adjustSearch(){
  search.placeholder=innerWidth<=620?'Search':'Search client or invoice';
}
window.addEventListener('resize',adjustSearch);
adjustSearch();
render();
window.scrollTo(0,view.scroll);

