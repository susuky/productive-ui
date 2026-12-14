'use strict';

const $ = id => document.getElementById(id);
const icons = {
  undo: '<path d="M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4"/>',
  folder:'<path d="M3 18V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v2M3 20l3-10h16l-2.7 9a1.5 1.5 0 0 1-1.5 1H3Z"/>',
  sheet:'<path d="M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8Zm0 0v6h6M4 12h16M4 17h16m-9-5v10"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2v-4"/>',
  receipt:'<path d="M5 3v18l3.5-2 3.5 2 3.5-2 3.5 2V3l-3.5 2L12 3 8.5 5 5 3Zm4 6h6m-6 4h4"/>',
  invoice:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M8 12h8m-8 4h5"/>',
  check:'<path d="m5 12 4.5 4.5L19 7"/>',
  saved:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.75"/><path d="m16 16 5 5"/>',
  link:'<path d="m10 14 4-4m-3-3 2.5-2.5a4.24 4.24 0 1 1 6 6L17 13M7 11l-2.5 2.5a4.24 4.24 0 0 0 6 6L13 17"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  remove:'<path d="M3 6h18M9 6V3h6v3M5.5 6l1 14a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>';
}
document.querySelectorAll('[data-icon]').forEach(node => node.innerHTML = icon(node.dataset.icon));
const str = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const currency = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
const money = cents => currency.format(cents / 100);
const mobile = matchMedia('(max-width:1023px)');
const key = 'tandem:' + location.pathname.replace(/index\.html$/, '') + ':STUDIO-0327';
const sides = ['receipt','invoice'];
const label = {receipt:'Receipt',invoice:'Invoice'};
const balance = {receipt:'Available',invoice:'Owed'};
const chosen = {receipt:null,invoice:null};
let ledger, original, undoStack = [], noticeTimer;
let submitted = false;
const rows = side => ledger[side+'s'];
const lookup = (side, id) => rows(side).find(row => row.id===id);
const selected = side => lookup(side, chosen[side]);
const nameOf = row => row.payer ?? row.client;
const detail = row => (row.reference ?? row.project).split('\n')[0];
const sum = list => list.reduce((total, row) => total + row.amountCents, 0);
function remaining(side, row) {
  return row.amountCents - sum(ledger.allocations.filter(a => a[side+'Id']===row.id));
}
function tell(message, error=false) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  $('notice').classList.toggle('error',error);
  noticeTimer = setTimeout(() => $('notice').textContent = '', error ? 5800 : 2900);
}

// Each change is reversible. Undo events are retained in the shared workspace.
function apply(items, action, stack) {
  if (action.type === 'undo') {
    const last = stack.pop();
    if (!last) throw new Error('Missing action');
    if (last.type === 'allocate') items.pop();
    else items.splice(last.index, 0, last.allocation);
  } else {
    if (action.type === 'allocate') items.push(action.allocation);
    else if (action.type === 'remove' && same(items[action.index], action.allocation)) items.splice(action.index,1);
    else throw new Error('Unknown action');
    stack.push(action);
  }
}
function same(a,b) {
  return a && b && a.receiptId===b.receiptId && a.invoiceId===b.invoiceId && a.amountCents===b.amountCents;
}
function validate(data) {
  const require = ok => { if (!ok) throw new Error('Invalid workspace'); };
  require(data.ledgerId === original.ledgerId && data.currency==='USD' && data.unit==='cent' &&
    data.schemaVersion===original.schemaVersion && typeof data.title==='string' &&
    Array.isArray(data.allocations) && Array.isArray(data.history));
  for (const side of sides) {
    const source = original[side+'s'], incoming = data[side+'s'];
    require(Array.isArray(incoming) && incoming.length===source.length);
    for (const item of source) {
      const record = incoming.find(r => r.id===item.id);
      require(record && Object.keys(item).every(k => record[k]===item[k]));
    }
  }
  const stack = [], current = [];
  for (const action of data.history) {
    if (action.type === 'allocate') {
      const a = action.allocation;
      require(Number.isSafeInteger(a.amountCents) && a.amountCents>0);
      for (const side of sides) {
        const id = a[side+'Id'];
        const item = data[side+'s'].find(row => row.id===id);
        const used = sum(current.filter(row => row[side+'Id']===id));
        require(item && a.amountCents <= item.amountCents-used);
      }
    }
    if (action.type === 'remove') require(Number.isInteger(action.index) && action.index>=0);
    apply(current, action, stack);
  }
  require(current.length===data.allocations.length && current.every((a,i) => same(a,data.allocations[i])));
  return stack;
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(ledger));
    $('saved').innerHTML = icon('saved')+'<span>Saved<span class="local"> locally</span></span>';
    $('saved').title = 'Saved locally in this browser';
  } catch {
    $('saved').textContent = 'Unsaved';
    tell('Local storage unavailable. Download JSON to keep your work.',true);
  }
}
function change(action, message) {
  apply(ledger.allocations, action, undoStack);
  ledger.history.push(action);
  tell(message);
  persist();
  $('amount').value='';
  submitted=false;
  render();
}

