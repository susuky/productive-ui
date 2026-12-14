'use strict';

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money = cents => usd.format(cents/100);
const normalize = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const date = iso => new Date(iso+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
const mobile = matchMedia('(max-width:900px)');
const key = 'studio-ledger:' + new URL('.',location.href).pathname + 'STUDIO-0327';
const types = {
  receipts:{title:'Receipts',name:'Receipt',person:'payer',desc:'reference',date:'received',heading:'Payer / Reference',balance:'Available',slot:'#pickReceipt',badge:'#rCount'},
  invoices:{title:'Invoices',name:'Invoice',person:'client',desc:'project',date:'due',heading:'Client / Project',balance:'Still owed',slot:'#pickInvoice',badge:'#iCount'}
};
let ledger, balances;
let selection = {receipts:null, invoices:null};
let view = 'receipts';
const amount = $('#amount');
const dialog = $('dialog');

function computeBalances(data) {
  const result = new Map();
  for (const list of Object.keys(types)) {
    const t = types[list];
    if (!Array.isArray(data[list]) || !data[list].length) throw Error();
    for (const item of data[list]) {
      if (typeof item.id !== 'string' || !item.id || result.has(item.id) ||
          !Number.isSafeInteger(item.amountCents) || item.amountCents <= 0 ||
          typeof item[t.person] !== 'string' || typeof item[t.desc] !== 'string' ||
          typeof item[t.date] !== 'string') throw Error();
      result.set(item.id,item.amountCents);
    }
  }
  for (const a of data.allocations) {
    if (!Number.isSafeInteger(a.amountCents) || a.amountCents <= 0 ||
        !data.receipts.some(r => r.id === a.receiptId) ||
        !data.invoices.some(i => i.id === a.invoiceId)) throw Error();
    for (const id of [a.receiptId,a.invoiceId]) {
      if (a.amountCents > result.get(id)) throw Error();
      result.set(id,result.get(id)-a.amountCents);
    }
  }
  return result;
}
function parseWorkspace(text) {
  const obj = JSON.parse(text);
  if (obj?.ledgerId !== 'STUDIO-0327' || obj.schemaVersion !== 1 ||
      obj.currency !== 'USD' || obj.unit !== 'cent' ||
      !Array.isArray(obj.history) || !Array.isArray(obj.allocations) ||
      !obj.history.every(h => h && ['allocate','undo'].includes(h.type) &&
        Number.isSafeInteger(h.amountCents) && h.amountCents>0 &&
        typeof h.receiptId === 'string' && typeof h.invoiceId === 'string')) throw Error();
  computeBalances(obj);
  return obj;
}
function alertUser(message='') {
  $('#alert').textContent = message;
  $('#alert').hidden = !message;
}
function feedback(message='',error=false) {
  const output = $('#feedback');
  output.textContent = message;
  output.hidden = !message;
  if (message) revealSelection();
  if (error && !mobile.matches && selection.receipts && selection.invoices) {
    amount.focus();
    amount.select();
  }
  output.classList.toggle('error',error);
  amount.setAttribute('aria-invalid',String(Boolean(error && selection.receipts && selection.invoices)));
}
let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  const box = $('#toast');
  box.textContent = message;
  box.hidden = false;
  toastTimer = setTimeout(() => box.hidden=true,3500);
}
function persist(next) {
  try {
    localStorage.setItem(key,JSON.stringify(next));
  } catch {
    alertUser('Local storage is full or unavailable. The workspace was not changed.');
    $('#saved').textContent = 'Save failed';
    $('#saved').classList.add('error');
    return false;
  }
  $('#saved').innerHTML = icon('done')+'Saved locally';
  $('#saved').classList.remove('error');
  alertUser();
  ledger = next;
  amount.value = '';
  feedback();
  render();
  return true;
}
function switchView(next,focus=false) {
  view = next;
  for (const btn of $$('nav button')) {
    btn.setAttribute('aria-pressed',String(btn.dataset.view === view));
    $('#'+btn.dataset.view).classList.toggle('active',btn.dataset.view === view);
  }
  if (focus) $('#'+view+' input')?.select();
  if (mobile.matches) revealSelection();
}
function revealSelection() {
  if (!mobile.matches || view==='activity') return;
  const row = $('#'+view+' .row[aria-pressed="true"]');
  if (row) row.scrollIntoView({block:'nearest'});
}
for (const btn of $$('nav button')) btn.onclick = () => switchView(btn.dataset.view);

