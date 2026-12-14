"use strict";
const byId = id => document.getElementById(id);
const money = cents => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(cents / 100);
const text = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons = {
  receipt:'M4 3l4 2 4-2 4 2 4-2v18l-4-2-4 2-4-2-4 2z M8 10h8M8 14h5',
  invoice:'M6 3h8l5 5v13H5V3h1 M14 3v6h5 M9 13h6M9 17h4',
  folder:'M3 17V5h7l2 2h8v3 M2 20l3-10h17l-3 10z',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  table:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
  undo:'M8 4 3 9l5 5M3 9h11a5.5 5.5 0 0 1 0 11h-3',
  redo:'M16 4l5 5-5 5M21 9H10a5.5 5.5 0 0 0 0 11h3',
  history:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l4 2',
  close:'M5 5l14 14M5 19 19 5',
  check:'M4 12l5 5L20 6',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M15 15l6 6',
  down:'M6 9l6 6 6-6',
  arrow:'M3 12h18m-6-6 6 6-6 6',
  link:'M10 7H8a5 5 0 0 0 0 10h2M14 7h2a5 5 0 0 1 0 10h-2M8 12h8',
  save:'M3 3h14l4 4v14H3zM8 3v6h8V3M8 15l3 3 5-5',
  plus:'M12 5v14M5 12h14',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5M12 7.5v.3'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
byId('arrow').innerHTML = icon('arrow');
byId('allocate').insertAdjacentHTML('afterbegin',icon('link'));

const sections = [
  {key:'receipts', name:'Receipts', unit:'receipt', dock:'from', label:'Available', date:'received', id:'receiptId'},
  {key:'invoices', name:'Invoices', unit:'invoice', dock:'to', label:'Owed', date:'due', id:'invoiceId'}
];
const [bank,bills] = sections;
const mobile = matchMedia('(max-width: 800px)');
const key = 'tandem:' + new URL('.',location.href).pathname + ':STUDIO-0327';
const amount = byId('amount'), form=byId('match'), dialog=byId('dialog');
let ledger, page = bank;
function used(row, section, book=ledger) {
  return book.allocations.reduce((sum,a)=>sum+(a[section.id]===row.id ? a.amountCents : 0), 0);
}
function balance(row, section, book=ledger) {
  return row.amountCents - used(row,section,book);
}
function status(row, left) {
  return !left ? 'Full' : row.amountCents === left ? 'Open' : 'Partial';
}
function record(section,id) {return ledger[section.key].find(row=>row.id===id)}
function selected(section) {return record(section, section.choice)}
function capacity() {
  return Math.min(...sections.map(section=>selected(section) ? balance(selected(section),section) : 0));
}
function saved(msg) {
  byId('save').innerHTML=icon('save')+text(msg);
}
function notice(msg) {byId('message').textContent=msg}
function fail(msg='') {
  const box=byId('error');
  box.hidden=!msg;
  box.textContent=msg;
  if (!msg) amount.removeAttribute('aria-invalid');
}
function save(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    return false;
  }
  ledger=next;
  saved('Saved locally');
  byId('problem').hidden=true;
  return true;
}
function trouble(msg) {
  byId('problem').textContent=msg;
  byId('problem').hidden=false;
}
function parseCents(str) {
  const clean = str.trim();
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(clean)) return 0;
  const [dollars,cents=''] = clean.split('.');
  const value = Number(dollars)*100+Number(cents.padEnd(2,'0'));
  return Number.isSafeInteger(value) ? value : 0;
}
function actionName(action,verb='') {
  if(!action) return verb;
  const a=action.allocation;
  return [verb,action.type==='remove'?'removal of':'',money(a.amountCents),a.receiptId,'→',a.invoiceId].filter(Boolean).join(' ');
}
function apply(book,action,reverse=false) {
  const {index,allocation,type} = action;
  if ((type==='allocate') !== reverse) book.allocations.splice(index,0,allocation);
  else book.allocations.splice(index,1);
}
function commit(action,mode='new') {
  const next=structuredClone(ledger);
  next.redo ??= [];
  if(mode==='undo') next.redo.push(next.history.pop());
  else {
    if(mode==='redo') next.redo.pop();
    else next.redo=[];
    next.history.push(action);
  }
  apply(next,action,mode==='undo');
  if(!save(next)){
    const msg='Local save failed. Free up storage and try again.';
    if(dialog.open) byId('modalError').textContent=msg;
    else fail(msg);
    return false;
  }
  if(mode==='new' && action.type==='allocate') amount.value='';
  const a=action.allocation;
  if(!amount.value) sections.forEach(s=>s.choice=a[s.id]);
  const verb=mode==='undo'?'Undid':mode==='redo'?'Redid':action.type==='remove'?'Removed':'Allocated';
  fail();
  render();
  notice(verb+' '+money(a.amountCents)+' · '+a.receiptId+' → '+a.invoiceId);
  if(mobile.matches && !dialog.open && !amount.value) {
    const open=sections.filter(s=>balance(selected(s),s)>0);
    show(open.length===1 ? sections.find(s=>s!==open[0]) : bank);
    page.list.querySelector('[aria-pressed=true]:not([hidden])')?.scrollIntoView({block:'nearest'});
  }
  return true;
}
function traverse(mode) {
  const action=(mode==='undo'?ledger.history:ledger.redo)?.at(-1);
  if(action && commit(action,mode)){
    const target=byId(mode);
    (target.disabled||target.hidden?byId(mode==='undo'?'redo':'undo'):target).focus({preventScroll:true});
  }
}
function submit(e) {
  e.preventDefault();
  const missing=sections.filter(s=>!selected(s));
  if(missing.length) {
    fail('Choose '+missing.map(s=>'a'+(s===bank?'':'n')+' '+s.unit).join(' and ')+'.');
    activate(missing[0]);
    return;
  }
  const cents=parseCents(amount.value);
  let msg='';
  if(cents<=0) msg='Enter a positive USD amount with up to two decimal places.';
  else if(cents>capacity()) {
    const limiting=sections.find(s=>balance(selected(s),s)===capacity());
    msg=limiting.choice+' · '+(capacity()?'Only '+money(capacity())+' '+limiting.label.toLowerCase()+'.':'Fully allocated. Choose another '+limiting.unit+'.');
  }
  if(msg){
    fail(msg);
    amount.setAttribute('aria-invalid','true');
    amount.focus(); amount.select();
    return;
  }
  const allocation={receiptId:bank.choice,invoiceId:bills.choice,amountCents:cents};
  if(commit({type:'allocate',allocation,index:ledger.allocations.length})) {
    if(mobile.matches) amount.blur();
    else if(capacity()>0) amount.focus({preventScroll:true});
    else activate(balance(selected(bank),bank) ? bills : bank);
  }
}
function show(s) {
  page=s;
  sections.forEach(section=>{
    section.panel.hidden=mobile.matches&&s!==section;
    section.tab.setAttribute('aria-pressed',s===section);
  });
}
function activate(section) {
  show(section);
  const target=section.list.querySelector('[aria-pressed=true]')||section.list.querySelector('button')||section.search;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
}
function choose(s,row) {
  s.choice=s.choice===row.id ? null : row.id;
  fail();
  notice('');
  updateList(s);
  renderDock();
  const other=s===bank ? bills : bank;
  if(mobile.matches&&s.choice&&!selected(other)) show(other);
}
function normalize(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}
function setup(s) {
  const panel=s.panel=byId(s.key);
  s.tab=byId('show'+s.name);
  s.tab.addEventListener('click',()=>show(s));
  panel.innerHTML=
    '<div class="section-head desktop"><h2>'+icon(s.unit)+s.name+' <span class="quantity"></span></h2><span class="total"></span></div>'+
    '<div class="tools"><label class="search">'+icon('search')+'<input type="search" autocomplete="off" placeholder="Find '+s.key+'" aria-label="Search '+s.key+'"></label>'+
    '<label class="filter"><select aria-label="Filter '+s.key+' by status"><option value="">All statuses</option><option value="Remaining">With balance</option><option value="Open">Unallocated</option><option value="Partial">Partial</option><option value="Full">Fully allocated</option></select>'+icon('down')+'</label></div>'+
    '<div class="list" role="group" aria-label="Select '+(s===bank?'a receipt':'an invoice')+'"></div>';
  s.search=panel.querySelector('input');
  s.filter=panel.querySelector('select');
  s.list=panel.querySelector('.list');
  s.search.addEventListener('input',()=>updateList(s));
  s.filter.addEventListener('change',()=>updateList(s));
  byId(s.dock).onclick=()=>selected(s) ? details(s) : activate(s);
}
function rowButton(s,row,left,state) {
  const button=document.createElement('button');
  const [year,month,day]=row[s.date].split('-');
  const date=new Date(year,Number(month)-1,Number(day)).toLocaleString('en-US',{month:'short'});
  const content=s===bank?row.reference.split('\n')[0]:row.project;
  button.type='button';
  button.className='row';
  button.dataset.id=row.id;
  button.dataset.state=state;
  button.innerHTML=
    '<span class="date desktop"><span>'+text(date)+'</span>'+text(day)+'</span>'+
    '<span class="who"><b>'+text(row.payer||row.client)+'</b><span><span class="id">'+text(row.id)+'</span> · '+text(content)+'</span></span>'+
    '<span class="value"><b>'+money(left)+'</b><span class="state"><i></i>'+state+(state==='Open'?'':' · '+money(row.amountCents))+'</span></span>'+
    '<span class="pick">'+icon('check')+'</span>';
  button.setAttribute('aria-description',s.date+' '+date+' '+day+' '+year+'. '+money(left)+' '+s.label.toLowerCase()+' of '+money(row.amountCents));
  button.title=(s===bank?'Received ':'Due ')+row[s.date]+' · '+(s===bank?row.reference:row.note);
  button.onclick=()=>choose(s,row);
  return button;
}
function updateList(s) {
  const rows=ledger[s.key];
  const q=normalize(s.search.value), filter=s.filter.value;
  const old=new Map([...s.list.querySelectorAll('.row')].map(el=>[el.dataset.id,el]));
  let count=0,total=0;
  s.list.querySelector('.empty')?.remove();
  for(const row of rows){
    const left=balance(row,s), state=status(row,left);
    total+=left;
    const haystack=normalize([...Object.values(row),money(row.amountCents),money(left)].join(' '));
    const visible=(!q||q.split(/\s+/).every(token=>haystack.includes(token))) &&
      (!filter || (filter==='Remaining'?left>0:state===filter));
    let item=old.get(row.id);
    if(!item){
      item=rowButton(s,row,left,state);
      s.list.appendChild(item);
    } else if(item.dataset.state!==state||item.querySelector('.value b').textContent!==money(left)){
      const replacement=rowButton(s,row,left,state);
      item.replaceWith(replacement);
      item=replacement;
    }
    item.hidden=!visible;
    item.setAttribute('aria-pressed',s.choice===row.id);
    if(visible) count++;
  }
  if(!count) {
    s.list.insertAdjacentHTML('beforeend','<div class="empty">No matching '+s.key+'. <button>Clear filters</button></div>');
    s.list.querySelector('.empty button').onclick=()=>{
      s.filter.value=s.search.value='';
      updateList(s);
      s.search.focus();
    };
  }
  const qty=count===rows.length?count:count+' / '+rows.length;
  s.panel.querySelector('.quantity').textContent=qty;
  s.panel.querySelector('.total').innerHTML=s.label+' <b>'+money(total)+'</b>';
  s.tab.innerHTML=icon(s.unit)+s.name+' <span class="quantity">'+qty+'</span>';
  scheduleLink();
}
// Join the selected rows wherever the query and current type size place them.
const panes=document.querySelector('.panes');
const path=byId('connection');
let linkFrame;
function scheduleLink() {
  cancelAnimationFrame(linkFrame);
  linkFrame=requestAnimationFrame(()=>{
    const picks=panes.querySelectorAll('.row:not([hidden])[aria-pressed=true] .pick');
    if(mobile.matches||picks.length!==2) {path.removeAttribute('d');return}
    const parent=panes.getBoundingClientRect();
    const [a,b]=[...picks].map(el=>el.getBoundingClientRect());
    const x=a.right-parent.x, end=b.left-parent.x;
    const y=a.y-parent.y+a.height/2, bottom=b.y-parent.y+b.height/2;
    const mid=(x+end)/2;
    path.setAttribute('d','M '+x+' '+y+' C '+(mid+7)+' '+y+' '+(mid-7)+' '+bottom+' '+end+' '+bottom);
  });
}
new ResizeObserver(scheduleLink).observe(panes);
function renderDock() {
  for(const s of sections) {
    const row=selected(s), btn=byId(s.dock);
    btn.classList.toggle('vacant',!row);
    if(row) {
      const left=balance(row,s);
      const detail=s===bank ? row.payer : row.project;
      btn.innerHTML='<span class="origin">'+text(row.id)+' '+icon('info')+'</span><strong>'+money(left)+'</strong><span class="verb">'+s.label.toLowerCase()+'</span><span class="detail desktop">'+text(detail)+'</span>';
      btn.setAttribute('aria-description','View '+detail+' details and allocations');
    } else {
      btn.innerHTML='<span class="origin">'+s.label+'</span><strong>'+icon('plus')+' Choose '+s.unit+'</strong>';
      btn.removeAttribute('aria-description');
    }
  }
  byId('max').disabled=capacity()===0;
  byId('max').title=capacity()?'Use '+money(capacity()):'Select two records with a balance';
  preview();
}
function preview(){
  const value=parseCents(amount.value);
  for(const s of sections) {
    const left=byId(s.dock).querySelector('.verb');
    if(!left) continue;
    const suffix=value && value<=capacity() ? ' → '+money(balance(selected(s),s)-value) : '';
    left.textContent=s.label.toLowerCase()+suffix;
  }
}
function render() {
  sections.forEach(updateList);
  renderDock();
  byId('title').textContent=ledger.title;
  byId('code').textContent=ledger.ledgerId;
  byId('count').textContent=ledger.allocations.length;
  byId('stats').textContent=money(ledger.allocations.reduce((sum,a)=>sum+a.amountCents,0))+' allocated';
  for(const [mode,action] of [['Undo',ledger.history.at(-1)],['Redo',ledger.redo?.at(-1)]]){
    const btn=byId(mode.toLowerCase());
    if(mode==='Redo') btn.hidden=!action;
    btn.disabled=!action;
    btn.title=actionName(action,mode);
    btn.setAttribute('aria-label',btn.title);
  }
}
function modal(title, html) {
  byId('dialogTitle').textContent=title;
  byId('content').innerHTML=html+'<div id="modalError" role="alert"></div>';
  if(!dialog.open) dialog.showModal();
}
function detailLines(s) {
  const row=selected(s);
  const description=s===bank ? row.reference : row.project+'\n'+row.note;
  return '<div class="descriptor"><b>'+text(row.payer||row.client)+'</b> · '+(s===bank?'Received ':'Due ')+text(row[s.date])+
    '<p>'+text(description)+'</p><div>Original <b>'+money(row.amountCents)+'</b></div><div>'+s.label+' <b>'+money(balance(row,s))+'</b></div></div>';
}
function details(s=null) {
  const linked=ledger.allocations.map((a,index)=>({...a,index})).filter(a=>!s||a[s.id]===s.choice).reverse();
  let html=s?detailLines(s):'';
  const total=linked.reduce((sum,a)=>sum+a.amountCents,0);
  html+='<div class="summary"><span>'+linked.length+(linked.length===1?' allocation':' allocations')+'</span><b>'+money(total)+'</b></div>';
  if(!linked.length) html+='<p class="hint">Choose a receipt and an invoice, then enter the amount to allocate.</p>';
  for(const a of linked){
    const row=record(bank,a.receiptId), invoice=record(bills,a.invoiceId);
    html+='<div class="line"><div><strong>'+text(row.id)+' → '+text(invoice.id)+'</strong><span>'+text(row.payer)+' → '+text(invoice.client)+' · '+text(invoice.project)+'</span></div><div><b>'+money(a.amountCents)+'</b><button data-remove="'+a.index+'" aria-label="Remove '+money(a.amountCents)+' from '+text(row.id)+' to '+text(invoice.id)+'">Remove</button></div></div>';
  }
  if(s) html+='<button class="primary" id="change">Choose another '+s.unit+'</button>';
  else html+='<button data-file="csv">'+icon('table')+'Export CSV</button>';
  modal(s?s.choice:'Allocations',html);
  if(s) byId('change').onclick=()=>{dialog.close();activate(s)};
  byId('content').querySelectorAll('[data-remove]').forEach(btn=>{
    btn.onclick=()=>{
      const index=Number(btn.dataset.remove);
      if(commit({type:'remove',allocation:ledger.allocations[index],index})){
        dialog.close();
        byId('undo').focus({preventScroll:true});
      }
    };
  });
}
function download(kind) {
  const csv=kind==='csv';
  const body=csv?['receiptId,invoiceId,amountCents',...ledger.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents].join(','))].join('\r\n')+'\r\n':JSON.stringify(ledger,null,2)+'\n';
  const url=URL.createObjectURL(new Blob([body],{type:csv?'text/csv;charset=utf-8':'application/json'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=ledger.ledgerId+(csv?'-allocations.csv':'-workspace.json');
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function readBook(raw) {
  const data=JSON.parse(raw);
  if(data.ledgerId!=='STUDIO-0327'||data.currency!=='USD'||data.unit!=='cent'||!data.title||
    !Array.isArray(data.allocations)||!Array.isArray(data.history)||!Array.isArray(data.redo||[])) throw Error();
  for(const s of sections) {
    if(!Array.isArray(data[s.key])||data[s.key].length!==ledger[s.key].length) throw Error();
    for(const row of data[s.key]) {
      if(!record(s,row.id)||!Number.isSafeInteger(row.amountCents)||row.amountCents<=0||
        typeof row[s.date]!=='string'||typeof (s===bank?row.reference:row.project)!=='string'||balance(row,s,data)<0) throw Error();
    }
  }
  function valid(a){
    return a && Number.isSafeInteger(a.amountCents) && a.amountCents>0 && sections.every(s=>data[s.key].some(r=>r.id===a[s.id]));
  }
  if(!data.allocations.every(valid)||![...data.history,...(data.redo||[])].every(a=>['remove','allocate'].includes(a.type)&&Number.isSafeInteger(a.index)&&valid(a.allocation))) throw Error();
  return data;
}
function openBook(data) {
  if(!save(data)) {
    if(dialog.open) byId('modalError').textContent='Could not save locally. Free up storage and retry.';
    else trouble('Could not open locally. Free up storage and open the file again.');
    return;
  }
  if(dialog.open) dialog.close();
  for(const s of sections) {
    s.list.replaceChildren();
    s.choice=null;
    s.search.value=s.filter.value='';
  }
  const last=ledger.history.at(-1);
  if(last) sections.forEach(s=>s.choice=last.allocation[s.id]);
  fail(); amount.value='';
  show(bank); render();
  notice('Opened '+ledger.title);
}
byId('chooser').onchange=async e=>{
  const file=e.target.files[0];
  if(!file) return;
  e.target.value='';
  let data;
  try {data=readBook(await file.text())}
  catch {
    modal('Could not open workspace','<p>Select a complete March studio receipts JSON file. Your current workspace is unchanged.</p><button data-file="open">'+icon('folder')+'Open JSON</button>');
    return;
  }
  if(!ledger.history.length&&!ledger.redo?.length&&!ledger.allocations.length&&!amount.value) openBook(data);
  else {
    modal('Replace this workspace?','<p>Open <b>'+text(file.name)+'</b> with '+data.allocations.length+' allocations in place of the current work and undo history.</p><div class="confirm"><button data-file="json">Download current JSON</button><button class="primary" id="replace">Open workspace</button></div>');
    byId('replace').onclick=()=>openBook(data);
  }
};
byId('files').onclick=()=>modal('Files and exports','<div class="file-menu">'+byId('save').outerHTML.replace('id="save"','class="saved"')+document.querySelector('.files').innerHTML+'</div>');
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-file]')?.dataset.file;
  if(action==='open') byId('chooser').click();
  else if(action) download(action);
});
byId('close').onclick=()=>dialog.close();
byId('history').onclick=()=>details();
byId('undo').onclick=()=>traverse('undo');
byId('redo').onclick=()=>traverse('redo');
document.addEventListener('keydown',e=>{
  if(e.isComposing||dialog.open||!ledger||!(e.ctrlKey||e.metaKey)||e.target.matches('input,select,textarea,[contenteditable]'))return;
  if(['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();
    traverse(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo');
  }
});
form.addEventListener('submit',submit);
amount.addEventListener('input',()=>{fail();notice('');preview()});
byId('max').onclick=()=>{
  if(capacity()) {
    amount.value=(capacity()/100).toFixed(2);
    fail();notice('');preview();
    if(!mobile.matches) amount.focus();
  }
};
mobile.addEventListener('change',()=>show(page));
async function init() {
  ledger=await (await fetch('./ledger.json')).json();
  saved('On this device');
  try {
    const local=localStorage.getItem(key);
    if(local) {
      ledger=readBook(local);
      saved('Saved locally');
      const last=ledger.history.at(-1);
      if(last) sections.forEach(s=>s.choice=last.allocation[s.id]);
    }
  } catch {trouble('Could not read the saved workspace on this device. Open a workspace JSON to continue.')}
  sections.forEach(setup);
  show(bank);render();
}
init().catch(()=>trouble('Could not load the ledger. Reload this page to try again.'));