function normalize(value) {
  return value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s-]+/g,' ');
}
function drawRecords(side) {
  const query = normalize($(side+'-search').value).trim().split(' ');
  const filter = $(side+'-filter').value;
  $(side+'-filter').parentNode.classList.toggle('active',filter!=='all');
  const list = $(side+'-list');
  const records = [];
  for (const row of rows(side)) {
    const left = remaining(side,row);
    const status = !left ? 'Full' : left===row.amountCents ? 'Open' : 'Partial';
    const text = normalize([...Object.values(row), money(left),money(row.amountCents),status].join(' '));
    if (!query.every(term => text.includes(term) || text.replaceAll(' ','').includes(term))) continue;
    if (filter!=='all' && (filter==='remaining' ? left===0 : filter!==status)) continue;
    const summary = row.payer ? 'Received '+row.received+' · '+row.reference : 'Due '+row.due+' · '+row.note;
    const state = status==='Full' ? 'Fully allocated' : status==='Partial' ? 'Partially allocated' : 'Open';
    const desc = row.id+', '+nameOf(row)+', '+detail(row)+', '+money(left)+' '+balance[side].toLowerCase()+', '+state;
    records.push('<button type="button" class="record" data-id="'+str(row.id)+'" aria-pressed="'+(chosen[side]===row.id)+'" aria-label="'+str(desc)+'" title="'+str(money(row.amountCents)+' · '+summary)+'">'+
      '<span class="tick">'+icon('check')+'</span><span><span class="person">'+str(nameOf(row))+'</span>'+
      '<span class="line"><span class="code">'+str(row.id)+'</span><span class="dot">·</span>'+str(detail(row))+'</span></span>'+
      '<span><span class="value">'+money(left)+'</span><span class="state '+status.toLowerCase()+'">'+status+'</span></span></button>');
  }
  $(side+'-count').textContent= records.length===rows(side).length ? records.length : records.length+' / '+rows(side).length;
  list.innerHTML = records.join('') || '<div class="empty">No '+side+'s found<button class="link" type="button" data-reset>Clear filters</button></div>';
}
function clearFilter(side) {
  $(side+'-search').value='';
  $(side+'-filter').value='all';
  drawRecords(side);
}
function setupColumn(side) {
  const section = document.createElement('section');
  section.id=side+'-panel';
  section.className='panel';
  section.setAttribute('aria-labelledby',side+'-title');
  section.innerHTML='<div class="heading column-title"><h2 id="'+side+'-title">'+icon(side)+label[side]+'s <span class="count" id="'+side+'-count" aria-live="polite"></span></h2>'+
    '<span class="balance">'+balance[side]+'</span><button type="button" class="close-picker" aria-label="Close '+side+'s" autofocus>'+icon('close')+'</button></div>'+
    '<div class="controls"><div class="search">'+icon('search')+'<input type="search" id="'+side+'-search" aria-label="Search '+side+'s" placeholder="Search '+side+'s" autocomplete="off">'+
    '<button type="button" class="erase" aria-label="Clear '+side+' search">'+icon('close')+'</button></div>'+
    '<div class="filter"><select id="'+side+'-filter" aria-label="Filter '+side+'s by status">'+
    '<option value="all">All statuses</option><option value="remaining">Remaining</option><option>Open</option><option>Partial</option><option>Full</option></select>'+icon('down')+'</div></div>'+
    '<div class="records" id="'+side+'-list"></div>';
  $(side+'-column').append(section);
  const search=$(side+'-search'), list=$(side+'-list');
  search.oninput = $(side+'-filter').onchange = () => {drawRecords(side);list.scrollTop=0;};
  section.querySelector('.erase').onclick=()=>{search.value='';search.oninput();search.focus();};
  section.querySelector('.close-picker').onclick=closePicker;
  search.onkeydown=e=>{
    if (e.key==='ArrowDown' || e.key==='Enter') {
      e.preventDefault();
      list.querySelector('button')?.focus();
    }
  };
  list.onkeydown=e=>{
    const row=e.target.closest('.record');
    if (!row) return;
    const next = {ArrowDown:row.nextElementSibling, ArrowUp:row.previousElementSibling||search,Home:list.firstElementChild, End:list.lastElementChild}[e.key];
    if (next) {e.preventDefault();next.focus();}
  };
  list.onclick=e=>{
    if (e.target.closest('[data-reset]')) {clearFilter(side);search.focus();return;}
    const button=e.target.closest('.record');
    if (!button) return;
    chosen[side]=button.dataset.id;
    list.querySelectorAll('.record').forEach(row=>row.setAttribute('aria-pressed',row===button));
    submitted=false;
    drawForm();
    if ($('picker').open) closePicker();
  };
  $('pick-'+side).onclick=()=>{
    if (!mobile.matches) {search.focus();search.select();return;}
    $('picker').append(section);
    $('picker').setAttribute('aria-label','Choose '+(side==='invoice'?'an ':'a ')+side);
    $('picker').showModal();
    const current=list.querySelector('[aria-pressed="true"]');
    if (current) current.scrollIntoView({block:'nearest'});
  };
}
function closePicker() {
  const section=$('picker').firstElementChild;
  if (!section) return;
  $('picker').close();
  $(section.id.replace('-panel','-column')).append(section);
}
$('picker').oncancel=e=>{e.preventDefault();closePicker();};
mobile.addEventListener('change',()=>{closePicker();setFiles(false);});

