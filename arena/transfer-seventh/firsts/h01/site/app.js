'use strict';

const el = id => document.getElementById(id);
const keys = ['receipts','invoices'];
const labels = {receipts:'Receipt', invoices:'Invoice'};
const balanceLabel = {receipts:'available', invoices:'owed'};
const phone = matchMedia('(max-width: 880px)');
const workspaceKey = 'tandem/' + location.pathname.replace(/index\.html$/, '') + 'STUDIO-0327';
const icons = {
  undo:'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3',
  folder:'M3 7V5a2 2 0 0 1 2-2h5l3 4h7a1 1 0 0 1 1 1v2M3 7v12a2 2 0 0 0 2 2h13a2 2 0 0 0 2-1.6L22 11H7l-3 9',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  table:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M3 9h18M3 15h18M10 9v12',
  link:'M9.5 14.5a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2.1 2.1m3.1 3.9a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2.1-2.1',
  down:'m6 9 6 6 6-6',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  arrowDown:'M12 3v18m-6-6 6 6 6-6',
  check:'m5 12 4 4L19 6',
  saved:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
  receipts:'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21ZM9 8h6m-6 4h6',
  invoices:'M6 3h8l5 5v13H5V3ZM14 3v6h5M9 13h6m-6 4h4',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  plus:'M5 12h14M12 5v14',
  x:'M6 6l12 12M6 18 18 6',
  remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7'
};
function icon(name) {
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}
document.querySelectorAll('[data-i]').forEach(i => i.outerHTML = icon(i.dataset.i));
el('smallFiles').innerHTML = document.querySelector('.files').innerHTML;

const escapeText = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const normalize = value => String(value).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const formatter = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money = cents => formatter.format(cents/100);
const shortDate = iso => new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{month:'short', day:'numeric',timeZone:'UTC'});
const nameOf = r => r.payer || r.client;
const detailOf = r => r.reference || r.project;
const other = key => key === 'receipts' ? 'invoices' : 'receipts';
const linkKey = key => key === 'receipts' ? 'receiptId' : 'invoiceId';
const total = rows => rows.reduce((sum,row) => sum+row.amountCents,0);
const validMoney = n => Number.isSafeInteger(n) && n > 0;
const sumFor = (key,id,rows) => total(rows.filter(a => a[linkKey(key)] === id));
const balance = (key,r,allocations=book.allocations) => r.amountCents - sumFor(key,r.id,allocations);
const record = (key,id) => book[key].find(r=>r.id===id);
const selected = key => record(key,selection[key]);
const hasPair = () => keys.every(selected);
const selection = {receipts:null,invoices:null};
let book, source, incoming;
let current = 'receipts';
let messageTimer;
let saving = true;
let view = 'match';