function setupList(list) {
  const t = types[list], root = $('#'+list);
  root.append($('#list').content.cloneNode(true));
  $('.kind-icon use',root).setAttribute('href','#'+t.name.toLowerCase());
  $('.kind',root).textContent = t.title;
  $('.total small',root).textContent = 'Total '+t.balance.toLowerCase();
  $('.columns',root).innerHTML = '<span>'+t.heading+'</span><span>'+t.balance+'</span>';
  const search = $('input',root), filter = $('select',root), clear = $('.clear',root);
  search.placeholder = 'Search '+list;
  search.setAttribute('aria-label',search.placeholder);
  filter.setAttribute('aria-label',t.name+' status');
  clear.setAttribute('aria-label','Clear '+t.name.toLowerCase()+' search');
  const statusButton = $('.status',root);
  statusButton.onclick = () => {
    showDialog(t.name+' status',[...filter.options].map(option=>
      '<button class="option" data-value="'+option.value+'" aria-pressed="'+option.selected+'">'+
      option.text+(option.selected ? icon('done') : '')+'</button>').join(''));
    for (const btn of $$('.option',dialog)) btn.onclick = () => {
      filter.value = btn.dataset.value;
      dialog.close();
      renderList(list);
    };
  };
  search.oninput = filter.onchange = () => renderList(list);
  search.onkeydown = event => {
    if (event.key !== 'Enter' && event.key !== 'ArrowDown') return;
    const rows = $$('.row',root);
    if (!rows.length) return;
    event.preventDefault();
    if (event.key === 'Enter' && rows.length === 1) select(list,rows[0].dataset.id,true);
    else rows[0].focus();
  };
  clear.onclick = () => {
    search.value = '';
    renderList(list);
    search.focus();
  };
  $('.rows',root).onkeydown = event => {
    if (!event.target.matches('.row')) return;
    const next = event.key === 'ArrowUp' ? event.target.previousElementSibling :
      event.key === 'ArrowDown' ? event.target.nextElementSibling : null;
    if (next) {event.preventDefault();next.focus()}
  };
}
function resetFilter(list) {
  const root = $('#'+list);
  $('input',root).value = '';
  $('select',root).value = 'all';
  renderList(list);
}
function status(item) {
  return balances.get(item.id) === 0 ? 'full' : balances.get(item.id) === item.amountCents ? 'open' : 'partial';
}
function rowHTML(list,item) {
  const t = types[list], name = item[t.person];
  const selected = selection[list] === item.id;
  const initials = name.split(/\s+/).map(part => part[0]).slice(0,2).join('').toUpperCase();
  const color = ['North Mill','Ari Lee','Côte Studio','Cash desk','Atlas Co'].indexOf(name);
  const value = money(balances.get(item.id));
  const state = status(item);
  const stateLabel = {full:'Matched',partial:'Partial',open:'Unmatched'}[state];
  const when = (list === 'invoices'?'Due ':'')+date(item[t.date]);
  const description = item[t.desc].split('\n')[0];
  const label = [name,item.id,description,value,t.balance.toLowerCase(),stateLabel,when].join(', ');
  return '<button class="row" data-id="'+esc(item.id)+'" aria-label="'+esc(label)+'" aria-pressed="'+selected+'">'+
    '<span class="avatar c'+color+'" aria-hidden="true">'+(selected ? icon('done') : esc(initials))+'</span>'+
    '<span class="party"><span class="identity"><b>'+esc(name)+'</b><span class="code">'+esc(item.id)+'</span></span>'+
    '<span class="description" title="'+esc(item[t.desc])+'">'+esc(description)+'</span></span>'+
    '<span class="money"><b>'+value+'</b><small class="'+state+'">'+(state==='open'?when:stateLabel)+'</small></span></button>';
}
function renderList(list) {
  const t = types[list], root = $('#'+list);
  const search = $('input',root), filter = $('select',root);
  $('.status',root).textContent = filter.selectedOptions[0].text;
  const tokens = normalize(search.value).trim().split(/\s+/);
  $('.clear',root).hidden = !search.value;
  const records = ledger[list].filter(item => {
    if (filter.value!== 'all' && status(item)!==filter.value) return false;
    const words = normalize([item.id,item[t.person],item[t.desc],item.note || '',item[t.date],date(item[t.date]),
      money(item.amountCents),money(balances.get(item.id))].join(' '));
    return tokens.every(token => words.includes(token));
  });
  $('.count',root).textContent = $(t.badge).textContent = records.length;
  $('.total strong',root).textContent = money(ledger[list].reduce((sum,i)=>sum+balances.get(i.id),0));
  const rows = $('.rows',root);
  if (records.length === 0) {
    rows.innerHTML = '<div class="empty">No '+list+' found<button>Clear filters</button></div>';
    $('button',rows).onclick = () => {resetFilter(list);search.focus()};
    return;
  }
  rows.innerHTML = records.map(item=>rowHTML(list,item)).join('');
  for (const row of $$('.row',rows)) row.onclick = e => select(list,row.dataset.id,e.detail===0);
}
function getItem(list,id=selection[list]) {
  return ledger[list].find(item => item.id === id);
}
function select(list,id,keyboard=false) {
  const other = list==='receipts'?'invoices':'receipts';
  const same = id && selection[list]===id;
  selection[list] = same ? null : id;
  amount.value = '';
  feedback();
  renderList(list);
  renderPair();
  if (!selection[list]) {
    switchView(list);
    if (keyboard) {
      const back = $$('#'+list+' .row').find(row=>row.dataset.id===id);
      (back || $('#'+list+' input')).focus();
    }
  } else if (!selection[other] || (balances.get(selection[other])===0 && balances.get(selection[list])>0)) {
    if (mobile.matches || keyboard) switchView(other,keyboard);
  } else {
    revealSelection();
    if (keyboard) (limit() ? amount : $('#nextMatch')).focus();
  }
}
function limit() {
  return Math.min(balances.get(selection.receipts)||0,balances.get(selection.invoices)||0);
}
function renderPair() {
  for (const [list,t] of Object.entries(types)) {
    const slot = $(t.slot), item = getItem(list);
    const kind = t.name.toLowerCase();
    slot.classList.toggle('selected',!!item);
    if (item) {
      const rem = money(balances.get(item.id));
      slot.innerHTML = '<button type="button" class="pick-main" aria-label="'+esc(item.id+' details, '+item[t.person]+', '+item[t.desc]+', '+rem+' '+t.balance)+'">'+
        '<span class="pick-title"><span><span class="long">'+t.name+' · </span>'+esc(item.id)+'</span><small>'+t.balance+'</small></span>'+
        '<span class="chosen"><span>'+esc(item[t.person])+'</span><b>'+rem+'</b><small class="mobile">'+(list==='receipts'?'available':'owed')+'</small></span>'+
        '<span class="pick-desc">'+esc(item[t.desc].split('\n')[0])+'</span></button>'+
        '<button class="remove" aria-label="Clear selected '+kind+'">'+icon('x')+'</button>';
      $('.pick-main',slot).onclick = () => showDetails(list,item);
      $('.remove',slot).onclick = e => select(list,null,e.detail===0);
    } else {
      slot.innerHTML = '<button type="button" class="pick-main" aria-label="Choose '+kind+'">'+
        '<span class="pick-title">'+t.name+'</span><span class="pick-note">Select from list</span></button>';
      $('.pick-main',slot).onclick = e => switchView(list,!mobile.matches || e.detail===0);
    }
  }
  const ready = !!(selection.receipts && selection.invoices);
  $('.composer').classList.toggle('ready',ready);
  const settled = ready && limit()===0;
  $('#allocation').hidden = settled;
  $('#nextMatch').hidden = !settled;
  if (settled) {
    const receiptDone = balances.get(selection.receipts)===0;
    const invoiceDone = balances.get(selection.invoices)===0;
    $('#nextMatch').textContent = receiptDone && invoiceDone ? 'Start another match' :
      receiptDone ? 'Choose another receipt' : 'Choose another invoice';
  }
  $('#max').disabled = !ready || settled;
  $('#max').textContent = ready ? 'Use max '+money(limit()) : 'Use max';
}
$('#nextMatch').onclick = event => {
  for (const list of Object.keys(types)) {
    if (balances.get(selection[list])===0) selection[list] = null;
  }
  feedback();
  amount.value = '';
  render();
  switchView(selection.receipts ? 'invoices' : 'receipts',event.detail===0);
};
function matchSummary(a) {
  return '<small>'+esc(a.receiptId)+icon('right')+esc(a.invoiceId)+'</small>';
}
function renderActivity() {
  $('#aCount').textContent = $('#countMatches').textContent = ledger.allocations.length;
  const latest = ledger.allocations.at(-1);
  $('#undoLast').disabled = !latest;
  $('#undoLast').title = latest ? 'Undo '+money(latest.amountCents)+' · '+latest.receiptId+' to '+latest.invoiceId : 'No allocations to undo';
  const box = $('#matches');
  if (!latest) {
    box.innerHTML = '<div class="empty">'+icon('match')+'No matches yet</div>';
    return;
  }
  const matches = [...ledger.allocations].reverse();
  box.innerHTML = matches.map(a => {
    const invoice = getItem('invoices',a.invoiceId);
    return '<button class="match-line"><span>'+esc(invoice.project)+matchSummary(a)+'</span><b>'+money(a.amountCents)+'</b></button>';
  }).join('');
  $$('.match-line',box).forEach((btn,i)=>btn.onclick=()=>showMatch(matches[i]));
  box.scrollTop = 0;
}
function render() {
  balances = computeBalances(ledger);
  for (const list of Object.keys(types)) renderList(list);
  renderPair();
  renderActivity();
  revealSelection();
}
function cents(value) {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!m) return null;
  const n = Number(m[1]+(m[2]||'').padEnd(2,'0'));
  return Number.isSafeInteger(n) ? n : null;
}
function withHistory(type,a) {
  return [...ledger.history,{type,...a,at:new Date().toISOString()}];
}
amount.oninput = () => feedback();
$('#max').onclick = () => {
  if (limit()<=0) return;
  amount.value = (limit()/100).toFixed(2);
  feedback();
  amount.focus();
  amount.select();
};
$('#allocation').onsubmit = e => {
  e.preventDefault();
  const {receipts:receiptId,invoices:invoiceId} = selection;
  if (!receiptId || !invoiceId) {
    feedback('Choose '+(!receiptId?'a receipt':'an invoice')+' to allocate.',true);
    switchView(!receiptId?'receipts':'invoices',!mobile.matches);
    return;
  }
  const amountCents = cents(amount.value);
  if (amountCents===null || amountCents<=0) {
    feedback('Enter a positive USD amount, such as 25.50.',true);
    return;
  }
  if (amountCents>limit()) {
    const low = balances.get(receiptId)<=balances.get(invoiceId) ? receiptId : invoiceId;
    feedback(low+(limit()===0?' is fully matched. Choose another.':' has '+money(limit())+' remaining. Enter that amount or less.'),true);
    return;
  }
  const allocation = {receiptId,invoiceId,amountCents};
  if (persist({...ledger,allocations:[...ledger.allocations,allocation],history:withHistory('allocate',allocation)})) {
    feedback('Allocated '+money(amountCents)+' to '+invoiceId+'.');
    if (!mobile.matches && !limit()) $('#nextMatch').focus();
  }
};
$('#undoLast').onclick = () => {
  const last = ledger.allocations.at(-1);
  if (!last) return;
  const previous = {...selection};
  selection = {receipts:last.receiptId,invoices:last.invoiceId};
  if (persist({...ledger,allocations:ledger.allocations.slice(0,-1),history:withHistory('undo',last)})) {
    const msg = 'Undid '+money(last.amountCents)+' to '+last.invoiceId+'.';
    if (view==='activity' && mobile.matches) toast(msg);
    else feedback(msg);
  } else selection = previous;
};


