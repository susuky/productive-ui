'use strict';

const $ = (s, parent = document) => parent.querySelector(s);
const $$ = (s, parent = document) => [...parent.querySelectorAll(s)];
const icons = {
  receipt: 'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6m-6 4h4',
  invoice: 'M5 21V3h9l5 5v13H5Zm9-18v6h5M9 13h6m-6 4h4',
  undo: 'm9 4-6 6 6 6M4 10h10a6 6 0 0 1 0 12h-1',
  folder: 'M3 19V5q0-1 1-1h5l2 3h9q1 0 1 1v2M3 19l2-8h17l-2 8H3Z',
  link: 'M10 13a4.5 4.5 0 0 0 6 0l4-4a4.24 4.24 0 0 0-6-6l-2 2m2 6a4.5 4.5 0 0 0-6 0l-4 4a4.24 4.24 0 0 0 6 6l2-2',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 21 21',
  filter: 'M3 7h9m4 0h5M3 17h4m4 0h10M16 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  down: 'm6 9 6 6 6-6',
  check: 'm5 12 4 4 10-10',
  saved: 'M7 19h10a5 5 0 0 0 1-9.9A6.5 6.5 0 0 0 5.2 10 4.6 4.6 0 0 0 7 19Zm2-6 2 2 4-4',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  right: 'm9 6 6 6-6 6',
  x: 'M6 6l12 12M6 18 18 6',
  save: 'M3 16v4h18v-4M12 3v12m-5-5 5 5 5-5',
  table: 'M3 4h18v16H3zM3 10h18M3 15h18M10 10v10',
  remove: 'M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  dot:'M12 3a9 9 0 1 0 .01 0Z'
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="${icons[name]}"/></svg>`;
}
function paintIcons(parent) {
  $$('i[data-icon]', parent).forEach(el => el.outerHTML = icon(el.dataset.icon));
}
function escapeHTML(s) {
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
const books = ['receipts','invoices'];
const labels = { receipts: 'receipt', invoices: 'invoice' };
const moneyFormat = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const usd = cents => moneyFormat.format(cents / 100);
const total = items => items.reduce((v,item) => v + item.amountCents, 0);
const normalize = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const dateLabel = s => new Date(s+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const mobile = matchMedia('(max-width: 760px)');
const key = 'pairbook/STUDIO-0327/' + new URL('.', location.href).pathname;
let book, pendingImport;
let picks = { receipts:null, invoices:null };
let timer;
const amount = $('#amount');
const dialog = $('#sheet');

function notice(message) {
  $('#notice').textContent = message;
  $('#notice').hidden = !message;
}
function toast(message) {
  clearTimeout(timer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  timer = setTimeout(() => $('#toast').hidden = true, 2200);
}
function persist() {
  try {
    localStorage.setItem(key,JSON.stringify(book));
    $('#saved').innerHTML = icon('check')+'Saved locally';
    notice('');
  } catch {
    $('#saved').textContent = 'Unsaved';
    notice('Local saving is unavailable. Download your workspace in Files to keep these changes.');
  }
}
function rowOf(group,id) {
  return book[group].find(r => r.id === id);
}
function remaining(group, row) {
  const field = labels[group]+'Id';
  return row.amountCents - total(book.allocations.filter(a => a[field] === row.id));
}
function statusCode(group, row) {
  const left = remaining(group,row);
  return !left ? 'full' : left < row.amountCents ? 'part' : 'none';
}
function selected(group) {
  return rowOf(group,picks[group]);
}
function both() {
  return !!picks.receipts && !!picks.invoices;
}
function nameOf(row) {
  return row.payer ?? row.client;
}
function description(row) {
  return row.reference ?? row.project;
}
function maxAmount() {
  return both() ? Math.min(...books.map(group => remaining(group,selected(group)))) : 0;
}
function parseCents(input) {
  const value = input.trim();
  if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value)) return null;
  const [dollars, fraction = ''] = value.split('.');
  return Number(dollars+fraction.padEnd(2,'0'));
}

function filterRows(group) {
  const section = $('#'+group);
  const terms = normalize($('input',section).value.trim()).split(/\s+/);
  const status = $('select',section).value;
  let visible = 0;
  $$('.row',section).forEach((row,i) => {
    const record = book[group][i];
    const values = normalize(Object.values(record).join(' ')+' '+row.textContent);
    row.hidden = (status && row.dataset.status !== status) || !terms.every(t => values.includes(t));
    if (!row.hidden) visible++;
  });
  $('.count',section).textContent = visible === book[group].length ? visible : visible+'/'+book[group].length;
  $('.empty',section).hidden = !!visible;
}
function renderList(group) {
  const section = $('#'+group);
  const isReceipt = group === 'receipts';
  $('.total strong',section).textContent = usd(total(book[group])-total(book.allocations));
  $('.total small',section).textContent = isReceipt ? 'Available' : 'Owed';
  const list = $('.rows',section);
  list.innerHTML = book[group].map((row,i) => {
    const state = statusCode(group,row);
    const available = remaining(group,row);
    const status = state === 'part' ? 'Partial' : state === 'full' ? (isReceipt ? 'Fully allocated' : 'Paid') : '';
    const date = (isReceipt ? '' : 'Due ')+dateLabel(row.received ?? row.due);
    const label = [row.id,nameOf(row),description(row),usd(available),isReceipt ? 'available' : 'owed',status,date].join(' ');
    return `<button class="row" type="button" data-status="${state}" data-index="${i}"
                  aria-label="${escapeHTML(label)}" aria-pressed="${picks[group] === row.id}">
        <span class="radio">${icon('check')}</span>
        <span class="record">
          <span class="who"><b>${escapeHTML(nameOf(row))}</b> <span class="id">${escapeHTML(row.id)}</span></span>
          <span class="desc">${escapeHTML(description(row))}</span>
        </span>
        <span class="balance">
          <b>${usd(available)}</b>
          <span class="${state}">${status || date}</span>
        </span>
      </button>`;
  }).join('');
  filterRows(group);
}
function prepareList(group) {
  const section = $('#'+group);
  section.append($('#list').content.cloneNode(true));
  const singular = labels[group];
  const title = group[0].toUpperCase()+group.slice(1);
  $('h2',section).id = group+'Title';
  $('h2 i',section).dataset.icon = singular;
  $('.heading',section).textContent = title;
  const search = $('input',section);
  const select = $('select',section);
  search.placeholder = 'Search '+group;
  search.setAttribute('aria-label', search.placeholder);
  const narrow = matchMedia('(max-width: 375px)');
  const fit = () => search.placeholder = narrow.matches ? 'Search' : 'Search '+group;
  narrow.addEventListener('change',fit);
  fit();
  select.setAttribute('aria-label', 'Filter '+group+' by status');
  search.addEventListener('input',() => filterRows(group));
  select.addEventListener('change',() => filterRows(group));
  search.addEventListener('keydown', event => {
    const first = $('.row:not([hidden])',section);
    if (event.key === 'ArrowDown') first?.focus();
    if (event.key === 'Enter' && first) first.click();
  });
  $('.empty button',section).onclick = () => {
    search.value = select.value = '';
    filterRows(group);
    search.focus();
  };
  $('.rows',section).addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const rows = $$('.row:not([hidden])',section);
    rows[rows.indexOf(event.target) + (event.key === 'ArrowUp' ? -1 : 1)]?.focus();
  });
  $('.rows',section).onclick = event => {
    const target = event.target.closest('.row');
    if (!target) return;
    const record = book[group][Number(target.dataset.index)];
    if (target.dataset.status === 'full') return showRecord(group,record);
    picks[group] = record.id;
    $$('.row',section).forEach(btn => btn.setAttribute('aria-pressed',btn === target));
    feedback('');
    renderSelection();
    const other = group === 'receipts' ? 'invoices' : 'receipts';
    if (mobile.matches) {
      if (both()) openSheet();
      else switchView(other);
    } else if (event.detail === 0) {
      if (both()) amount.focus();
      else $('#'+other+' input').focus();
    }
  };
}
function renderSelection() {
  $('#selection').innerHTML = books.map(group => {
    const row = selected(group);
    const type = labels[group];
    const balance = group === 'receipts' ? 'available' : 'owed';
    return `<div class="seat">
      <button class="pick" type="button" data-go="${group}">
        <span class="mark">${icon(type)}</span>
        ${row ? `<span>
          <b>${escapeHTML(row.id)} · ${escapeHTML(nameOf(row))}</b>
          <span class="ref">${escapeHTML(description(row))}</span>
          <small>${usd(remaining(group,row))} ${balance} <span class="after" data-after="${group}"></span></small>
        </span>` : `<span class="blank">Select ${type === 'invoice'?'an':'a'} ${type}</span>`}
      </button>
      ${row ? `<button class="remove" type="button" data-clear="${group}" aria-label="Clear ${type}">${icon('x')}</button>` : ''}
    </div>`;
  }).join('');
  $('#maximum').hidden = !both();
  $('#maximum').textContent = 'Use max '+usd(maxAmount());
  $('#dock').hidden = !picks.receipts && !picks.invoices;
  $('#shortcuts').innerHTML = books.map(group => {
    const row = selected(group);
    return `<button data-go="${group}">${row ? escapeHTML(row.id)+`<small>${usd(remaining(group,row))} ${group==='receipts'?'left':'owed'}</small>` : 'Pick '+labels[group]} </button>`;
  }).join('');
  document.body.classList.toggle('hasDock',!$('#dock').hidden);
  preview();
}
function preview() {
  const n = parseCents(amount.value);
  $$('.after').forEach(span => {
    const group = span.dataset.after;
    span.textContent = n > 0 && n <= maxAmount() ? '→ '+usd(remaining(group,selected(group))-n) : '';
  });
}
function feedback(text,invalid = false) {
  $('#feedback').textContent = text;
  $('#feedback').hidden = !text;
  amount.setAttribute('aria-invalid',invalid);
}
function switchView(group) {
  $$('nav button').forEach(btn => btn.setAttribute('aria-pressed',btn.dataset.view === group));
  [...books,'allocations'].forEach(id => $('#'+id).classList.toggle('active',group === id));
  if (mobile.matches) window.scrollTo(0,0);
}
function goTo(group,clear) {
  if (clear) {
    picks[group] = null;
    renderSelection();
    $$('#'+group+' .row').forEach(row => row.setAttribute('aria-pressed','false'));
  }
  feedback('');
  if (dialog.open) dialog.close();
  switchView(group);
  if (!mobile.matches) $('#'+group+' input').focus();
}
function openSheet() {
  if (!mobile.matches || dialog.open) return;
  dialog.append($('#editor'));
  dialog.showModal();
  amount.focus({preventScroll:true});
}
function returnEditor() {
  if ($('#editor').parentElement === dialog) $('#editorSlot').append($('#editor'));
}
function renderEntries() {
  $('#allocationCount').textContent = book.allocations.length;
  $('#allocatedSum').textContent = usd(total(book.allocations));
  $('#entries').innerHTML = book.allocations.length ?
    book.allocations.map(entryRow).reverse().join('') :
    `<div class="emptyAlloc">
      <svg viewBox="0 0 72 54" width="72" height="54" aria-hidden="true">
        <g stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <g transform="rotate(-12,27,25)" stroke="#91a6d8"><rect fill="#e2eafc" x="13" y="7" width="27" height="35" rx="4"/><path d="M19 15h14m-14 6h9m-9 6h8"/></g>
          <g transform="rotate(9,44,30)" stroke="#5e78bc"><rect fill="#f7faff" x="30" y="10" width="28" height="35" rx="4"/><path d="M36 18h15m-15 6h10m-10 6h6"/></g>
          <circle cx="54" cy="39" r="10" fill="#d4e1ff" stroke="#5e78bc"/><path stroke="#385bbb" d="m50 39 3 3 5-6"/>
        </g>
      </svg>
      <p>No allocations yet</p>
    </div>`;
  $('#undo').disabled = !book.history.length;
  const last = book.history.at(-1);
  $('#undo').title = last ? `Undo ${last.type === 'remove'?'removal':'allocation'} of ${usd(last.allocation.amountCents)} · ${last.allocation.receiptId} → ${last.allocation.invoiceId}` : 'Undo last action';
}
function entryRow(entry,index) {
  const inv = rowOf('invoices',entry.invoiceId);
  return `<button class="entry" data-entry="${index}">
    <span><b>${escapeHTML(entry.receiptId)} ${icon('arrow')} ${escapeHTML(entry.invoiceId)}</b><small>${escapeHTML(inv.client+' · '+inv.project)}</small></span>
    <strong>${usd(entry.amountCents)}</strong>${icon('right')}
  </button>`;
}
function render() {
  books.forEach(renderList);
  renderSelection();
  renderEntries();
}
function saveChange(message) {
  amount.value = '';
  feedback('');
  if (dialog.open) dialog.close();
  persist();
  render();
  toast(message);
}

function allocate(event) {
  event.preventDefault();
  if (!both()) return feedback(!picks.receipts && !picks.invoices ? 'Select a receipt and an invoice.' :
      picks.receipts ? 'Select an invoice.' : 'Select a receipt.');
  const cents = parseCents(amount.value);
  if (!cents || cents > maxAmount()) {
    const errors = [];
    if (!cents) errors.push('Enter a positive USD amount with up to two decimal places.');
    else books.forEach(group => {
      const row = selected(group);
      const left = remaining(group,row);
      if (cents > left) errors.push(`${row.id} has ${usd(left)} ${group === 'receipts' ? 'available' : 'owed'}.`);
    });
    feedback(errors.join(' '),true);
    amount.focus();
    return;
  }
  const allocation = { receiptId:picks.receipts, invoiceId:picks.invoices, amountCents:cents };
  book.allocations.push(allocation);
  book.history.push({type:'allocate',allocation});
  books.forEach(group => {
    if (remaining(group,selected(group)) === 0) picks[group] = null;
  });
  saveChange(`Allocated ${usd(cents)} · ${allocation.receiptId} → ${allocation.invoiceId}`);
  if (mobile.matches) switchView(!picks.receipts?'receipts':!picks.invoices?'invoices':'allocations');
  else if (both()) amount.focus();
  else $('#'+(!picks.receipts?'receipts':'invoices')+' input').focus({preventScroll:true});
}
function removeAllocation(index) {
  const [allocation] = book.allocations.splice(index,1);
  book.history.push({type:'remove',index,allocation});
  picks = {receipts:allocation.receiptId, invoices:allocation.invoiceId};
  $('#detail').close();
  saveChange('Removed '+usd(allocation.amountCents)+' from '+allocation.invoiceId);
}
function undo() {
  const last = book.history.pop();
  if (!last) return;
  const {receiptId,invoiceId,amountCents} = last.allocation;
  if (last.type === 'allocate') {
    book.allocations.pop();
    picks = {receipts:receiptId, invoices:invoiceId};
  } else {
    book.allocations.splice(last.index,0,last.allocation);
    books.forEach(group => {
      if (selected(group) && !remaining(group,selected(group))) picks[group] = null;
    });
  }
  saveChange(`${last.type === 'allocate'?'Undid':'Restored'} ${usd(amountCents)} · ${receiptId} → ${invoiceId}`);
}

function describe(group,row) {
  const receipt = group === 'receipts';
  return `<div class="info">
    <b>${escapeHTML(row.id)} · ${escapeHTML(nameOf(row))}</b>
    <span>${escapeHTML(description(row))}</span>
    ${row.note?'<span>'+escapeHTML(row.note)+'</span>':''}
    <small>${receipt ? 'Received' : 'Due'} ${dateLabel(row.received ?? row.due)} · ${usd(remaining(group,row))} ${receipt?'available':'owed'} of ${usd(row.amountCents)}</small>
  </div>`;
}
function details(title,html) {
  $('#detailTitle').textContent = title;
  $('#detailBody').innerHTML = html;
  if (!$('#detail').open) $('#detail').showModal();
  $('#detail .dismiss').focus();
}
function showRecord(group,row) {
  const links = book.allocations.map((entry,i) => entry[labels[group]+'Id'] === row.id ? entryRow(entry,i) : '').reverse().join('');
  details('Fully allocated',describe(group,row)+links);
}
function showEntry(index) {
  const entry = book.allocations[index];
  details('Allocation · '+usd(entry.amountCents),
    describe('receipts',rowOf('receipts',entry.receiptId))+
    describe('invoices',rowOf('invoices',entry.invoiceId))+
    `<button class="danger" id="removeAllocation">${icon('remove')} Remove allocation</button>`);
  $('#removeAllocation').onclick = () => removeAllocation(index);
}

function downloadFile(ext) {
  const json = ext === 'json';
  const csv = ['receiptId,invoiceId,amountCents',...book.allocations.map(a =>
    [a.receiptId,a.invoiceId,a.amountCents].join(','))];
  const blob = new Blob([json ? JSON.stringify(book,null,2)+'\n' : csv.join('\r\n')+'\r\n'],
    {type:json ? 'application/json' : 'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = book.ledgerId+(json ? '-workspace.json' : '-allocations.csv');
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  $('#storage').close();
}
function validateWorkspace(data, original) {
  if (data?.ledgerId !== original.ledgerId || data.currency !== 'USD' || data.unit !== 'cent' ||
      !Array.isArray(data.allocations) || !Array.isArray(data.history)) throw Error();
  const balances = new Map();
  for (const group of books) {
    if (!Array.isArray(data[group]) || data[group].length !== original[group].length) throw Error();
    for (const record of original[group]) {
      const row = data[group].find(r => r.id === record.id);
      if (!row || row.amountCents !== record.amountCents || typeof nameOf(row) !== 'string' ||
          typeof description(row) !== 'string') throw Error();
      balances.set(row.id,row.amountCents);
    }
  }
  const replay = [];
  const same = (a,b) => a && b && a.receiptId === b.receiptId && a.invoiceId === b.invoiceId && a.amountCents === b.amountCents;
  for (const {type,allocation,index} of data.history) {
    const {receiptId,invoiceId,amountCents} = allocation;
    if (type === 'allocate') {
      if (!Number.isSafeInteger(amountCents) || amountCents <= 0 ||
          !data.receipts.some(r => r.id === receiptId) || !data.invoices.some(r => r.id === invoiceId)) throw Error();
      replay.push(allocation);
    } else if (type === 'remove' && Number.isInteger(index) && same(replay[index],allocation)) {
      replay.splice(index,1);
    } else throw Error();
    for (const id of [receiptId,invoiceId]) {
      const left = balances.get(id) + (type === 'remove' ? amountCents : -amountCents);
      if (left < 0) throw Error();
      balances.set(id,left);
    }
  }
  if (data.allocations.length !== replay.length || replay.some((a,i)=>!same(a,data.allocations[i]))) throw Error();
  return data;
}
function fileOptions() {
  $('#replace').hidden = true;
  $('#fileOptions').hidden = false;
  $('#fileError').hidden = true;
  pendingImport = null;
}
async function readFile() {
  const file = $('#upload').files[0];
  if (!file) return;
  $('#upload').value = '';
  try {
    pendingImport = validateWorkspace(JSON.parse(await file.text()),book);
    const count = pendingImport.allocations.length;
    $('#importDescription').textContent = `${file.name} · ${count} allocation${count === 1 ? '' : 's'} totaling ${usd(total(pendingImport.allocations))}`;
    $('#replace').hidden = false;
    $('#fileOptions').hidden = true;
    $('#confirm').focus();
  } catch {
    $('#fileError').textContent = 'Choose a valid Pairbook workspace JSON for this ledger. Your current work is unchanged.';
    $('#fileError').hidden = false;
    $('#open').focus();
  }
}
function openWorkspace() {
  if (!pendingImport) return;
  book = pendingImport;
  pendingImport = null;
  $('#storage').close();
  $$('.tools input,.tools select').forEach(el => el.value = '');
  picks = {receipts:null,invoices:null};
  saveChange('Workspace opened · '+usd(total(book.allocations))+' allocated');
  switchView('receipts');
}

async function start() {
  const original = await (await fetch('./ledger.json')).json();
  book = original;
  try {
    const local = localStorage.getItem(key);
    if (local) book = validateWorkspace(JSON.parse(local),original);
    $('#saved').innerHTML = icon('check')+'Saved locally';
  } catch {
    notice('Could not open your local save. Open a workspace JSON in Files to recover it.');
  }
  books.forEach(prepareList);
  paintIcons(document);
  $('#editor').onsubmit = allocate;
  amount.oninput = () => { feedback(''); preview(); };
  $('#maximum').onclick = () => {
    amount.value = (maxAmount()/100).toFixed(2);
    feedback('');
    preview();
    amount.focus();
    amount.select();
  };
  $('#undo').setAttribute('aria-label','Undo last action');
  $('#undo').onclick = undo;
  $('#files').onclick = () => {
    fileOptions();
    $('#storage').showModal();
  };
  $('#download').onclick = () => downloadFile('json');
  $('#csv').onclick = () => downloadFile('csv');
  $('#open').onclick = () => $('#upload').click();
  $('#upload').onchange = readFile;
  $('#confirm').onclick = openWorkspace;
  $('#cancel').onclick = () => { fileOptions(); $('#open').focus(); };
  $('#review').onclick = openSheet;
  dialog.onclose = returnEditor;
  mobile.addEventListener('change', () => {
    if (!mobile.matches && dialog.open) {
      dialog.close();
      returnEditor();
    }
  });
  // Clear transient confirmation as soon as the next interaction starts.
  const dismissToast = () => $('#toast').hidden = true;
  document.addEventListener('pointerdown',dismissToast);
  document.addEventListener('keydown',dismissToast);
  document.addEventListener('click',event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.classList.contains('dismiss')) btn.closest('dialog').close();
    if (btn.dataset.entry != null) showEntry(Number(btn.dataset.entry));
    if (btn.dataset.view) switchView(btn.dataset.view);
    if (btn.dataset.go) goTo(btn.dataset.go,false);
    if (btn.dataset.clear) goTo(btn.dataset.clear,true);
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'z' && (event.ctrlKey || event.metaKey) && !event.shiftKey &&
        !event.target.matches('input') && !$('dialog[open]')) {
      event.preventDefault();
      undo();
    }
  });
  render();
  $('#workspace').hidden = false;
}
start().catch(() => notice('Could not load the local ledger. Reload this page to try again.'));