function drawForm() {
  for (const side of sides) {
    const button=$('pick-'+side), row=selected(side);
    const body= button.querySelector('.choice');
    button.classList.toggle('vacant', !row);
    if (row) {
      body.innerHTML='<span class="choice-main"><span>'+str(nameOf(row))+'</span><strong>'+money(remaining(side,row))+'</strong></span>'+
      '<span class="line"><span class="code">'+str(row.id)+'</span><span class="dot">·</span>'+str(detail(row))+'</span>';
      button.title='Change '+side;
    } else {
      body.innerHTML='<span class="choice-main">Choose '+(side==='invoice'?'an ':'a ')+side+icon(mobile.matches?'down':'search')+'</span>';
      button.title='Choose '+side;
    }
  }
  refreshAmount();
}
mobile.addEventListener('change',drawForm);

// Convert exactly, without rounding fractional dollars into a different value.
function amountCents() {
  const input=$('amount').value.trim();
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(input)) return null;
  const [whole, fraction=''] = input.split('.');
  const cents=Number(whole+fraction.padEnd(2,'0'));
  return Number.isSafeInteger(cents) ? cents : null;
}
function refreshAmount() {
  const receipt=selected('receipt'), invoice=selected('invoice');
  const available=receipt && remaining('receipt',receipt);
  const owed=invoice && remaining('invoice',invoice);
  const cap=receipt&&invoice ? Math.min(available,owed) : 0;
  const value=amountCents(), entered=$('amount').value.trim().length>0;
  $('clear').hidden= !receipt && !invoice && !entered;
  $('max').disabled=!cap;
  $('max').textContent=cap ? 'Use max '+money(cap) : 'Use max';
  let error='';
  if (submitted && (!receipt||!invoice)) error=!receipt && !invoice ? 'Choose a receipt and an invoice.' : !receipt?'Choose a receipt.':'Choose an invoice.';
  else if (available===0 && (entered||submitted)) error=receipt.id+' is fully allocated. Choose another receipt.';
  else if (owed===0 && (entered||submitted)) error=invoice.id+' is fully allocated. Choose another invoice.';
  else if (submitted && !entered) error='Enter an amount to allocate.';
  else if (entered && value===null) error='Enter a positive USD amount with up to two decimal places.';
  else if (value===0) error='Enter an amount greater than $0.00.';
  else if (value>available && value>owed) error='Only '+money(available)+' available and '+money(owed)+' owed.';
  else if (value>available) error='Only '+money(available)+' is available on '+receipt.id+'.';
  else if (value>owed) error='Only '+money(owed)+' is owed on '+invoice.id+'.';
  $('alert').textContent=error;
  $('amount').setAttribute('aria-invalid',String(Boolean(error&&entered)));
  const preview = !error && cap>0 && value>0;
  $('match').classList.toggle('previewing',Boolean(preview));
  $('after-receipt').textContent=preview ? money(available-value) : '—';
  $('after-invoice').textContent=preview ? money(owed-value) : '—';
  return !error && preview;
}
$('amount').oninput=refreshAmount;
$('max').onclick=()=>{
  const max=Math.min(...sides.map(s=>remaining(s,selected(s))));
  $('amount').value=(max/100).toFixed(2);
  refreshAmount();
  if (!mobile.matches) { $('amount').focus(); $('amount').select(); }
};
function resetForm() {
  submitted=false;
  chosen.receipt=chosen.invoice=null;
  $('amount').value='';
}
$('clear').onclick=()=>{resetForm();render();$('pick-receipt').focus();};
$('match').onsubmit=e=>{
  e.preventDefault();
  submitted=true;
  if (!refreshAmount()) {
    const missing=sides.find(s=>!selected(s)||!remaining(s,selected(s)));
    (missing ? $('pick-'+missing) : $('amount')).focus();
    return;
  }
  const allocation={receiptId:chosen.receipt,invoiceId:chosen.invoice,amountCents:amountCents()};
  const message=money(allocation.amountCents)+' allocated · '+chosen.receipt+' → '+chosen.invoice;
  for (const side of sides) {
    if (remaining(side,selected(side))===allocation.amountCents) chosen[side]=null;
  }
  change({type:'allocate',allocation},message);
};
$('undo').onclick=()=>{
  const last=undoStack.at(-1);
  if (!last) return;
  const a=last.allocation;
  chosen.receipt=a.receiptId;
  chosen.invoice=a.invoiceId;
  change({type:'undo'},(last.type==='allocate'?'Undid allocation of ':'Restored allocation of ')+money(a.amountCents));
};
$('entries').onclick=e=>{
  const button=e.target.closest('[data-remove]');
  if (!button) return;
  const index=Number(button.dataset.remove), allocation=ledger.allocations[index];
  change({type:'remove',index,allocation},'Removed '+money(allocation.amountCents)+' · '+allocation.receiptId+' → '+allocation.invoiceId);
  ($('entries').querySelector('.remove') || $('undo')).focus({preventScroll:true});
};
function drawEntries() {
  const list=ledger.allocations;
  $('count').textContent=list.length;
  $('log-total').textContent=list.length?money(sum(list)):'';
  $('entries').innerHTML=list.map((a,index)=>{
    const receipt=lookup('receipt',a.receiptId), invoice=lookup('invoice',a.invoiceId);
    const desc=str('Remove '+money(a.amountCents)+' allocation from '+a.receiptId+' to '+a.invoiceId);
    return '<div class="entry"><span class="from"><span class="code">'+str(a.receiptId)+'</span>'+str(receipt.payer)+'</span>'+icon('arrow')+
      '<span class="to"><span class="code">'+str(a.invoiceId)+'</span>'+str(invoice.client)+' · '+str(invoice.project)+'</span><strong class="value">'+money(a.amountCents)+'</strong>'+
      '<button class="remove" type="button" data-remove="'+index+'" aria-label="'+desc+'" title="'+desc+'">'+icon('remove')+'<span>Remove</span></button></div>';
  }).reverse().join('')||'<div class="empty">'+icon('link')+'No allocations yet</div>';
}
function render() {
  const total=sum(ledger.allocations);
  $('title').textContent=ledger.title;
  $('allocated').textContent=money(total);
  $('available').textContent=money(sum(ledger.receipts)-total);
  $('owed').textContent=money(sum(ledger.invoices)-total);
  $('undo').disabled=!undoStack.length;
  const last=undoStack.at(-1);
  $('undo').title = last ? 'Undo '+(last.type==='allocate'?'allocation':'removal')+' · '+last.allocation.receiptId+' → '+last.allocation.invoiceId : 'No actions to undo';
  sides.forEach(drawRecords);
  drawForm();
  drawEntries();
}