function showDialog(title,html) {
  $('#dialogTitle').textContent = title;
  $('#details').innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('#close').onclick = () => dialog.close();
function info(entries) {
  return '<dl>'+entries.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>';
}
function showDetails(list,item) {
  const t = types[list];
  const records = ledger.allocations.filter(a=>a.receiptId===item.id || a.invoiceId===item.id);
  const lines = [[list==='receipts'?'Reference':'Project',item[t.desc]],[list==='receipts'?'Received':'Due',item[t.date]],
    ['Original amount',money(item.amountCents)],['Allocated',money(item.amountCents-balances.get(item.id))],[t.balance,money(balances.get(item.id))]];
  if (item.note) lines.push(['Note',item.note]);
  showDialog(item.id+' · '+item[t.person],info(lines)+
    (records.length?'<h3>Matches</h3>'+records.map(a=>'<div class="history-line">'+matchSummary(a)+'<b>'+money(a.amountCents)+'</b></div>').join(''):''));
}
function showMatch(a) {
  const r = getItem('receipts',a.receiptId), i = getItem('invoices',a.invoiceId);
  showDialog('Allocated '+money(a.amountCents),'<h3>'+esc(r.id+' · '+r.payer)+'</h3>'+
    info([['Reference',r.reference],['Received',r.received],['Original amount',money(r.amountCents)],['Available',money(balances.get(r.id))]])+
    '<h3>'+esc(i.id+' · '+i.client)+'</h3>'+info([['Project',i.project],['Due',i.due],['Original amount',money(i.amountCents)],['Still owed',money(balances.get(i.id))],['Note',i.note||'']])+
    '<button class="primary" id="usePair">Select both</button>');
  $('#usePair').onclick = () => {
    dialog.close();
    selection = {receipts:r.id,invoices:i.id};
    amount.value = '';
    feedback();
    render();
    switchView('receipts');
  };
}
$('#historyButton').onclick = () => showDialog('Matching history',ledger.history.length ?
  [...ledger.history].reverse().map(a=>'<div class="history-line"><div>'+(a.type==='allocate'?'Allocated':'Undid allocation')+
  matchSummary(a)+(a.at?'<small>'+esc(new Date(a.at).toLocaleString('en-US'))+'</small>':'')+'</div><b>'+money(a.amountCents)+'</b></div>').join('') :
  '<p>No actions yet.</p>');

function files(open) {
  $('#files').setAttribute('aria-expanded',String(open));
}
$('#files').onclick = () => files($('#files').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',event => {
  if (!event.target.closest('#files')) files(false);
});
document.addEventListener('keydown',event => {
  if (event.key==='Escape' && $('#files').getAttribute('aria-expanded')==='true') {
    files(false);
    $('#files').focus();
  }
});
function download(content,extension,mime) {
  const url = URL.createObjectURL(new Blob([content],{type:mime}));
  const link = document.createElement('a');
  link.href = url;
  link.download = ledger.ledgerId+(extension==='json'?'-workspace':'-allocations')+'.'+extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#save').onclick = () => download(JSON.stringify(ledger,null,2)+'\n','json','application/json');
function csvField(value) {
  const s = String(value);
  return /[",\r\n]/.test(s) ? '"'+s.replaceAll('"','""')+'"' : s;
}
$('#export').onclick = () => download(['receiptId,invoiceId,amountCents',
  ...ledger.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents].map(csvField).join(','))].join('\r\n')+'\r\n','csv','text/csv;charset=utf-8');