function notify(text,bad=false) {
  clearTimeout(messageTimer);
  el('message').textContent=text;
  el('message').classList.toggle('bad',bad);
  el('message').hidden=false;
  messageTimer=setTimeout(()=>el('message').hidden=true,bad?5800:2200);
}
function save() {
  try {
    localStorage.setItem(workspaceKey,JSON.stringify(book));
    saving=true;
  } catch {
    saving=false;
    notify('Local save failed. Download JSON to keep this work.',true);
  }
  el('saved').innerHTML=saving?icon('saved')+'Saved locally':'Unsaved';
  el('saved').title=saving?'Saved locally':'Unsaved';
}
function limit() {
  if(!hasPair()) return 0;
  return Math.min(...keys.map(k=>balance(k,selected(k))));
}
function parseAmount(text) {
  const match=text.trim().match(/^(?:(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?|\.(\d{1,2}))$/);
  if(!match) return null;
  const cents=Number((match[1]||'0').replaceAll(',',''))*100+Number((match[2]||match[3]||'').padEnd(2,'0'));
  return validMoney(cents)?cents:null;
}
function sameAllocation(a,b) {
  return a?.receiptId===b?.receiptId && a?.invoiceId===b?.invoiceId && a?.amountCents===b?.amountCents;
}
// Replay the saved edits before accepting a workspace, so undo remains usable.
function openBook(data) {
  if(!data || data.ledgerId!==source.ledgerId || data.schemaVersion!==source.schemaVersion ||
    data.unit!=='cent' || data.currency!=='USD' || !Array.isArray(data.allocations) || !Array.isArray(data.history)) throw Error();
  for(const key of keys) {
    if(!Array.isArray(data[key]) || data[key].length!==source[key].length) throw Error();
    for(const expected of source[key]) {
      const row=data[key].find(r=>r.id===expected.id);
      if(!row || Object.keys(expected).some(f=>row[f]!==expected[f])) throw Error();
    }
  }
  const active=[];
  for(const {type,allocation:a,index} of data.history) {
    if(!Number.isInteger(index) || index<0 || !validMoney(a.amountCents)) throw Error();
    if(type==='allocate' && index===active.length) {
      for(const key of keys) {
        const row=data[key].find(r=>r.id===a[linkKey(key)]);
        if(!row || a.amountCents>balance(key,row,active)) throw Error();
      }
      active.push(a);
    } else if(type==='remove' && index<active.length && sameAllocation(active[index],a)) active.splice(index,1);
    else throw Error();
  }
  if(active.length!==data.allocations.length || active.some((a,i)=>!sameAllocation(a,data.allocations[i]))) throw Error();
  return data;
}

function createList(k) {
  const plural=labels[k]+'s';
  el(k).innerHTML=`
    <div class="listHead">${icon(k)}<h2>${plural} <span class="count"></span></h2><div class="listBalance"></div></div>
    <div class="filters">
      <label class="search">${icon('search')}<input id="search-${k}" type="search" aria-label="Search ${k}" placeholder="Search ${k}" autocomplete="off"></label>
      <label class="filter"><select id="status-${k}" aria-label="${labels[k]} status">
        <option value="">All statuses</option><option value="open">Open</option>
        <option value="partial">Partial</option><option value="full">Full</option>
      </select>${icon('down')}</label>
    </div>
    <div class="items" role="group" aria-label="Select ${k}"></div>`;
  el('search-'+k).addEventListener('input',()=>renderList(k));
  el('status-'+k).addEventListener('change',()=>renderList(k));
}
function matchesText(values,query) {
  const haystack=normalize(values.join(' '));
  return normalize(query.trim()).split(/\s+/).every(word=>haystack.includes(word));
}
function renderList(k) {
  const container=el(k);
  const query=el('search-'+k).value;
  const status=el('status-'+k).value;
  el('status-'+k).classList.toggle('active',!!status);
  const colors=[...new Set([...book.receipts,...book.invoices].map(nameOf))];
  const results=[];
  let remaining=0;
  for(const r of book[k]) {
    const available=balance(k,r);
    const state=available===0?'full':available===r.amountCents?'open':'partial';
    const caption=state[0].toUpperCase()+state.slice(1);
    const date=shortDate(r.received||r.due);
    if((status && status!==state) || !matchesText([...Object.values(r),date,money(r.amountCents),money(available),state],query))continue;
    remaining+=available;
    const name=nameOf(r);
    const initials=name.split(' ').map(word=>word[0]).join('');
    const chosen=selection[k]===r.id;
    const ref=detailOf(r).replaceAll('\n',' · ');
    const meta=r.id+' · '+(k==='receipts'?'':'Due ')+date;
    const aria=[name,r.id,ref,date,money(available),balanceLabel[k],caption].join(' ');
    results.push(`<button class="item" data-key="${k}" data-id="${r.id}" aria-pressed="${chosen}" aria-label="${escapeText(aria)}" title="${escapeText(ref)}">
      <span class="avatar tone${colors.indexOf(name)%5}">${chosen?icon('check'):escapeText(initials)}</span>
      <span class="ident"><strong>${escapeText(name)}</strong><span class="meta">${meta}</span><span class="ref">${escapeText(ref)}</span></span>
      <span class="values"><strong>${money(available)}</strong>
      ${state==='open'?'':`<span class="original">of ${money(r.amountCents)}</span>`}
      <span class="status ${state}">${state==='full'?icon('saved'):''}${caption}</span></span>
    </button>`);
  }
  const resultCount=results.length;
  const amount=`<strong>${money(remaining)}</strong> ${balanceLabel[k]}`;
  container.querySelector('.listBalance').innerHTML=amount;
  document.querySelector(`[data-action="${k}"] small`).innerHTML=amount;
  container.querySelector('.count').textContent=resultCount;
  document.querySelector(`[data-action="${k}"] .count`).textContent=resultCount;
  container.querySelector('.items').innerHTML=results.join('')||`
    <div class="empty">${icon('search')}No matching ${k}<button data-action="clearFilters" data-side="${k}">Clear filters</button></div>`;
}
function renderSummary(){
  el('title').textContent=source.title;
  const matched=total(book.allocations);
  const all=total(book.receipts);
  el('totals').innerHTML=`<span>Allocated</span><span><strong>${money(matched)}</strong> of ${money(all)}</span>`;
  el('progress').style.width=(100*matched/all)+'%';
  el('allocationCount').textContent=book.allocations.length;
  const last=book.history.at(-1);
  document.querySelectorAll('.undo').forEach(button=>{
    button.disabled=!last;
    button.title=last?`Undo ${last.type==='remove'?'removal':'allocation'} of ${money(last.allocation.amountCents)} · ${last.allocation.receiptId} → ${last.allocation.invoiceId}`:'No matching actions to undo';
  });
}
function renderMatches(){
  const query=el('findAllocation').value;
  const rows=[];
  for(let i=book.allocations.length-1;i>=0;i--){
    const a=book.allocations[i];
    const records=keys.map(k=>record(k,a[linkKey(k)]));
    if(!matchesText([...records.flatMap(Object.values),money(a.amountCents),a.amountCents],query))continue;
    const [from,to]=records.map(r=>`<div class="ident"><strong>${r.id} · ${escapeText(nameOf(r))}</strong><span class="ref">${escapeText(detailOf(r))}</span></div>`);
    rows.push(`<div class="matchRow">${from}${icon('arrow')}${to}<strong class="sum">${money(a.amountCents)}</strong>
      <button class="remove" data-action="remove" data-index="${i}" aria-label="Remove ${a.receiptId} to ${a.invoiceId} ${money(a.amountCents)}">${icon('remove')}Remove</button></div>`);
  }
  el('matches').innerHTML=rows.join('') || (book.allocations.length?
    `<div class="empty">${icon('search')}No matching allocations<button data-action="allMatches">Clear search</button></div>`:
    `<div class="empty">${icon('link')}No allocations yet<button data-action="match">Match receipts</button></div>`);
}
function slot(k) {
  const r=selected(k);
  const label=`<div class="slotLabel">${icon(k)}${labels[k]}</div>`;
  if(!r)return label+`<button type="button" class="choose" data-action="choose" data-side="${k}">${icon('plus')} Select ${k==='receipts'?'a receipt':'an invoice'}</button>`;
  const rest=balance(k,r);
  return label+`<div class="selection">
    <div class="selectedHead"><span>${escapeText(nameOf(r))} <small>${r.id}</small></span>
      <button type="button" class="iconButton" data-action="clear" data-side="${k}" aria-label="Clear ${labels[k].toLowerCase()} ${r.id}">${icon('x')}</button></div>
    <p class="hint">${escapeText(detailOf(r))}</p>
    ${r.note?`<details><summary>Invoice note</summary><p>${escapeText(r.note)}</p></details>`:''}
    <div class="moneyRow"><span>${balanceLabel[k][0].toUpperCase()+balanceLabel[k].slice(1)}</span><strong>${money(rest)}</strong></div>
  </div>`;
}
function renderForm() {
  el('receiptSlot').innerHTML=slot('receipts');
  el('invoiceSlot').innerHTML=slot('invoices');
  reflect(false);
}
function reflect(submit) {
  const raw=el('amount').value;
  const cents=parseAmount(raw);
  const both=hasPair();
  const max=limit();
  let error='';
  let impact='';
  if(!both && submit) error='Select a receipt and an invoice.';
  else if(both && !max) error='Choose a receipt and invoice with balances above $0.00.';
  else if(!cents && (submit || raw.trim())) error='Enter a positive USD amount with up to two decimal places.';
  else if(both && cents>max) error=`Enter ${money(max)} or less. The ${balance('receipts',selected('receipts'))===max?'receipt has '+money(max)+' available':'invoice has '+money(max)+' owed'}.`;
  else if(both && cents) {
    impact=keys.map(k=>`<div class="moneyRow"><span>${k==='receipts'?'Available':'Owed'} after</span><strong>${money(balance(k,selected(k))-cents)}</strong></div>`).join('');
  } else if(both) impact='Maximum '+money(max);
  el('error').hidden=!error;
  el('error').textContent=error;
  el('amount').setAttribute('aria-invalid',String(!!error));
  el('impact').innerHTML=impact;
  el('useMax').disabled=!max;
  el('submit').disabled=!both||!max;
  return error?'':cents;
}
function renderDock(){
  const dock=el('dock');
  const pair=hasPair();
  const key=selection.receipts?'receipts':'invoices';
  const r=selected(key);
  dock.hidden=!phone.matches || !r || view!=='match';
  if(dock.hidden)return;
  const title=pair?`${selection.receipts} → ${selection.invoices}`:`${r.id} · ${nameOf(r)}`;
  const caption=pair?'Max '+money(limit()):money(balance(key,r))+' '+balanceLabel[key];
  const cta=pair?'Set amount':key!==current?'Change':key==='receipts'?'Pick invoice':'Pick receipt';
  dock.innerHTML=`<button type="button" data-action="review" aria-label="Review ${escapeText(title)}"><span class="ident"><strong>${escapeText(title)}</strong><small>${caption}</small></span></button>
    ${pair?'':`<button class="iconButton" data-action="clear" data-side="${key}" aria-label="Clear ${r.id}">${icon('x')}</button>`}
    <button class="primary" data-action="continue">${cta} ${icon('arrow')}</button>`;
}
function showList(k,scroll=false){
  current=k;
  keys.forEach(key=>{
    el(key).classList.toggle('current',key===k);
    document.querySelector(`[data-action="${key}"]`).setAttribute('aria-pressed',String(k===key));
  });
  renderDock();
  if(scroll && phone.matches) window.scrollTo(0,0);
}
function refresh(){
  renderSummary();
  keys.forEach(renderList);
  renderMatches();
  renderForm();
  renderDock();
}
function showPage(page) {
  view=page;
  el('workspace').hidden=view!=='match';
  el('allocations').hidden=view==='match';
  el('matchNav').removeAttribute('aria-current');
  el('allocNav').removeAttribute('aria-current');
  el(view==='match'?'matchNav':'allocNav').setAttribute('aria-current','page');
  renderDock();
  window.scrollTo(0,0);
}
function openReview(){
  if(!phone.matches)return;
  const dialog=el('review');
  dialog.append(el('editor'));
  dialog.showModal();
  dialog.scrollTop=0;
  if(hasPair())el('amount').focus({preventScroll:true});
}
function closeReview(){
  if(el('review').open)el('review').close();
  el('formHome').append(el('editor'));
}
function choose(k) {
  closeReview();
  showList(k,true);
  if(!phone.matches)el('search-'+k).focus();
}
function selectRow(button,keyboard){
  const k=button.dataset.key;
  const id=button.dataset.id;
  selection[k]=id;
  renderList(k);
  renderForm();
  if(phone.matches){
    if(hasPair() || !balance(k,selected(k))){renderDock();openReview();}
    else showList(other(k),true);
  }
  if(keyboard){
    if(hasPair())el('amount').focus();
    else if(!el('review').open)(el(other(k)).querySelector('.item')||el('search-'+other(k))).focus();
  }
}
function clearSelection(k) {
  closeReview();
  selection[k]=null;
  renderList(k);
  renderForm();
  showList(k,true);
  if(!phone.matches)el('search-'+k).focus();
}
function resetSelection() {
  closeReview();
  selection.receipts=selection.invoices=null;
  el('amount').value='';
}
function commit(message){
  save();
  refresh();
  if(saving)notify(message);
}
function allocate(event){
  event.preventDefault();
  const amountCents=reflect(true);
  if(!amountCents || !hasPair() || amountCents>limit())return;
  const allocation={receiptId:selection.receipts,invoiceId:selection.invoices,amountCents};
  book.history.push({type:'allocate',index:book.allocations.length,allocation});
  book.allocations.push(allocation);
  const usable=keys.filter(k=>balance(k,selected(k))>0);
  resetSelection();
  if(usable.length===1){
    const key=usable[0];
    selection[key]=allocation[linkKey(key)];
    showList(other(key),true);
  }else showList('receipts',true);
  commit(`Allocated ${money(amountCents)} · ${allocation.receiptId} → ${allocation.invoiceId}`);
  if(!phone.matches)(el(current).querySelector('.item')||el('search-'+current)).focus({preventScroll:true});
}
function removeAllocation(index){
  const [allocation]=book.allocations.splice(index,1);
  book.history.push({type:'remove',index,allocation});
  commit(`Removed ${money(allocation.amountCents)} · ${allocation.receiptId} → ${allocation.invoiceId}`);
  (el('matches').querySelector('button')||el('findAllocation')).focus({preventScroll:true});
}
function undo(){
  const last=book.history.pop();
  if(!last)return;
  const {type,index,allocation}=last;
  if(type==='allocate')book.allocations.splice(index,1);
  else book.allocations.splice(index,0,allocation);
  commit(`${type==='allocate'?'Undid':'Restored'} ${money(allocation.amountCents)} · ${allocation.receiptId} → ${allocation.invoiceId}`);
}
function download(content,extension,mime){
  const url=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=book.ledgerId+'-'+(extension==='csv'?'allocations':'workspace')+'.'+extension;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function exportCSV(){
  const rows=book.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents].join(','));
  download(['receiptId,invoiceId,amountCents',...rows,''].join('\r\n'),'csv','text/csv');
}
function clearFilters(k){
  el('search-'+k).value='';
  el('status-'+k).value='';
  renderList(k);
}
function acceptWorkspace(){
  book=incoming;
  incoming=null;
  resetSelection();
  showPage('match');
  showList('receipts');
  el('findAllocation').value='';
  keys.forEach(clearFilters);
  commit(`Opened workspace · ${book.allocations.length} allocation${book.allocations.length===1?'':'s'}`);
}
async function importJSON(){
  const file=el('openFile').files[0];
  if(!file)return;
  el('openFile').value='';
  try {
    incoming=openBook(JSON.parse(await file.text()));
  } catch {
    incoming=null;
    notify('Invalid workspace. Open a complete STUDIO-0327 JSON file with matching history.',true);
    return;
  }
  if(book.history.length || book.allocations.length){
    el('replaceText').textContent=`This replaces the current workspace with ${file.name} (${incoming.allocations.length} allocations). Download the current JSON first if you need a copy.`;
    el('replace').showModal();
  } else acceptWorkspace();
}
function onClick(event) {
  const b=event.target.closest('button');
  if(!b || b.disabled || !book)return;
  if(!el("message").classList.contains("bad"))el("message").hidden=true;
  if(b.classList.contains('item'))return selectRow(b,event.detail===0);
  const {action,side,index}=b.dataset;
  if(b.closest('#files'))el('files').close();
  switch(action){
    case 'receipts':case 'invoices':showList(action,true);break;
    case 'match':case 'allocations':showPage(action);break;
    case 'clearFilters':clearFilters(side);el('search-'+side).focus();break;
    case 'allMatches':el('findAllocation').value='';renderMatches();el('findAllocation').focus();break;
    case 'choose':choose(side);break;
    case 'clear':clearSelection(side);break;
    case 'review':openReview();break;
    case 'continue':if(hasPair())openReview();else showList(other(current),true);break;
    case 'closeReview':closeReview();break;
    case 'max':el('amount').value=(limit()/100).toFixed(2);reflect(false);if(!phone.matches)el('amount').select();break;
    case 'undo':undo();break;
    case 'remove':removeAllocation(Number(index));break;
    case 'files':el('files').showModal();break;
    case 'dismiss':b.closest('dialog').close();break;
    case 'open':el('openFile').click();break;
    case 'replace':el('replace').close();acceptWorkspace();break;
    case 'download':download(JSON.stringify(book,null,2),'json','application/json');break;
    case 'csv':exportCSV();break;
  }
}

async function init(){
  source=await (await fetch('./ledger.json')).json();
  book=structuredClone(source);
  let unreadable=false;
  try {
    const saved=localStorage.getItem(workspaceKey);
    if(saved)book=openBook(JSON.parse(saved));
  } catch {unreadable=true}
  keys.forEach(createList);
  el('findAllocation').addEventListener('input',renderMatches);
  el('amount').addEventListener('input',()=>reflect(false));
  el('form').addEventListener('submit',allocate);
  el('openFile').addEventListener('change',importJSON);
  el('review').addEventListener('cancel',event=>{event.preventDefault();closeReview()});
  phone.addEventListener('change',()=>{
    if(!phone.matches)closeReview();
    renderDock();
  });
  document.addEventListener('click',onClick);
  showList(current);
  refresh();
  if(unreadable){
    el('saved').textContent='Unsaved';
    notify('Could not open the local workspace. Open a saved JSON to restore your allocations.',true);
  }else save();
}
init().catch(()=>{
  el('problem').hidden=false;
  el('problem').textContent='Could not load the ledger. Reload this page from the local server.';
});