function setFiles(isOpen) {
  $('files').setAttribute('aria-expanded',String(isOpen));
}
$('files').onclick=()=>setFiles($('files').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if (!e.target.closest('#files')) setFiles(false);});
document.addEventListener('focusin',e=>{if (!e.target.closest('.file-tools')) setFiles(false);});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && $('files').getAttribute('aria-expanded')==='true') {
    setFiles(false);$('files').focus();
  }
});
function download(name,format,body) {
  const file=new Blob([body],{type:format+';charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
$('save').onclick=()=>download(ledger.ledgerId+'.json','application/json',JSON.stringify(ledger,null,2));
$('export').onclick=()=>{
  const lines=ledger.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents].join(','));
  download(ledger.ledgerId+'-allocations.csv','text/csv',['receiptId,invoiceId,amountCents',...lines,''].join('\r\n'));
};
$('open').onclick=()=>$('workspace').click();
$('workspace').onchange=async()=>{
  const file=$('workspace').files[0];
  if (!file) return;
  $('workspace').value='';
  try {
    const incoming=JSON.parse(await file.text());
    const stack=validate(incoming);
    if (ledger.history.length || $('amount').value) {
      $('replacement').textContent='Opening '+file.name+' will replace the current workspace in this browser. The file contains '+incoming.allocations.length+' allocation'+(incoming.allocations.length===1?'':'s')+'.';
      $('replace').returnValue='';
      $('replace').showModal();
      await new Promise(resolve=>$('replace').addEventListener('close',resolve,{once:true}));
      if ($('replace').returnValue!=='open') return;
    }
    ledger=incoming; undoStack=stack;
    resetForm();
    sides.forEach(clearFilter);
    render();
    tell('Opened '+file.name);
    persist();
  } catch {
    tell('Could not open this file. Select a valid STUDIO-0327 workspace JSON.',true);
  }
};

async function start() {
  original=await (await fetch('./ledger.json')).json();
  ledger=structuredClone(original);
  let saved;
  try { saved=localStorage.getItem(key); } catch {}
  if (saved) {
    const loaded=JSON.parse(saved);
    undoStack=validate(loaded);
    ledger=loaded;
  }
  sides.forEach(setupColumn);
  render();
  persist();
}
start().catch(()=>tell('Could not load the workspace.',true));