$('#import').onclick = () => $('#file').click();
function importWorkspace(next) {
  const previous = selection;
  selection = {receipts:null,invoices:null};
  if (!persist(next)) {selection = previous;return}
  for (const list of Object.keys(types)) resetFilter(list);
  switchView('receipts');
  toast('Opened workspace · '+next.allocations.length+' '+(next.allocations.length===1?'match':'matches'));
}
$('#file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let next;
  try { next = parseWorkspace(await file.text()) }
  catch {alertUser('Open a valid March studio JSON workspace. Current matches were kept.'); return}
  if (!ledger.history.length && !ledger.allocations.length) {
    importWorkspace(next);
    return;
  }
  showDialog('Open workspace?', '<p>Opening '+esc(file.name)+' will replace the current '+ledger.allocations.length+
    ' matches and local history with '+next.allocations.length+' matches and their history.</p>'+
    '<div class="dialog-actions"><button class="border" id="cancel">Cancel</button><button class="primary" id="confirm">Open JSON</button></div>');
  $('#cancel').onclick = () => dialog.close();
  $('#confirm').onclick = () => {dialog.close();importWorkspace(next)};
};
async function start() {
  const source = await fetch('./ledger.json');
  const original = parseWorkspace(await source.text());
  ledger = original;
  try {
    const saved = localStorage.getItem(key);
    if (saved) ledger = parseWorkspace(saved);
  } catch {alertUser('Local data could not be opened. Open a workspace JSON to restore your matches.')}
  for (const list of Object.keys(types)) setupList(list);
  render();
}
start().catch(()=>alertUser('Could not open ledger.json. Reload to try again.'));

